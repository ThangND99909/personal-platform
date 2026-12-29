// Creates .env from .env.example, replacing every "change-me" with a random secret.
// When .env already exists, only the missing variables are added.
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const target = new URL(".env", root);
const template = readFileSync(new URL(".env.example", root), "utf8");
const fill = (text) => text.replaceAll("change-me", () => randomBytes(32).toString("hex"));
const nameOf = (line) => /^([A-Z0-9_]+)=/.exec(line)?.[1];

if (!existsSync(target)) {
  writeFileSync(target, fill(template));
  console.log("Created .env");
} else {
  const current = readFileSync(target, "utf8");
  const known = new Set(current.split(/\r?\n/).map(nameOf));
  const missing = template.split(/\r?\n/).filter((line) => nameOf(line) && !known.has(nameOf(line)));

  if (missing.length === 0) {
    console.log(".env is up to date, nothing changed.");
  } else {
    const separator = current === "" || current.endsWith("\n") ? "" : "\n";
    writeFileSync(target, current + separator + fill(missing.join("\n")) + "\n");
    console.log(`Added to .env: ${missing.map(nameOf).join(", ")}`);
  }
}
