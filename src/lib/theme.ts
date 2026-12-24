// The saved light / dark choice. This file must stay usable on the server (no "use client" line): the page
// head needs the text of the script.
export const THEME_KEY = "rsa-theme";

/** Inline script for <head>: apply a saved theme before the page is painted. */
export const themeBootScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
