import { useId } from "react";

// 16px or larger keeps iPhones from zooming in, also inside the chat, where the text is smaller.
const CONTROL =
  "min-h-12 w-full rounded-lg border-[1.5px] border-line bg-transparent px-3.5 py-2 text-base placeholder:text-ink-soft placeholder:opacity-100 aria-[invalid=true]:border-current";

type Props = {
  label: string;
  error?: string;
  children: (props: {
    id: string;
    className: string;
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
  }) => React.ReactNode;
};

/** Label, control and error message, wired together for screen readers. */
export function Field({ label, error, children }: Props) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {children({
        id,
        className: CONTROL,
        ...(error && { "aria-invalid": true, "aria-describedby": errorId }),
      })}
      {error && (
        <p id={errorId} className="text-sm font-medium">
          {error}
        </p>
      )}
    </div>
  );
}
