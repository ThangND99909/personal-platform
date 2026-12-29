/** Lets any button on the page open the chat, which lives in the layout. */
export const OPEN_CHAT_EVENT = "hdmi:open-chat";

export const openChat = () => window.dispatchEvent(new Event(OPEN_CHAT_EVENT));
