/** Draws a small browser window around a screenshot. */
export function BrowserFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border-[1.5px] border-line">
      <div aria-hidden="true" className="flex gap-1.5 border-b-[1.5px] border-line px-3.5 py-3">
        <i className="size-2.5 rounded-full bg-line" />
        <i className="size-2.5 rounded-full bg-line" />
        <i className="size-2.5 rounded-full bg-line" />
      </div>
      {children}
    </div>
  );
}
