import { useUi } from "@/i18n/client";

type ArrowProps = {
  direction: "previous" | "next";
  onClick: () => void;
  className?: string;
};

export function CarouselArrow({ direction, onClick, className = "top-1/2" }: ArrowProps) {
  const { carousel: t } = useUi();
  const isNext = direction === "next";

  return (
    <button
      type="button"
      aria-label={isNext ? t.next : t.previous}
      onClick={onClick}
      className={`absolute z-10 grid h-18 w-15 -translate-y-1/2 cursor-pointer place-items-center drop-shadow-[0_1px_3px_rgb(0_0_0/0.55)] ${isNext ? "right-1.5" : "left-1.5"} ${className}`}
    >
      <svg
        width="26"
        height="44"
        viewBox="0 0 26 44"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={isNext ? "M5 4l16 18L5 40" : "M21 4 5 22l16 18"} />
      </svg>
    </button>
  );
}

type DotsProps = { count: number; current: number; onSelect: (index: number) => void };

export function CarouselDots({ count, current, onSelect }: DotsProps) {
  const { carousel: t } = useUi();

  return Array.from({ length: count }, (_, index) => (
    <button
      key={index}
      type="button"
      aria-label={t.slide(index + 1)}
      aria-current={index === current}
      onClick={() => onSelect(index)}
      className="grid h-11 w-8 cursor-pointer place-items-center before:size-[11px] before:rounded-full before:border-[1.5px] before:border-white aria-[current=true]:before:bg-white"
    />
  ));
}
