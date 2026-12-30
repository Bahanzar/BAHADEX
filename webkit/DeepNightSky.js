/* Deep Night: one sky across the Steam window and its web pages. */
(function () {
  "use strict";
  if (window.__sdDnSky) return;
  window.__sdDnSky = true;

  // Steam keeps only the last listener, so all scripts share this one
  function sdBus() {
    if (window.__sdBV) return window.__sdBV;
    const bv = window.SteamClient && window.SteamClient.BrowserView;
    if (!bv || typeof bv.PostMessageToParent !== "function" || typeof bv.RegisterForMessageFromParent !== "function") return null;
    const subs = new Set();
    try {
      bv.RegisterForMessageFromParent((msg, raw) => subs.forEach((f) => { try { f(msg, raw); } catch (e) {} }));
    } catch (e) { return null; }
    return (window.__sdBV = { on(f) { subs.add(f); return () => subs.delete(f); }, post(m, d) { bv.PostMessageToParent(m, d); } });
  }

  const root = document.documentElement;
  const IMG_W = 1920, IMG_H = 1080;
  const deepNight = () => !!document.querySelector('link[href*="/themes/DeepNight.css"]');
  let seq = 0, cur = "", last = "", on = false, vals = null;

  function put() {
    on = true;
    if (vals) ["--sd-sky-size", "--sd-sky-pos", "--sd-sky-top"].forEach((v, i) => root.style.setProperty(v, vals[i]));
    root.classList.add("sd-sky");
  }
  let put2 = 20;
  new MutationObserver(() => {
    if (on && put2 > 0 && (!root.classList.contains("sd-sky") || (vals && !root.style.getPropertyValue("--sd-sky-size")))) { put2--; put(); }
  }).observe(root, { attributes: true, attributeFilter: ["class", "style"] });

  function clear() {
    on = false; vals = null; last = "";
    if (!root.classList.contains("sd-sky")) return;
    root.classList.remove("sd-sky");
    ["--sd-sky-size", "--sd-sky-pos", "--sd-sky-top"].forEach((v) => root.style.removeProperty(v));
  }
  function apply(g) {
    const k = (Number(g.dpr) || 1) / (window.devicePixelRatio || 1);
    const W = g.W * k, H = g.H * k, x = g.x * k, y = g.y * k;
    if (!(W > 0 && H > 0)) return clear();
    const s = Math.max(W / IMG_W, H / IMG_H);
    const sw = IMG_W * s, sh = IMG_H * s;
    const px = (W - sw) / 2 - x, py = (H - sh) / 2 - y;
    vals = [sw.toFixed(1) + "px " + sh.toFixed(1) + "px", px.toFixed(1) + "px " + py.toFixed(1) + "px", px.toFixed(1) + "px " + (-y).toFixed(1) + "px"];
    const key = vals.join("|");
    if (key === last) return;
    last = key;
    put();
  }
  function ask() {
    if (!deepNight()) return clear();
    const bus = sdBus();
    if (!bus) return again();
    const reqId = (cur = "dn" + (++seq) + "-" + Date.now());
    let off = null;
    const t = setTimeout(() => { if (off) off(); if (!last) again(); }, 3000);
    off = bus.on((msg, raw) => {
      if (msg !== "sd-sf-res") return;
      let p = null;
      try { p = JSON.parse(raw); } catch (e) { return; }
      if (!p || p.reqId !== reqId) return;
      clearTimeout(t); off();
      if (p.ok && p.geo && reqId === cur) apply(p.geo);
    });
    try { bus.post("sd-sf-req", JSON.stringify({ reqId, op: "geo" })); } catch (e) { clearTimeout(t); off(); }
  }
  let left = 100, retry = 0;
  function again() {
    if (!retry && left-- > 0) retry = setTimeout(() => { retry = 0; ask(); }, 100);
  }
  setTimeout(() => { if (deepNight()) put(); }, 1500);
  let raf = 0;
  const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; ask(); }); };
  window.addEventListener("resize", later, { passive: true });
  document.addEventListener("sd-theme", later);
  window.addEventListener("load", later, { once: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ask, { once: true });
  else ask();
})();
