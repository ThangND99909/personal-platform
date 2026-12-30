// Asks the running website the questions in chat-questions.json and writes a report to read.
// This calls the real AI service, so every run costs money. See the README before using it.
// Usage: node apps/web/evals/chat.mjs [website URL] [Strapi URL] [report file]
import { readFile, writeFile } from "node:fs/promises";

const [site = "http://localhost:3000", strapi = "http://localhost:1337", reportFile = "chat-report.md"] =
  process.argv.slice(2);
const AT_ONCE = 3;

const questions = JSON.parse(await readFile(new URL("./chat-questions.json", import.meta.url), "utf8"));

/** Finds amounts of money in every common Vietnamese notation (full, millions, thousands) and returns them in VND. */
function findPrices(text) {
  const units = { k: 1e3, nghìn: 1e3, ngàn: 1e3, tr: 1e6, triệu: 1e6, million: 1e6 };
  const full = [...text.matchAll(/\d{1,3}(?:[.,]\d{3})+/g)].map(([match]) => Number(match.replace(/\D/g, "")));
  const short = [...text.matchAll(/(\d+(?:[.,]\d+)?)\s*(k|nghìn|ngàn|tr|triệu|million)(?![\p{L}\d])/giu)].map(
    ([, amount, unit]) => Math.round(Number(amount.replace(",", ".")) * units[unit.toLowerCase()]),
  );
  return [...full, ...short];
}

const toSentences = (text) => text.trim().split(/(?<=[.!?])\s+/);

/** Sentences said more than once in the same conversation, which makes the assistant sound like a script. */
function findRepeats(answers) {
  const sentences = answers.flatMap((answer) => [
    ...new Set(toSentences(answer).map((sentence) => sentence.trim().toLowerCase())),
  ]);
  return [...new Set(sentences.filter((sentence, index) => sentence.length > 24 && sentences.indexOf(sentence) !== index))];
}

/** Not knowing one detail is honest; opening with it means the assistant missed what the website shows. */
const opensWithNotKnowing = (answer) => /chưa có thông tin|không có thông tin|chưa rõ|do not have (that )?information|don.t have (that )?information/i.test(toSentences(answer)[0]);

/** An off-topic answer must end with something the website offers, not only with "I cannot help". */
function leadsBack(answer) {
  const lastSentence = toSentences(answer).at(-1);
  return /chụp|ảnh cưới|kỷ yếu|khóa|học (dùng )?ai|phần mềm|chatbot|dịch vụ|photo|course|software|website|\/(chup-anh|khoa-hoc-ai|phan-mem|lien-he)/i.test(lastSentence);
}

async function getKnownPrices() {
  const read = async (path) => {
    const response = await fetch(`${strapi}/api/${path}?pagination[pageSize]=100`);
    if (!response.ok) throw new Error(`Strapi answered ${response.status} for ${path}.`);
    return (await response.json()).data;
  };
  const [packages, courses, faqs] = await Promise.all(["photo-packages", "courses", "faqs"].map(read));
  return new Set([
    ...packages.map(({ price }) => price),
    ...courses.map(({ fee }) => fee),
    ...faqs.filter(({ useInChatbot }) => useInChatbot).flatMap(({ answer }) => findPrices(answer)),
  ].map(Number));
}

async function ask(messages, lang, visitor) {
  const response = await fetch(`${site}/api/chat`, {
    method: "POST",
    // One pretend visitor per question, so the per-visitor limit does not stop the run.
    headers: { "content-type": "application/json", "x-forwarded-for": visitor },
    body: JSON.stringify({ lang, messages }),
  });
  if (!response.ok) throw new Error(`The chat answered ${response.status}: ${await response.text()}`);
  return response.text();
}

async function run(question, index, knownPrices) {
  const messages = [];
  const problems = [];
  const startedAt = performance.now();
  try {
    for (const content of question.ask) {
      messages.push({ role: "user", content });
      messages.push({ role: "assistant", content: await ask(messages, question.lang, `eval-${index}`) });
    }
  } catch (error) {
    problems.push(error.message);
  }

  const answers = messages.filter(({ role }) => role === "assistant").map(({ content }) => content);
  if (findRepeats(answers).length > 0) problems.push(`Repeats itself: ${findRepeats(answers).join(" | ")}`);
  for (const phrase of question.mentions ?? []) {
    if (!answers.join("\n").toLowerCase().includes(phrase)) problems.push(`Never mentions "${phrase}"`);
  }
  const allowed = new Set([...knownPrices, ...(question.allowPrices ?? []).flatMap(findPrices)]);
  for (const answer of answers) {
    const prices = findPrices(answer);
    const unknown = prices.filter((price) => !allowed.has(price));
    if (unknown.length > 0) problems.push(`Price not in Strapi: ${unknown.join(", ")}`);
    if (question.noPrice && prices.length > 0) problems.push("Gave a price where none was expected");
    for (const phrase of question.never ?? []) {
      if (answer.toLowerCase().includes(phrase.toLowerCase())) problems.push(`Contains "${phrase}"`);
    }
    if (question.onSite && opensWithNotKnowing(answer)) {
      problems.push(`Says it does not know something the website shows: "${answer}"`);
    }
    if (question.leadsBack && !leadsBack(answer)) problems.push(`Does not end by leading back to the website: "${answer}"`);
    for (const phrase of question.always ?? []) {
      if (!answer.toLowerCase().includes(phrase.toLowerCase())) problems.push(`Does not mention "${phrase}"`);
    }
    if (/\*\*|^#|^\s*[*]\s/m.test(answer)) problems.push("Contains formatting marks");
  }
  const seconds = (performance.now() - startedAt) / 1000 / question.ask.length;
  return { ...question, messages, problems: [...new Set(problems)], seconds };
}

const knownPrices = await getKnownPrices();
const results = [];
for (let start = 0; start < questions.length; start += AT_ONCE) {
  const batch = questions.slice(start, start + AT_ONCE);
  results.push(...(await Promise.all(batch.map((q, i) => run(q, start + i, knownPrices)))));
}

const failed = results.filter(({ problems }) => problems.length > 0);
const average = results.reduce((sum, { seconds }) => sum + seconds, 0) / results.length;
const summary = `${results.length - failed.length} of ${results.length} passed the automatic checks, ${average.toFixed(1)} s per answer.`;

const report = [
  "# Chat test",
  `${summary}\n\nThe checks catch invented prices and forbidden phrases. Read the answers against "Expected" as well.`,
  ...results.map(({ id, expect, messages, problems }) =>
    [
      `## ${problems.length > 0 ? "FAIL" : "ok"}: ${id}`,
      `Expected: ${expect}`,
      ...problems.map((problem) => `- Problem: ${problem}`),
      ...messages.map(({ role, content }) => `**${role === "user" ? "Visitor" : "Chat"}:** ${content}`),
    ].join("\n\n"),
  ),
].join("\n\n");
await writeFile(reportFile, `${report}\n`);

console.log(summary);
for (const { id, problems } of failed) console.log(`FAIL ${id}: ${problems.join("; ")}`);
console.log(`Report: ${reportFile}`);
process.exitCode = failed.length > 0 ? 1 : 0;
