type Tap = { target: EventTarget | null; clientX: number; clientY: number };
type TextField = HTMLInputElement | HTMLTextAreaElement;

/** Safari moves the cursor at an unknown moment after the tap, so it is put back a few times. */
const RETRIES_MS = [0, 50, 150, 350];

/**
 * Puts the cursor where the visitor tapped. iPhones and iPads only go to the start or end of a word,
 * which leaves no way to correct one letter or digit; all other devices do this by themselves.
 */
export function placeCaret({ target, clientX, clientY }: Tap) {
  // Only Safari on iPhones and iPads knows this property.
  if (!CSS.supports("-webkit-touch-callout", "none")) return;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return;
  // A date has no cursor. A tap on the label also arrives here, but from outside the field.
  const { left, right, top, bottom } = target.getBoundingClientRect();
  const isInside = clientX >= left && clientX <= right && clientY >= top && clientY <= bottom;
  if (target.selectionStart === null || !target.value || !isInside) return;

  const { value } = target;
  const offset = findOffset(target, clientX, clientY);
  const timers = RETRIES_MS.map((delay) =>
    setTimeout(() => {
      // Leave it alone once the visitor types or has selected a word.
      const { selectionStart: start, selectionEnd: end } = target;
      if (target.value === value && start === end && start !== offset) {
        target.setSelectionRange(offset, offset);
      }
    }, delay),
  );
  document.addEventListener("touchstart", () => timers.forEach(clearTimeout), { once: true });
}

/** Lays the text out once more in a hidden copy, because browsers do not tell where letters are in a field. */
function findOffset(field: TextField, clientX: number, clientY: number) {
  const isTextArea = field instanceof HTMLTextAreaElement;
  const style = getComputedStyle(field);
  const paddingLeft = parseFloat(style.paddingLeft);
  const copy = document.createElement("div");
  Object.assign(copy.style, {
    position: "absolute",
    top: "0",
    left: "0",
    visibility: "hidden",
    whiteSpace: isTextArea ? "pre-wrap" : "pre",
    overflowWrap: "break-word",
    width: `${field.clientWidth - paddingLeft - parseFloat(style.paddingRight)}px`,
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    letterSpacing: style.letterSpacing,
    lineHeight: style.lineHeight,
  });
  // The invisible last character marks the end of the text, also on an empty last line.
  copy.textContent = `${field.value}\u200b`;
  document.body.append(copy);

  const origin = copy.getBoundingClientRect();
  const box = field.getBoundingClientRect();
  const x = clientX - box.left - field.clientLeft - paddingLeft + field.scrollLeft + origin.left;
  const y = isTextArea
    ? clientY - box.top - field.clientTop - parseFloat(style.paddingTop) + field.scrollTop + origin.top
    : origin.top + 1;

  let best = { offset: field.value.length, distance: Infinity };
  const consider = (offset: number, edge: number, line: DOMRect) => {
    // The right line first, then the nearest letter on it.
    const lineDistance = Math.max(line.top - y, y - line.bottom, 0);
    const distance = lineDistance * 10_000 + Math.abs(edge - x);
    if (distance < best.distance) best = { offset, distance };
  };
  const range = document.createRange();
  const text = copy.firstChild!;
  // Whole letters, so the cursor never lands between a Vietnamese letter and its accent.
  for (const { index, segment } of new Intl.Segmenter().segment(copy.textContent)) {
    range.setStart(text, index);
    range.setEnd(text, index + segment.length);
    const letter = range.getBoundingClientRect();
    consider(index, letter.left, letter);
    if (index < field.value.length && segment !== "\n") {
      consider(index + segment.length, letter.right, letter);
    }
  }
  copy.remove();
  return Math.min(best.offset, field.value.length);
}
