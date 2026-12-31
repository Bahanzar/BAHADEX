/* Steam's notifications in the theme's card and corner. */
(function () {
"use strict";
if (window.__sdNotes) return;
window.__sdNotes = true;

const root = document.documentElement;
const MARGIN = 16;
const BOTTOM = 31;
const ACH = 5;

const KINDS = { 1: "dl", 5: "ach", 6: "warn", 8: "msg", 9: "msg", 17: "call", 62: "warn" };

function corner() {
  const v = (window.sdCssVar ? window.sdCssVar("--sd-note-pos") : getComputedStyle(root).getPropertyValue("--sd-note-pos")).trim();
  return /^(br|bl|tr|tl)$/.test(v) ? v : "br";
}

function notificationOf(node) {
  const k = Object.keys(node).find((x) => x.indexOf("__reactFiber") === 0);
  let f = k ? node[k] : null;
  for (let n = 0; f && n < 10; n++, f = f.return) {
    const p = f.memoizedProps;
    if (p && p.notification && typeof p.notification === "object") return { n: p.notification, index: Number(p.toastIndex) || 0 };
  }
  return null;
}
function isUnlock(n) {
  if (!n || n.eType !== ACH) return false;
  const d = n.data;
  try { if (d && typeof d.achieved === "function") return d.achieved() === true; } catch (e) {}
  return !!(d && Array.isArray(d.array) && d.array[5] === true);
}
function kindOf(popup, n) {
  if (KINDS[n.eType]) return KINDS[n.eType];
  if (popup.querySelector(".DesktopLowBattery")) return "warn";
  return popup.querySelector(".AvatarStatus") ? "friend" : "other";
}

function place(popup, c) {
  const W = window.SteamClient && SteamClient.Window;
  if (!W || typeof W.GetWindowDimensions !== "function") return Promise.resolve();
  const k = window.devicePixelRatio || 1;
  const t0 = Date.now();
  const raw = W.MoveTo;
  const move = (x, y, s) => raw.call(W, x, y, s);
  try { W.MoveTo = function () { return Promise.resolve(); }; } catch (e) {}
  let last = null, firstDone = null;
  const first = new Promise((r) => { firstDone = r; });
  function target(d) {
    const found = notificationOf(popup);
    const index = found ? found.index : 0;
    const sl = screen.availLeft || 0, st = screen.availTop || 0;
    const sw = screen.availWidth, sh = screen.availHeight;
    const m = MARGIN, stack = index * (d.height + 6);
    return {
      x: Math.round(c[1] === "l" ? sl + m : sl + sw - d.width - m),
      y: Math.round(c[0] === "t" ? st + m + stack : st + sh - d.height - BOTTOM - stack),
    };
  }
  let stepTries = 0;
  function step() {
    const cur = document.querySelector(".DesktopToastPopup");
    if (!cur || ++stepTries > 120) return;
    popup = cur;
    Promise.resolve(W.GetWindowDimensions()).then((d) => {
      if (!d || !(d.width > 0)) return;
      const to = target(d);
      if (Math.abs(d.x - to.x) <= 1 && Math.abs(d.y - to.y) <= 1) { last = to; return; }
      if (!last || Date.now() - t0 < 1200) { last = to; return move(to.x, to.y, k); }
      const from = last;
      last = to;
      return glide(move, from, to, k);
    }).catch(() => {}).then(() => {
      if (firstDone) { firstDone(); firstDone = null; }
      if (stepTries <= 120) setTimeout(step, Date.now() - t0 < 1200 ? 80 : 120);
    });
  }
  step();
  return first;
}

function glide(move, from, to, k) {
  const N = 12;
  let i = 0;
  return new Promise((done) => {
    (function frame() {
      i++;
      const e = 1 - Math.pow(1 - i / N, 3);
      try { move(Math.round(from.x + (to.x - from.x) * e), Math.round(from.y + (to.y - from.y) * e), k); } catch (x) {}
      if (i < N) setTimeout(frame, 16); else done();
    })();
  });
}

function run(popup) {
  if (popup.__sdNt) return;
  const found = notificationOf(popup);
  if (!found || isUnlock(found.n)) return;
  popup.__sdNt = true;
  const ms = parseFloat(getComputedStyle(popup).getPropertyValue("--toast-duration")) || Number(found.n.nToastDurationMS) || 5000;
  const c = corner();
  root.setAttribute("data-sd-nt-kind", kindOf(popup, found.n));
  root.setAttribute("data-sd-nt-corner", c);
  root.style.setProperty("--sd-nt-d", ms + "ms");
  root.classList.add("sd-nt-on");
  let started = false;
  const go = () => { if (!started) { started = true; root.classList.add("sd-nt-go"); } };
  place(popup, c).then(() => requestAnimationFrame(go));
  setTimeout(go, 150);
}

function look() {
  const p = document.querySelector(".DesktopToastPopup");
  if (p) run(p);
  return !!p;
}
if (!look()) {
  const mo = new MutationObserver(() => { if (look()) mo.disconnect(); });
  mo.observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(() => mo.disconnect(), 3000);
}
})();
