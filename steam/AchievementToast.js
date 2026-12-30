/* The achievement notification. */
(function () {
"use strict";
if (window.__sdAchToast) return;
window.__sdAchToast = true;

const root = document.documentElement;
const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
const lang = (function () {
  try {
    const q = new URLSearchParams(O.location.search).get("LANGUAGE");
    if (q) return q;
    const l = O.LocalizationManager && O.LocalizationManager.m_rgLocalesToUse;
    if (Array.isArray(l) && l[0]) return l[0];
  } catch (e) {}
  return root.lang || navigator.language || "";
})();
const TR = /^(turkish|tr)/i.test(lang);
const NUM = TR ? "tr-TR" : "en-US";
const T = TR
  ? { unlocked: "Başarım açıldı", rate: (p) => "%" + p }
  : { unlocked: "Achievement unlocked", rate: (p) => p + "%" };
const ACH = 5;
const MARGIN = 24;

const DURATION = 9000;
const POPUP_ANY = ".DesktopToastPopup, .GamepadToastPopup";
const MOVED = ["left", "right", "top", "bottom", "transform", "padding"];
let toastTop = false;
let notesCorner = "br";
let scanOverlay = null;

const BIG_PICTURE = /Big.{1,2}Picture|Geniş Ekran Modu|televisiotila|Голям екран|Nagy Kép|الصورة الكبيرة|Gambar Besar|大屏幕模式/;
if ((document.title === "Steam" || BIG_PICTURE.test(document.title)) && !document.querySelector(POPUP_ANY)) {
  try {
    O.__sdAtDuration = DURATION;
    O.__sdAtOnShowToast = (settings, n) => {
      try {
        const d = O.__sdAtDuration;
        if (d > 0 && n && n.eType === ACH) {
          if (settings) settings.toastDurationMS = d;
          n.nToastDurationMS = d;
        } else if (d === 0 && n && n.eType === ACH && settings && settings.toastDurationMS === DURATION) {
          settings.toastDurationMS = 0;
        }
      } catch (e) {}
      try { if (typeof scanOverlay === "function") scanOverlay(); } catch (e) {}
      try { if (n) centreOverlayToasts(!!readAchievement(n)); } catch (e) {}
    };
  } catch (e) {}
  (function wrap() {
    let ns = null;
    try { ns = O.NotificationStore; } catch (e) { ns = null; }
    if (!ns || typeof ns.BShowToast !== "function" || ns.BShowToast.__sdAt) return;
    const raw = ns.BShowToast;
    const fn = function (settings, n) {
      try { if (O.__sdAtOnShowToast) O.__sdAtOnShowToast(settings, n); } catch (e) {}
      return raw.apply(this, arguments);
    };
    fn.__sdAt = true;
    try { ns.BShowToast = fn; } catch (e) {}
  })();
  gamepadOverlay();
  document.addEventListener("sd-setting", (e) => {
    const s = e.detail || {};
    if (s.name === "Achievement Notification") {
      toastTop = s.value === "Top Center";
      try { O.__sdAtDuration = s.value === "Steam" ? 0 : DURATION; } catch (x) {}
    } else if (s.name === "Notifications") {
      notesCorner = { "Bottom Right": "br", "Bottom Left": "bl", "Top Right": "tr", "Top Left": "tl" }[s.value] || "";
    }
  });
  return;
}

function viewOf(doc) {
  const el = doc.querySelector(".GamepadToastPlaceholder");
  if (!el) return null;
  const k = Object.keys(el).find((x) => x.indexOf("__reactFiber") === 0);
  let f = k ? el[k] : null;
  for (let i = 0; f && i < 10; i++, f = f.return) {
    for (let h = f.memoizedState, j = 0; h && j < 30; h = h.next, j++) {
      const m = h.memoizedState;
      const cand = m && typeof m.GetRenderElement === "function" ? m
        : m && m.current && typeof m.current.GetRenderElement === "function" ? m.current
        : Array.isArray(m) && m[0] && typeof m[0].GetRenderElement === "function" ? m[0]
        : null;
      if (cand) return cand;
    }
  }
  return null;
}
function overlayDocs() {
  const out = [];
  const seen = new Set();
  const add = (d) => {
    try {
      if (d && !seen.has(d) && d.querySelector(".GamepadToastPlaceholder")) { seen.add(d); out.push(d); }
    } catch (e) {}
  };
  add(document);
  try {
    O.g_PopupManager.m_mapPopups.forEach((p) => {
      if (p && p.m_popup && p.m_popup.document) add(p.m_popup.document);
    });
  } catch (e) {}
  return out;
}

function centreOverlayToasts(ach) {
  overlayDocs().forEach((d) => {
    const el = d.querySelector(".GamepadToastPlaceholder");
    if (!el) return;
    MOVED.forEach((k) => el.style.removeProperty(k));
    const set = (k, v) => el.style.setProperty(k, v, "important");
    if (ach) {
      set("left", "50%");
      set("right", "auto");
      set("transform", "translateX(-50%)");
      set("padding", "20px 10px");
      set(toastTop ? "top" : "bottom", MARGIN + "px");
      set(toastTop ? "bottom" : "top", "auto");
    } else if (notesCorner) {
      set(notesCorner[1] === "l" ? "left" : "right", "16px");
      set(notesCorner[1] === "l" ? "right" : "left", "auto");
      set(notesCorner[0] === "t" ? "top" : "bottom", "16px");
      set(notesCorner[0] === "t" ? "bottom" : "top", "auto");
    }
  });
}

function gamepadOverlay() {
  const linkDocs = () => {
    const out = [document];
    try {
      O.g_PopupManager.m_mapPopups.forEach((p) => {
        const d = p && p.m_popup && p.m_popup.document;
        if (d && d !== document && (d.title === "Steam" || BIG_PICTURE.test(d.title))) out.push(d);
      });
    } catch (e) {}
    return out;
  };
  const base = () => {
    for (const d of linkDocs()) {
      const l = d.querySelector('link[href*="/config/accent/"]') || d.querySelector('link[href*="/themes/"][href$=".css"]');
      if (!l) continue;
      const h = l.href;
      return h.indexOf("/config/accent/") > 0 ? h.split("config/accent/")[0] : h.split("themes/")[0];
    }
    return "";
  };
  let code = null;
  function install(vdoc) {
    const b = base();
    if (!b || !vdoc.head) return;
    vdoc.__sdAtInstalled = true;
    ready.then(() => installNow(vdoc, b));
  }
  function installNow(vdoc, b) {
    const seenHref = new Set();
    const css = [];
    for (const d of linkDocs()) {
      [...d.querySelectorAll("link[href]")].map((l) => l.href)
        .filter((h) => h.indexOf(b) === 0 && (/\/themes\/\w+\.css$/.test(h) || h.indexOf("/config/accent/") > 0 || h.indexOf("/config/font/") > 0))
        .forEach((h) => { if (!seenHref.has(h)) { seenHref.add(h); css.push(h); } });
    }
    css.push(b + "config/AchievementToast" + (toastTop ? "Top" : "Bottom") + ".css");
    if (notesCorner) css.push(b + "steam/Notifications.css");
    vdoc.documentElement.setAttribute("data-sd-bp-toast", "1");
    vdoc.documentElement.setAttribute("data-sd-notes", notesCorner ? "on" : "off");
    if (notesCorner) vdoc.documentElement.setAttribute("data-sd-nt-corner", notesCorner);
    css.forEach((h) => { const l = vdoc.createElement("link"); l.rel = "stylesheet"; l.href = h; vdoc.head.append(l); });
    const run = (t) => { try { vdoc.defaultView.eval(t); } catch (e) {} };
    if (code) run(code);
    else fetch(b + "steam/AchievementToast.js", { signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined }).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); }).then((t) => { code = t; run(t); }).catch(() => { vdoc.__sdAtInstalled = false; });
  }
  const CORNERS = { "Bottom Right": "br", "Bottom Left": "bl", "Top Right": "tr", "Top Left": "tl" };
  let ready = Promise.resolve();
  try {
    const M = window.Millennium;
    if (M && typeof M.callServerMethod === "function") {
      ready = Promise.resolve(M.callServerMethod("core", "Core_GetBackendConfig")).then((r) => {
        const o = typeof r === "string" ? JSON.parse(r) : r;
        const t = o && o.themes, c = t && t.conditions && t.conditions[t.activeTheme];
        if (!c) return;
        toastTop = c["Achievement Notification"] === "Top Center";
        if ("Notifications" in c) notesCorner = CORNERS[c["Notifications"]] || "";
      }).catch(() => {});
    }
  } catch (e) {}
  function scan() {
    overlayDocs().forEach((doc) => {
      try {
        const v = viewOf(doc);
        const el = v && v.GetRenderElement();
        const vdoc = el && el.ownerDocument;
        if (vdoc && !vdoc.__sdAtInstalled && vdoc.defaultView && !vdoc.defaultView.__sdAchToast) install(vdoc);
      } catch (e) {}
    });
  }
  scanOverlay = scan;
  try { O.__sdAtHostWin = window; } catch (e) {}
  scan();
  /* Not skipped when hidden: this window is hidden while a game or Big Picture runs */
  setInterval(() => {
    try {
      if (O.__sdAtHostWin && !O.__sdAtHostWin.closed && O.__sdAtHostWin !== window) return;
      O.__sdAtHostWin = window;
    } catch (e) {}
    scan();
  }, 2000);
}

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

function pos() {
  const v = getComputedStyle(root).getPropertyValue("--sd-toast-pos").trim();
  return v === "top" ? "top" : "bottom";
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
function field(d, getter, i) {
  try { if (d && typeof d[getter] === "function") return d[getter](); } catch (e) {}
  return d && Array.isArray(d.array) ? d.array[i] : undefined;
}
function readAchievement(n) {
  if (!n || n.eType !== ACH) return null;
  const d = n.data;
  const a = {
    appid: Number(field(d, "appid", 1)) || 0,
    name: String(field(d, "name", 2) || ""),
    desc: String(field(d, "description", 3) || ""),
    icon: String(field(d, "image_url", 4) || ""),
    achieved: field(d, "achieved", 5) === true,
    pct: Number(field(d, "global_achieved_pct", 10)) || 0,
  };
  return a.achieved && a.name ? a : null;
}

function tierOf(p) {
  if (!(p > 0)) return "b0";
  return p < 10 ? "b1" : p < 25 ? "b2" : p < 50 ? "b3" : "b4";
}
function rateText(p) {
  if (!(p > 0)) return "";
  if (p < 0.1) return "<" + T.rate((0.1).toLocaleString(NUM));
  return T.rate(p.toLocaleString(NUM, { maximumFractionDigits: p < 10 ? 1 : 0 }));
}
function gameName(appid) {
  try { const o = O.appStore.GetAppOverviewByAppID(appid); return (o && o.display_name) || ""; } catch (e) { return ""; }
}

const TROPHY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 3h10v2h3a1 1 0 0 1 1 1v2a5 5 0 0 1-4.6 5A5.01 5.01 0 0 1 13 15.9V18h3v2H8v-2h3v-2.1A5.01 5.01 0 0 1 7.6 13 5 5 0 0 1 3 8V6a1 1 0 0 1 1-1h3V3zm10 4v3.9A3 3 0 0 0 19 8V7h-2zM5 7v1a3 3 0 0 0 2 2.9V7H5z"/></svg>';

function build(a) {
  const box = el("div", "sd-at is-" + tierOf(a.pct));
  box.id = "sd-at";
  const one = el("div", "sd-at-card is-one");
  const i1 = el("div", "sd-at-ico");
  i1.innerHTML = TROPHY;
  const t1 = el("div", "sd-at-txt");
  const game = gameName(a.appid);
  const rate = rateText(a.pct);
  t1.append(el("b", "", T.unlocked), el("small", "", [game, rate].filter(Boolean).join(" · ")));
  one.append(i1, t1);
  const two = el("div", "sd-at-card is-two");
  const i2 = el("div", "sd-at-ico");
  if (a.icon) { const im = el("img"); im.src = a.icon; im.alt = ""; i2.append(im); } else i2.innerHTML = TROPHY;
  const t2 = el("div", "sd-at-txt");
  t2.append(el("b", "", a.name), el("small", "", a.desc));
  two.append(t2, i2);
  const fly = el("div", "sd-at-ico sd-at-fly");
  const fa = el("div", "sd-at-fly-a");
  fa.innerHTML = TROPHY;
  let fb;
  if (a.icon) { fb = el("img", "sd-at-fly-b"); fb.src = a.icon; fb.alt = ""; }
  else { fb = el("div", "sd-at-fly-b"); fb.innerHTML = TROPHY; }
  fly.append(fa, fb);
  box.append(one, two, fly);
  return box;
}

function place(popup) {
  const W = window.SteamClient && SteamClient.Window;
  if (!W || typeof W.GetWindowDimensions !== "function") return Promise.resolve();
  const k = window.devicePixelRatio || 1;
  const t0 = Date.now();
  const raw = W.MoveTo;
  const move = (x, y, s) => raw.call(W, x, y, s);
  try { W.MoveTo = function () { return Promise.resolve(); }; } catch (e) {}
  let last = null, firstDone = null;
  const first = new Promise((r) => { firstDone = r; });
  const toastPos = pos();
  function target(d) {
    const found = notificationOf(popup);
    const index = found ? found.index : 0;
    const sl = screen.availLeft || 0, st = screen.availTop || 0;
    const sw = screen.availWidth, sh = screen.availHeight;
    const gap = MARGIN + index * (d.height + 8);
    return {
      x: Math.round(sl + (sw - d.width) / 2),
      y: Math.round(toastPos === "top" ? st + gap : st + sh - d.height - gap),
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

const POPUP = ".DesktopToastPopup, .GamepadToastPopup";
const LASTING = root.getAttribute("data-sd-bp-toast") === "1" || /^notificationtoasts(_uid\d+)?$/.test(document.title || "");
let shown = null;

function clear() {
  const old = document.getElementById("sd-at");
  if (old) old.remove();
  root.classList.remove("sd-at-on", "sd-nt-on", "sd-nt-go");
  shown = null;
}

const OTHER_KINDS = { 1: "dl", 5: "ach", 6: "warn", 8: "msg", 9: "msg", 17: "call", 62: "warn" };
function other(popup, n) {
  if (root.getAttribute("data-sd-notes") === "off") return;
  shown = n;
  const kind = OTHER_KINDS[n.eType] || (popup.querySelector(".AvatarStatus") ? "friend" : "other");
  const ms = parseFloat(getComputedStyle(popup).getPropertyValue("--toast-duration")) || Number(n.nToastDurationMS) || 5000;
  root.classList.remove("sd-nt-on", "sd-nt-go");
  void root.offsetWidth;
  root.setAttribute("data-sd-nt-kind", kind);
  root.style.setProperty("--sd-nt-d", ms + "ms");
  root.classList.add("sd-nt-on");
  requestAnimationFrame(() => root.classList.add("sd-nt-go"));
}

function run(popup) {
  const found = notificationOf(popup);
  if (LASTING) {
    if (found && found.n === shown) return;
    clear();
  } else if (popup.__sdAt) return;
  const a = found && readAchievement(found.n);
  if (!a) { if (LASTING && found) other(popup, found.n); return; }
  popup.__sdAt = true;
  shown = found.n;
  const ms = parseFloat(getComputedStyle(popup).getPropertyValue("--toast-duration")) || Number(found.n.nToastDurationMS) || 5000;
  const box = build(a);
  root.classList.add("sd-at-on");
  document.body.append(box);
  const t0 = performance.now();
  let started = false;
  const go = () => {
    if (started) return;
    started = true;
    const waited = performance.now() - t0;
    box.style.setProperty("--d", Math.max(2500, ms - 250 - waited) + "ms");
    box.classList.add("is-go");
  };
  const placed = popup.classList.contains("GamepadToastPopup") ? Promise.resolve() : place(popup);
  Promise.all([placed, decoded(box), fontsReady()]).then(smooth).then(go, go);
  setTimeout(go, READY_MAX);
}

const READY_MAX = 700;
const SMOOTH_FRAMES = 3;
function decoded(box) {
  return Promise.all([...box.querySelectorAll("img")].map((im) =>
    (typeof im.decode === "function" ? im.decode() : Promise.resolve()).catch(() => {})));
}
function fontsReady() {
  try { return document.fonts && document.fonts.ready ? document.fonts.ready.catch(() => {}) : Promise.resolve(); } catch (e) { return Promise.resolve(); }
}
function smooth() {
  return new Promise((done) => {
    let last = 0, best = Infinity, run = 0;
    const tEnd = performance.now() + READY_MAX + 50;
    (function frame(ts) {
      if (ts && ts > tEnd) return done();
      if (last) {
        const dt = ts - last;
        if (dt < best) best = dt;
        run = dt <= Math.max(20, best * 1.5) ? run + 1 : 0;
        if (run >= SMOOTH_FRAMES) return done();
      }
      last = ts;
      requestAnimationFrame(frame);
    })(0);
  });
}

function look() {
  const p = document.querySelector(POPUP);
  if (p) run(p);
  else if (LASTING && shown) clear();
  return !!p;
}
if (LASTING) {
  let queued = false;
  const mo = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; look(); });
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
  look();
} else if (!look()) {
  const mo = new MutationObserver(() => { if (look()) mo.disconnect(); });
  mo.observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(() => mo.disconnect(), 3000);
}
})();
