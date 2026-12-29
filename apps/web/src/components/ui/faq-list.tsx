import type { Faq } from "@/lib/strapi/content";

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="mt-6 border-t border-line">
      {faqs.map(({ documentId, question, answer }) => (
        <details key={documentId} className="border-b border-line">
          <summary className="cursor-pointer py-4 font-semibold">{question}</summary>
          <p className="max-w-[65ch] pb-5 whitespace-pre-line">{answer}</p>
        </details>
      ))}
    </div>
  );
}
