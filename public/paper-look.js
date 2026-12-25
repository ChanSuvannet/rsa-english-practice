// Shared behaviour of every practice paper (public/papers/*.html). Loaded in the head, before the page is painted.
// The questions, answers and saved progress stay inside each paper: this file only changes how it looks and moves.
(function () {
  var root = document.documentElement;
  // The light or dark choice made on the site (src/lib/theme.ts uses the same key).
  try { var t = localStorage.getItem("rsa-theme"); if (t === "light" || t === "dark") root.dataset.theme = t; } catch (e) { /* storage blocked */ }

  function make(tag, props, parent) { var el = Object.assign(document.createElement(tag), props); if (parent) parent.appendChild(el); return el; }
  // The same as src/lib/theme.ts: change the theme (the new colours open as a circle), and colour the phone's browser bar.
  function calm() { return matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function paintBar() {
    var meta = document.querySelector('meta[name="theme-color"]') || make("meta", { name: "theme-color" }, document.head);
    meta.content = getComputedStyle(root).getPropertyValue("--sheet").trim();
  }
  function change(theme, button, done) {
    var apply = function () { root.dataset.theme = theme; done(); };
    if (!button || !document.startViewTransition || calm()) return apply();
    var b = button.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    root.style.setProperty("--from-x", x + "px");
    root.style.setProperty("--from-y", y + "px");
    root.style.setProperty("--reach", Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + "px");
    root.dataset.switching = "";
    var t = document.startViewTransition(apply);
    t.ready.catch(function () { /* the browser skipped the animation: the theme has changed anyway */ });
    t.finished.finally(function () { delete root.dataset.switching; });
  }
  function dark() { return root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; }

  document.addEventListener("DOMContentLoaded", function () {
    var phone = matchMedia("(max-width: 1000px)"), small = matchMedia("(max-width: 620px)");
    var $ = function (id) { return document.getElementById(id); };
    var aside = $("aside"), sheet = aside.querySelector(".sheet"), toggle = $("sheetToggle"), bar = document.querySelector(".bar");

    // Top line: site name, back to this paper's folder, light or dark
    var name = location.pathname.split("/").pop(), year = /^(\d{4})-day-/.exec(name);
    var past = /^past-paper/.test(name), folder = past ? "past-papers" : year ? year[1] : "2026";
    var back = document.querySelector(".home-link");
    back.href = "/practice/" + folder;
    back.textContent = "← " + (past ? "Real past papers" : folder + " practice papers");
    var top = make("div", { className: "look-top" });
    back.parentNode.insertBefore(top, back);
    make("a", { className: "look-brand", href: "/", innerHTML: '<i aria-hidden="true">Aa</i><span>RSA <b>English</b></span>' }, top);
    top.appendChild(back);
    var theme = make("button", { type: "button", className: "look-theme" }, top);
    theme.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><mask id="look-bite"><rect width="24" height="24" fill="#fff"/><circle class="look-bite" cx="14.4" cy="9.8" r="4.2"/></mask><circle class="look-disc" cx="12" cy="12" r="5" fill="currentColor" mask="url(#look-bite)"/><path class="look-rays" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
    var paintTheme = function () { theme.title = "Switch to " + (dark() ? "light" : "dark") + " mode"; theme.setAttribute("aria-label", theme.title); paintBar(); };
    theme.onclick = function () {
      var next = dark() ? "light" : "dark";
      try { localStorage.setItem("rsa-theme", next); } catch (e) { /* switch for this visit only */ }
      change(next, theme, paintTheme);
    };
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", paintTheme);
    addEventListener("storage", function (e) { if (e.key === "rsa-theme" && (e.newValue === "light" || e.newValue === "dark")) change(e.newValue, null, paintTheme); });
    paintTheme();

    // A line under the bar that fills with the answers
    var line = make("i", {}, make("span", { className: "look-line" }, bar));
    var count = $("count");
    var paintLine = function () { line.style.width = (parseInt(count.textContent, 10) || 0) + "%"; };
    new MutationObserver(paintLine).observe(count, { childList: true, characterData: true, subtree: true });
    paintLine();

    // Answer sheet: close it, jump to an empty question, and (on phones) the timer buttons
    var close = function () { if (phone.matches) aside.classList.add("closed"); };
    make("button", { type: "button", className: "look-close", textContent: "✕", onclick: close }, sheet).setAttribute("aria-label", "Close the answer sheet");
    sheet.addEventListener("click", function (e) { if (e.target.closest(".cell")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    var tools = make("div", { className: "look-tools" }, sheet);
    make("button", {
      type: "button", id: "nextEmpty", className: "btn", textContent: "Next empty question →",
      onclick: function () {
        var empty = Array.prototype.filter.call(document.querySelectorAll(".q"), function (q) { return !q.querySelector(".opt.sel"); });
        var next = empty.find(function (q) { return q.getBoundingClientRect().top > 110; }) || empty[0];
        if (next) { close(); next.scrollIntoView({ block: "start" }); }
      },
    }, tools);

    var start = $("startBtn"), reset = $("resetBtn"), submit = $("submitBtn"), words = submit.textContent, sheetWords = toggle.textContent;
    var place = function () {
      var s = small.matches;
      if (s) tools.append(start, reset); else count.before(start, reset);
      toggle.textContent = s ? "Sheet" : sheetWords;
      if (!submit.dataset.armed) submit.textContent = s ? "Submit" : words;
    };
    small.addEventListener("change", place);
    place();
  });
})();
