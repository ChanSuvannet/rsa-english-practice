// The course outline beside a lesson: open or closed. The choice is kept on this device (the key has no
// "rsa-" prefix, so it is not synced), and a small script in the page head applies it before the first paint.
export const OUTLINE_KEY = "ui-outline";

export const outlineBootScript = `try{if(localStorage.getItem("${OUTLINE_KEY}")==="closed")document.documentElement.dataset.outline="closed"}catch(e){}`;

export function setOutlineClosed(closed: boolean) {
  if (closed) document.documentElement.dataset.outline = "closed";
  else delete document.documentElement.dataset.outline;
  try {
    if (closed) localStorage.setItem(OUTLINE_KEY, "closed");
    else localStorage.removeItem(OUTLINE_KEY);
  } catch { /* storage blocked: still works for this visit */ }
}
