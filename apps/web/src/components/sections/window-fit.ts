/** An open window is at least this wide, so its text stays readable on phones. */
const OPEN_WIDTH = 320;
/** Space kept between an open window and the edges of the screen. */
const EDGE = 20;
/** The corner at the bottom right where the chat and back-to-top buttons float. */
const BUTTONS = { width: 180, height: 156 };
/** An open window rises a little above its place. */
const LIFT = 24;

type Place = { left: number; top: number; width: number; height: number };
type Screen = { width: number; height: number };

/** How a window grows out of its place, and how far the page has to scroll to show all of it. */
export function fitWindow(place: Place, screen: Screen) {
  const width = Math.max(place.width, Math.min(OPEN_WIDTH, screen.width - 2 * EDGE));
  const grow = width / place.width;
  const centred = place.left - (width - place.width) / 2;
  const left = Math.max(EDGE, Math.min(centred, screen.width - EDGE - width));

  const top = place.top - LIFT;
  const isNearButtons = left + width > screen.width - BUTTONS.width;
  const above = top - EDGE;
  const below =
    top + place.height * grow - (screen.height - (isNearButtons ? BUTTONS.height : EDGE));

  return {
    grow,
    shift: left - place.left,
    lift: LIFT,
    // On a screen too short for the whole window, its top matters most.
    scroll: above < 0 ? above : Math.max(0, Math.min(above, below)),
  };
}
