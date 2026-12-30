type Props = {
  brandName: string;
  isOffline: boolean;
  isLarge: boolean;
  /** Left out while there is no conversation to clear. */
  onStartOver?: () => void;
  onResize: () => void;
  onClose: () => void;
};

const ICONS = {
  startOver:
    "M17 10v5.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15.5v-11A1.5 1.5 0 0 1 4.5 3H10M8 12l.5-2.5L15.5 2.5l2 2L10.5 11.5z",
  shrink: "M17 3l-5.5 5.5M11.5 4v4.5H16M3 17l5.5-5.5M8.5 16v-4.5H4",
  enlarge: "M11.5 8.5L17 3M12.5 3H17v4.5M8.5 11.5L3 17M7.5 17H3v-4.5",
  close: "M4 4l12 12M16 4L4 16",
};

export function ChatHeader(props: Props) {
  const { brandName, isOffline, isLarge, onStartOver, onResize, onClose } = props;

  return (
    <div className="flex items-center gap-3 bg-accent py-2.5 pr-2 pl-4 text-on-accent">
      <Robot />
      <div>
        <h2 className="font-semibold">Trợ lý tư vấn {brandName}</h2>
        <p className="text-sm">{isOffline ? "Để lại số, mình liên hệ lại" : "Trả lời bằng AI"}</p>
      </div>
      <div className="ml-auto flex">
        {onStartOver && (
          <HeaderButton label="Cuộc trò chuyện mới" icon="startOver" onClick={onStartOver} />
        )}
        <HeaderButton
          label={isLarge ? "Thu nhỏ khung chat" : "Phóng to khung chat"}
          icon={isLarge ? "shrink" : "enlarge"}
          onClick={onResize}
        />
        <HeaderButton label="Đóng khung chat" icon="close" onClick={onClose} />
      </div>
    </div>
  );
}

type ButtonProps = { label: string; icon: keyof typeof ICONS; onClick: () => void };

function HeaderButton({ label, icon, onClick }: ButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-10 cursor-pointer place-items-center rounded-full hover:bg-black/10"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={ICONS[icon]} />
      </svg>
    </button>
  );
}

function Robot() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="18" cy="4.5" r="2" fill="currentColor" stroke="none" />
      <path d="M18 6v4M3 18v5M33 18v5" />
      <rect x="6.5" y="10" width="23" height="20" rx="7" />
      <path d="M12.5 19q1.75-3 3.5 0M20 19q1.75-3 3.5 0M15 24q3 2.5 6 0" />
    </svg>
  );
}
