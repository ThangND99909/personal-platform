type Props = { title: string; className?: string };

/** Custom HDMI lettering: arched counters echo the photo frames, the dot is a lens. */
export function Logo({ title, className }: Props) {
  return (
    <svg viewBox="0 0 306 100" role="img" aria-label={title} className={className}>
      <path
        fill="currentColor"
        d="M0 0H15V42H57V0H72V100H57V78a21 21 0 0 0-42 0V100H0ZM87 0H107a50 50 0 0 1 0 100H87ZM102 15V85H107a35 35 0 0 0 0-70ZM171 0H270V100H255V28.5a13.5 13.5 0 0 0-27 0V100H213V28.5a13.5 13.5 0 0 0-27 0V100H171ZM286 36H301V100H286Z"
      />
      <circle cx="293.5" cy="12" r="12" className="fill-accent" />
    </svg>
  );
}
