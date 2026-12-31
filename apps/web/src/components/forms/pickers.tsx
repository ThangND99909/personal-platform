import type { ComponentProps } from "react";

const ICON = "pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2";

export function Chevron({ className }: { className?: string }) {
  return (
    <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M1 1l4 4 4-4" />
    </svg>
  );
}

/** A list with our own arrow: fields lose the one of the browser, see CONTROL in field.tsx. */
export function Select({ className, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select {...props} className={`${className} cursor-pointer pr-9`} />
      <Chevron className={ICON} />
    </div>
  );
}

/** iPhones show an empty date as an empty box, so they get a calendar. Other browsers draw their own. */
export function DateInput(props: ComponentProps<"input">) {
  return (
    <div className="relative">
      <input {...props} type="date" />
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`${ICON} hidden supports-[-webkit-touch-callout:none]:block`}>
        <path d="M2.5 4h13v11.5h-13zM2.5 7.5h13M6 2v3.5M12 2v3.5" />
      </svg>
    </div>
  );
}
