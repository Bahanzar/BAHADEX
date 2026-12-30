/* Store game page, built from Steam's own page. */
(function () {
"use strict";
if (window.__sdStoreModern) return;
window.__sdStoreModern = true;

const root = document.documentElement;
const TR = /^tr/i.test(root.lang || "");
const L = (en, tr) => (TR ? tr : en);
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeHref = (u) => { const s = String(u || "").trim(); return /^(?:https?:\/\/|\/(?!\/))/i.test(s) ? s : ""; };
const num = (s) => {
  const m = String(s || "").match(/\d[\d.,]*\d|\d/);
  if (!m) return 0;
  let r = m[0];
  if (r.includes(",") && r.includes(".")) {
    r = r.lastIndexOf(",") > r.lastIndexOf(".") ? r.replace(/\./g, "").replace(",", ".") : r.replace(/,/g, "");
  } else if (r.includes(",")) {
    r = /,\d{1,2}$/.test(r) ? r.replace(",", ".") : r.replace(/,/g, "");
  }
  return parseFloat(r) || 0;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitFor = async (fn, ms) => {
  const end = Date.now() + ms;
  for (;;) {
    const v = fn();
    if (v) return v;
    if (Date.now() > end) return null;
    await sleep(120);
  }
};
const icon = (paths, cls) => '<svg class="' + (cls || "sd-sm-ic") + '" viewBox="0 0 24 24" aria-hidden="true">' +
  paths.split("|").map((d) => '<path d="' + d + '"></path>').join("") + "</svg>";
const ARROW_OUT = "M7 17L17 7|M9 7h8v8";

const isOn = () => getComputedStyle(root).getPropertyValue("--sd-store-layout").trim() === "modern";

function header() {
  const top = $(".apphub_HeaderStandardTop");
  const name = $("#appHubAppName");
  if (!top || !name) throw new Error("header");
  const actions = el("div", "sd-sm-actions");
  const queue = $("#queueActionsCtn");
  if (queue) actions.appendChild(queue);
  const qlink = queue && $('a[href*="/explore"]', queue);
  if (qlink) qlink.classList.add("sd-sm-hide");
  const hub = $(".apphub_OtherSiteInfo", top);
  if (hub) actions.appendChild(hub);
  actions.classList.add("sd-sm-more-wait");
  top.appendChild(actions);
  top.classList.add("sd-sm-head");
  const nextQ = $("#nextInDiscoveryQueue");
  if (nextQ) { nextQ.classList.add("sd-sm-nextq"); root.classList.add("sd-sm-has-nextq"); }
  const queueBox = $(".sd-qk") || nextQ;
  if (queueBox) top.appendChild(queueBox);
  try { moreMenu(actions, queue); } catch (e) {}
}

function placeMenu() {
  const actions = $(".sd-sm-actions");
  if (!actions) return;
  try {
    const left = $("#game_highlights > .leftcol");
    if (!left) return;
    let row = $(".sd-sm-mediabar", left);
    if (!row) {
      row = el("div", "sd-sm-mediabar");
      left.insertBefore(row, left.querySelector(".sd-sm-after") || null);
    }
    let grow = $(".sd-sm-grow", row);
    if (!grow) { grow = el("span", "sd-sm-grow"); row.appendChild(grow); }
    const pos = $(".sd-sm-pos", row);
    if (pos) row.insertBefore(pos, grow);
    row.appendChild(actions);
    actions.classList.add("sd-sm-actions-media");
  } catch (e) {}
  finally { actions.classList.remove("sd-sm-more-wait"); }
}
const CHEVRON_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
const MORE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2"></circle><circle cx="12" cy="12" r="2"></circle><circle cx="19" cy="12" r="2"></circle></svg>';
const M_ICO = {
  list: "M8 6h12|M8 12h12|M8 18h12|M4 6h.01|M4 12h.01|M4 18h.01",
  doc: "M7 3h7l5 5v13H7z|M14 3v5h5|M10 13h6|M10 17h6",
  trash: "M4.8 6.7h14.4M8.8 6.7l.8-2.2a1.4 1.4 0 0 1 1.3-.9h2.2a1.4 1.4 0 0 1 1.3.9l.8 2.2M6.5 6.7l.7 11.3a2.5 2.5 0 0 0 2.5 2.3h4.6a2.5 2.5 0 0 0 2.5-2.3l.7-11.3M10.3 10.7l.3 5.5M13.7 10.7l-.3 5.5",
  bell: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z|M10 21h4",
  eyeOff: "M2.8 12C4.9 8 8.2 6 12 6s7.1 2 9.2 6c-2.1 4-5.4 6-9.2 6s-7.1-2-9.2-6z|M14.7 12a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 0 1 5.4 0z|M4.6 19.4L19.4 4.6",
  hub: "M9 6a3 3 0 1 0 0 6a3 3 0 0 0 0-6z|M3.5 19a5.5 5.5 0 0 1 11 0|M15.5 6.5a2.8 2.8 0 0 1 0 5.4|M17 14a4.8 4.8 0 0 1 3.5 5",
  dl: "M12 4v11|M7.5 11.5L12 16l4.5-4.5|M5 20h14",
  plus: "M12 5v14|M5 12h14",
  trophy: "M7.7 4.2h8.6v4.7a4.3 4.3 0 0 1-8.6 0z|M7.7 6H5.1a2.8 2.8 0 0 0 3.2 4.3M16.3 6h2.6a2.8 2.8 0 0 1-3.2 4.3M12 13.2v3.3M8.6 19.8a3.4 3.4 0 0 1 6.8 0z",
  shop: "M6 8h12l-1 12H7z|M9 8V6a3 3 0 0 1 6 0v2",
  tag: "M4 11V5a1 1 0 0 1 1-1h6l9 9-7 7-9-9z|M8.5 8.5h.01",
  db: "M5 7c0 1.7 3.1 3 7 3s7-1.3 7-3-3.1-3-7-3-7 1.3-7 3z|M5 7v10c0 1.7 3.1 3 7 3s7-1.3 7-3V7|M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3",
};
const mSvg = (d) => '<span class="sd-sm-mico"><svg viewBox="0 0 24 24" aria-hidden="true">' +
  d.split("|").map((x) => '<path d="' + x + '"></path>').join("") + "</svg></span>";

function moreMenu(actions, queue) {
  const follow = $("#queueBtnFollow");
  const ignore = $(".queue_btn_ignore");
  const ignoreMenu = $("#queue_btn_ignore_menu");
  const demo = $(".game_area_purchase_game.demo_above_purchase");
  const demoDl = demo && $("#demoGameBtn a", demo);
  const demoAdd = demo && $(".btn_packageinfo [onclick]", demo);
  const hubBox = $(".apphub_OtherSiteInfo", actions);
  const hubLink = hubBox && $("a", hubBox);
  const shown = (box) => (box ? $$("button", box).find((b) => b.style.display !== "none") : null);
  const active = (box) => { const a = box && $(".queue_btn_active", box); return !!a && a.style.display !== "none"; };
  const wrap = el("div", "sd-sm-more");
  const btn = el("button", "sd-sm-morebtn", MORE_ICON);
  btn.type = "button";
  btn.setAttribute("aria-haspopup", "menu");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-label", L("More", "Diğer"));
  const menu = el("div", "sd-sm-menu");
  menu.setAttribute("role", "menu");
  menu.hidden = true;
  const checks = [];
  const colRight = el("div", "sd-sm-mcol sd-sm-mright");
  const head = (text) => colRight.appendChild(el("div", "sd-sm-mhead", esc(text)));
  const item = (label, sub, run, ico, isOn, cls) => {
    const b = el("button", "sd-sm-mitem" + (isOn ? " check" : "") + (cls ? " " + cls : ""));
    b.type = "button";
    b.setAttribute("role", isOn ? "menuitemcheckbox" : "menuitem");
    b.innerHTML = (ico ? mSvg(ico) : "") +
      '<span class="sd-sm-mtx"><b>' + esc(label) + "</b>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</span>" +
      (isOn ? '<span class="sd-sm-msw" aria-hidden="true"></span>' : "");
    b.addEventListener("click", (e) => { e.stopPropagation(); run(); setTimeout(sync, 350); setTimeout(sync, 1200); });
    if (isOn) checks.push([b, isOn]);
    colRight.appendChild(b);
  };
  const wlAdd = $("#add_to_wishlist_area"), wlOn = $("#add_to_wishlist_area_success");
  const wlDrop = $("#wishlistDropDown");
  const wlMenu = wlDrop && $(".queue_menu_flyout_content", wlDrop);
  const onWl = () => !!wlOn && getComputedStyle(wlOn).display !== "none";
  let wlSec = null;
  if (wlMenu) {
    wlSec = el("div", "sd-sm-mcol sd-sm-mwl");
    wlSec.appendChild(el("div", "sd-sm-mhead", esc(L("Wishlist", "İstek listesi"))));
    $$("a.option_title", wlMenu).forEach((a, idx) => {
      if ($(".sd-sm-mico", a)) return;
      const isRemove = idx === 1 || /remove|kaldır/i.test(a.textContent + " " + (a.getAttribute("href") || "") + " " + (a.getAttribute("onclick") || ""));
      if (isRemove) a.classList.add("sd-sm-mdanger");
      a.insertAdjacentHTML("afterbegin", mSvg(isRemove ? M_ICO.trash : M_ICO.list));
    });
    wlSec.appendChild(wlMenu);
    menu.appendChild(wlSec);
    wlDrop.classList.add("sd-sm-hide");
  }
  if (follow || ignore) {
    head(L("Actions", "Eylemler"));
    if (follow) item(L("Follow", "Takip et"), L("See its news in your activity feed", "Haberleri etkinlik akışında görünür"), () => { const b = shown(follow); if (b) b.click(); }, M_ICO.bell, () => active(follow));
    if (ignore) item(L("Ignore", "Yoksay"), L("Hidden from the store, not used for recommendations", "Mağazada gizlenir, önerilerde kullanılmaz"), () => { const b = shown(ignore); if (b) b.click(); }, M_ICO.eyeOff, () => active(ignore), "sd-sm-mign");
  }
  let demoSec = null;
  if (demoDl || demoAdd) {
    demoSec = el("div", "sd-sm-mdemo");
    demoSec.appendChild(el("div", "sd-sm-mhead", esc(L("Demo", "Demo"))));
    const drow = el("div", "sd-sm-mdemob");
    const addDemoBtn = (label, title, run, ico) => {
      const b = el("button", "sd-sm-mdbtn", mSvg(ico) + "<span>" + esc(label) + "</span>");
      b.type = "button";
      b.title = title;
      b.setAttribute("role", "menuitem");
      b.addEventListener("click", (e) => { e.stopPropagation(); close(); run(); });
      drow.appendChild(b);
    };
    const both = !!(demoDl && demoAdd);
    if (demoDl) addDemoBtn(both ? L("Download", "İndir") : L("Download demo", "Demoyu indir"), L("Download demo", "Demoyu indir"), () => demoDl.click(), M_ICO.dl);
    if (demoAdd) addDemoBtn(both ? L("Add to library", "Kütüphaneye ekle") : L("Add demo to library", "Demoyu kütüphaneye ekle"), L("Add demo to library", "Demoyu kütüphaneye ekle"), () => demoAdd.click(), M_ICO.plus);
    demoSec.appendChild(drow);
  }
  const lkHead = head(L("Links", "Bağlantılar"));
  const lk = el("div", "sd-sm-mlinks");
  colRight.appendChild(lk);
  const fillLinks = () => {
    lk.textContent = "";
    if (hubLink) {
      const hb = el("button", "sd-sm-mitem sd-sm-mlink");
      hb.type = "button";
      hb.setAttribute("role", "menuitem");
      hb.innerHTML = mSvg(M_ICO.hub) + '<span class="sd-sm-mtx"><b>' + esc((hubLink.textContent || "").trim() || L("Community Hub", "Topluluk Merkezi")) + "</b><small>" +
        esc(L("Discussions, guides, screenshots and more", "Tartışmalar, rehberler, ekran görüntüleri ve dahası")) + "</small></span>";
      hb.addEventListener("click", (e) => { e.stopPropagation(); close(); hubLink.click(); });
      lk.appendChild(hb);
    }
    storeLinks().forEach(([t, href, ext, kind, badge, bCls, orig]) => {
      const ic = kind === "ach" ? M_ICO.trophy : kind === "shop" ? M_ICO.shop : kind === "itad" ? M_ICO.tag : kind === "eula" ? M_ICO.doc : M_ICO.db;
      const tail = badge ? '<span class="sd-sm-mcnt' + (bCls || "") + '">' + esc(badge) + "</span>" : ext ? icon(ARROW_OUT, "sd-sm-mext") : "";
      const sub = kind === "eula" ? "<small>" + esc(L("Third-party EULA · accepted at first launch", "Üçüncü taraf sözleşmesi · ilk açılışta onaylanır")) + "</small>" : "";
      const a = el("a", "sd-sm-mitem sd-sm-mlink" + (ext ? " ext" : ""), mSvg(ic) + '<span class="sd-sm-mtx"><b>' + esc(t) + "</b>" + sub + "</span>" + tail);
      a.href = href;
      a.setAttribute("role", "menuitem");
      a.addEventListener("click", (e) => { close(); if (orig) { e.preventDefault(); orig.click(); } });
      lk.appendChild(a);
    });
  };
  fillLinks();
  onAchUpdate(() => { if (!menu.hidden) fillLinks(); });
  if (colRight.childElementCount) menu.appendChild(colRight);
  function sync() {
    const wlVisible = !!(wlSec && onWl());
    if (wlSec) wlSec.hidden = !wlVisible;
    if (demoSec) {
      if (wlVisible) wlSec.appendChild(demoSec);
      else colRight.insertBefore(demoSec, lkHead);
    }
    wrap.classList.toggle("on", onWl());
    checks.forEach(([b, f]) => { let v = false; try { v = !!f(); } catch (e) { v = false; } b.classList.toggle("on", v); b.setAttribute("aria-checked", String(v)); });
  }
  const fitMenu = () => {
    menu.classList.remove("up");
    menu.style.maxHeight = "";
    const br = btn.getBoundingClientRect();
    const below = window.innerHeight - br.bottom - 14;
    const above = br.top - 14;
    const need = menu.scrollHeight;
    if (need > below && above > below) {
      menu.classList.add("up");
      menu.style.maxHeight = Math.max(180, Math.floor(above)) + "px";
    } else if (need > below) {
      menu.style.maxHeight = Math.max(180, Math.floor(below)) + "px";
    }
  };
  const close = () => { menu.hidden = true; menu.classList.remove("up"); menu.style.maxHeight = ""; btn.setAttribute("aria-expanded", "false"); };
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (menu.hidden) { sync(); fillLinks(); menu.hidden = false; fitMenu(); btn.setAttribute("aria-expanded", "true"); } else close();
  });
  document.addEventListener("click", (e) => { if (!menu.hidden && !wrap.contains(e.target)) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { close(); btn.focus(); } });
  wrap.append(btn, menu);
  actions.appendChild(wrap);
  if (queue && (wlAdd || wlOn)) {
    wrap.insertBefore(queue, btn);
    wrap.classList.add("sd-sm-split", "wl");
    btn.innerHTML = CHEVRON_ICON;
    const mo = new MutationObserver(sync);
    [wlAdd, wlOn].forEach((x) => { if (x) mo.observe(x, { attributes: true, attributeFilter: ["style"] }); });
    sync();
  }
  [hubLink ? hubBox : null, follow, ignore && ignore.parentElement && ignore.parentElement.id === "ignoreBtn" ? ignore.parentElement : ignore, ignoreMenu, demo]
    .forEach((x) => { if (x) x.classList.add("sd-sm-hide"); });
  if (queue && !Array.from(queue.children).some((c) => !c.classList.contains("sd-sm-hide") && !c.classList.contains("expand_to_fill") && c.style.display !== "none")) queue.classList.add("sd-sm-hide");
}

const PLAY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.4 6.2v11.6a1.5 1.5 0 0 0 2.3 1.3l9.3-5.8a1.5 1.5 0 0 0 0-2.6L9.7 4.9a1.5 1.5 0 0 0-2.3 1.3z"></path></svg>';
const CHECK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
function owned() {
  const own = $(".game_area_already_owned");
  const actions = $(".sd-sm-actions");
  if (!own || !actions) return;
  const play = $(".game_area_play_stats .already_owned_actions a") || $(".game_area_already_owned_btn a");
  const hours = ($("#my_activity .hours_played") || {}).textContent;
  const b = el("a", "sd-sm-libbtn",
    '<span class="sd-sm-lib-a">' + CHECK_ICON + esc(L("In library", "Kütüphanede")) + "</span>" +
    '<span class="sd-sm-lib-b">' + PLAY_ICON + esc(play ? play.textContent.trim() : L("Play Now", "Oyna")) + "</span>");
  if (play) {
    b.href = play.getAttribute("href") || "#";
    b.addEventListener("click", (e) => { e.preventDefault(); play.click(); });
  } else {
    b.removeAttribute("href");
    b.classList.add("sd-sm-lib-static");
  }
  if (hours) {
    const parts = hours.trim().replace(/\s+/g, " ").split(/\s*\/\s*/);
    const tip = el("span", "sd-sm-tip", parts.map((x) => "<span>" + esc(x) + "</span>").join(""));
    tip.id = "sd-sm-libtip";
    tip.setAttribute("role", "tooltip");
    b.setAttribute("aria-describedby", tip.id);
    b.appendChild(tip);
  }
  const more = $(".sd-sm-more", actions);
  const mbtn = more && $(".sd-sm-morebtn", more);
  if (more && mbtn) {
    more.insertBefore(b, mbtn);
    more.classList.add("sd-sm-split");
    more.classList.remove("wl");
    mbtn.innerHTML = CHEVRON_ICON;
  } else actions.appendChild(b);
  root.classList.add("sd-sm-owned-on");
}

const CATS = {
  1: L("Gameplay", "Oynanış"), 2: L("Teaser", "Tanıtım"), 3: L("Cinematic", "Sinematik"),
  4: L("Update", "Güncelleme"), 5: L("Accolades", "Övgüler"), 6: L("Interview", "Röportaj"),
};

function thumbFit(strip, left) {
  const right = $("#game_highlights > .rightcol");
  const MIN = 72, MAX = 100;
  let h = MIN, raf = 0;
  left.style.setProperty("--sd-sm-thh", h + "px");
  const sharpen = () => {
    for (const im of strip.querySelectorAll("img")) {
      const s = im.getAttribute("src") || "";
      if (s.indexOf(".116x65.jpg") > 0 && im.getAttribute("srcset") !== s.replace(".116x65.jpg", ".600x338.jpg")) im.setAttribute("srcset", s.replace(".116x65.jpg", ".600x338.jpg"));
    }
  };
  const fit = () => {
    raf = 0;
    if (!right || !left.isConnected) return;
    const lr = left.getBoundingClientRect(), rr = right.getBoundingClientRect();
    const side = Math.abs(lr.top - rr.top) < 4 && rr.left > lr.left;
    const want = side ? Math.max(MIN, Math.min(MAX, Math.round(h + rr.height - lr.height))) : MIN;
    if (want !== h) { h = want; left.style.setProperty("--sd-sm-thh", h + "px"); }
  };
  const sched = () => { if (!raf) raf = requestAnimationFrame(fit); };
  sharpen();
  new MutationObserver(sharpen).observe(strip, { subtree: true, childList: true, attributes: true, attributeFilter: ["src"] });
  if (typeof ResizeObserver === "function" && right) {
    const ro = new ResizeObserver(sched);
    ro.observe(left);
    ro.observe(right);
  }
  sched();
}

async function media() {
  const car = $(".gamehighlight_desktopcarousel");
  const left = $("#game_highlights > .leftcol");
  if (!car || !left) return;
  let props = {};
  try { props = JSON.parse(car.getAttribute("data-props") || "{}"); } catch (e) {}
  const trailers = Object.values(props.trailers || {});
  const hasCounts = ("trailers" in props) || ("screenshots" in props);
  if (hasCounts && trailers.length + Object.values(props.screenshots || {}).length < 2) return;
  const findStrip = () => $$("*", car).find((e) => e.childElementCount >= 2 && Array.from(e.children).every((c) => c.querySelector("img")));
  if (!(await waitFor(findStrip, 4000))) {
    const mo = new MutationObserver(() => {
      if (!findStrip()) return;
      mo.disconnect();
      media().catch((e) => console.warn("[BAHADEX] store page (Modern): media strip left as Steam's", e)).then(placeMenu);
    });
    mo.observe(car, { childList: true, subtree: true });
    return;
  }
  const strip = findStrip();
  if (!strip) return;
  const bar = strip.parentElement;
  strip.setAttribute("data-sd-sm", "strip");
  bar.setAttribute("data-sd-sm", "bar");
  let wTarget = null, wRaf = 0, wLast = -1;
  const wTick = () => {
    const cur = strip.scrollLeft, diff = wTarget - cur;
    if (Math.abs(diff) < 1 || Math.abs(cur - wLast) < 0.5) { if (Math.abs(diff) < 1) strip.scrollLeft = wTarget; wTarget = null; wRaf = 0; wLast = -1; return; }
    wLast = cur;
    strip.scrollLeft = cur + diff * 0.22;
    wRaf = requestAnimationFrame(wTick);
  };
  const onStripWheel = (e) => {
    if (e.ctrlKey) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const max = strip.scrollWidth - strip.clientWidth;
    if (!d || max <= 0) return;
    const from = wTarget == null ? strip.scrollLeft : wTarget;
    if ((d < 0 && from <= 1) || (d > 0 && from >= max - 5)) return;
    e.preventDefault();
    const step = e.deltaMode === 1 ? d * 40 : e.deltaMode === 2 ? d * strip.clientWidth : d;
    wTarget = Math.max(0, Math.min(max, from + step * 1.5));
    if (!wRaf) wRaf = requestAnimationFrame(wTick);
  };
  strip.addEventListener("wheel", onStripWheel, { passive: false });
  const hideTrack = () => {
    Array.from(bar.children).forEach((c) => {
      if (c === strip || c.classList.contains("sd-sm-sarrow")) return;
      if ((strip.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING) && c.getAttribute("data-sd-sm") !== "track") {
        c.setAttribute("data-sd-sm", "track");
      }
    });
  };
  hideTrack();
  const mkArrow = (dir) => {
    const b = el("button", "sd-sm-sarrow " + dir + " off",
      '<span class="sd-sm-sarrow-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
      (dir === "prev" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6") + '"></path></svg></span>');
    b.type = "button";
    b.setAttribute("aria-label", dir === "prev" ? L("Previous screenshots", "Önceki görseller") : L("More screenshots", "Diğer görseller"));
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      wTarget = null;
      if (wRaf) { cancelAnimationFrame(wRaf); wRaf = 0; wLast = -1; }
      const step = Math.max(160, Math.round(strip.clientWidth * 0.75));
      strip.scrollBy({ left: (dir === "prev" ? -1 : 1) * step, behavior: "smooth" });
    });
    b.addEventListener("wheel", onStripWheel, { passive: false });
    return b;
  };
  const prev = mkArrow("prev"), next = mkArrow("next");
  bar.append(prev, next);
  const syncArrows = () => {
    if (!bar.isConnected || !strip.isConnected) return;
    if (prev.parentElement !== bar) bar.append(prev, next);
    const br = bar.getBoundingClientRect();
    const sr = strip.getBoundingClientRect();
    const vis = Array.from(strip.children).find((c) => c.offsetHeight > 0);
    const vr = vis ? vis.getBoundingClientRect() : sr;
    if (vr.height > 0 && sr.width > 0) {
      const top = Math.round(vr.top - br.top) + "px";
      const h = Math.round(vr.height) + "px";
      prev.style.top = next.style.top = top;
      prev.style.height = next.style.height = h;
      prev.style.left = Math.max(0, Math.round(sr.left - br.left)) + "px";
      next.style.right = Math.max(0, Math.round(br.right - sr.right)) + "px";
    }
    const max = strip.scrollWidth - strip.clientWidth;
    const canScroll = max > 4;
    prev.classList.toggle("off", !canScroll || strip.scrollLeft <= 2);
    next.classList.toggle("off", !canScroll || strip.scrollLeft >= max - 4);
  };
  let arrowRaf = 0;
  const schedArrows = () => { if (!arrowRaf) arrowRaf = requestAnimationFrame(() => { arrowRaf = 0; syncArrows(); }); };
  strip.addEventListener("scroll", schedArrows, { passive: true });
  strip.addEventListener("load", schedArrows, true);
  if (typeof ResizeObserver === "function") {
    const ro = new ResizeObserver(schedArrows);
    ro.observe(strip);
    ro.observe(bar);
  }
  new MutationObserver(() => { hideTrack(); schedArrows(); }).observe(bar, { childList: true });
  thumbFit(strip, left);
  schedArrows();
  setTimeout(syncArrows, 300);
  setTimeout(syncArrows, 900);
  const thumbs = Array.from(strip.children);
  const isVid = thumbs.map((t) => !!t.querySelector("svg"));
  const vidIdx = thumbs.map((t, i) => i).filter((i) => isVid[i]);
  const shotIdx = thumbs.map((t, i) => i).filter((i) => !isVid[i]);
  const S = 'html.sd-sm [data-sd-sm="strip"]';
  const nth = (list) => list.map((i) => S + " > :nth-child(" + (i + 1) + ")").join(",\n");
  let css = S + " > * { position: relative; }\n";
  if (vidIdx.length && shotIdx.length) {
    css += nth(vidIdx).replace(/\[data-sd-sm="strip"\]/g, '[data-sd-sm="strip"][data-sd-kind="shot"]') + " { display: none !important; }\n" +
      nth(shotIdx).replace(/\[data-sd-sm="strip"\]/g, '[data-sd-sm="strip"][data-sd-kind="vid"]') + " { display: none !important; }\n";
  }
  const base = (u) => String(u || "").split("?")[0];
  vidIdx.forEach((i) => {
    const src = base((thumbs[i].querySelector("img") || {}).getAttribute ? thumbs[i].querySelector("img").getAttribute("src") : "");
    const t = trailers.find((x) => x && base(x.thumbnail) === src);
    const cat = t && CATS[t.category];
    if (cat) css += S + " > :nth-child(" + (i + 1) + ')::before { content: "' + cat.replace(/["\\]/g, "") + '"; }\n';
  });
  let st = document.getElementById("sd-sm-media");
  if (!st) { st = el("style"); st.id = "sd-sm-media"; document.head.appendChild(st); }
  st.textContent = css;

  if (!(vidIdx.length && shotIdx.length)) return;
  let row = $(".sd-sm-mediabar", left);
  const reused = !!row;
  if (!row) row = el("div", "sd-sm-mediabar");
  const seg = el("div", "sd-sm-seg");
  seg.setAttribute("role", "group");
  seg.setAttribute("aria-label", L("Media type", "Medya türü"));
  const pos = el("span", "sd-sm-pos");
  const kinds = [["shot", L("Screenshots", "Ekran görüntüleri"), shotIdx.length, shotIdx[0]], ["vid", L("Videos", "Videolar"), vidIdx.length, vidIdx[0]]];
  const btns = kinds.map(([k, label, n, first]) => {
    const b = el("button", "sd-sm-segbtn", esc(label) + ' <span class="sd-sm-n">' + n + "</span>");
    b.type = "button";
    b.addEventListener("click", () => setKind(k, first, true));
    seg.appendChild(b);
    return [k, b];
  });
  if (reused) {
    const grow = $(".sd-sm-grow", row);
    row.insertBefore(seg, grow || row.firstChild);
    row.insertBefore(pos, grow || null);
  } else {
    row.append(seg, el("span", "sd-sm-grow"), pos);
    left.insertBefore(row, left.querySelector(".sd-sm-after") || null);
  }

  let kind = null;
  const selIndex = () => thumbs.findIndex((t) => t.classList.length > 1);
  const paintPos = () => {
    const i = selIndex();
    if (i < 0) { pos.textContent = ""; return; }
    pos.textContent = isVid[i] ? (vidIdx.indexOf(i) + 1) + " / " + vidIdx.length : (shotIdx.indexOf(i) + 1) + " / " + shotIdx.length;
  };
  let hold = 0;
  const playerOf = (video) => {
    const key = Object.keys(video).find((k) => k.startsWith("__reactFiber"));
    let f = key && video[key];
    for (let i = 0; i < 8 && f; i++, f = f.return) {
      if (typeof f.type === "string") continue;
      for (let h = f.memoizedState, n = 0; h && n < 30; h = h.next, n++) {
        const v = h.memoizedState;
        const cur = v && typeof v === "object" && "current" in v ? v.current : null;
        if (cur && typeof cur.Pause === "function" && typeof cur.IsPaused === "function") return cur;
      }
    }
    return null;
  };
  car.addEventListener("playing", (e) => {
    if (Date.now() >= hold || !(e.target instanceof HTMLVideoElement)) return;
    hold = 0;
    const pl = playerOf(e.target);
    if (pl) pl.Pause(); else e.target.pause();
  }, true);
  let userAt = 0, skipping = false;
  const release = () => { hold = 0; userAt = Date.now(); };
  car.addEventListener("pointerdown", release, true);
  car.addEventListener("keydown", release, true);
  car.addEventListener("playing", (e) => {
    if (kind !== "shot" || Date.now() - userAt < 1500 || !(e.target instanceof HTMLVideoElement)) return;
    const pl = playerOf(e.target);
    if (pl) pl.Pause(); else e.target.pause();
  }, true);
  const guardKind = () => {
    if (kind !== "shot" || skipping) return;
    const i = selIndex();
    if (i < 0 || !isVid[i]) return;
    if (Date.now() - userAt < 1500) { setKind("vid", i, false); return; }
    skipping = true;
    setKind("shot", shotIdx[0], true);
    setTimeout(() => { skipping = false; }, 300);
  };
  function setKind(k, first, click) {
    if (click && k === "vid") hold = Date.now() + 10000;
    kind = k;
    strip.setAttribute("data-sd-kind", k);
    btns.forEach(([kk, b]) => b.setAttribute("aria-pressed", kk === k ? "true" : "false"));
    strip.scrollLeft = 0;
    if (click && thumbs[first]) {
      const chain = [];
      for (let n = strip; n && n !== car.parentElement; n = n.parentElement) chain.push(n);
      chain.forEach((n) => n.dispatchEvent(new PointerEvent("pointerenter")));
      thumbs[first].click();
      setTimeout(() => {
        if (!car.matches(":hover")) chain.forEach((n) => n.dispatchEvent(new PointerEvent("pointerleave")));
      }, 200);
    }
    requestAnimationFrame(() => { paintPos(); syncArrows(); });
  }
  new MutationObserver(() => { guardKind(); paintPos(); schedArrows(); }).observe(strip, { subtree: true, attributes: true, attributeFilter: ["class"] });
  thumbs.forEach((t, i) => t.addEventListener("click", () => {
    const k = isVid[i] ? "vid" : "shot";
    if (k !== kind) setKind(k, i, false);
  }));
  setKind("shot", shotIdx[0], true);
}

const SC = { pct: 0, cnt: 0, rpct: 0, rcnt: 0, mc: 0, mcCnt: 0, mcUrl: "", mu: 0, oc: 0, ocCnt: 0, ocUrl: "", noKey: false };

function reviews() {
  const glance = $(".glance_ctn");
  const head = $("#gameHeaderCtn");
  if (!glance || !head) throw new Error("glance");
  const box = el("div", "sd-sm-block sd-sm-reviews");
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", L("Reviews", "İncelemeler"));

  const rows = $$("#userReviews .user_reviews_summary_row");
  rows.forEach((r, i) => {
    if (!$(".game_review_summary", r)) return;
    const tip = r.getAttribute("data-tooltip-html") || "";
    const pm = tip.match(/(\d+)\s*%|%\s*(\d+)/);
    if (!pm) return;
    const rh = ($(".responsive_hidden", r) || {}).textContent || "";
    const cm = rh.match(/(\d[\d.,\s]*\d|\d+)/) ||
      tip.match(/\d+\s*%[^\d]+(\d[\d.,\s]*\d|\d+)/) ||
      tip.match(/(\d[\d.,\s]*\d|\d+)\s+(?:kullanıcı|user|inceleme)/i);
    const pct = +(pm[1] || pm[2]), cnt = cm ? parseInt(cm[1].replace(/[^\d]/g, ""), 10) || 0 : 0;
    if (i === 0 && rows.length > 1) { SC.rpct = pct; SC.rcnt = cnt; }
    else { SC.pct = pct; SC.cnt = cnt; }
  });
  try {
    const so = JSON.parse($('[data-featuretarget="appreviews"]').getAttribute("data-props")).summary_options;
    const g = so.summaryGlobalNoOutliers || so.summaryDisplayed;
    if (g.nReviews > 0) { SC.cnt = g.nReviews; SC.pct = Math.floor((g.nReviewsPositive / g.nReviews) * 100); }
  } catch (e) {}
  const msv = parseInt(($("#game_area_metascore .score") || {}).textContent, 10);
  if (msv > 0) {
    SC.mc = msv;
    SC.mcUrl = safeHref(String(($("#game_area_metalink a") || {}).href || "").replace(/^steam:\/\/openurl(?:_external)?\//i, ""));
  }
  paintScores(box);

  const snip = $(".game_description_snippet");
  if (snip) head.after(snip, el("div", "sd-sm-line"), box);
  else head.after(box);
  return box;
}

function fmtShortCnt(n) {
  if (!n) return "";
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "").replace(".", TR ? "," : ".") + (TR ? " Mn" : "M");
  if (n >= 1000) return (n >= 10000 ? Math.round(n / 1000) : (Math.round(n / 100) / 10)).toString().replace(".", TR ? "," : ".") + (TR ? " B" : "K");
  return String(n);
}

const SRC_ICO = {
  Steam: '<img src="/public/shared/images/header/logo_steam.svg#svgView(viewBox(0,0,89,89))" alt="">',
  OpenCritic: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9.4" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M12 6.1a5.9 5.9 0 0 1 3 .9L12 10L9 7a5.9 5.9 0 0 1 3-.9zM17 9a5.9 5.9 0 0 1 0 6L14 12zM15 17a5.9 5.9 0 0 1-6 0l3-3zM7 15a5.9 5.9 0 0 1 0-6l3 3z"/></svg>',
  Metacritic: '<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M12 1a11 11 0 1 1 0 22a11 11 0 0 1 0-22zM12 3.1a8.9 8.9 0 1 0 0 17.8a8.9 8.9 0 0 0 0-17.8z"/><path transform="rotate(-14 12 12)" d="M5.4 16.3V8.4h2.3v1.2c.5-.9 1.3-1.4 2.3-1.4 1 0 1.8.5 2.2 1.4.6-.9 1.5-1.4 2.6-1.4 1.8 0 3 1.2 3 3.2v4.9h-2.4v-4.4c0-1-.5-1.6-1.4-1.6s-1.5.6-1.5 1.7v4.3h-2.4v-4.4c0-1-.5-1.6-1.4-1.6s-1.5.6-1.5 1.7v4.3H5.4z"/></svg>',
};

function paintScores(box) {
  const R = window.sdRating;
  if (!box) return;
  if (!R) {
    if (!box.dataset.wait) {
      box.dataset.wait = "1";
      document.addEventListener("sd-rating", () => paintScores(box), { once: true });
    }
    return;
  }
  const low = { steam: R.few(SC.cnt), oc: R.few(SC.ocCnt), mc: R.few(SC.mcCnt) };
  const n = (c) => (c ? L(fmtShortCnt(c) + (c === 1 ? " review" : " reviews"), fmtShortCnt(c) + " inceleme") : "");
  const crit = (c) => (c ? L(nf(c) + (c === 1 ? " critic review" : " critic reviews"), nf(c) + " eleştirmen incelemesi") : "");
  const none = L("no score", "not yok"), key = L("needs a key", "anahtar gerekli"), few = L("fewer than 10 reviews", "10'dan az inceleme");
  const count = (t) => t.replace(/^(\d.*) (\S+)$|^(.+)$/, (m, a, b, c) => (a ? "<span>" + esc(a) + "</span><span>" + esc(b) + "</span>" : "<span>" + esc(c) + "</span>"));
  const cat = R.kind() === "cat", rows = [];
  const tile = (name, x, off, cnt, url, tips, say) => {
    const l = x ? R.level(x) : 1, val = x ? R.num(x) : "–", tag = url ? "a" : "span";
    const tip = tips.filter(Boolean).join("\n"), blank = name === "OpenCritic" && SC.noKey ? key : none;
    if (cat) {
      rows.push({ kind: name.toLowerCase(), name: name, v: x || 0, off: off, sub: x ? n(cnt) || L("critic score", "basın notu") : blank, say: x && off ? few : say, tip: tip, url: url, logo: SRC_ICO[name] });
      return "";
    }
    return "<" + tag + ' class="sd-sm-rt is-' + name.toLowerCase() + " is-plain" + (off || !x ? " is-off" : "") + '" style="--fc:' + R.tint(l, off || !x) + ";--fi:" + R.ink(off || !x ? 0 : l) + ";--fv:" + (off || !x ? 0 : x) + '%"' +
      (tip ? ' title="' + esc(tip) + '"' : "") +
      (url ? ' href="' + esc(url) + '"' + (name === "Steam" ? ' aria-expanded="' + box.classList.contains("sd-rv-shown") + '"' : ' target="_blank" rel="noopener noreferrer"') : "") + ">" +
      '<span class="sd-sm-rt-logo" aria-hidden="true">' + SRC_ICO[name] + "</span>" +
      '<span class="sd-sm-rt-k">' + esc(name) + '</span><b class="sd-sm-rt-v">' + val + "</b>" +
      '<span class="sd-sm-rt-s">' + count(x ? n(cnt) || L("critic score", "basın notu") : blank) + "</span></" + tag + ">";
  };
  const share = (p, c) => L(p + "% positive of " + nf(c), nf(c) + " incelemenin %" + p + " kadarı olumlu");
  const name = (($("#appHubAppName") || {}).textContent || "").trim();
  const mcUrl = SC.mc ? SC.mcUrl || "https://www.metacritic.com/search/" + encodeURIComponent(name) + "/" : "";
  const ocUrl = SC.oc ? SC.ocUrl || "https://opencritic.com/" : "";
  let grid = $(".sd-sm-rts", box);
  if (!grid) { grid = el("div", "sd-sm-rts"); box.appendChild(grid); }
  const html =
    tile("Steam", R.steam(SC.pct, SC.cnt), low.steam, SC.cnt, revLink(false), [
      SC.pct && SC.cnt ? L("All reviews: ", "Tüm incelemeler: ") + share(SC.pct, SC.cnt) : "",
      SC.rpct && SC.rcnt ? L("Last 30 days: ", "Son 30 gün: ") + share(SC.rpct, SC.rcnt) : "",
      SC.pct && SC.cnt ? L("The score weighs the percentage by the number of reviews", "Puan, yüzdenin inceleme sayısına göre düzeltilmiş hâli") : "",
      low.steam ? few : "",
      L("Click to read the reviews here · Ctrl+click opens Steam's page", "Tıkla: incelemeler burada açılır · Ctrl+tık: Steam sayfası"),
    ], steamWord(SC.pct, SC.cnt)) +
    tile("OpenCritic", SC.oc, low.oc, SC.ocCnt, ocUrl, SC.oc
      ? [crit(SC.ocCnt), low.oc ? few : "", L("Opens the game's OpenCritic page", "Oyunun OpenCritic sayfasını açar")]
      : [SC.noKey ? L("Shown with your IsThereAnyDeal key (BAHADEX Settings → Connections & upkeep)", "IsThereAnyDeal anahtarınla görünür (BAHADEX Ayarları → Bağlantılar ve bakım)") : ""], SC.oc ? L("Critics' average", "Eleştirmen ortalaması") : "") +
    tile("Metacritic", SC.mc, low.mc, SC.mcCnt, mcUrl, SC.mc
      ? [crit(SC.mcCnt), SC.mu ? L("User score: ", "Kullanıcı puanı: ") + R.num(SC.mu) : "", low.mc ? few : "", L("Opens the game's Metacritic page", "Oyunun Metacritic sayfasını açar")]
      : [], SC.mc ? metaWord(SC.mc) : "");
  grid.classList.toggle("is-cat", cat);
  if (!cat) { grid.innerHTML = html; return; }
  const card = R.board(rows), st = $(".sd-rb-row.is-steam", card);
  if (st) st.setAttribute("aria-expanded", String(box.classList.contains("sd-rv-shown")));
  card.querySelectorAll("a:not(.is-steam)").forEach((a) => { a.target = "_blank"; a.rel = "noopener noreferrer"; });
  grid.replaceChildren(card);
}
function steamWord(p, c) {
  if (!c) return "";
  const i = p >= 95 && c >= 500 ? 9 : p >= 80 && c >= 50 ? 8 : p >= 80 ? 7 : p >= 70 ? 6 : p >= 40 ? 5 : p >= 20 ? 4 : c >= 500 ? 1 : c >= 50 ? 2 : 3;
  return (TR ? ["", "Son Derece Olumsuz", "Çok Olumsuz", "Olumsuz", "Çoğunlukla Olumsuz", "Karışık", "Çoğunlukla Olumlu", "Olumlu", "Çok Olumlu", "Son Derece Olumlu"]
    : ["", "Overwhelmingly Negative", "Very Negative", "Negative", "Mostly Negative", "Mixed", "Mostly Positive", "Positive", "Very Positive", "Overwhelmingly Positive"])[i];
}
function metaWord(v) {
  return v >= 90 ? L("Universal Acclaim", "Evrensel Beğeni") : v >= 75 ? L("Generally Favorable", "Genel Olarak Olumlu") : v >= 50 ? L("Mixed or Average", "Karışık veya Ortalama")
    : v >= 20 ? L("Generally Unfavorable", "Genel Olarak Olumsuz") : L("Overwhelming Dislike", "Ezici Beğenisizlik");
}
document.addEventListener("sd-rating-face", () => paintScores($(".sd-sm-reviews")));

async function hltb(after) {
  const NAMES = [L("Main story", "Ana hikâye"), L("Main + Extras", "Ana + Ekstralar"), L("Completionist", "Tamamlayıcı")];
  const a = el("a", "sd-sm-block sd-sm-hltb");
  a.setAttribute("aria-label", "How Long To Beat");
  const paint = (rows) => {
    const hrs = NAMES.map((n, i) => (rows[i] && rows[i].h > 0 ? rows[i].h : 0)), max = Math.max(...hrs), main = hrs[0];
    const hm = (($("#my_activity .hours_played") || {}).textContent || "").match(/\d[\d.,]*/g);
    const played = max && hm ? num(hm[hm.length - 1]) : 0;
    const cuts = [...new Set(hrs.filter((h) => h > 0))].sort((x, y) => x - y);
    let from = 0;
    const segs = cuts.map((h) => {
      const span = h - from, fill = Math.max(0, Math.min(100, (played - from) / span * 100));
      from = h;
      return '<i style="flex-grow:' + span.toFixed(2) + '">' + (fill ? '<u style="width:' + fill.toFixed(2) + '%"></u>' : "") + "</i>";
    }).join("");
    const gap = 4, all = (cuts.length - 1) * gap, passed = cuts.slice(0, -1).filter((h) => played > h).length * gap;
    const mark = played ? '<b style="left:calc((100% - ' + all + "px) * " + Math.min(1, played / max).toFixed(4) + " + " + passed + 'px)"></b>' : "";
    const h = L("h", " sa"), say = (r) => (r.h >= 10 ? Math.round(r.h) : r.h).toLocaleString(TR ? "tr-TR" : "en-US", { maximumFractionDigits: 1 }) + h;
    a.innerHTML = '<span class="sd-sm-hhead"><span class="sd-sm-label">How Long To Beat</span>' +
      (played ? '<span class="sd-sm-k">' + Math.round(played) + L("h played", " sa oynadın") +
        (main && played < main ? L(" · about " + Math.round(main - played) + "h left", " · yaklaşık " + Math.round(main - played) + " sa kaldı") : "") + "</span>" : "") + "</span>" +
      '<span class="sd-sm-hbar">' + (segs || "<i></i>") + mark + "</span>" +
      '<span class="sd-sm-hvals">' + NAMES.map((n, i) =>
        "<span><small>" + esc(n) + "</small><b>" + (hrs[i] ? esc(say(rows[i])) : "–") + "</b></span>").join("") + "</span>";
  };
  paint([]);
  after.after(el("div", "sd-sm-line"), a);
  root.classList.add("sd-sm-hltb-on");
  const src = await waitFor(() => $("#hltb-store-data .hltb-store-row") && $("#hltb-store-data"), 12000);
  if (!src) return;
  const rows = $$(".hltb-store-row", src).map((r) => {
    const v = $("span", r);
    const label = r.firstChild ? r.firstChild.textContent.trim() : "";
    return { label, text: v ? v.textContent.trim() : "", h: v ? num(v.textContent) : 0 };
  });
  const link = $(".hltb-store-link", src);
  if (link && safeHref(link.href)) { a.href = safeHref(link.href); a.target = "_blank"; a.rel = "noopener noreferrer"; }
  if (rows.some((r) => r.h > 0)) paint(rows);
}

function facts() {
  const hi = $("#game_highlights");
  if (!hi) return;
  const wrap = el("div", "sd-sm-after");
  const row = el("div", "sd-sm-facts");
  const add = (label, node) => {
    if (!node) return;
    const c = el("div", "sd-sm-fact");
    c.appendChild(el("span", "sd-sm-k", esc(label)));
    const v = el("span", "sd-sm-v");
    v.appendChild(node);
    c.appendChild(v);
    row.appendChild(c);
  };
  const date = $(".glance_ctn .release_date .date");
  if (date) add(L("Release date", "Çıkış tarihi"), document.createTextNode(date.textContent.trim()));
  const gm = $("#genresAndManufacturer");
  const genre = gm && $$("b", gm).find((b) => /genre|tür/i.test(b.textContent));
  if (genre && genre.nextElementSibling) add(L("Genre", "Tür"), genre.nextElementSibling.cloneNode(true));
  $$(".glance_ctn .dev_row").forEach((d) => {
    const sub = $(".subtitle", d);
    const list = $(".summary", d);
    if (!sub || !list) return;
    const pub = /publisher|yayıncı/i.test(sub.textContent);
    const v = document.createDocumentFragment();
    $$("a", list).forEach((a, i) => { if (i) v.append(", "); v.append(a.cloneNode(true)); });
    add(pub ? L("Publisher", "Yayıncı") : L("Developer", "Geliştirici"), v);
  });
  const fr = gm && $$("b", gm).find((b) => /franchise|seri/i.test(b.textContent));
  if (fr) {
    const v = document.createDocumentFragment();
    let n = fr.nextElementSibling, i = 0;
    while (n && n.tagName === "A") { if (i++) v.append(", "); v.append(n.cloneNode(true)); n = n.nextElementSibling; }
    if (i) add(L("Franchise", "Seri"), v);
  }
  wrap.appendChild(row);
  hi.appendChild(wrap);
}

const TAG_FIRST = 8;
function tags() {
  const t = $(".glance_tags_ctn");
  const after = $(".sd-sm-after");
  if (!t || !after) return;
  const sec = el("div", "sd-sm-tags");
  sec.appendChild(el("span", "sd-sm-k sd-sm-taglbl", esc(L("Tags", "Etiketler"))));
  sec.appendChild(t);
  const box = $(".glance_tags", t);
  if (box) {
    const links = $$("a.app_tag", box);
    if (links.length > TAG_FIRST + 1) {
      const extra = links.length - TAG_FIRST;
      links[TAG_FIRST - 1].classList.add("sd-sm-tagcut");
      links.slice(TAG_FIRST).forEach((a) => a.classList.add("sd-sm-tagx"));
      const btn = el("button", "sd-sm-tagmore");
      btn.type = "button";
      const paint = () => {
        const all = sec.classList.contains("is-all");
        btn.textContent = all ? L("Show less", "Daha az") + " ▴" : "+" + extra + L(" more", " daha");
        btn.setAttribute("aria-expanded", all ? "true" : "false");
      };
      btn.addEventListener("click", (e) => {
        e.preventDefault(); e.stopPropagation();
        sec.classList.toggle("is-all");
        paint();
      });
      paint();
      const addBtn = $(".app_tag.add_button", box);
      if (addBtn) addBtn.before(btn); else box.appendChild(btn);
    }
  }
  after.appendChild(sec);
}

const APPID = +((location.pathname.match(/\/app\/(\d+)/) || [])[1] || 0);
const ADDON_BUBBLE = ".game_area_dlc_bubble, .game_area_soundtrack_bubble, .game_area_mod_bubble";
let dlcParentIds = null;
function dlcParents() {
  if (dlcParentIds) return dlcParentIds;
  const b = document.querySelector(ADDON_BUBBLE);
  const ids = [];
  if (b) {
    b.querySelectorAll("a[href*='/app/']").forEach((a) => {
      const m = (a.getAttribute("href") || "").match(/\/app\/(\d+)/);
      if (m && +m[1] !== APPID && !ids.includes(m[1])) ids.push(m[1]);
    });
    if (!ids.length) ids.push("0");
  }
  dlcParentIds = ids;
  return ids;
}
function dlcParent() { return dlcParents()[0] || ""; }
const DS = () => window.GDynamicStore || null;
const owns = (a) => { try { return !!(DS() && DS().BIsAppOwned(+a)); } catch (e) { return false; } };
const wants = (a) => { try { return !!(DS() && DS().BIsAppOnWishlist(+a)); } catch (e) { return false; } };
const dsReady = () => new Promise((res) => {
  const d = DS();
  if (!d || typeof d.OnReady !== "function") return res();
  let done = false;
  const fin = () => { if (!done) { done = true; res(); } };
  try { d.OnReady(fin); } catch (e) { fin(); }
  setTimeout(fin, 4000);
});

/* Where Steam writes "$11.99 USD" it also writes "$14.99": the sign alone, as everywhere else in the theme. */
const noUsd = (s) => String(s).replace(/^(\s*\$\s?[\d.,]+)\s+USD(\s*)$/, "$1$2");
function plainPrices() {
  $$(".discount_final_price, .discount_original_price, .game_purchase_price, .game_area_dlc_price").forEach((e) => {
    const n = e.childNodes.length === 1 && e.firstChild.nodeType === 3 ? e.firstChild : null;
    const v = n ? noUsd(n.nodeValue) : "";
    if (n && v !== n.nodeValue) n.nodeValue = v;
  });
}
const NUMRUN = /\d[\d.,   ]*\d|\d/;
function moneyFmt() {
  const sample = ($(".discount_final_price") || $(".game_purchase_price") || $(".game_area_dlc_price") || {}).textContent || "";
  const t = noUsd(sample).trim();
  const m = t.match(NUMRUN);
  if (!m) return (c) => (c / 100).toFixed(2);
  const run = m[0];
  const dm = run.match(/([.,])(\d{2})$/);
  const dec = dm ? dm[1] : "";
  const th = (run.slice(0, dm ? -3 : undefined).match(/[.,   ]/) || [""])[0] || (dec === "," ? "." : ",");
  return (cents) => {
    const neg = cents < 0; cents = Math.abs(Math.round(cents));
    const whole = String(Math.floor(cents / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, th);
    const n = dec ? whole + dec + String(cents % 100).padStart(2, "0") : String(Math.round(cents / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, th);
    return (neg ? "-" : "") + t.replace(run, n);
  };
}
function cents(text) {
  const m = String(text || "").match(NUMRUN);
  if (!m) return null;
  const run = m[0];
  const dm = run.match(/[.,](\d{2})$/);
  const whole = +(dm ? run.slice(0, -3) : run).replace(/\D/g, "");
  return whole * 100 + (dm ? +dm[1] : 0);
}
const FREE = /free|ücretsiz|gratis|kostenlos|gratuit|бесплатно/i;
function priceIn(box) {
  if (!box) return null;
  const db = $(".discount_block", box);
  if (db) {
    const now = db.dataset.priceFinal != null ? +db.dataset.priceFinal : cents(($(".discount_final_price", db) || {}).textContent);
    if (now != null && isFinite(now)) {
      const was = cents(($(".discount_original_price", db) || {}).textContent);
      return { now, was: was && was > now ? was : now };
    }
  }
  const t = box.textContent.trim();
  const c = cents(t);
  if (c != null) return { now: c, was: c };
  return FREE.test(t) ? { now: 0, was: 0 } : null;
}

function shownPrice(box) {
  if (!box) return null;
  const db = $(".discount_block", box);
  if (db) {
    const now = cents(($(".discount_final_price", db) || {}).textContent);
    const was = cents(($(".discount_original_price", db) || {}).textContent);
    const pm = (($(".discount_pct", db) || {}).textContent || "").match(/(\d+)\s*%/);
    if (now != null) {
      const pct = pm ? +pm[1] : (was && was > now ? Math.round((1 - now / was) * 100) : 0);
      return { now, was: was && was > now ? was : now, pct };
    }
  }
  const p = priceIn(box);
  return p ? { now: p.now, was: p.was, pct: p.was > p.now ? Math.round((1 - p.now / p.was) * 100) : 0 } : null;
}

const PKG_KEY = "sd-sm-pkg-v1";
let pkgCache = null;
function pkgStore() {
  if (pkgCache) return pkgCache;
  try {
    const parsed = JSON.parse(localStorage.getItem(PKG_KEY) || "{}");
    pkgCache = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch (e) { pkgCache = {}; }
  return pkgCache;
}
function pkgName(id) {
  const c = pkgStore()[id];
  return c && c.n && Date.now() - c.t < 30 * 864e5 ? c.n : null;
}
const pkgInFlight = new Map();
function pkgNameLoad(id) {
  if (pkgInFlight.has(id)) return pkgInFlight.get(id);
  const p = fetch("/api/packagedetails?packageids=" + encodeURIComponent(id), {
    credentials: "include",
    signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined,
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      const n = j && j[id] && j[id].success && j[id].data && j[id].data.name;
      if (!n) return null;
      const store = pkgStore();
      store[id] = { n, t: Date.now() };
      const keys = Object.keys(store);
      if (keys.length > 200) {
        keys.sort((a, b) => (store[a].t || 0) - (store[b].t || 0)).slice(0, keys.length - 200).forEach((k) => delete store[k]);
      }
      try { localStorage.setItem(PKG_KEY, JSON.stringify(pkgCache)); } catch (e) {}
      return n;
    })
    .catch(() => null)
    .finally(() => pkgInFlight.delete(id));
  pkgInFlight.set(id, p);
  return p;
}

const INC_FIRST = 5;
const BUNDLE_FOLD_MIN = 2;
const deEnt = (s) => {
  if (!/&(amp|quot|#\d+|lt|gt|apos);/.test(s || "")) return s;
  const t = document.createElement("textarea");
  t.innerHTML = s;
  return t.value;
};

function purchase() {
  const area = $("#game_area_purchase");
  if (!area) return;
  const fmt = moneyFmt();
  const dlcSec = $("#gameAreaDLCSection");
  area.classList.add("sd-sm-buy");

  const dlcPrice = {};
  $$("#gameAreaDLCSection .game_area_dlc_row").forEach((r) => {
    dlcPrice[r.dataset.dsAppid] = priceIn($(".game_area_dlc_price", r));
  });

  const eds = $$(".game_area_purchase_game", area).filter((g) => $(".game_purchase_action", g) && $("h2.title", g));
  const isBundle = (g) => /bundle|dropdown_subscription/.test(g.className + " " + g.parentElement.className) || !!$(".bundle_contents_preview_item", g);
  const appsIn = (g) => {
    const a = $$(".package_contents a[id^='package-item-']", g).map((x) => (x.id.match(/-(\d+)$/) || [])[1]);
    const b = $$(".bundle_contents_preview_item[data-ds-appid]", g).map((x) => x.dataset.dsAppid);
    return Array.from(new Set(a.concat(b).filter(Boolean)));
  };
  const edName = (g) => {
    const h = $("h2.title", g);
    const tn = h && Array.from(h.childNodes).find((n) => n.nodeType === 3 && n.textContent.trim());
    return ((tn || h || {}).textContent || "").replace(/^\s*Buy\s+/i, "").replace(/\s+Satın Al(?:ın)?\s*$/i, "")
      .replace(/[®™©]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  };
  const gameNm = ((($("#appHubAppName") || {}).textContent || "")).replace(/[®™©]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  const plainEds = eds.filter((g) => !$(".package_contents a", g) && !isBundle(g));
  const baseEd = (gameNm && plainEds.find((g) => edName(g) === gameNm)) || plainEds[0];
  const basePrice = baseEd ? priceIn($(".game_purchase_action", baseEd)) : null;

  if (!$(".game_purchase_options_editions_header", area)) {
    const name = (($("#appHubAppName") || {}).textContent || "").trim();
    area.prepend(el("div", "sd-sm-sh sd-sm-buyhead", '<h2 class="sd-sm-h2">' + esc(TR ? name + " satın al" : "Buy " + name) + "</h2>"));
  }
  const needPrices = [];
  eds.forEach((g) => {
    g.classList.add("sd-sm-ed");
    const h = $("h2.title", g);
    const tn = Array.from(h.childNodes).find((n) => n.nodeType === 3 && n.textContent.trim());
    if (tn) tn.textContent = tn.textContent.replace(/^\s*Buy\s+/i, "").replace(/\s+Satın Al(?:ın)?\s*$/i, "");
    const main = el("div", "sd-sm-edmain");
    h.before(main);
    main.appendChild(h);
    const sub = el("div", "sd-sm-edsub");
    main.appendChild(sub);
    $$(".game_purchase_discount_countdown, .game_purchase_discount_quantity", g).forEach((p) => sub.appendChild(p));
    const cts = $(".ds_completetheset", g.parentElement);
    if (cts) { cts.classList.add("sd-sm-badge", "set"); sub.prepend(cts); }

    const items = [];
    $$(".package_contents a[id^='package-item-']", g).forEach((a) => {
      const appid = (a.id.match(/-(\d+)$/) || [])[1];
      if (!appid) return;
      const had = items.find((x) => x.appid === appid);
      if (had) { had.name += a.textContent.trim(); return; }
      items.push({ appid, name: a.textContent.trim(), href: a.getAttribute("href") });
    });
    items.forEach((it) => {
      const cap = $(".package_contents_capsule[id$='-" + it.appid + "'] img[alt]", g);
      if (cap && cap.alt.trim()) it.name = cap.alt.trim();
      it.name = deEnt(it.name);
    });
    const listed = appsIn(g);
    const apps = listed.length ? listed : g === baseEd ? [String(APPID)] : [];
    const subId = +(($("input[name='subid']", g) || {}).value || 0);
    let pkgOwn = !!$(".package_in_library_flag", g);
    if (!pkgOwn && subId) { try { pkgOwn = !!(DS() && DS().BIsPackageOwned && DS().BIsPackageOwned(subId)); } catch (e) { pkgOwn = false; } }
    const own = pkgOwn || (apps.length > 0 && apps.every(owns));
    const wish = !own && apps.length === 1 && wants(apps[0]);
    if (own) { g.classList.add("sd-sm-own"); g.title = L("In your library", "Kütüphanende"); }
    else if (wish) { g.classList.add("sd-sm-wish"); g.title = L("On your wishlist", "İstek listende"); }

    const rows = items.map((it) => ({
      appid: it.appid, self: it.appid === String(APPID), name: it.name, href: it.href, have: owns(it.appid),
      p: it.appid === String(APPID) ? basePrice : dlcPrice[it.appid],
      kind: (dlcParent() ? dlcParents().includes(it.appid) : it.appid === String(APPID)) ? "base" : /soundtrack|art\s*book|\bost\b|wallpaper/i.test(it.name) ? "bonus" : "dlc",
    }));
    rows.sort((a, b) => (a.kind === "base" ? -1 : 0) - (b.kind === "base" ? -1 : 0));
    let bundle = null;
    if (!rows.length) {
      try { const raw = g.parentElement && g.parentElement.dataset.dsBundleData; bundle = raw ? JSON.parse(raw) : null; } catch (e) { bundle = null; }
      if (bundle && !Array.isArray(bundle.m_rgItems)) bundle = null;
    }
    if (bundle) {
      bundle.m_rgItems.forEach((pk) => {
        const ids = (pk.m_rgIncludedAppIDs || []).map(String);
        const prev = ids.map((id) => $(".bundle_contents_preview_item[data-ds-appid='" + id + "']", g)).find(Boolean);
        const im = prev && $("img[alt]", prev);
        const now = +pk.m_nFinalPriceInCents, was = +pk.m_nBasePriceInCents;
        rows.push({
          appid: ids[0] || "",
          self: ids.includes(String(APPID)),
          name: (im && im.alt.trim()) || pkgName(pk.m_nPackageID) || L("Package ", "Paket ") + pk.m_nPackageID,
          pkg: im && im.alt.trim() ? null : pk.m_nPackageID,
          href: prev ? prev.getAttribute("href") : "https://store.steampowered.com/sub/" + pk.m_nPackageID + "/",
          have: ids.length > 0 && ids.every((id) => owns(id) || !!$(".bundle_contents_preview_item.ds_owned[data-ds-appid='" + id + "']", g)),
          p: isFinite(now) ? { now, was: isFinite(was) && was > now ? was : now } : null,
          inBundle: +pk.m_nFinalPriceWithBundleDiscount,
        });
      });
      const lab = $(".bundle_label", h);
      if (lab) { lab.classList.add("sd-sm-badge", "bundle"); sub.appendChild(lab); }
    }
    g.__sdRows = rows.slice();
    if (!rows.length) return;
    const edPrice = priceIn($(".game_purchase_action", g));
    const noun = bundle ? L("Bundle", "Paket") : dlcParent() && !/edition|sürüm/i.test(h ? h.textContent : "") ? L("Pack", "Paket") : L("Edition", "Sürüm");
    const foldInc = !!bundle || isBundle(g) || !!(dlcSec && dlcSec.contains(g));
    g.__sdBundle = (!!bundle || isBundle(g)) && !(dlcSec && dlcSec.contains(g));
    let sumAll = 0, sumNeed = 0, sumIn = 0, needIn = 0, nPriced = 0, nOnly = 0, nOwn = 0, anyOwn = false;
    const box = el("div", "sd-sm-inc" + (foldInc ? " sd-sm-incfold" : ""));
    const incList = foldInc ? el("div", "sd-sm-incbody") : box;
    if (foldInc) incList.hidden = true;
    const incHead = foldInc ? null : el("div", "sd-sm-inchead", '<span class="sd-sm-k">' + esc(TR ? "İçindekiler (" + rows.length + " öge)" : "Includes (" + rows.length + (rows.length === 1 ? " item)" : " items)")) + '</span><span class="sd-sm-grow"></span>');
    if (incHead) box.appendChild(incHead);
    rows.forEach((it) => {
      const p = it.p, have = it.have;
      const row = el("div", "sd-sm-incrow" + (have ? " own" : ""));
      if (have) row.title = L("In your library", "Kütüphanende");
      const hType = it.appid ? "app" : it.pkg ? "sub" : "";
      const hId = Number(it.appid || it.pkg || 0);
      if (hType && hId) {
        row.setAttribute(hType === "app" ? "data-ds-appid" : "data-ds-packageid", String(hId));
        row.addEventListener("mouseenter", (e) => {
          try { if (typeof window.GameHover === "function") window.GameHover(row, e, "global_hover", { type: hType, id: hId, public_only: 1, v6: 1 }); } catch (err) {}
        });
        row.addEventListener("mouseleave", (e) => {
          try { if (typeof window.HideGameHover === "function") window.HideGameHover(row, e, "global_hover"); } catch (err) {}
        });
      }
      row.innerHTML = '<span class="sd-sm-dot"></span>';
      if (incHead && it.kind) row.insertAdjacentHTML("beforeend", '<span class="sd-sm-kind ' + it.kind + '">' + esc(it.kind === "base" ? L("Base", "Oyun") : it.kind === "bonus" ? "+" + L("Bonus", "Bonus") : "+DLC") + "</span>");
      const a = el(it.href ? "a" : "span", "sd-sm-incname", esc(deEnt(it.name)));
      if (it.href) a.href = it.href;
      if (it.pkg && !pkgName(it.pkg)) pkgNameLoad(it.pkg).then((nm) => { if (nm) a.textContent = nm; });
      row.appendChild(a);
      if (have) { anyOwn = true; nOwn++; }
      let right;
      if (!p) { nOnly++; right = '<b class="sd-sm-incp only">' + esc(L("Only in this edition", "Yalnız bu sürümde")) + "</b>"; }
      else {
        right = (p.was > p.now ? '<span class="sd-sm-was">' + esc(fmt(p.was)) + "</span>" : "") +
          '<b class="sd-sm-incp' + (p.now === 0 ? " free" : "") + '">' + esc(p.now === 0 ? L("Free", "Ücretsiz") : fmt(p.now)) + "</b>";
      }
      if (p) { sumAll += p.now; nPriced++; if (!have) sumNeed += p.now; }
      if (isFinite(it.inBundle)) { sumIn += it.inBundle; if (!have) needIn += it.inBundle; }
      row.insertAdjacentHTML("beforeend", right);
      incList.appendChild(row);
    });
    if (rows.length > INC_FIRST + 2) {
      $$(".sd-sm-incrow", incList).slice(INC_FIRST).forEach((r) => r.classList.add("sd-sm-incmore"));
      const tog = el("button", "sd-sm-inctog");
      tog.type = "button";
      const label = () => {
        const all = box.classList.contains("is-all");
        tog.textContent = all ? L("Show less", "Daha az göster") : L("Show all " + rows.length + " items", rows.length + " ögenin hepsini göster");
        tog.setAttribute("aria-expanded", all ? "true" : "false");
      };
      tog.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); box.classList.toggle("is-all"); label(); });
      label();
      incList.appendChild(tog);
    }
    const fullPrice = bundle ? sumIn : edPrice ? edPrice.now : null;
    const needPrice = bundle ? (bundle.m_bMustPurchaseAsSet ? sumIn : needIn) : edPrice ? edPrice.now : null;
    const allOwn = rows.every((it) => it.have);
    const verdict = (label, sum, price) => {
      const d = sum - price;
      return '<div class="sd-sm-sum"><span class="sd-sm-k">' + esc(label) + '</span><span class="sd-sm-k">' + esc(fmt(sum)) + "</span>" +
        (d > 0 ? '<b class="good">' + esc(TR ? noun + " kazandırır: " + fmt(d) : noun + " saves " + fmt(d)) + "</b>"
          : d < 0 ? '<b class="bad">' + esc(TR ? noun + " " + fmt(-d) + " daha pahalı" : noun + " costs " + fmt(-d) + " more") + "</b>"
            : '<b class="k">' + esc(L("Same price", "Aynı fiyat")) + "</b>") + "</div>";
    };
    let bar = null;
    const paintSummary = () => {
      sumAll = 0; sumNeed = 0; nPriced = 0; nOnly = 0;
      rows.forEach((it) => {
        if (it.p) { sumAll += it.p.now; nPriced++; if (!it.have) sumNeed += it.p.now; }
        else nOnly++;
      });
      if (incHead) { const old = $(".sd-sm-incsave", incHead); if (old) old.remove(); }
      const oldSums = $(".sd-sm-sums", incList);
      if (oldSums) oldSums.remove();
      if (fullPrice != null && nPriced >= 2) {
        g.__sdSave = anyOwn && !allOwn ? sumNeed - needPrice : sumAll - fullPrice;
        let html = incHead ? "" : verdict(nOnly ? L("Sold-separately items", "Ayrı satılanlar") : L("Bought separately", "Ayrı ayrı alınırsa"), sumAll, fullPrice);
        if (incHead) {
          const d = sumAll - fullPrice;
          incHead.insertAdjacentHTML("beforeend", '<span class="sd-sm-incsave">' +
            esc((nOnly ? L("Sold separately ", "Ayrı satılanlar ") : L("Bought separately ", "Ayrı ayrı ")) + fmt(sumAll)) + '<i aria-hidden="true">·</i>' +
            (d > 0 ? '<b class="good">' + esc(TR ? noun + " kazandırır: " + fmt(d) : noun + " saves " + fmt(d)) + "</b>"
              : d < 0 ? '<b class="bad">' + esc(TR ? noun + " " + fmt(-d) + " daha pahalı" : noun + " costs " + fmt(-d) + " more") + "</b>"
                : '<b class="k">' + esc(L("Same price", "Aynı fiyat")) + "</b>") + "</span>");
        }
        if (allOwn) html += '<div class="sd-sm-sum"><b class="good">' + esc(bundle ? L("You already own everything in this bundle.", "Bu paketteki her şey zaten sende.") : L("You already own everything in this edition.", "Bu sürümdeki her şey zaten sende.")) + "</b></div>";
        else if (anyOwn) html += verdict(L("Only the items you don't own", "Yalnız sende olmayanlar"), sumNeed, needPrice);
        if (html) incList.insertAdjacentHTML("beforeend", '<div class="sd-sm-sums">' + html + "</div>");
      }
      if (bar) {
        const parts = [esc(rows.length + (rows.length === 1 ? L(" item", " öge") : L(" items", " öge")))];
        if (allOwn) parts.push('<b class="own">' + esc(L("All owned", "Hepsi sende")) + "</b>");
        else if (nOwn) parts.push('<b class="own">' + esc(nOwn + L(" owned", " sende")) + "</b>");
        if (!allOwn && fullPrice != null && nPriced >= 2) {
          const d = anyOwn ? sumNeed - needPrice : sumAll - fullPrice;
          if (d > 0) parts.push('<b class="good">' + esc(TR ? fmt(d) + " tasarruf" : "saves " + fmt(d)) + "</b>");
          else if (d < 0) parts.push('<b class="bad">' + esc(TR ? fmt(-d) + " daha pahalı" : fmt(-d) + " more") + "</b>");
        }
        const meta = $(".sd-sm-incmeta", bar);
        if (meta) meta.innerHTML = parts.join('<i aria-hidden="true">·</i>');
      }
    };
    if (foldInc) {
      bar = el("button", "sd-sm-incbar",
        '<span class="sd-sm-incmeta"></span>' +
        '<span class="sd-sm-grow"></span>' +
        '<span class="sd-sm-incact"><span class="sd-sm-incact-t"></span>' + CHEVRON_ICON + "</span>");
      bar.type = "button";
      const paintBar = () => {
        const open = !incList.hidden;
        box.classList.toggle("is-open", open);
        bar.setAttribute("aria-expanded", open ? "true" : "false");
        $(".sd-sm-incact-t", bar).textContent = open ? L("Hide contents", "Gizle") : L("Show contents", "İçeriği göster");
      };
      bar.addEventListener("click", (e) => {
        e.preventDefault(); e.stopPropagation();
        incList.hidden = !incList.hidden;
        paintBar();
      });
      paintBar();
      box.append(bar, incList);
    }
    paintSummary();
    if (rows.some((it) => it.appid && !it.p)) {
      needPrices.push({ g, rows, rowEls: $$(".sd-sm-incrow", incList), paintSummary });
    }
    g.appendChild(box);
    g.classList.add("sd-sm-has-inc");
  });

  if (baseEd && basePrice) lowLine(baseEd, basePrice);

  if (needPrices.length) {
    const missIds = Array.from(new Set(needPrices.flatMap((e) => e.rows.filter((r) => r.appid && !r.p).map((r) => +r.appid)).filter(Boolean)));
    if (missIds.length) {
      let cc = "";
      try { cc = (JSON.parse((document.getElementById("application_config") || {}).dataset.userinfo || "{}") || {}).country_code || ""; } catch (e) { cc = ""; }
      const input = {
        ids: missIds.map((appid) => ({ appid })),
        context: Object.assign({ language: TR ? "turkish" : "english" }, cc ? { country_code: cc } : {}),
        data_request: {},
      };
      fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(JSON.stringify(input)), {
        credentials: "omit",
        signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined,
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          const byId = {};
          ((j && j.response && j.response.store_items) || []).forEach((it) => {
            if (!it || !it.id) return;
            if (it.is_free) { byId[String(it.id)] = { now: 0, was: 0 }; return; }
            const bp = it.best_purchase_option && !it.best_purchase_option.bundleid ? it.best_purchase_option : null;
            if (bp && bp.final_price_in_cents != null) {
              const now = +bp.final_price_in_cents;
              const was = bp.original_price_in_cents != null ? +bp.original_price_in_cents : now;
              byId[String(it.id)] = { now, was: was > now ? was : now };
            }
          });
          needPrices.forEach((entry) => {
            let changed = false;
            entry.rows.forEach((it, idx) => {
              if (!it.appid || it.p) return;
              const fp = byId[String(it.appid)];
              if (!fp) return;
              it.p = fp;
              changed = true;
              const rEl = entry.rowEls[idx];
              if (rEl) {
                $$(".sd-sm-was, .sd-sm-incp", rEl).forEach((n) => n.remove());
                rEl.insertAdjacentHTML("beforeend",
                  (fp.was > fp.now ? '<span class="sd-sm-was">' + esc(fmt(fp.was)) + "</span>" : "") +
                  '<b class="sd-sm-incp' + (fp.now === 0 ? " free" : "") + '">' + esc(fp.now === 0 ? L("Free", "Ücretsiz") : fmt(fp.now)) + "</b>");
              }
            });
            if (changed) {
              entry.g.__sdRows = entry.rows.slice();
              entry.paintSummary();
            }
          });
        })
        .catch(() => {});
    }
  }

  $$(".game_purchase_sub_dropdown h1", area).forEach((h) => {
    const t = h.textContent.replace(/^\s*Buy\s+(the\s+)?/i, "").replace(/\s+Satın Al(?:ın)?\s*$/i, "").trim();
    if (t && t !== h.textContent) h.textContent = t;
  });

  editionsHub(area, eds, baseEd, isBundle, fmt);
  bundlesFold(area, fmt, isBundle);
  dlcPacks(fmt);
  dlcs(fmt);
  xHub(area, fmt, basePrice, baseEd);
  cartMarks();
  buyOrder(area, isBundle, baseEd);
}

let cartHooked = false;
function cartMarks() {
  if (!cartHooked) {
    cartHooked = true;
    window.addEventListener("sd-cart", () => cartMarks());
    document.addEventListener("click", (e) => {
      const a = e.target && e.target.closest && e.target.closest(".sd-sm-incart .btn_addtocart:not(.btn_packageinfo) a");
      if (!a) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      location.href = "https://store.steampowered.com/cart/";
    }, true);
  }
  const st = window.__sdCart;
  if (!st) return;
  const pk = new Set(st.pkgs || []), bu = new Set(st.bundles || []), ap = new Set(st.apps || []);
  const tag = L("In cart", "Sepette");
  $$("#game_area_purchase .game_area_purchase_game").forEach((g) => {
    const sub = +(($("input[name=subid]", g) || {}).value || 0);
    const bid = +(($("input[name=bundleid]", g) || {}).value || g.dataset.sdBundle || 0);
    const inCart = (sub && pk.has(sub)) || (bid && bu.has(bid));
    g.classList.toggle("sd-sm-incart", !!inCart);
    const a = $(".btn_addtocart:not(.btn_packageinfo):not(.btn_addtoaccount) a", g);
    const sp = a && ($("span", a) || a);
    if (sp) {
      if (inCart && !a.dataset.sdLabel) { a.dataset.sdLabel = sp.textContent; sp.textContent = "✓ " + L("In Cart", "Sepette"); }
      else if (!inCart && a.dataset.sdLabel) { sp.textContent = a.dataset.sdLabel; delete a.dataset.sdLabel; }
    }
    const es = $(".sd-sm-edsub", g) || $(".sd-sm-edmain", g);
    let b = es && $(":scope > .sd-sm-badge.incart", es);
    if (inCart && es && !b) { b = el("span", "sd-sm-badge incart", esc(tag)); es.insertBefore(b, es.firstChild); }
    else if (!inCart && b) b.remove();
  });
  $$("#gameAreaDLCSection .game_area_dlc_row[data-ds-appid]").forEach((r) => {
    const on = ap.has(+r.dataset.dsAppid);
    r.classList.toggle("sd-sm-incart", on);
    const nm = $(".game_area_dlc_name", r);
    if (on) { r.dataset.sdCart = tag; if (nm) nm.dataset.sdCart = tag; }
    else { delete r.dataset.sdCart; if (nm) delete nm.dataset.sdCart; }
  });
}

function xHub(area, fmt, basePrice, baseEd) {
  const dlcSec = $("#gameAreaDLCSection", area);
  const packs = $(":scope > .sd-sm-packs", area);
  const bcard = $(":scope > .sd-sm-bundles", area);
  const bwraps = bcard ? $$(".game_area_purchase_game_wrapper", bcard)
    : $$(":scope > .game_area_purchase_game_wrapper", area).filter((w) => { const g = $(".sd-sm-ed", w); return g && g.__sdBundle; });
  const hasDlc = !!(dlcSec || packs);
  if (!bwraps.length) return;
  const seeAll = $$(":scope > a", area).find((a) => /\/bundlelist\//.test(a.getAttribute("href") || ""));
  const steamN = seeAll ? +(((seeAll.textContent.match(/\d[\d.,]*/) || ["0"])[0]).replace(/\D/g, "")) : 0;
  let totalB = Math.max(bwraps.length, steamN);
  const hasOtherBuy = !!(baseEd || $(".sd-sm-hub", area) || $(".game_purchase_sub_dropdown", area) ||
    $$(":scope > .game_area_purchase_game_wrapper", area).some((w) => { const g = $(".sd-sm-ed", w); return g && !g.__sdBundle; }));
  if (!hasDlc && (!hasOtherBuy || (!bcard && totalB < BUNDLE_FOLD_MIN))) return;
  const nf = (n) => n.toLocaleString(TR ? "tr-TR" : "en-US");
  const baseNow = basePrice && basePrice.now > 0 && !(baseEd && baseEd.classList.contains("sd-sm-own")) ? basePrice.now : 0;

  const dRows = dlcSec ? $$(".game_area_dlc_row", dlcSec) : [];
  const dMeta = dlcSec ? (($(".sd-sm-foldmeta", dlcSec) || {}).textContent || "") : "";
  const dTotal = Math.max(dRows.length, +((dMeta.match(/([\d.,]+)\s*DLC/) || [0, "0"])[1].replace(/\D/g, "")) || 0);
  const dOwn = dRows.filter((r) => r.classList.contains("sd-sm-own")).length;

  const nameOf = (g) => { const h = $("h2.title", g); const tn = h && Array.from(h.childNodes).find((n) => n.nodeType === 3 && n.textContent.trim()); return ((tn || h || {}).textContent || "").trim(); };
  const bidOf = (w) => +((($("input[name=bundleid]", w) || {}).value) || ((($("form[name^=add_bundle_to_cart_]", w) || {}).name || "").replace(/\D/g, "")) || 0);
  const markDeal = (x) => {
    x.cheaper = !x.own && x.set && baseNow > 0 && x.now < baseNow;
    x.cheaperSave = x.cheaper ? baseNow - x.now : 0;
    return x;
  };
  const items = bwraps.map((w) => {
    const g = $(".sd-sm-ed", w);
    const rows = g.__sdRows || [];
    const own = g.classList.contains("sd-sm-own");
    const p = shownPrice($(".game_purchase_action", g));
    return markDeal({
      w, g, rows, own, name: nameOf(g), id: bidOf(w),
      set: !own && (rows.some((r) => r.have) || !!$(".ds_completetheset", w)),
      pct: p ? p.pct : 0, now: p ? p.now : Infinity,
    });
  });
  const chipsOf = (x) => {
    const chips = el("div", "sd-sm-chips");
    const others = x.rows.filter((r) => !r.self);
    const list = others.length ? others : x.rows;
    const isCompanion = others.length > 0;
    const crow = list.filter((r) => !r.have).concat(list.filter((r) => r.have));
    crow.forEach((r, k) => {
      const c = el(r.href ? "a" : "span", "sd-sm-chip" + (r.have ? " own" : "") + (k >= 2 && list.length > 3 ? " more" : ""));
      if (r.href) c.href = r.href;
      const pre = r.have ? "✓ " : isCompanion ? '<span class="sd-sm-plus">+</span> ' : "";
      c.innerHTML = pre + esc(deEnt(r.name)) + (r.p && !r.have ? " <i>" + esc(r.p.now === 0 ? L("Free", "Ücretsiz") : fmt(r.p.now)) + "</i>" : "");
      chips.appendChild(c);
    });
    if (list.length > 3) {
      const m = el("button", "sd-sm-chip sd-sm-chipmore", esc("+" + (list.length - 2) + L(" more", " daha")));
      m.type = "button";
      m.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); chips.classList.add("is-all"); });
      chips.appendChild(m);
    }
    if (isCompanion && !x.own && others.every((r) => r.have)) {
      chips.appendChild(el("span", "sd-sm-chip sd-sm-chiponly", esc(L("Only this game", "Yalnızca bu oyun"))));
    }
    return chips;
  };
  const setBadge = '<span class="sd-sm-badge set">' + esc(L("Complete Set", "Seti tamamla")) + "</span>";
  const savesB = (c) => '<b class="sd-sm-saves">' + esc(TR ? fmt(c) + " tasarruf" : "Saves " + fmt(c)) + "</b>";
  let best = 0;
  items.forEach((x) => {
    if (!x.own && x.pct > best) best = x.pct;
    const g = x.g, sub = $(".sd-sm-edsub", g);
    g.classList.add("sd-sm-brow");
    const info = $(".btn_packageinfo:not(.btn_addtoaccount) a[href*='/bundle/']", g);
    const h = $("h2.title", g);
    const tn = h && Array.from(h.childNodes).find((n) => n.nodeType === 3 && n.textContent.trim());
    if (info && tn) {
      const a = el("a", "sd-sm-blink");
      a.href = info.href;
      tn.replaceWith(a);
      a.appendChild(tn);
      const actBg = info.closest(".game_purchase_action_bg");
      if (actBg) actBg.classList.add("sd-sm-binfo");
    }
    if (sub) {
      if (x.set) sub.insertAdjacentHTML("afterbegin", setBadge);
      if (g.__sdSave > 0 && !x.own) sub.insertAdjacentHTML("beforeend", savesB(g.__sdSave));
    }
    if (x.rows.length) g.appendChild(chipsOf(x));
  });

  const hub = el("section", "sd-sm-xhub" + (hasDlc ? "" : " sd-sm-xhub-b"));
  const link = el("a", "sd-sm-xlink");
  link.href = seeAll ? seeAll.href : "https://store.steampowered.com/bundlelist/" + APPID + "/";
  const paintLink = () => {
    link.textContent = L("Open all " + nf(totalB) + " on Steam", "Steam'de " + nf(totalB) + " paketin hepsi") + " ↗";
  };
  paintLink();

  const bodyB = el("div", "sd-sm-xbody");
  let tD = null, tB = null, bodyD = null, soloHead = null;
  const paintSoloHead = () => {
    if (!soloHead) return;
    let lo = Infinity, hi = -Infinity, sale = 0, nOwn = 0, nSet = 0, cheap = null;
    items.forEach((x) => {
      if (x.own) { nOwn++; return; }
      if (x.set) nSet++;
      if (x.cheaper && (!cheap || x.now < cheap.now)) cheap = x;
      if (isFinite(x.now)) { lo = Math.min(lo, x.now); hi = Math.max(hi, x.now); }
      if (x.pct > sale) sale = x.pct;
    });
    const meta = [
      esc(nf(totalB) + (totalB === 1 ? L(" bundle", " paket") : L(" bundles", " paket"))),
      cheap ? '<b class="sd-sm-deal">' + esc(L("Complete Set", "Seti tamamla") + " · " + fmt(cheap.now) + " (-" + fmt(cheap.cheaperSave) + ")") + "</b>"
        : nSet ? '<b class="own">' + esc(nf(nSet) + " " + L("Complete Set", "Seti tamamla")) + "</b>" : "",
      nOwn ? '<b class="own">' + esc(nf(nOwn) + L(" owned", " sende")) + "</b>" : "",
    ];
    let priceHtml = "";
    if (isFinite(lo)) {
      const val = (sale ? '<span class="sd-sm-disc">' + esc(L("up to", "en çok")) + " -" + sale + "%</span>" : "") +
        "<b>" + esc(lo === hi ? fmt(lo) : fmt(lo) + " – " + fmt(hi)) + "</b>";
      priceHtml = foldPrice(L("Bundle prices", "Paket fiyatları"), val);
    }
    const chev = $(".sd-sm-foldchev", soloHead);
    soloHead.innerHTML = '<h2 class="sd-sm-foldtitle">' + esc(L("Bundles", "Paketler")) + "</h2>" +
      foldMeta(meta) + '<span class="sd-sm-grow"></span>' + priceHtml;
    if (chev) soloHead.appendChild(chev);
  };

  if (hasDlc) {
    const bar = el("div", "sd-sm-xbar");
    tD = el("button", "sd-sm-xtab", esc("DLC") + ' <span class="n">(' + esc(nf(dTotal)) + ")</span>" + (dOwn ? ' <b class="own">' + esc(dOwn + L(" owned", " sende")) + "</b>" : ""));
    tB = el("button", "sd-sm-xtab", esc(L("Bundles", "Paketler")) + ' <span class="n">(' + esc(nf(totalB)) + ")</span>" + (best ? ' <span class="sd-sm-disc">' + esc(L("up to", "en çok")) + " -" + best + "%</span>" : ""));
    [tD, tB].forEach((b) => { b.type = "button"; b.setAttribute("role", "tab"); });
    bar.append(tD, tB, el("span", "sd-sm-grow"), link);
    bodyD = el("div", "sd-sm-xbody");
    hub.append(bar, bodyD, bodyB);
    (packs || dlcSec).before(hub);
    if (packs) bodyD.appendChild(packs);
    if (dlcSec) {
      bodyD.appendChild(dlcSec);
      const fb = $(":scope > .sd-sm-foldbody", dlcSec);
      if (fb) { fb.hidden = false; dlcSec.classList.add("is-open", "sd-sm-xopen"); }
      const LIM = 8;
      if (fb && dRows.length > LIM + 2) {
        dRows.forEach((r, k) => r.classList.toggle("sd-sm-dlcx", k >= LIM));
        dlcSec.classList.add("sd-sm-dlclim");
        const tg = el("button", "sd-sm-xmore sd-sm-dlcall");
        tg.type = "button";
        const lab = () => {
          const lim = dlcSec.classList.contains("sd-sm-dlclim");
          tg.textContent = lim ? L("Show all " + nf(dRows.length) + " DLC", nf(dRows.length) + " DLC'nin hepsini göster") + " ▾" : L("Show fewer", "Daha az göster") + " ▴";
          tg.setAttribute("aria-expanded", String(!lim));
        };
        tg.addEventListener("click", () => { dlcSec.classList.toggle("sd-sm-dlclim"); lab(); });
        lab();
        const foot = $(":scope > .sd-sm-dlcfoot", fb);
        if (foot) foot.before(tg); else fb.appendChild(tg);
      }
    }
  } else {
    soloHead = el("div");
    paintSoloHead();
    (bcard || bwraps[0]).before(hub);
    fold(hub, soloHead, bodyB);
    soloHead.addEventListener("click", () => { if (!bodyB.hidden) lazyAll(); });
    soloHead.addEventListener("keydown", (e) => { if (e.target === soloHead && (e.key === "Enter" || e.key === " ") && !bodyB.hidden) lazyAll(); });
  }

  let mode = "top", q = "", all = false, setN = null, loading = false;
  const tools = el("div", "sd-sm-xtools");
  const modes = [["top", L("Top / All", "Öne çıkan / Hepsi")], ["set", L("Complete Set", "Seti tamamla")], ["disc", L("Best Discount", "En çok indirim")]].map(([k, t]) => {
    const b = el("button", "sd-sm-xchip", esc(t) + (k === "set" ? ' <span class="n">(' + items.filter((x) => x.set).length + ")</span>" : ""));
    if (k === "set") setN = $(".n", b);
    b.type = "button";
    b.addEventListener("click", () => { mode = k; apply(); });
    tools.appendChild(b);
    return [k, b];
  });
  const search = el("input", "sd-sm-xsearch");
  search.type = "search";
  search.placeholder = L("Search bundles…", "Paketlerde ara…");
  const LOC = TR ? "tr" : "en";
  search.addEventListener("input", () => { q = search.value.trim().toLocaleLowerCase(LOC); apply(); });
  tools.append(el("span", "sd-sm-grow"), search);
  if (totalB >= 4) bodyB.appendChild(tools);
  const blist = el("div", "sd-sm-xlist");
  bodyB.appendChild(blist);
  const foot = el("div", "sd-sm-xfoot");
  const shown = el("span", "sd-sm-k");
  const more = el("button", "sd-sm-xmore");
  more.type = "button";
  more.addEventListener("click", () => { all = !all; lazyAll(); apply(); });
  if (hasDlc) foot.append(shown, el("span", "sd-sm-grow"), more);
  else foot.append(shown, link, el("span", "sd-sm-grow"), more);
  bodyB.appendChild(foot);
  const rank = (x) => (x.own ? 3 : x.cheaper ? 0 : x.set ? 1 : 2);
  function apply() {
    let list = items.slice();
    if (mode === "set") list = list.filter((x) => x.set);
    if (q) list = list.filter((x) => (x.name + " " + x.rows.map((r) => r.name).join(" ")).toLocaleLowerCase(LOC).indexOf(q) >= 0);
    list.sort(mode === "disc" ? (a, b) => (a.own - b.own) || b.pct - a.pct || a.now - b.now
      : (a, b) => rank(a) - rank(b) || b.pct - a.pct || a.now - b.now);
    const open = all || !!q;
    items.forEach((x) => { x.w.hidden = true; });
    list.forEach((x, k) => { blist.appendChild(x.w); x.w.hidden = !open && k >= 3; });
    blist.classList.toggle("is-all", open && list.length > 3);
    modes.forEach(([k, b]) => b.classList.toggle("is-on", k === mode));
    const n = open ? list.length : Math.min(3, list.length);
    shown.textContent = loading ? L("Loading all " + nf(totalB) + " bundles…", nf(totalB) + " paketin hepsi yükleniyor…")
      : !list.length ? L("No bundle matches.", "Eşleşen paket yok.")
      : TR ? nf(items.length) + " paketten " + n + " tanesi gösteriliyor" : "Showing " + (open ? "" : "top ") + n + " of " + nf(items.length);
    more.hidden = q || list.length <= 3;
    link.hidden = hasDlc ? bodyB.hidden : totalB <= items.length && items.length <= 3;
    foot.hidden = !q && !loading && items.length <= 3 && (!hasDlc ? link.hidden : true);
    if (setN) setN.textContent = "(" + nf(items.filter((x) => x.set).length) + ")";
    more.textContent = all ? L("Show fewer", "Daha az göster") + " ▴" : L("Show all " + list.length, list.length + " paketin hepsini göster") + " ▾";
  }
  apply();
  if (bcard) bcard.remove();
  if (seeAll) seeAll.classList.add("sd-sm-hubgone");

  if (hasDlc) {
    function pick(k) {
      tD.classList.toggle("is-on", k === 0);
      tB.classList.toggle("is-on", k === 1);
      tD.setAttribute("aria-selected", k === 0 ? "true" : "false");
      tB.setAttribute("aria-selected", k === 1 ? "true" : "false");
      bodyD.hidden = k !== 0;
      bodyB.hidden = k !== 1;
      link.hidden = k !== 1;
    }
    tD.addEventListener("click", () => pick(0));
    tB.addEventListener("click", () => { pick(1); lazyAll(); });
    pick(0);
  }

  // The page's own token goes only to Steam's API and is never kept
  let tried = false;
  function lazyAll() {
    if (tried || totalB <= items.length || !APPID) return;
    tried = true; loading = true; apply();
    let ok = true;
    const have = new Set(items.map((x) => x.id).filter(Boolean));
    fetch("/bundlelist/" + APPID + "/", {
      credentials: "include",
      signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined,
    })
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.text();
      })
      .then((t) => {
        const d = new DOMParser().parseFromString(t, "text/html");
        const j = JSON.parse((d.getElementById("valve-ssr-data") || {}).textContent || "{}");
        let ids = [];
        (j.loaderData || []).some((x) => {
          let o = null;
          try { o = typeof x === "string" ? JSON.parse(x) : x; } catch (e) { o = null; }
          const l = o && o.bundleGroups && o.bundleGroups.rgAllBundleIDList;
          if (l) ids = l.map((b) => +b.bundleid).filter((b) => b && !have.has(b));
          return !!l;
        });
        return bundleItems(ids);
      })
      .then((got) => {
        got.forEach((it) => {
          const x = lazyRow(it);
          if (!x) return;
          items.push(x);
          if (!x.own && x.pct > best) best = x.pct;
        });
      })
      .catch(() => {
        ok = false;
        tried = false;
      })
      .then(() => {
        loading = false;
        if (ok) {
          totalB = Math.max(items.length, 1);
          if (tB) tB.innerHTML = esc(L("Bundles", "Paketler")) + ' <span class="n">(' + esc(nf(items.length)) + ")</span>" + (best ? ' <span class="sd-sm-disc">' + esc(L("up to", "en çok")) + " -" + best + "%</span>" : "");
          paintSoloHead();
          paintLink();
          search.placeholder = L("Search " + nf(items.length) + " bundles…", nf(items.length) + " pakette ara…");
          if (items.length >= 4 && !tools.parentNode) bodyB.insertBefore(tools, blist);
        }
        apply();
        cartMarks();
      });
  }
  function bundleItems(ids) {
    if (!ids.length) return Promise.resolve([]);
    let cc = "", tok = "";
    try { cc = (JSON.parse(document.getElementById("application_config").dataset.userinfo) || {}).country_code || ""; } catch (e) { cc = ""; }
    try { tok = JSON.parse(document.getElementById("application_config").dataset.store_user_config).webapi_token || ""; } catch (e) { tok = ""; }
    const chunks = [];
    for (let i = 0; i < ids.length; i += 75) chunks.push(ids.slice(i, i + 75));
    return Promise.all(chunks.map((batch) => {
      const input = {
        ids: batch.map((bundleid) => ({ bundleid })),
        context: Object.assign({ language: TR ? "turkish" : "english" }, cc ? { country_code: cc } : {}),
        data_request: { include_included_items: true },
      };
      const get = (t) => fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(JSON.stringify(input)) + (t ? "&access_token=" + encodeURIComponent(t) : ""), {
        credentials: "omit",
        signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined,
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => (j && j.response && j.response.store_items) || [])
        .catch(() => []);
      return Promise.all([get(tok), tok ? get("") : Promise.resolve(null)]).then(([mine, plain]) => {
        const ap = {};
        (plain || mine).forEach((it) => (((it && it.included_items) || {}).included_apps || []).forEach((a) => {
          if (a && a.best_purchase_option) ap[a.id] = +a.best_purchase_option.final_price_in_cents;
        }));
        mine.forEach((it) => { if (it) it.__sdAppPrice = ap; });
        return mine;
      });
    })).then((b) => {
      const all = b.flat();
      return ids.map((id) => all.find((it) => it && +it.id === id)).filter((it) => it && it.success === 1 && it.visible !== false && it.best_purchase_option);
    });
  }
  function lazyRow(it) {
    const b = it.best_purchase_option;
    const apps = ((it.included_items || {}).included_apps || []).filter((a) => a && a.success === 1);
    const rows = apps.map((a) => {
      const pr = (it.__sdAppPrice || {})[a.id];
      return { appid: String(a.id), self: String(a.id) === String(APPID), name: a.name || "", href: "https://store.steampowered.com/app/" + a.id + "/", have: owns(a.id), p: pr != null ? { now: pr } : null };
    });
    const nOwn = rows.filter((r) => r.have).length;
    const own = rows.length > 0 && nOwn === rows.length;
    const now = +b.final_price_in_cents, before = +(b.price_before_bundle_discount || 0);
    const pct = b.hide_discount_pct_for_compliance ? 0 : (b.combined_discount_pct || b.bundle_discount_pct || 0);
    const url = "https://store.steampowered.com/" + (it.store_url_path || "bundle/" + it.id + "/");
    const x = markDeal({ rows, own, name: it.name || "", id: +it.id, set: !own && nOwn > 0, pct, now: own ? Infinity : now });
    const w = el("div", "game_area_purchase_game_wrapper dynamic_bundle sd-sm-lazyw");
    const g = el("div", "game_area_purchase_game sd-sm-ed sd-sm-brow sd-sm-lazy" + (own ? " sd-sm-own" : ""));
    g.dataset.sdBundle = String(+it.id);
    const main = el("div", "sd-sm-edmain");
    const h = el("h2", "title");
    const a = el("a", "sd-sm-blink");
    a.href = url;
    a.textContent = deEnt(x.name);
    h.appendChild(a);
    const sub = el("div", "sd-sm-edsub", (x.set ? setBadge : "") + (!own && before > now ? savesB(before - now) : ""));
    main.append(h, sub);
    g.appendChild(main);
    const act = el("div", "game_purchase_action");
    const bg = el("div", "game_purchase_action_bg");
    if (own) {
      bg.innerHTML = '<div class="game_purchase_price price">' + esc(L("In library", "Kütüphanende")) + "</div>";
    } else {
      bg.innerHTML = (pct ? '<div class="discount_block game_purchase_discount" data-price-final="' + now + '"><div class="discount_pct">-' + pct + '%</div><div class="discount_prices"><div class="discount_final_price">' + esc(fmt(now)) + "</div></div></div>"
        : '<div class="game_purchase_price price" data-price-final="' + now + '">' + esc(now === 0 ? L("Free", "Ücretsiz") : fmt(now)) + "</div>")
        + '<div class="btn_addtocart"><a class="btn_green_steamui btn_medium" href="javascript:addBundleToCart(' + (+it.id) + ');"><span>' + esc(L("Add to Cart", "Sepete Ekle")) + "</span></a></div>";
    }
    act.appendChild(bg);
    g.appendChild(act);
    if (rows.length) g.appendChild(chipsOf(x));
    w.appendChild(g);
    w.hidden = true;
    blist.appendChild(w);
    x.w = w; x.g = g;
    return x;
  }
}

function editionsHub(area, eds, baseEd, isBundle, fmt) {
  if (dlcParent()) return;
  const dlcSec = $("#gameAreaDLCSection");
  const list = [];
  eds.forEach((g) => {
    if (isBundle(g) || (dlcSec && dlcSec.contains(g)) || g.closest(".game_purchase_sub_dropdown")) return;
    const w = g.closest(".game_area_purchase_game_wrapper") || g;
    const par = w.parentElement;
    if (!par || !(par === area || par.classList.contains("editions_purchase_options_container"))) return;
    if (/\bupgrade\b|yükseltme/i.test((($("h2.title", g) || {}).textContent || ""))) return;
    if (!list.some((x) => x.w === w)) list.push({ g, w });
  });
  if (list.length < 2) return;
  const titleOf = (g) => {
    const h = $("h2.title", g);
    const tn = h && Array.from(h.childNodes).find((n) => n.nodeType === 3 && n.textContent.trim());
    return ((tn || h || {}).textContent || "").trim();
  };
  const norm = (t) => t.replace(/[®™©]/g, "").replace(/\s+/g, " ").trim();
  const gameName = norm((($("#appHubAppName") || {}).textContent || "")).toLowerCase();
  const exact = gameName ? list.find((x) => norm(titleOf(x.g)).toLowerCase() === gameName) : null;
  const base = (exact || list.find((x) => x.g === baseEd) || list[0]).g;
  if (!$("input[name='subid']", base)) return;
  list.sort((a, b) => (a.g === base ? -1 : b.g === base ? 1 : 0));
  const baseTitle = titleOf(base);
  const titles = list.map((x) => norm(titleOf(x.g)));
  let common = titles[0].split(" ");
  titles.slice(1).forEach((t) => {
    const w = t.split(" ");
    let k = 0;
    while (k < common.length && k < w.length && common[k].toLowerCase() === w[k].toLowerCase()) k++;
    common = common.slice(0, k);
  });
  const prefixes = [norm((($("#appHubAppName") || {}).textContent || "")), norm(baseTitle), common.join(" ")].filter((p) => p.length > 2);
  const shortOf = (g) => {
    if (g === base) return L("Standard", "Standart");
    const full = norm(titleOf(g));
    let t = full;
    const p = prefixes.find((q) => t.toLowerCase().indexOf(q.toLowerCase()) === 0 && t.length > q.length);
    if (p) t = t.slice(p.length);
    t = t.replace(/^[\s:–—,-]+/, "").replace(/\s*(Editi?on|Sürümü?)\s*$/i, "").trim();
    return t || full;
  };
  const short$ = (t) => { const u = t.replace(/\s*\b[A-Z]{3}\b\s*$/, ""); return /\d/.test(u) && /[^\d.,\s]/.test(u) ? u : t; };
  const head = $(".game_purchase_options_editions_header", area);
  const box = $(".editions_purchase_options_container", area);
  const hub = el("section", "sd-sm-hub");
  const bar = el("div", "sd-sm-hubbar");
  const tabs = el("div", "sd-sm-hubtabs");
  tabs.setAttribute("role", "tablist");
  const cmpBtn = el("button", "sd-sm-sbtn sd-sm-hubcmpbtn");
  cmpBtn.type = "button";
  bar.append(tabs, el("span", "sd-sm-grow"), cmpBtn);
  const body = el("div", "sd-sm-hubbody");
  const cmp = el("div", "sd-sm-hubcmp");
  cmp.hidden = true;
  hub.append(bar, body, cmp);
  const first = list.map((x) => x.w).sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))[0];
  if (head) {
    head.before(hub);
    head.classList.add("sd-sm-hubgone");
    if (!$(".sd-sm-buyhead", area)) {
      const name = (($("#appHubAppName") || {}).textContent || baseTitle).trim();
      hub.before(el("div", "sd-sm-sh sd-sm-buyhead", '<h2 class="sd-sm-h2">' + esc(TR ? name + " satın al" : "Buy " + name) + "</h2>"));
    }
  } else first.before(hub);
  list.forEach((x) => body.appendChild(x.w));
  if (box && !box.children.length) box.classList.add("sd-sm-hubgone");

  let cur = 0, open = false;
  const btns = list.map((x, i) => {
    const p = shownPrice($(".game_purchase_action", x.g));
    const own = x.g.classList.contains("sd-sm-own");
    const b = el("button", "sd-sm-hubtab" + (own ? " own" : ""),
      "<span>" + (own ? "✓ " : "") + esc(shortOf(x.g)) + "</span>" + (p ? "<b>" + esc(p.now === 0 ? L("Free", "Ücretsiz") : short$(fmt(p.now))) + "</b>" : ""));
    b.type = "button";
    b.setAttribute("role", "tab");
    b.title = titleOf(x.g);
    b.addEventListener("click", () => { pick(i); if (open) flip(); });
    tabs.appendChild(b);
    return b;
  });
  function pick(i) {
    cur = i;
    list.forEach((x, k) => x.w.classList.toggle("sd-sm-hubhide", k !== i));
    btns.forEach((b, k) => { b.classList.toggle("is-on", k === i); b.setAttribute("aria-selected", k === i ? "true" : "false"); });
    hub.classList.toggle("is-own", list[i].g.classList.contains("sd-sm-own"));
  }
  function table() {
    const parts = [];
    const cols = list.map((x) => {
      const rows = x.g.__sdRows && x.g.__sdRows.length ? x.g.__sdRows
        : [{ appid: String(APPID), name: baseTitle, kind: "base", have: x.g.classList.contains("sd-sm-own") }];
      rows.forEach((r) => {
        const key = r.appid || r.name;
        if (!parts.some((q) => q.key === key)) parts.push({ key, name: r.name, kind: r.kind || "dlc", have: r.have, p: r.p || null });
      });
      return new Set(rows.map((r) => r.appid || r.name));
    });
    parts.sort((a, b) => (a.kind === "base" ? -1 : 0) - (b.kind === "base" ? -1 : 0));
    parts.forEach((q) => { if (q.kind === "base" && !q.p) { const bp = shownPrice($(".game_purchase_action", base)); if (bp) q.p = { now: bp.now }; } });
    const kindTxt = (k) => (k === "base" ? L("Base", "Oyun") : k === "bonus" ? "+" + L("Bonus", "Bonus") : "+DLC");
    let html = '<table class="sd-sm-cmptab"><thead><tr><th></th>' +
      list.map((x, i) => '<th><button type="button" class="sd-sm-cmpcol' + (i === cur ? " is-on" : "") + '" data-i="' + i + '">' + esc(shortOf(x.g)) + "</button></th>").join("") +
      "</tr></thead><tbody>";
    parts.forEach((q) => {
      html += '<tr><td class="sd-sm-cmpname' + (q.have ? " own" : "") + '"><span class="sd-sm-kind ' + q.kind + '">' + esc(kindTxt(q.kind)) + "</span><span class=\"sd-sm-cmpn\">" + esc(q.name) + "</span>" +
        (q.p ? '<i class="sd-sm-cmpp">' + esc(q.p.now === 0 ? L("Free", "Ücretsiz") : fmt(q.p.now)) + "</i>" : "") + "</td>" +
        cols.map((c) => '<td class="sd-sm-cmpcell">' + (c.has(q.key) ? '<b class="yes">✓</b>' : '<span class="no">–</span>') + "</td>").join("") + "</tr>";
    });
    html += '<tr class="sd-sm-cmpprice"><td>' + esc(L("Price", "Fiyat")) + "</td>" +
      list.map((x) => { const p = shownPrice($(".game_purchase_action", x.g)); return "<td>" + (p ? esc(p.now === 0 ? L("Free", "Ücretsiz") : fmt(p.now)) : "–") + "</td>"; }).join("") +
      "</tr></tbody></table>";
    cmp.innerHTML = html;
    $$(".sd-sm-cmpcol", cmp).forEach((b) => b.addEventListener("click", () => { pick(+b.dataset.i); flip(); }));
  }
  const keysOf = (x) => (x.g.__sdRows && x.g.__sdRows.length ? x.g.__sdRows.map((r) => r.appid || r.name) : [String(APPID)]);
  const sets = list.map((x) => new Set(keysOf(x)));
  const allKeys = new Set([].concat(...list.map(keysOf)));
  const differ = Array.from(allKeys).some((k) => sets.some((st) => !st.has(k)));
  let pic = "";
  if (!differ) {
    const sc = $$("script", area).map((x) => x.textContent).find((t) => /ShowComparisonDialog/.test(t)) || "";
    const m = sc.match(/https?:\\?\/\\?\/[^"'\s<>]+?\.(?:jpe?g|png|webp|gif)(?:\?[^"'\s<>\\]*)?/i);
    if (m) pic = m[0].replace(/\\\//g, "/");
  }
  if (!differ && !pic) cmpBtn.hidden = true;
  function flip() {
    open = !open;
    if (open && differ) table();
    else if (open && !cmp.firstChild) {
      const im = el("img", "sd-sm-cmpimg");
      im.src = pic;
      im.alt = L("Edition comparison", "Sürüm karşılaştırması");
      cmp.appendChild(im);
    }
    cmp.hidden = !open;
    body.hidden = open;
    hub.classList.toggle("is-cmp", open);
    cmpBtn.textContent = open ? L("Back to edition", "Sürüme dön") : L("Compare Editions", "Sürümleri karşılaştır");
    cmpBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  cmpBtn.addEventListener("click", flip);
  cmpBtn.textContent = L("Compare Editions", "Sürümleri karşılaştır");
  cmpBtn.setAttribute("aria-expanded", "false");
  pick(0);
}

function buyOrder(area, isBundle, baseEd) {
  const rank = (c) => {
    if (c.classList.contains("sd-sm-buyhead")) return 0;
    if (c.classList.contains("sd-sm-hub")) return 1;
    if (c.classList.contains("sd-sm-xhub-b")) return 4;
    if (c.classList.contains("sd-sm-xhub")) return 3;
    if (c.classList.contains("sd-sm-bundles")) return 4;
    if (c.tagName === "A" && /\/bundlelist\//.test(c.getAttribute("href") || "")) return 4;
    if (c.id === "gameAreaDLCSection" || c.classList.contains("sd-sm-packs")) return 3;
    if (c.classList.contains("game_area_purchase_game_wrapper") || c.classList.contains("game_purchase_sub_dropdown")) {
      if (c.classList.contains("demo_above_purchase") || $(".demo_above_purchase", c)) return 0;
      const g = $(".sd-sm-ed", c) || $(".game_area_purchase_game", c);
      if (g && isBundle(g)) return 4;
      if (baseEd && c.contains(baseEd)) return 1;
      return 2;
    }
    return -1;
  };
  let last = 0;
  const ranked = Array.from(area.children).map((c, i) => {
    let r = rank(c);
    if (r < 0) r = last; else last = r;
    return { c, r, i };
  });
  if (ranked.every((x, k) => k === 0 || ranked[k - 1].r <= x.r)) return;
  ranked.sort((a, b) => a.r - b.r || a.i - b.i);
  ranked.forEach((x) => area.appendChild(x.c));
}

function fold(card, head, body) {
  card.classList.add("sd-sm-fold");
  head.classList.add("sd-sm-foldhead");
  head.setAttribute("role", "button");
  head.setAttribute("tabindex", "0");
  head.setAttribute("aria-expanded", "false");
  head.insertAdjacentHTML("beforeend", '<span class="sd-sm-foldchev">' + CHEVRON_ICON + "</span>");
  body.classList.add("sd-sm-foldbody");
  body.hidden = true;
  card.append(head, body);
  const flip = () => {
    const open = body.hidden;
    body.hidden = !open;
    card.classList.toggle("is-open", open);
    head.setAttribute("aria-expanded", open ? "true" : "false");
  };
  head.addEventListener("click", (e) => { if (!e.target.closest("a, button, input")) flip(); });
  head.addEventListener("keydown", (e) => {
    if (e.target === head && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); flip(); }
  });
}
const foldMeta = (parts) => '<span class="sd-sm-foldmeta">' + parts.filter(Boolean).join('<i aria-hidden="true">·</i>') + "</span>";
const foldPrice = (label, value) => '<span class="sd-sm-foldprice"><span class="sd-sm-k">' + esc(label) + "</span>" + value + "</span>";

function bundlesFold(area, fmt, isBundle) {
  const dlcSec = $("#gameAreaDLCSection");
  const wraps = [];
  let other = $$(".game_purchase_sub_dropdown", area).length;
  $$(".game_area_purchase_game_wrapper", area).forEach((w) => {
    if ((dlcSec && dlcSec.contains(w)) || w.closest(".game_purchase_sub_dropdown")) return;
    const g = $(".sd-sm-ed", w);
    if (!g) return;
    if (isBundle(g)) wraps.push(w);
    else other++;
  });
  if (wraps.length < BUNDLE_FOLD_MIN || !other) return;
  let lo = Infinity, hi = -Infinity, sale = 0, nOwn = 0, nWish = 0;
  wraps.forEach((w) => {
    const g = $(".sd-sm-ed", w);
    if (g.classList.contains("sd-sm-own")) { nOwn++; return; }
    if (g.classList.contains("sd-sm-wish")) nWish++;
    const p = shownPrice($(".game_purchase_action", g));
    if (!p) return;
    lo = Math.min(lo, p.now); hi = Math.max(hi, p.now);
    if (p.pct > sale) sale = p.pct;
  });
  const card = el("section", "sd-sm-bundles");
  const head = el("div", "", '<h2 class="sd-sm-foldtitle">' + esc(L("Bundles", "Paketler")) + "</h2>" +
    foldMeta([
      esc(wraps.length + L(" bundles", " paket")),
      nOwn ? '<b class="own">' + esc(nOwn + L(" owned", " sende")) + "</b>" : "",
      nWish ? '<b class="wish">' + esc(nWish + L(" on wishlist", " istek listende")) + "</b>" : "",
    ]) + '<span class="sd-sm-grow"></span>');
  if (isFinite(lo)) {
    const val = (sale ? '<span class="sd-sm-disc">' + esc(L("up to", "en çok")) + " -" + sale + "%</span>" : "") +
      "<b>" + esc(lo === hi ? fmt(lo) : fmt(lo) + " – " + fmt(hi)) + "</b>";
    head.insertAdjacentHTML("beforeend", foldPrice(L("Bundle prices", "Paket fiyatları"), val));
  }
  const body = el("div");
  wraps[0].before(card);
  wraps.forEach((w) => body.appendChild(w));
  fold(card, head, body);
}

function dlcPacks(fmt) {
  const sec = $("#gameAreaDLCSection");
  if (!sec) return;
  const packs = Array.from(sec.children).filter((c) => c.classList.contains("game_area_purchase_game_wrapper") && $(".sd-sm-ed", c));
  if (!packs.length) return;
  let lo = Infinity, hi = -Infinity, sale = 0, nOwn = 0, nWish = 0, nItems = 0;
  packs.forEach((w) => {
    const g = $(".sd-sm-ed", w);
    nItems += $$(".sd-sm-incrow", g).length;
    if (g.classList.contains("sd-sm-own")) { nOwn++; return; }
    if (g.classList.contains("sd-sm-wish")) nWish++;
    const p = priceIn($(".game_purchase_action", g));
    if (!p) return;
    lo = Math.min(lo, p.now); hi = Math.max(hi, p.now);
    if (p.was > p.now) sale = Math.max(sale, Math.round((1 - p.now / p.was) * 100));
  });
  const card = el("section", "sd-sm-packs");
  const head = el("div", "", '<h2 class="sd-sm-foldtitle">' + esc(L("DLC Packs", "DLC Paketleri")) + "</h2>" +
    foldMeta([
      esc(packs.length + (packs.length === 1 ? L(" pack", " paket") : L(" packs", " paket"))),
      nItems ? esc(nItems + L(" items in all", " öge toplamda")) : "",
      nOwn ? '<b class="own">' + esc(nOwn + L(" owned", " sende")) + "</b>" : "",
      nWish ? '<b class="wish">' + esc(nWish + L(" on wishlist", " istek listende")) + "</b>" : "",
    ]) + '<span class="sd-sm-grow"></span>');
  if (isFinite(lo)) {
    const val = (sale ? '<span class="sd-sm-disc">' + esc(L("up to", "en çok")) + " -" + sale + "%</span>" : "") +
      "<b>" + esc(lo === hi ? fmt(lo) : fmt(lo) + " – " + fmt(hi)) + "</b>";
    head.insertAdjacentHTML("beforeend", foldPrice(packs.length === 1 ? L("Price", "Fiyat") : L("Pack prices", "Paket fiyatları"), val));
  }
  const body = el("div");
  packs.forEach((w) => body.appendChild(w));
  fold(card, head, body);
  sec.before(card);
}

const DLC_FIRST = 50;
function dlcs(fmt) {
  const sec = $("#gameAreaDLCSection");
  const form = document.forms.add_all_dlc_to_cart;
  if (!sec || !form) return;
  sec.classList.add("sd-sm-dlc");
  const rows = $$(".game_area_dlc_row", sec).map((r) => {
    const input = $('input[name^="subid"]', r);
    const appid = r.dataset.dsAppid;
    const p = priceIn($(".game_area_dlc_price", r));
    const own = r.classList.contains("ds_owned") || owns(appid);
    const wish = !own && (r.classList.contains("ds_wishlist") || wants(appid));
    const sub = input ? (() => { try { return JSON.parse(input.value); } catch (e) { return +input.value; } })() : null;
    return { r, appid, p, own, wish, sub, pick: !own && sub && p && p.now > 0 };
  });
  if (!rows.length) return;
  const sel = new Set();
  const nOwn = rows.filter((x) => x.own).length;
  const nWish = rows.filter((x) => x.wish).length;
  const h = $("h2", sec);

  rows.forEach((x) => {
    const r = x.r;
    r.classList.add("sd-sm-drow");
    if (x.own) r.classList.add("sd-sm-own"); else if (x.wish) r.classList.add("sd-sm-wish");
    const box = el("span", "sd-sm-ck");
    if (x.own) { r.title = L("In your library", "Kütüphanende"); box.innerHTML = icon("M5 12.5l4.5 4.5L19 7.5"); }
    else if (x.wish) r.title = L("On your wishlist", "İstek listende");
    if (x.pick) {
      box.classList.add("on");
      box.setAttribute("role", "checkbox");
      box.setAttribute("tabindex", "0");
      box.setAttribute("aria-checked", "false");
      box.setAttribute("aria-label", L("Select ", "Seç: ") + ($(".game_area_dlc_name", r) || r).textContent.trim().replace(/\s+/g, " "));
      const flip = (e) => {
        e.preventDefault(); e.stopPropagation();
        sel.has(x) ? sel.delete(x) : sel.add(x);
        paint();
      };
      box.addEventListener("click", flip);
      box.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") flip(e); });
    }
    r.prepend(box);
    if (x.p && x.p.now === 0) r.classList.add("sd-sm-free");
  });

  const pickable = rows.filter((x) => x.pick);
  const steamAll = $("#dlc_purchase_action", sec);
  const foot = el("div", "sd-sm-dlcfoot");
  const left = el("span", "sd-sm-dlcl");
  const note = el("span", "sd-sm-k");
  const bWish = el("button", "sd-sm-sbtn wish", esc(L("Select wishlist", "İstek listesini seç")));
  const bClear = el("button", "sd-sm-sbtn", esc(L("Clear", "Temizle")));
  [bWish, bClear].forEach((b) => { b.type = "button"; });
  left.append(note, bWish, bClear);
  const total = el("span", "sd-sm-total");
  const go = el("button", "sd-sm-cta");
  go.type = "button";
  foot.append(left, total, go);
  bWish.addEventListener("click", () => { pickable.filter((x) => x.wish).forEach((x) => sel.add(x)); paint(); });
  bClear.addEventListener("click", () => { sel.clear(); paint(); });
  go.addEventListener("click", () => {
    const list = (sel.size ? Array.from(sel) : pickable).map((x) => x.sub);
    if (!list.length) return;
    addSubs(list, form);
  });

  function paint() {
    rows.forEach((x) => {
      if (!x.pick) return;
      const on = sel.has(x);
      x.r.classList.toggle("sd-sm-picked", on);
      x.r.firstElementChild.setAttribute("aria-checked", on ? "true" : "false");
    });
    const list = sel.size ? Array.from(sel) : pickable;
    let now = 0, was = 0;
    list.forEach((x) => { now += x.p.now; was += x.p.was; });
    total.innerHTML = !list.length ? "" : was > now
      ? '<span class="sd-sm-disc">-' + Math.round((1 - now / was) * 100) + '%</span><span class="sd-sm-price"><span class="sd-sm-was">' + esc(fmt(was)) + '</span><span class="sd-sm-now">' + esc(fmt(now)) + "</span></span>"
      : "<b>" + esc(fmt(now)) + "</b>";
    go.textContent = sel.size ? L("Add " + sel.size + " selected to Cart", "Seçilen " + sel.size + " ögeyi sepete ekle")
      : L("Add all you don't own (" + pickable.length + ")", "Sende olmayanların hepsini ekle (" + pickable.length + ")");
    note.textContent = sel.size ? L(sel.size + " selected", sel.size + " seçili") : (nOwn ? L("Owned DLCs are skipped.", "Sende olan DLC'ler atlanır.") : "");
    bWish.hidden = !pickable.some((x) => x.wish && !sel.has(x));
    bClear.hidden = !sel.size;
  }
  if (pickable.length) {
    sec.appendChild(foot);
    if (steamAll) steamAll.classList.add("sd-sm-hide");
    paint();
  } else {
    sec.appendChild(el("div", "sd-sm-dlcfoot", '<span class="sd-sm-k">' + esc(L("You own every DLC listed here.", "Buradaki DLC'lerin hepsi sende.")) + "</span>"));
    if (steamAll) sec.lastElementChild.appendChild(steamAll);
  }

  const more = $("#game_area_dlc_expanded", sec);
  if (more && rows.length > 5) {
    sec.classList.add("sd-sm-dlc-more");
    if (rows.length <= DLC_FIRST) sec.classList.add("sd-sm-dlc-full", "sd-sm-dlc-nofoot");
    else {
      rows.slice(DLC_FIRST).forEach((x) => x.r.classList.add("sd-sm-dlc-over"));
      const cnt = $$("#dlc_footer .dlc_footer_element", sec).find((e) => e.id !== "dlc_show_all_link");
      if (cnt) cnt.textContent = cnt.textContent.replace(/(\d+)\s*-\s*\d+/, "$1 - " + DLC_FIRST);
      const all = $("#dlc_show_all_link", sec);
      if (all) all.addEventListener("click", () => sec.classList.add("sd-sm-dlc-full"));
    }
  }

  const nFree = rows.filter((x) => !x.own && x.p && x.p.now === 0).length;
  const head = el("div");
  if (h) {
    const note = $(".note", h);
    const em = note && $("em", note);
    const total = Math.max(rows.length, +((em ? em.textContent : "").replace(/\D/g, "")) || 0);
    const partial = total > rows.length;
    h.classList.add("sd-sm-foldtitle");
    head.appendChild(h);
    head.insertAdjacentHTML("beforeend", foldMeta([
      esc(total.toLocaleString(TR ? "tr-TR" : "en-US") + " DLC"),
      nOwn ? '<b class="own">' + esc(nOwn + L(" owned", " sende")) + "</b>" : "",
      nWish ? '<b class="wish">' + esc(nWish + L(" on wishlist", " istek listende")) + "</b>" : "",
      nFree ? '<b class="free">' + esc(nFree + L(" free", " ücretsiz")) + "</b>" : "",
    ]) + '<span class="sd-sm-grow"></span>');
    if (pickable.length) {
      let now = 0, was = 0;
      pickable.forEach((x) => { now += x.p.now; was += x.p.was; });
      const val = (was > now ? '<span class="sd-sm-disc">-' + Math.round((1 - now / was) * 100) + "%</span>" : "") + "<b>" + esc(fmt(now)) + "</b>";
      const label = partial
        ? L("First " + rows.length + " listed: " + pickable.length + " you don't own", "Listelenen ilk " + rows.length + " DLC'de sende olmayan " + pickable.length)
        : L(pickable.length + " you don't own", "Sende olmayan " + pickable.length + " DLC");
      head.insertAdjacentHTML("beforeend", foldPrice(label, val));
    }
    const foot = $$(".sd-sm-dlcfoot", sec).pop();
    if (note && foot) (foot.firstElementChild && foot.firstElementChild.classList.contains("sd-sm-dlcl") ? foot.firstElementChild : foot).prepend(note);
  }
  const body = el("div");
  Array.from(sec.childNodes).forEach((n) => body.appendChild(n));
  fold(sec, head, body);
}

function addSubs(list, form) {
  if (window.g_bUseNewCartAPI && typeof window.AddItemToCart === "function") {
    window.AddItemToCart(list.length === 1 ? list[0] : list);
    return;
  }
  const keep = new Set(list.map(String));
  const ins = $$('input[name^="subid"]', form);
  ins.forEach((i) => { if (!keep.has(String(i.value))) i.disabled = true; });
  form.submit();
  setTimeout(() => ins.forEach((i) => { i.disabled = false; }), 3000);
}

const SVG = (d, extra) => '<svg viewBox="0 0 24 24" aria-hidden="true"' + (extra || "") + ">" + d.split("|").map((x) => '<path d="' + x + '"></path>').join("") + "</svg>";
const I = {
  check: "M5 12.5l4.5 4.5L19 7.5", cross: "M7 7l10 10|M17 7L7 17", dash: "M8 12h8",
  shield: "M12 3l7 3v6c0 4.2-3 7.6-7 9-4-1.4-7-4.8-7-9V6z|M12 8v4.5|M12 16h.01",
  info: "M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 0 0 0-17z|M12 8v4.5|M12 16h.01",
  pad: "M7 8h10a4 4 0 0 1 4 4.5l-.5 3a2.5 2.5 0 0 1-4.3 1.2L14.5 15h-5l-1.7 1.7a2.5 2.5 0 0 1-4.3-1.2l-.5-3A4 4 0 0 1 7 8z|M8 11v3|M6.5 12.5h3|M15.5 11h.01|M17.5 13.5h.01",
  bag: "M6 8h12l-1 12H7z|M9 8V6a3 3 0 0 1 6 0v2",
  thumb: "M7 11v9H4v-9z|M7 11l4-7a2 2 0 0 1 3 2l-1 4h5a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H7",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  people: "M9 5.8a3.2 3.2 0 1 0 0 6.4a3.2 3.2 0 0 0 0-6.4z|M3.5 19a5.5 5.5 0 0 1 11 0|M15.5 6.2a3 3 0 0 1 0 5.6|M17 14a5 5 0 0 1 3.5 5",
  star: "M12 4l2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z",
};
const P2 = "M8 11a3 3 0 1 0 0-6a3 3 0 0 0 0 6z|M16 11a3 3 0 1 0 0-6a3 3 0 0 0 0 6z|M2.5 19a5.5 5.5 0 0 1 11 0|M10.5 19a5.5 5.5 0 0 1 11 0";
const SWORDS = "M4 4l9.5 9.5|M20 4l-9.5 9.5|M6 14l4 4|M14 18l4-4|M3.5 20.5l3-3|M20.5 20.5l-3-3";
const GLOBE = "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z|M3 12h18|M12 3c3 3.5 3 14.5 0 18|M12 3c-3 3.5-3 14.5 0 18";
const SPLIT = "M3 5h18v14H3z|M12 5v14";
const SCREEN = "M3 5h18v11H3z|M8 20h8";
const HEADSET = "M3 8h18v8h-6l-2-2h-2l-2 2H3z";
const FEAT = {
  2: "M12 11.5a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7z|M5 20a7 7 0 0 1 14 0",
  1: I.people,
  49: SWORDS,
  36: GLOBE,
  47: "M10 3h4v4h-4z|M3 17h4v4H3z|M17 17h4v4h-4z|M12 7v5|M5 17v-3h14v3",
  9: P2,
  38: "M2 9.5a14 14 0 0 1 20 0|M5 12.5a10 10 0 0 1 14 0|M8 15.5a5.5 5.5 0 0 1 8 0|M12 19h.01",
  48: "M9 3v5|M15 3v5|M7 8h10v3a5 5 0 0 1-10 0z|M12 16v5",
  24: SPLIT,
  37: SPLIT + "|M5.5 10l3 3|M8.5 10l-3 3",
  39: SPLIT + "|M15 11.5h4|M17 9.5v4",
  27: "M2 6h12v9H2z|M16 9h6v11h-6z|M5 19h6",
  20: "M4 4h16v6H4z|M4 14h16v6H4z|M7.5 7h.01|M7.5 17h.01",
  22: "M7.7 4.2h8.6v4.7a4.3 4.3 0 0 1-8.6 0z|M7.7 6H5.1a2.8 2.8 0 0 0 3.2 4.3M16.3 6h2.6a2.8 2.8 0 0 1-3.2 4.3M12 13.2v3.3M8.6 19.8a3.4 3.4 0 0 1 6.8 0z",
  23: "M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9a4.5 4.5 0 0 0 1 9z",
  25: "M4 20v-6h5v6|M9 20V8h6v12|M15 20v-9h5v9",
  15: "M4 4v16h16|M7.5 14.5l3.5-3.5 3 3 5-6",
  28: I.pad, 18: I.pad,
  29: "M6 4h9l3 3v13H6z|M9 10h6|M9 14h6",
  30: "M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z",
  17: "M4 20h4L19 9l-4-4L4 16z|M13 7l4 4",
  16: "M8 7l-5 5 5 5|M16 7l5 5-5 5|M14 4l-4 16",
  13: "M4 6h16v12H4z|M7 14h4|M13 14h4|M7 11h10",
  14: "M12 4a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3z|M6 11a6 6 0 0 0 12 0|M12 17v3",
  35: I.bag,
  8: I.shield,
  32: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z|M10 21h4",
  40: "M6 4h12l3 5-9 11L3 9z|M3 9h18|M9 4l3 5 3-5",
  41: "M8 3h8v18H8z|M11 18h2", 42: "M5 4h14v16H5z|M11 17h2", 43: SCREEN,
  44: SCREEN + "|M9 10.5l2 2 4-4",
  61: "M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8z|M12 3v2|M12 19v2|M3 12h2|M19 12h2|M5.6 5.6l1.4 1.4|M17 17l1.4 1.4|M5.6 18.4L7 17|M17 7l1.4-1.4",
  62: "M4 11l8-6 8 6|M6 10v9h12v-9|M10 19v-4h4v4",
  52: "M10 3h4v9l-1 1.5V21h-2v-7.5L10 12z|M10 7h4",
  31: HEADSET, 53: HEADSET,
  54: HEADSET + "|M12 3v2.5|M9.5 4.5l1 1|M14.5 4.5l-1 1",
};
const FEAT_LABEL = [
  [/VR Only|Yalnızca VR|Sadece VR/i, FEAT[54]], [/Tracked|Hareket takipli/i, FEAT[52]], [/VR/i, HEADSET],
  [/Timeline|Zaman çizelgesi/i, "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z|M12 7v5l3 2"],
  [/\bMods?\b/i, "M9 3h6v3a2 2 0 1 0 4 0V3h2v18h-6v-3a2 2 0 1 0-4 0v3H3V3h6z"],
  [/Level editor|Seviye düzenleyici/i, FEAT[17]], [/HDR/i, FEAT[61]],
];
const featIcon = (id, label) => FEAT[id] || ((FEAT_LABEL.find(([re]) => re.test(label)) || [])[1]) || I.star;

const ACC = [
  [L("Gameplay", "Oynanış"), [["bAccessibilityDifficultyLevels", "Adjustable Difficulty", "Ayarlanabilir zorluk"], ["bAccessibilitySaveAnytime", "Save Anytime", "Her an kayıt"]]],
  [L("Audio", "Ses"), [["bAccessibilityBackgroundVolumeControls", "Custom Volume Controls", "Ses düzeyi ayarları"], ["bAccessibilityNarratedMenus", "Narrated Game Menus", "Sesli menüler"], ["bAccessibilityStereoSound", "Stereo Sound", "Stereo ses"], ["bAccessibilitySurroundSound", "Surround Sound", "Çevresel ses"]]],
  [L("Visual", "Görsel"), [["bAccessibilityResizableUI", "Adjustable Text Size", "Yazı boyutu"], ["bAccessibilitySubtitles", "Subtitle Options", "Altyazı seçenekleri"], ["bAccessibilityColorAlternatives", "Color Alternatives", "Renk seçenekleri"], ["bAccessibilityContrastControls", "Contrast Controls", "Kontrast ayarları"], ["bAccessibilityCameraComfort", "Camera Comfort", "Kamera konforu"], ["bAccessibilityPlayableWithoutVision", "Playable without Vision", "Görmeden oynanabilir"]]],
  [L("Input", "Kontrol"), [["bAccessibilityKeyboardOnlyOption", "Keyboard Only Option", "Yalnız klavye"], ["bAccessibilityMouseOnlyOption", "Mouse Only Option", "Yalnız fare"], ["bAccessibilityTouchOnlyOption", "Touch Only Option", "Yalnız dokunmatik"], ["bAccessibilityPlayableWithoutQuicktimeEvents", "Playable without Quick Time Events", "QTE olmadan oynanabilir"], ["bAccessibilityPlayableAtYourOwnPace", "Playable at Your Own Pace", "Kendi hızında oynanabilir"], ["bAccessibilityChatTexttoSpeech", "Chat Text-to-speech", "Sohbet: yazıdan sese"], ["bAccessibilityChatSpeechtoText", "Chat Speech-to-text", "Sohbet: sesten yazıya"]]],
];
const LANG_NAMES = {
  english: ["English", "İngilizce"], turkish: ["Turkish", "Türkçe"], german: ["German", "Almanca"], french: ["French", "Fransızca"],
  italian: ["Italian", "İtalyanca"], spanish: ["Spanish - Spain", "İspanyolca - İspanya", "Kastilya İspanyolcası"], latam: ["Spanish - Latin America", "İspanyolca - Latin Amerika", "Latin Amerika İspanyolcası"],
  russian: ["Russian", "Rusça"], polish: ["Polish", "Lehçe"], brazilian: ["Portuguese - Brazil", "Portekizce - Brezilya", "Brezilya Portekizcesi"], portuguese: ["Portuguese - Portugal", "Portekizce - Portekiz"],
  japanese: ["Japanese", "Japonca"], koreana: ["Korean", "Korece"], schinese: ["Simplified Chinese", "Basitleştirilmiş Çince"], tchinese: ["Traditional Chinese", "Geleneksel Çince"],
  arabic: ["Arabic", "Arapça"], thai: ["Thai", "Tayca"], ukrainian: ["Ukrainian", "Ukraynaca"], dutch: ["Dutch", "Felemenkçe"], czech: ["Czech", "Çekçe"],
  hungarian: ["Hungarian", "Macarca"], swedish: ["Swedish", "İsveççe"], danish: ["Danish", "Danca"], norwegian: ["Norwegian", "Norveççe"], finnish: ["Finnish", "Fince"],
  greek: ["Greek", "Yunanca"], romanian: ["Romanian", "Romence"], bulgarian: ["Bulgarian", "Bulgarca"], vietnamese: ["Vietnamese", "Vietnamca"], indonesian: ["Indonesian", "Endonezce"],
};
const propsOf = (sel) => { const e = $(sel); try { return e ? JSON.parse(e.getAttribute("data-props") || "{}") : null; } catch (x) { return null; } };
const sect = (title, cnt) => {
  const s = el("section", "sd-sm-rsec");
  s.appendChild(el("div", "sd-sm-sh", '<h2 class="sd-sm-h2">' + esc(title) + "</h2>" + (cnt ? '<span class="sd-sm-cnt">' + esc(cnt) + "</span>" : "")));
  return s;
};

function languages() {
  const table = $("table.game_language_options");
  if (!table) return null;
  const trs = $$("tr", table).filter((tr) => $("td", tr));
  const rows = trs.map((tr) => {
    const td = $$("td", tr);
    const name = (td[0] && td[0].textContent || "").trim();
    if (!name) return null;
    const unsup = tr.classList.contains("unsupported") || td.length < 4 ||
      (td[1] && (+td[1].getAttribute("colspan") > 1 || td[1].classList.contains("unsupported_col")));
    if (unsup) return { name, supported: false, cells: [false, false, false] };
    return { name, supported: true, cells: td.slice(1, 4).map((c) => /✔|✓/.test(c.textContent) || !!$("span", c)) };
  }).filter(Boolean);
  if (!rows.length) return null;
  const keys = Array.isArray(window.g_Languages) && window.g_Languages.length ? window.g_Languages : ["english"];
  const find = (k) => { const n = LANG_NAMES[k] || [k]; return rows.find((r) => n.some((x) => x.toLowerCase() === r.name.toLowerCase())); };
  const mine = keys.map((k) => ({ k, row: find(k), label: (LANG_NAMES[k] || [k])[TR ? 1 : 0] })).slice(0, 3);
  const card = el("div", "sd-sm-langblk");
  const COLS = [L("Interface", "Arayüz"), L("Full audio", "Seslendirme"), L("Subtitles", "Altyazı")];
  mine.forEach((m) => {
    const box = el("div", "sd-sm-mylang");
    box.appendChild(el("div", "sd-sm-mylang-h", "<b>" + esc(m.row ? m.row.name : m.label) + "</b>"));
    if (m.row && m.row.supported) {
      box.appendChild(el("div", "sd-sm-cells", m.row.cells.map((v, i) =>
        '<div class="sd-sm-cell ' + (v ? "yes" : "no") + '" aria-label="' + esc(COLS[i] + (v ? L(": yes", ": evet") : L(": no", ": hayır"))) + '">' + SVG(v ? I.check : I.cross) + "<span>" + esc(COLS[i]) + "</span></div>").join("")));
    } else {
      box.appendChild(el("div", "sd-sm-langmiss", esc(TR ? "Bu oyunda " + m.label + " yok." : "This game doesn't support " + m.label + ".")));
    }
    card.appendChild(box);
  });
  const supRows = rows.filter((r) => r.supported);
  const mineRows = new Set(mine.map((m) => m.row).filter((r) => r && r.supported));
  const ordered = Array.from(mineRows).concat(supRows.filter((r) => !mineRows.has(r)));
  const tbl = el("div", "sd-sm-ltable");
  tbl.setAttribute("role", "table");
  tbl.hidden = true;
  tbl.innerHTML = '<div class="sd-sm-lrow head" role="row"><span role="columnheader">' + esc(L("Language", "Dil")) + "</span>" + COLS.map((c) => '<span role="columnheader">' + esc(c) + "</span>").join("") + "</div>" +
    ordered.map((r) => '<div class="sd-sm-lrow' + (mineRows.has(r) ? " mine" : "") + '" role="row"><span role="cell">' + esc(r.name) + "</span>" +
      r.cells.map((v, i) => '<span role="cell" class="' + (v ? "yes" : "no") + '" aria-label="' + esc(COLS[i] + (v ? L(": yes", ": evet") : L(": no", ": hayır"))) + '">' + SVG(v ? I.check : I.dash) + "</span>").join("") + "</div>").join("");
  card.appendChild(tbl);
  const b = el("button", "sd-sm-sbtn wide");
  b.type = "button";
  const lab = () => { b.textContent = tbl.hidden ? L("Show all languages", "Tüm dilleri göster") : L("Hide languages", "Dilleri gizle"); b.setAttribute("aria-expanded", String(!tbl.hidden)); };
  b.addEventListener("click", () => { tbl.hidden = !tbl.hidden; lab(); });
  lab();
  card.appendChild(b);
  root.classList.add("sd-sm-r-lang");
  return card;
}

const PLAYER_MODES = new Set([2, 1, 49, 36, 47, 9, 38, 48, 24, 37, 39, 27, 20]);
const DEDUP_FEATS = new Set([22, 28, 18, 35]);
const REMOTE_DEV = { 41: ["Phone", "Telefon"], 42: ["Tablet", "Tablet"], 43: ["TV", "TV"] };
const FEAT_DESC = {
  23: ["Syncs saves across devices", "Kayıtlar cihazlar arasında eşitlenir"],
  62: ["Shareable with your Steam Family", "Steam Ailenle paylaşılabilir"],
  61: ["Supports HDR displays", "HDR ekranları destekler"],
  29: ["Drops trading cards as you play", "Oynadıkça koleksiyon kartı düşer"],
  30: ["Community mods and custom content", "Topluluk modları ve özel içerikler"],
  25: ["Global and friend score rankings", "Küresel ve arkadaş skor sıralamaları"],
  15: ["Tracks gameplay statistics", "Oyun içi istatistikleri takip eder"],
  17: ["Create and share custom levels", "Özel harita ve seviye oluşturma"],
  16: ["Modding and developer tools included", "Mod ve geliştirici araçları içerir"],
  13: ["Closed captions for sound cues", "Ses ipuçları için betimleyici altyazı"],
  14: ["Developer commentary track included", "Geliştirici yorum kaydı içerir"],
  8: ["Protected by VAC on secure servers", "Güvenli sunucularda VAC korumalı"],
  32: ["Notifies you when it's your turn", "Sıran geldiğinde bildirim gönderir"],
  40: ["Unlocks SteamVR Home items", "SteamVR Home öğeleri kazandırır"],
  41: ["Stream from PC to phone", "PC'den telefona yayınlanabilir"],
  42: ["Stream from PC to tablet", "PC'den tablete yayınlanabilir"],
  43: ["Stream from PC to TV", "PC'den televizyona yayınlanabilir"],
  44: ["Invite friends to play locally online", "Arkadaşlarını çevrimiçi yerel oyuna davet et"],
  52: ["Supports VR motion controllers", "VR hareket kumandalarını destekler"],
  31: ["Playable with or without a VR headset", "VR başlığıyla da başlıksız da oynanabilir"],
  53: ["Playable with or without a VR headset", "VR başlığıyla da başlıksız da oynanabilir"],
  54: ["Requires a VR headset", "VR başlığı gerektirir"],
};
const FEAT_DESC_LABEL = [
  [/Timeline|Zaman çizelgesi/i, ["Marks key moments in game recording", "Oyun kaydında önemli anları işaretler"]],
  [/\bMods?\b/i, ["Supports community modifications", "Topluluk modlarını destekler"]],
  [/HDR/i, FEAT_DESC[61]],
  [/VR Only|Yalnızca VR|Sadece VR/i, FEAT_DESC[54]],
  [/VR/i, FEAT_DESC[53]],
];
const featDesc = (id, label) => {
  const d = FEAT_DESC[id] || ((FEAT_DESC_LABEL.find(([re]) => re.test(label)) || [])[1]);
  return d ? (TR ? d[1] : d[0]) : "";
};
const shortMode = (id, label) => {
  if (id === 27) return L("Cross-Platform", "Çapraz Platform");
  if (id === 37) return L("Split Screen PvP", "Bölünmüş Ekran PvP");
  if (id === 39) return L("Split Screen Co-op", "Bölünmüş Ekran Eşli");
  if (id === 24) return L("Split Screen", "Bölünmüş Ekran");
  return label;
};

function splitFeatures() {
  const list = $$("#category_block .game_area_features_list_ctn > a.game_area_details_specs_ctn");
  if (!list.length) return { modes: null, extras: [] };
  const modesWrap = el("div", "sd-sm-modes");
  modesWrap.setAttribute("role", "list");
  const extras = [];
  const remote = [];
  list.forEach((a) => {
    const label = ($(".label", a) || a).textContent.trim();
    const href = a.getAttribute("href");
    const id = +((href || "").match(/category2=(\d+)/) || [])[1];
    if (PLAYER_MODES.has(id)) {
      const m = el("a", "sd-sm-mode", SVG(featIcon(id, label)) + "<span>" + esc(shortMode(id, label)) + "</span>");
      m.href = href;
      m.setAttribute("role", "listitem");
      m.title = label;
      m.setAttribute("aria-label", label);
      modesWrap.appendChild(m);
      return;
    }
    if (DEDUP_FEATS.has(id)) return;
    if (REMOTE_DEV[id]) { remote.push({ id, label, href }); return; }
    extras.push({ id, ic: featIcon(id, label), color: id === 54 ? "warn" : "feat", title: label, text: featDesc(id, label), href, sameTab: true });
  });
  if (remote.length >= 2) {
    const devs = remote.map((r) => (TR ? REMOTE_DEV[r.id][1] : REMOTE_DEV[r.id][0]));
    extras.push({
      id: 43, ic: FEAT[43], color: "feat", title: "Remote Play",
      text: L("Stream from PC to ", "PC'den yayın: ") + devs.join(", "),
      href: remote[0].href, sameTab: true,
    });
  } else if (remote.length === 1) {
    const r = remote[0];
    extras.push({ id: r.id, ic: featIcon(r.id, r.label), color: "feat", title: r.label, text: featDesc(r.id, r.label), href: r.href, sameTab: true });
  }
  let modes = null;
  if (modesWrap.childElementCount) { modes = el("div", "sd-sm-modeblk"); modes.appendChild(modesWrap); }
  return { modes, extras };
}

const AGE = { ESRB: { e: 3, ec: 3, e10: 10, "e10+": 10, t: 13, m: 17, ao: 18 }, CERO: { a: 0, b: 12, c: 15, d: 17, z: 18 } };
function ageRating() {
  const blk = $('[data-featuretarget="game-rating-block"]');
  if (!blk) return null;
  const img = $("img", blk);
  if (!img) return null;
  const src = img.getAttribute("src") || "";
  const m = src.match(/game_ratings\/([^/]+)\/([^/.?]+)/i);
  const agencyTxt = ($(".Agency", blk) || {}).textContent || "";
  const agency = (agencyTxt.split(":").pop() || (m && m[1]) || "").trim() || (m ? m[1] : "");
  const code = ((m && m[2]) || img.alt || "").toLowerCase().replace(/\s+/g, "");
  let age = parseInt(code.replace(/\D/g, ""), 10);
  const tbl = AGE[(m ? m[1] : agency).toUpperCase()];
  if (tbl && tbl[code] != null) age = tbl[code];
  if (isNaN(age)) { age = parseInt((img.alt || "").replace(/\D/g, ""), 10); }
  if (isNaN(age)) return null;
  const desc = $$("p", blk).map((p) => p.innerText || p.textContent).join("\n").split(/\s*\n\s*/).map((x) => x.trim()).filter(Boolean).join(", ");
  const link = $("a[href]", blk);
  return { age, agency: agency.toUpperCase() === agency ? agency : agency, desc, href: link && link.href };
}

function friendsCounts() {
  const box = $(".recommendation_reasons");
  const out = { up: null, down: null, own: null, want: null, curFor: null, curAgainst: null, curHref: null };
  if (!box) return out;
  $$("p.reason", box).forEach((p) => {
    const t = p.textContent.trim().replace(/\s+/g, " ");
    const n = parseInt((t.match(/\d[\d,.]*/) || ["0"])[0].replace(/[,.]/g, ""), 10);
    const a = $("a[href]", p);
    const href = a && a.getAttribute("href");
    const grid = p.nextElementSibling;
    if (/curator|küratör/i.test(t)) {
      const k = grid && (grid.classList.contains("friend_blocks_grid") || grid.classList.contains("curators_list")) ? grid.children.length : 1;
      if (p.classList.contains("against")) out.curAgainst = { n: k, href }; else if (p.classList.contains("for")) out.curFor = { n: k, href };
      return;
    }
    if (/want|istiyor|istek/i.test(t)) out.want = { n, href };
    else if (/own|sahip/i.test(t)) out.own = { n, href };
    else if (p.classList.contains("against") && /friend|arkadaş/i.test(t)) out.down = { n, href };
    else if (p.classList.contains("for") && /friend|arkadaş/i.test(t)) out.up = { n, href };
  });
  return out;
}

const FD = { REQ: "sd-sf-req", RES: "sd-sf-res" };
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
let fdChan = null;
function fdChannel() {
  if (fdChan !== null) return fdChan;
  const bus = sdBus();
  if (!bus) return false;
  const wait = new Map();
  let seq = 0;
  try {
    bus.on((msg, raw) => {
      if (msg !== FD.RES) return;
      let p = null;
      try { p = JSON.parse(raw); } catch (e) { return; }
      const w = p && wait.get(p.reqId);
      if (!w) return;
      wait.delete(p.reqId);
      clearTimeout(w.t);
      if (p.ok) w.ok(p); else w.no(new Error("no data"));
    });
  } catch (e) { return (fdChan = false); }
  fdChan = {
    ask(op, data, ms) {
      return new Promise((ok, no) => {
        const reqId = "sf" + (++seq) + "-" + Date.now();
        const t = setTimeout(() => { wait.delete(reqId); no(new Error("timeout")); }, ms || 8000);
        wait.set(reqId, { ok, no, t });
        try { bus.post(FD.REQ, JSON.stringify(Object.assign({ reqId, op, appid: APPID }, data))); } catch (e) { clearTimeout(t); wait.delete(reqId); no(e); }
      });
    },
  };
  return fdChan;
}
const fdHours = (min) => {
  const m = Number(min) || 0;
  if (!m) return "";
  if (m < 60) return m + L(" min", " dk");
  const h = m / 60;
  return (h >= 10 ? Math.round(h).toLocaleString(TR ? "tr-TR" : "en-US") : h.toLocaleString(TR ? "tr-TR" : "en-US", { maximumFractionDigits: 1 })) + L("h", " sa");
};
const fdNorm = (s) => String(s || "").toLocaleLowerCase(TR ? "tr-TR" : "en-US");
function fdBB(raw) {
  let s = esc(String(raw || "").replace(/\r\n?/g, "\n"));
  s = s.replace(/\[noparse\]([\s\S]*?)\[\/noparse\]/gi, (m, x) => x.replace(/\[/g, "&#91;"));
  s = s.replace(/\n*\[(\/?)(list|olist)\]\n*/gi, (m, c, t) => (c ? (t.toLowerCase() === "olist" ? "</ol>" : "</ul>") : (t.toLowerCase() === "olist" ? "<ol>" : "<ul>")));
  s = s.replace(/\[\*\]\s*([\s\S]*?)(?=\[\*\]|<\/ul>|<\/ol>)/gi, (m, x) => "<li>" + x.replace(/\n+$/, "") + "</li>");
  s = s.replace(/\n*\[h([1-3])\]([\s\S]*?)\[\/h\1\]\n*/gi, (m, n, x) => '<b class="sd-sm-bbh' + n + '">' + x + "</b>");
  s = s.replace(/\n*\[quote(?:=[^\]]*)?\]([\s\S]*?)\[\/quote\]\n*/gi, "<blockquote>$1</blockquote>");
  s = s.replace(/\[code\]([\s\S]*?)\[\/code\]/gi, "<code>$1</code>");
  s = s.replace(/\n*\[hr\]\[\/hr\]\n*|\n*\[hr\]\n*/gi, "<hr>");
  [["b", "b"], ["i", "i"], ["u", "u"], ["s", "s"], ["strike", "s"]].forEach(([t, h]) => {
    s = s.replace(new RegExp("\\[" + t + "\\]([\\s\\S]*?)\\[\\/" + t + "\\]", "gi"), "<" + h + ">$1</" + h + ">");
  });
  s = s.replace(/\[spoiler\]([\s\S]*?)\[\/spoiler\]/gi, '<span class="sd-sm-spoil" tabindex="0" role="button" title="' + esc(L("Spoiler · click to show", "Spoiler · göstermek için tıkla")) + '">$1</span>');
  const link = (href, text) => (/^https?:\/\/[^\s"<>]+$/i.test(href) ? '<a href="' + href + '" target="_blank" rel="noopener noreferrer">' + text + "</a>" : text);
  s = s.replace(/\[url=([^\]]+)\]([\s\S]*?)\[\/url\]/gi, (m, h, x) => link(h.replace(/&quot;|&#39;/g, ""), x));
  s = s.replace(/\[url\]([\s\S]*?)\[\/url\]/gi, (m, h) => link(h, h));
  s = s.replace(/\[\/?(table|tr|td|th|img|previewyoutube|emoticon)[^\]]*\]/gi, "");
  return s.replace(/\n/g, "<br>");
}
const fdPlain = (raw) => String(raw || "").replace(/\[spoiler\][\s\S]*?\[\/spoiler\]/gi, "…").replace(/\[\/?[a-z0-9*]+(=[^\]]*)?\]/gi, " ").replace(/\s+/g, " ").trim();

function friendsDrawer(fr, grid, tileEls, hrefs) {
  const ch = fdChannel();
  if (!ch) return;
  const KIND = {
    up: { title: L("Friends who recommend it", "Öneren arkadaşlar"), hint: L("Click to read the review", "İncelemeyi açmak için tıkla"), c: "var(--sm-pos)" },
    down: { title: L("Friends who don't recommend it", "Önermeyen arkadaşlar"), hint: L("Click to read the review", "İncelemeyi açmak için tıkla"), c: "var(--sm-neg)" },
    own: { title: L("Friends who own it", "Sahip olan arkadaşlar"), hint: L("Click a friend for their profile", "Profile gitmek için tıkla"), c: "var(--sm-own)" },
    want: { title: L("On friends' wishlists", "İstek listesinde olanlar"), hint: L("Click a friend for their profile", "Profile gitmek için tıkla"), c: "var(--sm-wish-fg)" },
  };
  const ST = { game: L("In game", "Oyunda"), on: L("Online", "Çevrimiçi"), off: L("Offline", "Çevrimdışı") };
  let data = null, dataP = null, revs = null, revsP = null;
  let open = null, chip = "all", q = "", openRev = 0;
  const box = el("div", "sd-sm-fdw");
  box.hidden = true;
  box.setAttribute("role", "region");
  grid.after(box);
  const load = () => dataP || (dataP = ch.ask("friends", {}).then((p) => (data = p.friends), (e) => { dataP = null; throw e; }));
  const loadRevs = () => {
    if (revsP) return revsP;
    const ids = ((data && data.rec) || []).concat((data && data.not) || []);
    revsP = ch.ask("reviews", { accs: ids }, 12000).then((p) => (revs = p.reviews || {}), (e) => { revsP = null; throw e; });
    return revsP;
  };
  const sidOf = (acc) => (76561197960265728n + BigInt(acc)).toString();
  const profile = (acc) => "https://steamcommunity.com/profiles/" + sidOf(acc) + "/";
  const who = (acc) => (data && data.people && data.people[acc]) || { n: "", av: "", st: "off", rp: "" };
  const avatar = (acc, link) => {
    const p = who(acc);
    const a = el(link ? "a" : "span", "sd-sm-fdav " + p.st);
    if (link) { a.href = profile(acc); a.setAttribute("aria-label", L("Open profile", "Profili aç")); }
    a.dataset.sdUser = acc;
    if (p.av) { const im = el("img"); im.alt = ""; im.loading = "lazy"; im.decoding = "async"; im.src = p.av; a.appendChild(im); }
    else a.textContent = (p.n || "?").slice(0, 1).toUpperCase();
    a.appendChild(el("i"));
    return a;
  };
  const nameOf = (acc) => {
    const n = el("span", "sd-sm-fdname", esc(who(acc).n || "?"));
    n.dataset.sdUser = acc;
    return n;
  };
  function personRow(acc, opt) {
    const p = who(acc);
    const r = el("a", "sd-sm-fdrow");
    r.href = profile(acc);
    r.appendChild(avatar(acc));
    const mid = el("span", "sd-sm-fdmid");
    mid.appendChild(nameOf(acc));
    const sub = opt.sub != null ? opt.sub : (p.st === "game" && p.rp ? ST.game + " · " + p.rp : ST[p.st]);
    if (sub) mid.appendChild(el("span", "sd-sm-fdsub " + (opt.subCls || p.st), esc(sub)));
    r.appendChild(mid);
    if (opt.thumb) {
      const t = el("span", "sd-sm-fdthumb " + opt.thumb, SVG(I.thumb));
      t.title = opt.thumb === "up" ? L("Recommends it", "Öneriyor") : L("Doesn't recommend it", "Önermiyor");
      r.appendChild(t);
    }
    if (opt.time) r.appendChild(el("span", "sd-sm-fdtime", esc(opt.time)));
    return r;
  }
  function reviewRow(acc) {
    const v = revs && revs[acc];
    const isOpen = openRev === acc;
    const r = el("div", "sd-sm-fdrow rev" + (isOpen ? " open" : ""));
    r.dataset.acc = acc;
    r.tabIndex = 0;
    r.setAttribute("role", "button");
    r.setAttribute("aria-expanded", isOpen ? "true" : "false");
    const top = el("span", "sd-sm-fdtop");
    top.appendChild(avatar(acc, true));
    const mid = el("span", "sd-sm-fdmid");
    mid.appendChild(nameOf(acc));
    top.appendChild(mid);
    top.appendChild(el("span", "sd-sm-fdtime", esc(v ? fdHours(v.all) : "")));
    if (isOpen && v) {
      const up = el("span", "sd-sm-fdup", SVG("M6 15l6-6 6 6"));
      up.title = L("Collapse", "Daralt");
      top.appendChild(up);
    }
    r.appendChild(top);
    if (!v) { r.appendChild(el("span", "sd-sm-fdq wait", esc(revsP ? L("Loading…", "Yükleniyor…") : ""))); return r; }
    if (!isOpen) { r.appendChild(el("span", "sd-sm-fdq", "“" + esc(fdPlain(v.text)) + "”")); return r; }
    const body = el("span", "sd-sm-fdbody");
    const meta = [];
    if (v.t) meta.push(new Date(v.t * 1000).toLocaleDateString(TR ? "tr-TR" : "en-US", { day: "numeric", month: "long", year: "numeric" }));
    if (v.atRev) meta.push(L("At review ", "İncelerken ") + fdHours(v.atRev));
    body.appendChild(el("span", "sd-sm-fdmeta", esc(meta.join(" · "))));
    body.appendChild(el("span", "sd-sm-fdtext", fdBB(v.text)));
    const foot = el("span", "sd-sm-fdrfoot");
    const votes = [];
    if (v.vu) votes.push(v.vu.toLocaleString(TR ? "tr-TR" : "en-US") + L(v.vu === 1 ? " person found it helpful" : " people found it helpful", " kişi faydalı buldu"));
    if (v.vf) votes.push(v.vf.toLocaleString(TR ? "tr-TR" : "en-US") + L(" found it funny", " kişi komik buldu"));
    foot.appendChild(el("span", "", esc(votes.join(" · "))));
    const acts = el("span", "sd-sm-fdacts");
    const cm = el("a", "", esc(L("Comments", "Yorumlar") + " (" + v.cm + ") ↗"));
    cm.href = "https://steamcommunity.com/profiles/" + sidOf(acc) + "/recommended/" + APPID + "/";
    const less = el("button", "sd-sm-fdless", esc(L("Collapse", "Daralt")));
    less.type = "button";
    acts.append(cm, less);
    foot.appendChild(acts);
    body.appendChild(foot);
    r.appendChild(body);
    return r;
  }
  const group = (title, rows) => {
    if (!rows.length) return null;
    const g = el("div", "sd-sm-fdgrp");
    g.appendChild(el("div", "sd-sm-fdgh", "<span>" + esc(title) + "</span><span>" + rows.length.toLocaleString(TR ? "tr-TR" : "en-US") + "</span>"));
    rows.forEach((r) => g.appendChild(r));
    return g;
  };
  const match = (acc) => !q || fdNorm(who(acc).n).indexOf(q) >= 0;
  const byName = (a, b) => fdNorm(who(a).n).localeCompare(fdNorm(who(b).n), TR ? "tr" : "en");
  function lists(kind) {
    const d = data;
    if (kind === "own") {
      const rec = new Set(d.rec || []), not = new Set(d.not || []);
      const thumb = (a) => (rec.has(a) ? "up" : not.has(a) ? "down" : "");
      const g1 = d.inGame.slice().sort((a, b) => b[2] - a[2]), g2 = d.recent.slice().sort((a, b) => b[1] - a[1]);
      const g3 = d.ever.slice().sort((a, b) => b[2] - a[2]), g4 = d.owns.slice().sort(byName);
      const all = g1.map((x) => x[0]).concat(g2.map((x) => x[0]), g3.map((x) => x[0]), g4);
      const keep = (a) => match(a) && (chip !== "rev" || thumb(a));
      const out = [];
      if (chip === "rev") {
        out.push([L("Wrote a review", "İnceleme yazanlar"), all.filter(keep).map((a) => {
          const x = g1.concat(g2, g3).find((y) => y[0] === a);
          return personRow(a, { thumb: thumb(a), time: x ? fdHours(x[2]) : "" });
        })]);
      } else {
        out.push([L("Playing now", "Şu an oynuyor"), g1.filter((x) => keep(x[0])).map((x) => personRow(x[0], { thumb: thumb(x[0]), time: fdHours(x[2]) }))]);
        out.push([L("Played in the last 2 weeks", "Son 2 haftada oynadı"), g2.filter((x) => keep(x[0])).map((x) => personRow(x[0], { thumb: thumb(x[0]), time: fdHours(x[2]), sub: L("Last 2 weeks: ", "Son 2 hafta: ") + fdHours(x[1]), subCls: "recent" }))]);
        if (chip !== "active") {
          out.push([L("Played · by playtime", "Oynadı · süreye göre"), g3.filter((x) => keep(x[0])).map((x) => personRow(x[0], { thumb: thumb(x[0]), time: fdHours(x[2]) }))]);
          out.push([L("Not played yet", "Henüz oynamadı"), g4.filter(keep).map((a) => personRow(a, { thumb: thumb(a) }))]);
        }
      }
      return { total: all.length, groups: out, chips: [["all", L("All", "Tümü")], ["active", L("Active", "Aktif")], ["rev", L("Reviewed", "İncelemeli")]] };
    }
    if (kind === "want") {
      const all = d.want.slice().sort(byName);
      const on = all.filter((a) => who(a).st !== "off" && match(a)), off = all.filter((a) => who(a).st === "off" && match(a));
      const out = [[L("Online", "Çevrimiçi"), on.map((a) => personRow(a, {}))]];
      if (chip !== "online") out.push([L("Offline", "Çevrimdışı"), off.map((a) => personRow(a, {}))]);
      return { total: all.length, groups: out, chips: [["all", L("All", "Tümü")], ["online", L("Online", "Çevrimiçi")]] };
    }
    const ids = ((kind === "up" ? d.rec : d.not) || []).slice();
    const pt = (a) => (revs && revs[a] ? revs[a].all : 0);
    ids.sort((a, b) => pt(b) - pt(a) || byName(a, b));
    return {
      total: ids.length,
      groups: [[kind === "up" ? L("Reviews · by playtime", "İncelemeler · süreye göre") : L("Negative reviews", "Olumsuz incelemeler"), ids.filter(match).map((a) => reviewRow(a))]],
      chips: [],
    };
  }
  let list = null;
  const fades = () => {
    if (!list) return;
    list.classList.toggle("at-top", list.scrollTop < 4);
    list.classList.toggle("at-end", list.scrollTop + list.clientHeight >= list.scrollHeight - 4);
    const o = list.querySelector(".sd-sm-fdrow.rev.open");
    let stuck = false;
    if (o) { const lr = list.getBoundingClientRect(), orr = o.getBoundingClientRect(); stuck = orr.top < lr.top + 2 && orr.bottom > lr.top + 60; }
    list.classList.toggle("is-stuck", stuck);
  };
  function paint(keepScroll) {
    const top = keepScroll && list ? list.scrollTop : 0;
    box.textContent = "";
    if (!open) { box.hidden = true; return; }
    const K = KIND[open];
    box.hidden = false;
    box.dataset.k = open;
    box.style.setProperty("--c", K.c);
    const head = el("div", "sd-sm-fdhead");
    head.appendChild(el("i", "sd-sm-fddot"));
    head.appendChild(el("b", "", esc(K.title)));
    const cnt = el("span", "sd-sm-fdcnt");
    head.appendChild(cnt);
    head.appendChild(el("span", "sd-sm-grow"));
    const x = el("button", "sd-sm-fdx", SVG("M6 6l12 12|M18 6L6 18"));
    x.type = "button";
    x.setAttribute("aria-label", L("Close", "Kapat"));
    x.addEventListener("click", () => setOpen(null));
    head.appendChild(x);
    box.appendChild(head);
    const foot = el("div", "sd-sm-fdfoot");
    foot.appendChild(el("span", "", esc(K.hint)));
    if (hrefs[open]) { const a = el("a", "", esc(L("Open on Community ↗", "Toplulukta aç ↗"))); a.href = hrefs[open]; foot.appendChild(a); }
    if (!data) {
      box.appendChild(el("div", "sd-sm-fdmsg", esc(dataP ? L("Loading…", "Yükleniyor…") : L("Couldn't get the list.", "Liste alınamadı."))));
      box.appendChild(foot);
      return;
    }
    if ((open === "up" || open === "down") && !revs && !revsP && data) loadRevs().then(() => paint(true), () => paint(true));
    const v = lists(open);
    cnt.textContent = v.total.toLocaleString(TR ? "tr-TR" : "en-US");
    if (v.total > 6) {
      const tools = el("div", "sd-sm-fdtools");
      const lab = el("label", "sd-sm-fdsearch", SVG("M11 4.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13z|M16 16l4 4"));
      const inp = el("input");
      inp.type = "search";
      inp.placeholder = L("Search friends…", "Arkadaş ara…");
      inp.setAttribute("aria-label", L("Search friends", "Arkadaş ara"));
      inp.value = q ? box.dataset.q || "" : "";
      inp.addEventListener("input", () => { box.dataset.q = inp.value; q = fdNorm(inp.value.trim()); paintList(); });
      lab.appendChild(inp);
      tools.appendChild(lab);
      if (v.chips.length) {
        const chips = el("div", "sd-sm-fdchips");
        v.chips.forEach(([id, label]) => {
          const b = el("button", "sd-sm-fdchip" + (chip === id ? " on" : ""), esc(label));
          b.type = "button";
          b.setAttribute("aria-pressed", chip === id ? "true" : "false");
          b.addEventListener("click", () => { chip = id; paint(); });
          chips.appendChild(b);
        });
        tools.appendChild(chips);
      }
      box.appendChild(tools);
    }
    list = el("div", "sd-sm-fdlist at-top");
    list.addEventListener("scroll", fades, { passive: true });
    list.addEventListener("click", onListClick);
    list.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const sp = e.target.closest && e.target.closest(".sd-sm-spoil");
      if (sp) { e.preventDefault(); sp.classList.add("shown"); return; }
      if (e.target.classList && e.target.classList.contains("rev")) { e.preventDefault(); toggleRev(e.target); }
    });
    box.appendChild(list);
    box.appendChild(foot);
    paintList(v);
    if (top) list.scrollTop = top;
    requestAnimationFrame(fades);
  }
  function paintList(v) {
    if (!list) return;
    v = v || lists(open);
    list.textContent = "";
    let any = false;
    v.groups.forEach(([t, rows]) => { const g = group(t, rows); if (g) { list.appendChild(g); any = true; } });
    if (!any) list.appendChild(el("div", "sd-sm-fdmsg", esc(q ? L("No friend by that name.", "Bu adla arkadaş yok.") : L("Nobody here.", "Burada kimse yok."))));
    requestAnimationFrame(fades);
  }
  const accOfRow = (r) => Number(r.dataset.acc || 0);
  function toggleRev(r) {
    const a = accOfRow(r);
    const closing = openRev === a;
    openRev = closing ? 0 : a;
    paint(true);
    if (!list) return;
    const row = list.querySelector('.sd-sm-fdrow.rev[data-acc="' + a + '"]');
    if (!row) return;
    const lr = list.getBoundingClientRect(), rr = row.getBoundingClientRect();
    if (rr.top < lr.top + 4) list.scrollTop += rr.top - lr.top - 6;
    else if (!closing && rr.top > lr.bottom - 80) list.scrollTop += rr.top - lr.top - 6;
    fades();
  }
  function onListClick(e) {
    const sp = e.target.closest(".sd-sm-spoil");
    if (sp) { e.preventDefault(); sp.classList.add("shown"); return; }
    if (e.target.closest("a")) return;
    const r = e.target.closest(".sd-sm-fdrow.rev");
    if (!r) return;
    if (e.target.closest(".sd-sm-fdless")) { toggleRev(r); return; }
    if (r.classList.contains("open") && e.target.closest(".sd-sm-fdbody")) return;
    toggleRev(r);
  }
  let drawerOpener = null;
  function setOpen(k, restore) {
    if (k && !open) drawerOpener = document.activeElement || tileEls.get(k) || null;
    const prev = !k ? drawerOpener : null;
    if (!k) drawerOpener = null;
    open = k;
    chip = "all";
    q = "";
    openRev = 0;
    box.dataset.q = "";
    tileEls.forEach((t, kk) => {
      t.classList.toggle("is-on", kk === open);
      t.setAttribute("aria-expanded", kk === open ? "true" : "false");
    });
    paint();
    if (open && !data) load().then(() => paint(), () => paint());
    if (restore && prev && prev.isConnected && typeof prev.focus === "function") {
      try { prev.focus(); } catch (e) {}
    }
  }
  tileEls.forEach((t, k) => {
    t.addEventListener("click", (e) => { e.preventDefault(); setOpen(open === k ? null : k); });
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && open) setOpen(null, true); });
}

const achState = { total: null, unlocked: null, fetched: false, p: null };
const achListeners = [];
const onAchUpdate = (fn) => { achListeners.push(fn); };
const emitAchUpdate = () => {
  const cur = readAchievements();
  achListeners.forEach((fn) => { try { fn(cur); } catch (e) {} });
};
const isGameOwned = () => !!$(".game_area_already_owned") || owns(APPID);
function achUser() {
  const cfg = document.getElementById("application_config");
  if (!cfg) return { steamid: "", tok: "" };
  let u = null, tok = "";
  try { u = JSON.parse(cfg.dataset.userinfo) || null; } catch (e) { u = null; }
  try { tok = JSON.parse(cfg.dataset.store_user_config).webapi_token || ""; } catch (e) { tok = ""; }
  let sid = u && u.steamid ? String(u.steamid) : "";
  if (!/^7656\d{13}$/.test(sid) && u && u.logged_in && u.accountid) {
    try { sid = (BigInt("76561197960265728") + BigInt(u.accountid)).toString(); } catch (e) { sid = ""; }
  }
  return { steamid: /^7656\d{13}$/.test(sid) ? sid : "", tok };
}
function fetchAchProgress() {
  if (achState.p) return achState.p;
  if (!APPID) return Promise.resolve(null);
  const { steamid, tok } = achUser();
  const get = (method, input, useTok) => {
    const url = "https://api.steampowered.com/IPlayerService/" + method + "/v1/?input_json=" +
      encodeURIComponent(JSON.stringify(input)) + (useTok && tok ? "&access_token=" + encodeURIComponent(tok) : "");
    return fetch(url, {
      credentials: "omit",
      signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined,
    }).then(async (r) => {
      if (!r.ok) return null;
      const er = r.headers.get("X-eresult");
      if (er && er !== "1") return null;
      const j = await r.json();
      return j && j.response ? j.response : null;
    }).catch(() => null);
  };
  achState.p = (async () => {
    let changed = false;
    await dsReady();
    if (steamid && isGameOwned()) {
      const countOf = (r) => (r && Array.isArray(r.achievements) ? r.achievements.filter((a) => a && a.unlocked).length : 0);
      let res = await get("GetUserAchievements", { steamid, appid: APPID }, false);
      if (tok && (!res || countOf(res) === 0)) {
        const authRes = await get("GetUserAchievements", { steamid, appid: APPID }, true);
        if (authRes && (!res || countOf(authRes) > countOf(res))) res = authRes;
      }
      if (res) {
        achState.unlocked = countOf(res);
        changed = true;
      }
    }
    if (readAchievements().total == null) {
      const schema = await get("GetGameAchievements", { appid: APPID, language: TR ? "turkish" : "english" }, false);
      if (schema) {
        const list = Array.isArray(schema.achievements) ? schema.achievements.filter((a) => a && !a.archived) : [];
        const groups = Array.isArray(schema.groups) ? schema.groups.filter((g) => g && !g.archived && !g.developeronly && g.ispublic !== false) : [];
        const gTotal = groups.reduce((n, g) => n + (Number(g.total_achievements) || 0), 0);
        const tot = gTotal || list.length;
        if (tot > 0) { achState.total = tot; changed = true; }
      }
    }
    achState.fetched = true;
    if (changed) emitAchUpdate();
    return readAchievements();
  })();
  return achState.p;
}
function readAchievements() {
  const reactBlk = $('[data-featuretarget="achievements"]');
  const legacyBlk = $$("#achievement_block").find((b) => $(".communitylink_achievement_images", b) || /achievement|başarım/i.test(b.textContent || ""));
  const actBlk = $("#my_activity");
  const txt = ((reactBlk && reactBlk.textContent) || "") + "\n" + ((legacyBlk && legacyBlk.textContent) || "");
  const actTxt = (actBlk && actBlk.textContent) || "";
  const allTxt = txt + "\n" + actTxt;
  const uEn = allTxt.match(/(\d[\d.,]*)\s*(?:of|\/)\s*(\d[\d.,]*)(?:\s*(?:achievements?|başarım\w*|unlocked|açıldı))?/i);
  const uTr = !uEn && allTxt.match(/(\d[\d.,]*)\s+başarımdan\s+(\d[\d.,]*)/i);
  const domUnlocked = uEn ? uEn[1] : uTr ? uTr[2] : "";
  let domTotal = (uEn ? uEn[2] : uTr ? uTr[1] : "") ||
    (txt.match(/(\d[\d.,]*)\s+(?:Steam\s+)?(?:Achievements?|Başarım\w*)/i) ||
     txt.match(/(?:Includes|Toplam)\s+(\d[\d.,]*)/i) ||
     txt.match(/(?:View all|Tümünü\s+\w+)\s*\(?(\d[\d.,]*)\)?/i) || [])[1] || "";
  if (!domTotal && legacyBlk) {
    const imgs = $$(".communitylink_achievement_images img", legacyBlk).length;
    const plus = (($(".communitylink_achivement_plusmore", legacyBlk) || {}).textContent || "").match(/\d+/);
    if (imgs) domTotal = String(imgs + (plus ? +plus[0] : 0));
  }
  if (!domTotal && reactBlk) {
    const plus = (reactBlk.textContent || "").match(/\+\s*(\d[\d.,]*)/);
    const imgs = $$("img", reactBlk).length;
    if (plus && imgs) domTotal = String(imgs + +plus[1].replace(/\D/g, ""));
    else if (imgs) domTotal = String(imgs);
  }
  const domTotalNum = domTotal ? +domTotal.replace(/\D/g, "") : null;
  const domUnlockedNum = domUnlocked ? +domUnlocked.replace(/\D/g, "") : null;
  const unlocked = achState.unlocked != null ? achState.unlocked : domUnlockedNum;
  let total = domTotalNum || achState.total;
  if (total != null && unlocked != null && unlocked > total) total = unlocked;
  return { total: total || null, unlocked, hasBlk: !!(reactBlk || legacyBlk) };
}
function formatAchText({ total, unlocked }) {
  if (total != null && total > 0) {
    const u = unlocked != null ? unlocked : (!isGameOwned() ? 0 : null);
    if (u != null) {
      const pct = u > 0 ? Math.round((u / total) * 100) : 0;
      const tail = u > 0 ? (TR ? " (%" + pct + ")" : " (" + pct + "%)") : "";
      return TR ? u + "/" + total + " başarım açıldı" + tail : u + "/" + total + " achievements unlocked" + tail;
    }
    return TR ? total + " Steam Başarımı" : total + " Steam Achievements";
  }
  return L("Includes Steam Achievements", "Steam Başarımları içerir");
}
function formatAchBadge({ total, unlocked }) {
  if (total == null || total <= 0) return { text: "", cls: "" };
  const u = unlocked != null ? unlocked : (!isGameOwned() ? 0 : null);
  if (u != null) {
    const cls = u >= total ? " done" : u > 0 ? " has" : "";
    return { text: u + "/" + total, cls };
  }
  return { text: String(total), cls: "" };
}


/* The Early Access card: abandoned or planned release, one line of text, and Steam's note on a click. */
function earlyCard(ea) {
  const own = /^(en|tr)/i.test(root.lang || ""), text = (x) => (x ? x.textContent.trim().replace(/\s+/g, " ") : "");
  const n = el("div", "sd-sm-protect soft sd-sm-ea");
  n.setAttribute("role", "note");
  const note = $$(".heading p", ea).find((x) => $("span", x)) || null, more = note && $("a", note), href = more ? safeHref(more.getAttribute("href")) : "";
  const txt = note ? Array.from(note.childNodes).filter((x) => x.nodeName !== "SPAN" && x.nodeName !== "A").map((x) => x.textContent).join("").trim().replace(/\s+/g, " ") : "";
  const top = el("button", "sd-sm-eatop", "<b>" + esc(text($("h2", ea)) || L("Early Access Game", "Erken Erişim Oyunu")) + "</b>" + SVG("M6 9l6 6 6-6"));
  const open = el("div", "sd-sm-eaopen");
  const body = el("div", "sd-sm-pbody"), short = el("span", "sd-sm-eashort", esc(own || !txt ? L("Not complete, may or may not change further.", "Henüz tamamlanmadı, böyle de kalabilir.") : txt));
  body.append(top, short, open);
  n.innerHTML = SVG(I.info);
  n.append(body);

  /* Steam's own sentence, "Note: The last update made by the developers was over 10 years ago. ...". */
  const old = text($(".likely_stale", ea)), age = old.match(/(\d+)\s*(year|month|y\u0131l|ay)/i);
  const band = (cls, html) => { const b = el("div", "sd-sm-eaband " + cls, html); n.prepend(b); return b; };
  /* "Leaving Early Access: 12 Jan, 2027": a day, a month, a quarter or a year, in the language of the page. */
  const day = text($(".leaving_early_access h2", ea)).replace(/^[^:\uff1a]*[:\uff1a]/, "").trim();
  if (day) band("plan", "<span>" + esc(L("1.0 planned", "1.0 planlandı")) + "</span><b>" + esc(day) + "</b>").title = L("The day the developer plans, it can change.", "Geliştiricinin planladığı tarih, değişebilir.");
  if (old) {
    const c = age && Number(age[1]), y = age && /^y/i.test(age[2]);
    band("old", "<span>" + esc(age && own
      ? L("No updates from the developer in over " + c + (y ? " year" : " month") + (c === 1 ? "" : "s"), "Geliştirici " + c + (y ? " yıldır" : " aydır") + " güncelleme yapmıyor")
      : old.replace(/^[^:\uff1a]{1,12}[:\uff1a]\s*/, "").replace(/([.\u3002]).*$/, "$1")) + "</span>").title = old;
  }

  const src = $("#devnotes_expander", ea), asks = src ? $$("h3", src) : [];
  /* Steam asks every developer the same six things; how long and the price come first, the rest on a click. */
  const six = asks.length === 6, first = six ? [1, 4] : asks.map((h, i) => i);
  const short6 = { 1: L("How long in Early Access?", "Erken Erişim ne kadar sürecek?"), 4: L("Will the price change?", "Fiyat değişecek mi?") };
  const list = asks.map((h, i) => {
    const a = el("div", "sd-sm-eaans");
    for (let x = h.nextSibling; x && x.nodeName !== "H3"; x = x.nextSibling) a.appendChild(x.cloneNode(true));
    if (!a.textContent.trim()) return null;
    $$("[id]", a).forEach((x) => x.removeAttribute("id"));
    const blank = (x) => x && (x.nodeName === "BR" || !x.textContent.trim());
    while (blank(a.firstChild)) a.firstChild.remove();
    while (blank(a.lastChild)) a.lastChild.remove();
    /* Cut short, an answer runs on without its line breaks. */
    $$("br", a).forEach((x) => x.before(" "));
    const q = el("div", "sd-sm-eaq", "<b>" + esc((six && own && short6[i]) || text(h).replace(/[:\uff1a]$/, "")) + "</b>");
    q.append(a);
    return { q, a, first: first.includes(i) };
  }).filter(Boolean);
  /* Long answers start with their first lines. */
  const cut = (x) => {
    if (x.done || !x.a.offsetParent) return;
    x.done = true;
    x.a.classList.add("is-cut");
    if (x.a.scrollHeight <= x.a.clientHeight + 2) { x.a.classList.remove("is-cut"); return; }
    const b = el("button", "sd-sm-ealink", esc(L("Show more", "Devamını göster")));
    b.type = "button";
    b.addEventListener("click", () => { x.a.classList.remove("is-cut"); b.remove(); });
    x.q.append(b);
  };
  open.append(...list.filter((x) => x.first).map((x) => x.q));
  const rest = list.filter((x) => !x.first);
  if (rest.length) {
    const b = el("button", "sd-sm-ealink all", esc(L("All answers from the developer", "Geliştiricinin bütün yanıtları")));
    b.type = "button";
    b.addEventListener("click", () => { b.replaceWith(...rest.map((x) => x.q)); rest.forEach(cut); });
    open.append(b);
  }

  if (txt) open.append(el("p", "", esc(own ? txt : "") + (href ? ' <a href="' + esc(href) + '">' + esc(text(more) || L("Learn more", "Daha fazla bilgi")) + "</a>" : "")));

  open.hidden = true;
  top.type = "button";
  top.setAttribute("aria-expanded", "false");
  const flip = () => {
    open.hidden = !open.hidden;
    top.setAttribute("aria-expanded", String(!open.hidden));
    if (!open.hidden) list.forEach(cut);
  };
  /* The whole card opens and closes, except on links, on "Show more" and while text is being selected. */
  n.addEventListener("click", (e) => {
    if (e.target.closest("a, .sd-sm-ealink")) return;
    const sel = getSelection();
    if (sel && !sel.isCollapsed && n.contains(sel.anchorNode)) return;
    flip();
  });
  return n;
}

function beforeYouBuy(rail) {
  const s = sect(L("Before you buy", "Satın almadan önce"));
  const card = el("div", "sd-sm-card");
  const { modes, extras } = splitFeatures();
  if (modes) { card.appendChild(modes); card.appendChild(el("div", "sd-sm-line")); }
  const ac = $(".anticheat_section");
  const acNames = ac ? $$(".anticheat_name", ac).map((n) => n.textContent.trim().replace(/\s+/g, " ")) : [];
  const drm = $$("#category_block .DRM_notice").filter((d) => d !== ac && /DRM/i.test(d.textContent));
  if (ac || drm.length) {
    const kernel = ac && /kernel/i.test(ac.textContent);
    const n = el("div", "sd-sm-protect" + (kernel || ac ? "" : " soft"));
    n.setAttribute("role", "note");
    const lines = drm.map((d) => Array.from(d.childNodes).map((x) => x.textContent.trim()).filter(Boolean).join(" · ").replace(/\s+/g, " "));
    n.innerHTML = SVG(I.shield) + '<span class="sd-sm-pbody">' +
      (ac ? "<b>" + esc(kernel ? L("Kernel-level anti-cheat", "Çekirdek seviyesi anti-cheat") : L("Anti-cheat", "Anti-cheat")) + "</b>" +
        acNames.map((x) => "<span>" + esc(x) + "</span>").join("") : "<b>" + esc(L("DRM", "DRM")) + "</b>") +
      lines.map((x) => '<span class="' + (ac ? "sd-sm-k" : "") + '">' + esc(x) + "</span>").join("") + "</span>";
    card.appendChild(n);
  }
  const pn = $("#purchase_note");
  let vrNoted = false;
  const vrSupported = () => {
    const v = pn && $('[data-featuretarget^="game-notice-vr"]', pn);
    return v && !/required/i.test(v.getAttribute("data-featuretarget") || "") && !$('#category_block [class~="vr_required"]') ? v : null;
  };
  const vrOut = () => {
    const v = vrSupported();
    if (!v) return null;
    if (!v.hasAttribute("data-sd-sm-hide")) v.setAttribute("data-sd-sm-hide", "");
    if (!vrNoted) { vrNoted = true; setTimeout(() => { try { addVr(); } catch (e) {} }, 0); }
    return v;
  };
  if (pn) {
    const slot = el("div", "sd-sm-pnslot");
    card.appendChild(slot);
    const vrAlone = (v) => v && !$(".notice_box_content", pn) && !pn.textContent.replace(v.textContent, "").trim();
    const move = () => {
      if (vrAlone(vrOut())) { pn.classList.add("sd-sm-hide"); return; }
      pn.classList.add("sd-sm-pnote");
      const nb = $(".notice_box_content", pn);
      if (nb) {
        pn.classList.add("classic");
        if (pn.dataset.bootprotection) pn.classList.add("warn");
        nb.insertAdjacentHTML("afterbegin", SVG(pn.dataset.bootprotection ? I.shield : I.info));
      }
      slot.appendChild(pn);
    };
    if (pn.textContent.trim()) move();
    else waitFor(() => pn.textContent.trim(), 6000).then((ok) => { if (ok) move(); });
    const mo = new MutationObserver(() => { if (vrAlone(vrOut())) pn.classList.add("sd-sm-hide"); });
    mo.observe(pn, { childList: true, subtree: true });
    setTimeout(() => mo.disconnect(), 15000);
  }
  const ea = $("#earlyAccessHeader");
  if (ea) card.appendChild(earlyCard(ea));
  let langs = null;
  try { langs = languages(); } catch (e) { console.warn("[BAHADEX] store page (Modern): languages skipped", e); }
  if (langs) { card.appendChild(langs); card.appendChild(el("div", "sd-sm-line")); }
  const f = friendsCounts();
  const tiles = [
    [f.up, L("friends recommend", "arkadaşın öneriyor"), L("friend recommends", "arkadaşın öneriyor"), "up", I.thumb],
    [f.down, L("don't recommend", "arkadaşın önermiyor"), L("doesn't recommend", "arkadaşın önermiyor"), "down", I.thumb],
    [f.own, L("friends own", "arkadaşında var"), L("friend owns", "arkadaşında var"), "own", I.pad],
    [f.want, L("friends want", "arkadaşın istiyor"), L("friend wants", "arkadaşın istiyor"), "want", I.heart],
  ];
  if (tiles.some((t) => t[0])) {
    const fr = el("div", "sd-sm-friends");
    const grid = el("div", "sd-sm-socgrid");
    const drawer = !!fdChannel();
    const tileEls = new Map(), hrefs = {};
    tiles.forEach(([v, many, one, k, ic]) => {
      const n = v ? v.n : 0;
      const asBtn = drawer && n > 0;
      const t = el(asBtn ? "button" : v && v.href ? "a" : "div", "sd-sm-soc " + k + (n ? "" : " zero"));
      if (asBtn) { t.type = "button"; t.setAttribute("aria-expanded", "false"); tileEls.set(k, t); }
      else if (v && v.href) t.href = v.href;
      if (v && v.href) hrefs[k] = v.href;
      t.setAttribute("aria-label", n + " " + (n === 1 ? one : many));
      t.innerHTML = '<span class="sd-sm-soc-ic">' + SVG(ic) + "</span><b>" + n.toLocaleString(TR ? "tr-TR" : "en-US") + '</b><span class="sd-sm-k">' + esc(n === 1 ? one : many) + "</span>" +
        (asBtn ? '<span class="sd-sm-soc-chev">' + SVG("M6 9l6 6 6-6") + "</span>" : "");
      grid.appendChild(t);
    });
    fr.appendChild(grid);
    if (tileEls.size) friendsDrawer(fr, grid, tileEls, hrefs);
    const cur = f.curAgainst || f.curFor;
    if (cur) {
      const against = !!f.curAgainst;
      const line = el(cur.href ? "a" : "div", "sd-sm-curline " + (against ? "neg" : "pos"));
      if (cur.href) line.href = cur.href;
      line.innerHTML = SVG(against ? I.cross : I.check) + "<span><b>" + cur.n + " " + esc(cur.n === 1 ? L("curator", "küratör") : L("curators", "küratör")) + "</b> " +
        esc(against ? (cur.n === 1 ? L("you follow doesn't recommend it", "(takip ettiğin) önermiyor") : L("you follow don't recommend it", "(takip ettiğin) önermiyor"))
          : (cur.n === 1 ? L("you follow recommends it", "(takip ettiğin) öneriyor") : L("you follow recommend it", "(takip ettiğin) öneriyor"))) + "</span>";
      fr.appendChild(line);
    }
    card.appendChild(fr);
  }
  const notes = [];
  const pad = propsOf('[data-featuretarget="store-sidebar-controller-support-info"]');
  const padLink = $('[data-featuretarget="store-sidebar-controller-support-info"] a[href]');
  if (pad) {
    const full = pad.bFullXboxControllerSupport, part = pad.bPartialXboxControllerSupport;
    const kinds = [pad.bHasXbox || full || part ? "Xbox" : "", pad.bPS4ControllerSupport ? "DualShock" : "", pad.bPS5ControllerSupport ? "DualSense" : "", pad.bSteamInputAPISupport ? "Steam Input" : ""].filter(Boolean);
    notes.push({ ic: I.pad, color: full ? "own" : part ? "warn" : "muted", title: L("Controller support", "Kumanda desteği"),
      text: (full ? L("Full controller support", "Tam kumanda desteği") : part ? L("Partial controller support", "Kısmi kumanda desteği") : L("Not listed", "Belirtilmemiş")) +
        (kinds.length ? " · " + kinds.join(", ") : "") + (pad.bGamepadPreferred ? L(" · controller recommended", " · kumanda önerilir") : ""), href: padLink && padLink.href });
  }
  const achInfo = readAchievements();
  const hasAch = !!$('#category_block a[href*="category2=22"]') || achInfo.hasBlk;
  if (hasAch) {
    notes.push({ ic: FEAT[22], color: "own", title: L("Steam Achievements", "Steam Başarımları"),
      text: formatAchText(achInfo), href: "https://steamcommunity.com/stats/" + APPID + "/achievements/", ach: true });
  }
  const iap = $$("#category_block a.game_area_details_specs_ctn").find((a) => /category2=35\b/.test(a.getAttribute("href") || ""));
  if (iap) notes.push({ ic: I.bag, color: "warn", title: L("In-app purchases", "Oyun içi satın alma"),
    text: L("Includes in-app purchases", "Oyun içi satın alma var") });
  $$("#category_block .DRM_notice").filter((d) => d !== ac && !/DRM/i.test(d.textContent) && !isEulaNotice(d)).forEach((d) => {
    const a = $("a[href]", d);
    const txt = Array.from(d.childNodes).map((x) => x.textContent.trim()).filter(Boolean).join(" · ").replace(/\s+/g, " ");
    notes.push({ ic: I.info, color: "warn", title: L("Third-party account", "Üçüncü taraf hesap"),
      text: txt.replace(/^(?:Requires 3rd-Party Account|Üçüncü\s+(?:parti|taraf)\s+hesap\s+gerektirir):\s*/i, ""), href: a && a.href });
  });
  const descBlocks = $$(".game_description_column .game_page_autocollapse_ctn #game_area_content_descriptors");
  const aiB = descBlocks.find((d) => /AI Generated|Yapay zek/i.test(($("h2", d) || {}).textContent || ""));
  const matB = descBlocks.find((d) => d !== aiB);
  const rating = ageRating();
  if (rating) {
    notes.push({ badge: String(rating.age), color: "warn", title: L("Age rating", "Yaş sınırı"),
      text: rating.agency + " " + rating.age + (rating.desc ? " · " + rating.desc : ""), href: rating.href, aria: L("Rated ", "Yaş ") + rating.age + "+ " + rating.agency });
  } else if (matB) {
    const i = $("i", matB) || $$("p", matB).pop();
    notes.push({ ic: I.info, color: "muted", title: L("Mature content", "Olgun içerik"), text: L("Developer's note: ", "Geliştiricinin notu: ") + (i ? i.textContent.trim().replace(/\s+/g, " ") : "") });
  }
  const st = $$(".sys_req li").map((li) => li.textContent.trim().replace(/\s+/g, " ")).find((t) => /^(storage|hard drive|depolama|disk)/i.test(t));
  if (st) {
    const ssd = /\bSSD\b/i.test(($(".sys_req") || {}).textContent || "");
    notes.push({ ic: I.info, color: "muted", title: L("Storage", "Depolama"), text: st.replace(/^[^:]+:\s*/, "") + (ssd ? " · SSD" : "") });
  }
  const aiNote = (b) => {
    const i = $("i", b) || $$("p", b).pop();
    return { ic: I.info, color: "muted", title: L("AI-generated content", "Yapay zekâ ile üretilmiş içerik"), text: i ? i.textContent.trim().replace(/\s+/g, " ") : "", long: true };
  };
  if (aiB) notes.push(aiNote(aiB));
  const list = el("div", "sd-sm-notes");
  const noteRow = (n) => {
    const row = el("div", "sd-sm-note " + n.color);
    const nh = safeHref(n.href);
    row.innerHTML = '<span class="sd-sm-nic">' + (n.badge ? '<span class="sd-sm-age" role="img" aria-label="' + esc(n.aria) + '">' + esc(n.badge) + "</span>" : SVG(n.ic)) + "</span>" +
      '<span class="sd-sm-nbody"><b>' + (nh ? '<a href="' + esc(nh) + '"' + (n.sameTab ? "" : ' target="_blank" rel="noopener noreferrer"') + ">" + esc(n.title) + "</a>" : esc(n.title)) + "</b>" +
      (n.text ? '<span class="sd-sm-ntext' + (n.long ? " clamp2" : "") + '">' + esc(n.text) + "</span>" : "") + "</span>";
    if (n.long) {
      const more = el("button", "sd-sm-ntmore", esc(L("Show more", "Devamını göster")));
      more.type = "button";
      more.addEventListener("click", () => {
        const t = $(".sd-sm-ntext", row);
        const open = t.classList.toggle("clamp2");
        more.textContent = open ? L("Show more", "Devamını göster") : L("Show less", "Daha az göster");
        more.setAttribute("aria-expanded", String(!open));
      });
      $(".sd-sm-nbody", row).appendChild(more);
      requestAnimationFrame(() => { const t = $(".sd-sm-ntext", row); if (t.scrollHeight <= t.clientHeight + 2) more.hidden = true; });
    }
    return row;
  };
  notes.forEach((n) => {
    const row = noteRow(n);
    if (n.badge) row.dataset.sdAge = "1";
    if (n.ach) row.dataset.sdAch = "1";
    list.appendChild(row);
  });
  if (hasAch) {
    const syncAch = (a) => {
      const t = $('[data-sd-ach] .sd-sm-ntext', list);
      if (t) t.textContent = formatAchText(a);
    };
    onAchUpdate(syncAch);
    fetchAchProgress();
    if (!achInfo.total) {
      waitFor(() => {
        const a = readAchievements();
        return a.total ? a : null;
      }, 6000).then((a) => { if (a) emitAchUpdate(); });
    }
  }
  const hasVrNotice = !!vrSupported();
  extras.forEach((ex) => {
    if (hasVrNotice && (ex.id === 31 || ex.id === 53)) return;
    const row = noteRow(ex);
    row.dataset.sdFeat = String(ex.id || 1);
    list.appendChild(row);
  });
  const notePlace = () => $$(".sd-sm-note", list).find((x) => x.dataset.sdFeat || /Storage|Depolama|AI-generated|Yapay zek|Mature content|Olgun/.test(($("b", x) || {}).textContent || ""));
  const addVr = () => {
    if ($("[data-sd-vr]", list)) return;
    $$('[data-sd-feat="31"], [data-sd-feat="53"]', list).forEach((x) => x.remove());
    const row = noteRow({ ic: FEAT[53], color: "muted", title: L("VR support", "VR desteği"), text: L("Playable with or without a VR headset", "VR başlığıyla da başlıksız da oynanabilir") });
    row.dataset.sdVr = "1";
    const age = $("[data-sd-age]", list), at = notePlace();
    if (age) age.after(row); else if (at) at.before(row); else list.appendChild(row);
  };
  if (!aiB) {
    const findAi = () => $$(".game_description_column #game_area_content_descriptors").find((d) => /AI Generated|Yapay zek/i.test((($("h2", d) || {}).textContent) || ""));
    waitFor(findAi, 6000).then((b) => {
      if (b && !$("[data-sd-ai]", list)) {
        const row = noteRow(aiNote(b));
        row.dataset.sdAi = "1";
        const firstFeat = $("[data-sd-feat]", list);
        if (firstFeat) firstFeat.before(row); else list.appendChild(row);
      }
    });
  }
  if (!rating) {
    waitFor(ageRating, 6000).then((r) => {
      if (!r || $("[data-sd-age]", list)) return;
      const row = noteRow({ badge: String(r.age), color: "warn", title: L("Age rating", "Yaş sınırı"),
        text: r.agency + " " + r.age + (r.desc ? " · " + r.desc : ""), href: r.href, aria: L("Rated ", "Yaş ") + r.age + "+ " + r.agency });
      row.dataset.sdAge = "1";
      const before = $("[data-sd-vr]", list) || notePlace();
      if (before) before.before(row); else list.appendChild(row);
      const mat = $$(".sd-sm-note", list).find((x) => /Mature content|Olgun içerik/.test(($("b", x) || {}).textContent || ""));
      if (mat) mat.remove();
    });
  }
  const lastReal = Array.from(card.children).reverse().find((c) => !(c.classList.contains("sd-sm-pnslot") && !c.childElementCount));
  if (lastReal && !lastReal.classList.contains("sd-sm-line") && (notes.length || extras.length)) card.appendChild(el("div", "sd-sm-line"));
  card.appendChild(list);
  s.appendChild(card);
  rail.appendChild(s);
  root.classList.add("sd-sm-r-bub");
  [aiB, matB].forEach((b) => {
    const ctn = b && b.closest(".game_page_autocollapse_ctn");
    if (ctn) ctn.setAttribute("data-sd-sm-hide", "");
  });
}

function accessibility(rail) {
  const pr = propsOf('[data-featuretarget="store-sidebar-accessibility-info"]');
  if (!pr) return;
  const groups = ACC.map(([cat, items]) => [cat, items.filter((x) => pr[x[0]]).map((x) => (TR ? x[2] : x[1]))]).filter((g) => g[1].length);
  const n = groups.reduce((a, g) => a + g[1].length, 0);
  const s = sect(L("Accessibility", "Erişilebilirlik"));
  const card = el("div", "sd-sm-card");
  if (!n) card.appendChild(el("span", "sd-sm-k", esc(L("No accessibility features listed by the developer.", "Geliştirici erişilebilirlik özelliği belirtmemiş."))));
  groups.forEach(([cat, items]) => {
    card.appendChild(el("div", "sd-sm-accg", '<span class="sd-sm-k">' + esc(cat) + '</span><div class="sd-sm-achips">' +
      items.map((x) => '<span class="sd-sm-achip">' + SVG(I.check) + esc(x) + "</span>").join("") + "</div>"));
  });
  if (n) card.appendChild(el("span", "sd-sm-k sd-sm-small", esc(L("Listed by the developer.", "Geliştiricinin bildirdiği."))));
  s.appendChild(card);
  rail.appendChild(s);
}

function addonGlance() {
  const det = $(".rightcol .glance_details");
  const a = det && $("p a[href*='/app/']", det);
  const m = a && (a.getAttribute("href") || "").match(/\/app\/(\d+)/);
  if (!m || $(".sd-sm-basecard")) return;
  const kind = $(".game_area_soundtrack_bubble") ? "ost" : $(".game_area_dlc_bubble") ? "dlc" : "";
  const capLink = $("a[href*='/app/'] img", det);
  const card = el("a", "sd-sm-basecard");
  card.href = (capLink && capLink.parentElement.href) || a.href;
  const img = el("img", "sd-sm-basecard-img");
  img.alt = "";
  img.decoding = "async";
  img.addEventListener("error", () => {
    if (capLink && img.src !== capLink.src) img.src = capLink.src;
    else img.remove();
  });
  img.src = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/" + m[1] + "/header.jpg";
  const label = kind === "ost" ? L("Soundtrack of", "Ait olduğu oyun") : L("Base game required", "Ana oyun gerekli");
  card.append(img, el("span", "sd-sm-basecard-tx",
    '<span class="sd-sm-basecard-k">' + esc(label) + '</span><span class="sd-sm-basecard-n">' + esc(deEnt(a.textContent.trim())) + "</span>"));
  card.title = det.textContent.replace(/\s+/g, " ").trim();
  det.after(card);
  det.classList.add("sd-sm-hide");
  const hdr = $(".rightcol .game_header_image_ctn");
  if (hdr && kind && !$(".sd-sm-hdrbadge", hdr)) hdr.appendChild(el("span", "sd-sm-hdrbadge", esc(kind === "ost" ? L("Soundtrack", "Müzik") : "DLC")));
  if (hdr && kind) ribbonFreeHeader(hdr);
}

const RIBBONS = [[168, 98, 185], [187, 92, 121]];
function ribbonFreeHeader(hdr) {
  const url = ($('meta[property="og:image"]') || {}).content || "";
  if (!/capsule_616x353/.test(url) || $(".sd-sm-hdrcap", hdr)) return;
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.className = "sd-sm-hdrcap";
  img.alt = "";
  img.onload = () => {
    let ribbon = true;
    try {
      const c = document.createElement("canvas");
      c.width = 64; c.height = 37;
      const x = c.getContext("2d", { willReadFrequently: true });
      x.drawImage(img, 0, 0, 64, 37);
      const near = (p) => RIBBONS.some((r) => Math.abs(p[0] - r[0]) + Math.abs(p[1] - r[1]) + Math.abs(p[2] - r[2]) < 70);
      const pts = [[4, 1], [1, 4], [6, 2], [2, 6], [3, 3]].map(([px, py]) => x.getImageData(px, py, 1, 1).data);
      ribbon = pts.filter(near).length >= 3;
    } catch (e) { ribbon = true; }
    if (ribbon) return;
    hdr.insertBefore(img, $(".sd-sm-hdrbadge", hdr));
    requestAnimationFrame(() => img.classList.add("is-on"));
  };
  img.src = url;
}

function rail() {
  const col = $(".rightcol.game_meta_data");
  if (!col) return;
  const r = el("div", "sd-sm-rail");
  [beforeYouBuy, accessibility].forEach((fn) => {
    try { fn(r); } catch (e) { console.warn("[BAHADEX] store page (Modern): rail part skipped", fn.name, e); }
  });
  col.prepend(r);
  root.classList.add("sd-sm-rail-on");
}

function dataReady() {
  if (window.sdGameData) return Promise.resolve(window.sdGameData);
  return new Promise((res) => {
    const t = setTimeout(() => res(null), 8000);
    document.addEventListener("sd-gamedata", () => { clearTimeout(t); res(window.sdGameData); }, { once: true });
  });
}
function gameData() {
  if (!APPID) return Promise.resolve(null);
  return dataReady().then((g) => (g ? g.get(APPID, { times: false, maxAge: 3600e3 }) : null));
}
/* The lowest price under the name; pointing at it shows the day and, where the currency changed, the old low. */
async function lowLine(g, price) {
  const d = await dataReady();
  const pct = price.was > price.now ? Math.round((1 - price.now / price.was) * 100) : 0;
  const v = d && APPID ? await d.low({ id: +APPID, now: price.now, reg: price.was, pct }) : null;
  const main = $(".sd-sm-edmain", g);
  if (!v || !main || $(".sd-sm-low", main)) return;
  const line = el("div", "sd-sm-edline"), sub = $(".sd-sm-edsub", main), rows = d.say.rows(v);
  const more = !v.at || !!v.old;
  const low = el(more ? "button" : "span", "sd-sm-low", d.say.line(v));
  if (more) {
    low.type = "button";
    low.insertAdjacentHTML("beforeend", '<span class="sd-sm-lowcard">' + rows.map((r) => '<span class="sd-sm-lowrow' + (r.old ? " sd-low-old" : "") + '"><span><b>' + esc(r.name) + "</b><i>" + esc(r.when) +
      "</i></span><em>" + esc(r.price) + "</em></span>").join("") + "</span>");
  }
  main.appendChild(line);
  if (sub) line.appendChild(sub);
  line.appendChild(low);
}
const nf = (n) => Number(n).toLocaleString(TR ? "tr-TR" : "en-US");
function applyGameData(d) {
  if (!d) return;
  SC.noKey = !d.key;
  if (d.mc > 0) {
    if (!SC.mc) SC.mc = d.mc;
    if (d.mcCnt > 0) SC.mcCnt = d.mcCnt;
    SC.mcUrl = safeHref(d.mcUrl) || SC.mcUrl;
  }
  if (d.mu > 0) SC.mu = d.mu;
  if (d.oc > 0) { SC.oc = d.oc; SC.ocCnt = d.ocCnt || 0; SC.ocUrl = safeHref(d.ocUrl) || ""; }
  paintScores($(".sd-sm-reviews"));
  if ((d.now || d.peak) && !$(".sd-sm-players")) {
    const line = el("div", "sd-sm-curline sd-sm-players");
    line.innerHTML = SVG(I.people) + "<span><b>" + nf(d.now || 0) + "</b> " + esc(L("playing now", "şu an oynuyor")) +
      (d.peak ? ' <span class="sd-sm-k">· ' + esc(L("all-time peak ", "tüm zamanların zirvesi ")) + nf(d.peak) + "</span>" : "") + "</span>";
    const fr = $(".sd-sm-friends");
    const card = $(".sd-sm-rail .sd-sm-rsec .sd-sm-card .sd-sm-notes");
    if (fr) fr.appendChild(line);
    else if (card) card.before(line);
  }
}

const UPD_KEY = "sd-sm-upd-v1";
const UPD_TTL = 4 * 3600e3;
function updSettingOff() {
  try { return getComputedStyle(root).getPropertyValue("--sd-last-update").trim() === "off"; } catch (e) { return false; }
}
function applyUpdSetting(cfg) {
  const conds = cfg && cfg.themes && cfg.themes.conditions && cfg.themes.conditions.BAHADEX, on = conds && conds["Last Update"];
  if (on !== "Hide" && on !== "Show") return !updSettingOff();
  if (on === "Hide") root.style.setProperty("--sd-last-update", "off"); else root.style.removeProperty("--sd-last-update");
  const f = $(".sd-sm-fact-upd"), t = $(".sd-sm-upd-tip");
  if (f) f.hidden = on === "Hide";
  if (t && on === "Hide") t.classList.remove("is-on");
  return on === "Show";
}
/* The answer can take longer than the page should wait; it is applied when it comes */
async function syncUpdSetting(fresh) {
  if (!window.sdConfig) return !updSettingOff();
  const answer = window.sdConfig(fresh).then(applyUpdSetting).catch(() => !updSettingOff());
  return Promise.race([answer, new Promise((r) => setTimeout(() => r(!updSettingOff()), 350))]);
}
function formatUpdDate(sec) {
  const d = new Date(sec * 1000);
  const monthsEn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthsTr = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  return d.getDate() + " " + (TR ? monthsTr : monthsEn)[d.getMonth()] + ", " + d.getFullYear();
}
function formatUpdRel(sec) {
  const days = Math.max(0, Math.floor((Date.now() / 1000 - sec) / 86400));
  if (days === 0) return L("today", "bugün");
  if (days === 1) return L("yesterday", "dün");
  if (days < 30) return L(days + "d ago", days + " gün önce");
  if (days < 365) { const mo = Math.floor(days / 30); return L(mo + "mo ago", mo + " ay önce"); }
  const yr = Math.floor(days / 365);
  return L(yr + "y ago", yr + " yıl önce");
}
async function fetchLastUpdate() {
  if (!APPID) return null;
  let cache = {};
  try {
    const parsed = JSON.parse(localStorage.getItem(UPD_KEY) || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) cache = parsed;
  } catch (e) { cache = {}; }
  const hit = cache[APPID];
  if (hit && Date.now() - hit.t < UPD_TTL) return hit.d;

  const fetchJson = (url, creds) => {
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 7000);
    return fetch(url, { signal: ctl.signal, credentials: creds })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .finally(() => clearTimeout(to));
  };

  const langParam = TR ? "turkish" : "english";
  const [cmdData, evData] = await Promise.all([
    fetchJson("https://api.steamcmd.net/v1/info/" + APPID, "omit"),
    fetchJson("https://store.steampowered.com/events/ajaxgetpartnereventspageable/?appid=" + APPID + "&count=25&l=" + langParam, "same-origin")
  ]);

  const pub = cmdData && cmdData.data && cmdData.data[String(APPID)] && cmdData.data[String(APPID)].depots && cmdData.data[String(APPID)].depots.branches && cmdData.data[String(APPID)].depots.branches.public;
  const buildTime = pub && Number(pub.timeupdated) > 31536000 ? Number(pub.timeupdated) : 0;
  const buildId = pub && pub.buildid ? String(pub.buildid) : "";

  const evs = (evData && Array.isArray(evData.events)) ? evData.events : [];
  const isPatch = (e) => {
    if (!e) return false;
    const t = e.event_type;
    const tags = (e.announcement_body && Array.isArray(e.announcement_body.tags)) ? e.announcement_body.tags : [];
    if (t === 12 || t === 13 || t === 14 || tags.indexOf("patchnotes") >= 0) return true;
    if (t === 28 && buildTime) {
      const pt = Number((e.announcement_body && e.announcement_body.posttime) || e.rtime32_start_time || 0);
      if (Math.abs(pt - buildTime) <= 36 * 3600 && !/sale|discount|award|nomination|soundtrack|bundle|merch|giveaway|indirim|ödül|aday/i.test(e.event_name || "")) {
        return true;
      }
    }
    return false;
  };
  const patch = evs.find(isPatch) || null;
  const patchTime = patch ? Number((patch.announcement_body && patch.announcement_body.posttime) || patch.rtime32_start_time || 0) : 0;
  const bestTime = buildTime || patchTime;
  if (!bestTime) return null;

  const matched = !!(patch && (!buildTime || Math.abs(buildTime - patchTime) <= 7 * 86400));
  const d = {
    time: bestTime,
    buildTime,
    buildId,
    matched,
    patchGid: patch ? String(patch.gid || "") : "",
    patchType: patch ? Number(patch.event_type || 0) : 0,
    patchName: patch ? String(patch.event_name || "").trim() : "",
    patchTime
  };
  if (cmdData === null || evData === null) return d;
  cache[APPID] = { t: Date.now(), d };
  const keys = Object.keys(cache);
  if (keys.length > 80) keys.sort((a, b) => cache[a].t - cache[b].t).slice(0, keys.length - 80).forEach((k) => delete cache[k]);
  try { localStorage.setItem(UPD_KEY, JSON.stringify(cache)); } catch (e) {}
  return d;
}
function applyLastUpdate(d) {
  if (!d || !d.time || updSettingOff()) return;
  const factsRow = $(".sd-sm-facts");
  if (!factsRow || $(".sd-sm-fact-upd", factsRow)) return;

  const steamDbUrl = "https://steamdb.info/app/" + APPID + "/patchnotes/";
  const patchUrl = (d.matched && d.patchGid) ? ("https://store.steampowered.com/news/app/" + APPID + "/view/" + d.patchGid) : steamDbUrl;
  const oldPatchUrl = (!d.matched && d.patchGid) ? ("https://store.steampowered.com/news/app/" + APPID + "/view/" + d.patchGid) : "";

  const fact = el("div", "sd-sm-fact sd-sm-fact-upd");
  fact.appendChild(el("span", "sd-sm-k", esc(L("Last update", "Son güncelleme"))));
  const v = el("span", "sd-sm-v");
  const a = el("a", "sd-sm-upd-link");
  a.href = patchUrl;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.textContent = formatUpdDate(d.time);
  const relEl = el("span", "sd-sm-upd-rel", esc("(" + formatUpdRel(d.time) + ")"));
  v.append(a, relEl);
  fact.appendChild(v);

  const first = factsRow.firstElementChild;
  if (first) first.after(fact); else factsRow.prepend(fact);

  let tip = $(".sd-sm-upd-tip");
  if (tip) tip.remove();
  tip = el("div", "sd-sm-upd-tip");
  const kind = !d.matched ? L("Silent Update", "Sessiz Güncelleme")
    : d.patchType === 14 ? L("Major Update", "Büyük Güncelleme")
    : d.patchType === 13 ? L("Regular Update", "Güncelleme")
    : L("Patch Notes", "Yama Notu");
  const prevHtml = oldPatchUrl && d.patchName
    ? '<div class="sd-sm-upd-prev">' + esc(L("Last notes: ", "Son notlar: ")) + '<a href="' + esc(oldPatchUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(d.patchName) + "</a>" +
      (d.patchTime ? ' <span>(' + esc(formatUpdDate(d.patchTime)) + ")</span>" : "") + "</div>"
    : "";
  tip.innerHTML =
    '<div class="sd-sm-upd-top">' +
      '<span class="sd-sm-upd-badge">' + esc(kind) + "</span>" +
      (d.buildId ? '<span class="sd-sm-upd-build">Build #' + esc(d.buildId) + "</span>" : "") +
    "</div>" +
    '<div class="sd-sm-upd-title">' + esc(d.matched && d.patchName ? d.patchName : L("No public patch notes for this build", "Bu sürüm için herkese açık yama notu yok")) + "</div>" +
    prevHtml +
    '<div class="sd-sm-upd-foot">' +
      "<span>" + esc(d.matched ? L("Click date for patch notes", "Yama notları için tarihe tıkla") : L("Updated on Steam depots", "Steam sunucularında güncellendi")) + "</span>" +
      '<a href="' + esc(steamDbUrl) + '" target="_blank" rel="noopener noreferrer">SteamDB ↗</a>' +
    "</div>";
  document.body.appendChild(tip);

  let hideT = 0;
  const place = () => {
    const r = a.getBoundingClientRect();
    const tw = tip.offsetWidth || 280;
    const th = tip.offsetHeight || 110;
    const left = Math.max(12, Math.min(window.innerWidth - tw - 12, r.left));
    const top = (r.bottom + 8 + th <= window.innerHeight - 12) ? (r.bottom + 8) : Math.max(12, r.top - th - 8);
    tip.style.left = Math.round(left) + "px";
    tip.style.top = Math.round(top) + "px";
  };
  const show = () => {
    clearTimeout(hideT);
    place();
    tip.classList.add("is-on");
  };
  const hide = () => {
    clearTimeout(hideT);
    hideT = setTimeout(() => tip.classList.remove("is-on"), 170);
  };
  fact.addEventListener("mouseenter", show);
  fact.addEventListener("mouseleave", hide);
  tip.addEventListener("mouseenter", () => clearTimeout(hideT));
  tip.addEventListener("mouseleave", hide);
  window.addEventListener("scroll", () => tip.classList.remove("is-on"), { passive: true });
}
async function lastUpdate() {
  const enabled = await syncUpdSetting();
  if (!enabled) return;
  const d = await fetchLastUpdate();
  if (d) applyLastUpdate(d);
}

function sectionHead(key, title, extra) {
  const h = el("div", "sd-sm-sh sd-sm-bodyhead");
  h.dataset.sdFor = key;
  h.innerHTML = '<h2 class="sd-sm-h2">' + esc(title) + '</h2><span class="sd-sm-grow"></span>';
  if (extra) h.appendChild(extra);
  return h;
}
const revLink = (recent) => "https://steamcommunity.com/app/" + APPID + "/reviews/?browsefilter=" + (recent ? "mostrecent" : "toprated");
function styleSysReq(req) {
  if (!req || req.dataset.sdSysStyled) return;
  req.dataset.sdSysStyled = "1";
  $$(".game_area_sys_req > div > ul", req).forEach((ul) => {
    if ($("li", ul) || !$(":scope > strong", ul)) return;
    const meaningful = (n) => n && !(n.nodeType === 3 && !n.textContent.trim());
    const nextReal = (n) => { let m = n.nextSibling; while (m && !meaningful(m)) m = m.nextSibling; return m; };
    let n = ul.firstChild;
    while (n && !meaningful(n)) n = n.nextSibling;
    if (n && n.nodeName === "STRONG" && nextReal(n) && nextReal(n).nodeName === "BR") {
      const br = nextReal(n);
      n = br.nextSibling;
    }
    const list = el("ul", "bb_ul");
    let li = null;
    while (n) {
      const next = n.nextSibling;
      if (n.nodeName === "BR") { li = null; n.remove(); n = next; continue; }
      if (!li) {
        if (!meaningful(n)) { n.remove(); n = next; continue; }
        li = document.createElement("li");
        list.appendChild(li);
      }
      li.appendChild(n);
      n = next;
    }
    if (list.children.length) ul.appendChild(list);
  });
  $$(".game_area_sys_req > div > ul > strong", req).forEach((st) => {
    st.textContent = st.textContent.replace(/[:：\s]+$/, "").trim();
  });
  $$(".game_area_sys_req ul.bb_ul > li", req).forEach((li) => {
    const st = $(":scope > strong", li);
    if (!st) { li.classList.add("sd-sm-reqnote"); return; }
    st.textContent = st.textContent.replace(/[:：\s]+$/, "").trim();
    const val = el("span", "sd-sm-reqv");
    let n = st.nextSibling;
    while (n) {
      const next = n.nextSibling;
      val.appendChild(n);
      n = next;
    }
    while (val.firstChild && val.firstChild.nodeType === 3 && !val.firstChild.textContent.trim()) val.firstChild.remove();
    while (val.lastChild && (val.lastChild.nodeName === "BR" || (val.lastChild.nodeType === 3 && !val.lastChild.textContent.trim()))) val.lastChild.remove();
    li.classList.add("sd-sm-reqrow");
    li.appendChild(val);
  });
}

function bodyLayout() {
  const left = $(".middle_page > .leftcol");
  if (!left) return;
  const ctnWith = (sel) => $$(":scope > .game_page_autocollapse_ctn", left).find((c) => $(sel, c));
  const about = ctnWith("#aboutThisGame");
  const req = ctnWith(".sys_req");
  if (about && !(about.previousElementSibling && about.previousElementSibling.dataset.sdFor === "about")) {
    const h2 = $("h2", about);
    about.before(sectionHead("about", h2 ? h2.textContent.trim() : L("About this game", "Bu oyun hakkında")));
  }
  if (about) {
    const patchRm = (rm) => {
      if (!rm || rm.dataset.sdRm) return;
      rm.dataset.sdRm = "1";
      rm.innerHTML = "<span>" + esc(L("Read more", "Devamını oku")) + "</span>" + CHEVRON_ICON;
    };
    const rm = $(".game_page_autocollapse_readmore", about);
    if (rm) patchRm(rm);
    else if (!about.dataset.sdRmWait) {
      about.dataset.sdRmWait = "1";
      waitFor(() => $(".game_page_autocollapse_readmore", about), 4000).then(patchRm);
    }
  }
  if (req && !(req.previousElementSibling && req.previousElementSibling.dataset.sdFor === "req")) {
    const h2 = $(".sys_req > h2", req);
    const tabs = $(".sysreq_tabs", req) || $('.sd-sm-bodyhead[data-sd-for="req"] .sysreq_tabs');
    req.before(sectionHead("req", h2 ? h2.textContent.trim() : L("System requirements", "Sistem gereksinimleri"), tabs));
  }
  if (req) {
    styleSysReq(req);
    if (window.sdHardware) window.sdHardware.show(req);
    else window.__sdReq = req;
  }
}
function body() {
  const left = $(".middle_page > .leftcol");
  if (!left) return;
  bodyLayout();
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; try { bodyLayout(); } catch (e) {} });
  }).observe(left, { childList: true });
  const mid = $(".page_content.middle_page");
  try {
    const ml = moreLike();
    if (ml && mid) mid.after(ml);
  } catch (e) { console.warn("[BAHADEX] store page (Modern): More like left out", e); }
}

const ITEMS_KEY = "sd-sm-items-v3";
try { localStorage.removeItem("sd-sm-items-v1"); localStorage.removeItem("sd-sm-items-v2"); } catch (e) {}
function itemsScope(u) {
  let h = 0x811c9dc5;
  const a = String((u && u.logged_in && u.accountid) || "");
  for (let i = 0; i < a.length; i++) { h ^= a.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return ((u && u.country_code) || "") + ":" + (a ? h.toString(36) : "0");
}
function storeItems(ids) {
  let cc = "", tok = "", u = null;
  try { u = JSON.parse(document.getElementById("application_config").dataset.userinfo) || null; } catch (e) { u = null; }
  cc = (u && u.country_code) || "";
  const scope = itemsScope(u);
  let cache = {};
  try {
    const c = JSON.parse(localStorage.getItem(ITEMS_KEY) || "{}") || {};
    if (c.s === scope && c.i && typeof c.i === "object") cache = c.i;
  } catch (e) { cache = {}; }
  const now = Date.now(), out = {}, need = [];
  ids.forEach((id) => { const c = cache[id]; if (c && now - c.t < 3 * 3600e3) out[id] = c.v; else need.push(id); });
  if (!need.length) return Promise.resolve(out);
  try { tok = JSON.parse(document.getElementById("application_config").dataset.store_user_config).webapi_token || ""; } catch (e) { tok = ""; }
  const CDN = "https://shared.fastly.steamstatic.com/store_item_assets/";
  const chunks = [];
  for (let i = 0; i < need.length; i += 75) chunks.push(need.slice(i, i + 75));
  return Promise.all(chunks.map((batch) => {
    const input = {
      ids: batch.map((appid) => ({ appid })),
      context: Object.assign({ language: TR ? "turkish" : "english" }, cc ? { country_code: cc } : {}),
      data_request: { include_assets: true, include_basic_info: true },
    };
    return fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(JSON.stringify(input)) + (tok ? "&access_token=" + encodeURIComponent(tok) : ""), {
      credentials: "omit",
      signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => (j && j.response && j.response.store_items) || [])
      .catch(() => []);
  }))
    .then((batches) => {
      batches.flat().forEach((it) => {
        if (!it || it.success !== 1) return;
        const as = it.assets;
        const pic = (f) => (as && as.asset_url_format && as[f] ? CDN + as.asset_url_format.replace("${FILENAME}", as[f]) : "");
        const b = it.best_purchase_option;
        let pr = null;
        if (b) {
          const fin = +b.final_price_in_cents, base = +(b.price_before_bundle_discount || b.original_price_in_cents || 0);
          const d = b.hide_discount_pct_for_compliance ? 0 : base > fin && fin >= 0 ? Math.round((base - fin) / base * 100) : (b.discount_pct || 0);
          pr = { f: b.formatted_final_price || "", o: b.formatted_price_before_bundle_discount || b.formatted_original_price || "", d };
        }
        const v = { n: it.name || "", img: pic("header") || pic("small_capsule"), f: !!it.is_free, pr };
        const id = it.appid || it.id;
        out[id] = v; cache[id] = { v, t: now };
      });
      Object.keys(cache).forEach((k) => { if (now - cache[k].t > 3 * 3600e3) delete cache[k]; });
      const keys = Object.keys(cache);
      if (keys.length > 300) {
        keys.sort((a, b) => (cache[a].t || 0) - (cache[b].t || 0)).slice(0, keys.length - 300).forEach((k) => delete cache[k]);
      }
      try { localStorage.setItem(ITEMS_KEY, JSON.stringify({ s: scope, i: cache })); } catch (e) {}
      return out;
    })
    .catch(() => out);
}
const ML_MARK = {
  own: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  wish: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
};
function mlPrice(v) {
  if (!v) return "";
  if (v.f) return '<span class="sd-sm-mlprice"><span class="now">' + esc(L("Free", "Ücretsiz")) + "</span></span>";
  if (!(v.pr && v.pr.f)) return "";
  return '<span class="sd-sm-mlprice">' + (v.pr.d > 0 ? '<span class="pct">-' + v.pr.d + "%</span>" : "") +
    '<span class="now">' + (v.pr.d > 0 && v.pr.o ? "<s>" + esc(v.pr.o) + "</s>" : "") + esc(v.pr.f) + "</span></span>";
}
const mlMarkHtml = (m) => '<span class="sd-sm-mlmark is-' + m + '" title="' + esc(m === "own" ? L("In your library", "Kütüphanende") : L("On your wishlist", "İstek listende")) + '">' + ML_MARK[m] + "</span>";
function moreLike() {
  const ft = $('.related_items_ctn [data-featuretarget="storeitems-carousel"]');
  if (!ft) return null;
  let props = {};
  try { props = JSON.parse(ft.getAttribute("data-props") || "{}") || {}; } catch (e) { props = {}; }
  const ids = Array.from(new Set((props.appIDs || []).map(Number).filter(Boolean))).slice(0, 40);
  if (!ids.length) return null;
  const more = el("a", "sd-sm-lnk", esc(L("See all", "Tümünü gör")) + SVG("M9 6l6 6-6 6"));
  more.href = safeHref(props.seeAllLink) || "https://store.steampowered.com/recommended/morelike/app/" + APPID + "/";
  const name = (($("#appHubAppName") || {}).textContent || "").trim();
  const sec = el("section", "sd-sm-rsec sd-sm-morelike page_content");
  sec.appendChild(sectionHead("morelike", props.title || (name ? L("More like ", "Benzerleri: ") + name : L("More like this", "Benzer oyunlar")), more));
  const wrap = el("div", "sd-sm-mlwrap");
  const track = el("div", "sd-sm-mltrack");
  for (let i = 0; i < Math.min(5, ids.length); i++) track.appendChild(el("div", "sd-sm-mlcard ph", '<span class="sd-sm-mlcov"></span><span class="sd-sm-mlname">&nbsp;</span>'));
  const arrow = (dir) => {
    const b = el("button", "sd-sm-mlarrow " + dir, SVG(dir === "prev" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"));
    b.type = "button";
    b.setAttribute("aria-label", dir === "prev" ? L("Previous", "Önceki") : L("Next", "Sonraki"));
    b.addEventListener("click", () => track.scrollBy({ left: (dir === "prev" ? -1 : 1) * track.clientWidth * 0.8, behavior: "smooth" }));
    return b;
  };
  const prev = arrow("prev"), next = arrow("next");
  const edges = () => {
    const max = track.scrollWidth - track.clientWidth;
    prev.classList.toggle("off", track.scrollLeft <= 2);
    next.classList.toggle("off", track.scrollLeft >= max - 2);
  };
  track.addEventListener("scroll", edges, { passive: true });
  wrap.append(track, prev, next);
  sec.appendChild(wrap);
  let wT = null, wR = 0, wL = -1;
  const wTick = () => {
    const cur = track.scrollLeft, diff = wT - cur;
    if (Math.abs(diff) < 1 || Math.abs(cur - wL) < 0.5) { if (Math.abs(diff) < 1) track.scrollLeft = wT; wT = null; wR = 0; wL = -1; return; }
    wL = cur; track.scrollLeft = cur + diff * 0.22; wR = requestAnimationFrame(wTick);
  };
  track.addEventListener("wheel", (e) => {
    if (e.ctrlKey) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const max = track.scrollWidth - track.clientWidth;
    if (!d || max <= 0) return;
    const from = wT == null ? track.scrollLeft : wT;
    if ((d < 0 && from <= 1) || (d > 0 && from >= max - 5)) return;
    e.preventDefault();
    const step = e.deltaMode === 1 ? d * 40 : e.deltaMode === 2 ? d * track.clientWidth : d;
    wT = Math.max(0, Math.min(max, from + step * 1.5));
    if (!wR) wR = requestAnimationFrame(wTick);
  }, { passive: false });
  dsReady().then(() => storeItems(ids)).then((data) => {
    const st = (id) => (owns(id) ? "own" : wants(id) ? "wish" : "");
    const list = ids.filter((id) => data[id]);
    if (!list.length) { sec.remove(); return; }
    const order = list.filter((id) => st(id) !== "own").concat(list.filter((id) => st(id) === "own"));
    track.textContent = "";
    order.forEach((id) => {
      const v = data[id], m = st(id);
      const c = el("a", "sd-sm-mlcard" + (m ? " is-" + m : ""));
      c.href = "https://store.steampowered.com/app/" + id + "/";
      const price = mlPrice(v);
      c.innerHTML = '<span class="sd-sm-mlcov">' + (v.img ? '<img loading="lazy" alt="" src="' + esc(v.img) + '">' : "") +
        (m ? mlMarkHtml(m) : "") +
        price + '</span><span class="sd-sm-mlname">' + esc(v.n) + "</span>";
      track.appendChild(c);
    });
    track.scrollLeft = 0;
    edges();
  });
  return sec;
}

function isEulaNotice(d) { return /EULA|SKLA|sözleşme/i.test(d.textContent || ""); }
function storeLinks() {
  const out = [];
  const ach = readAchievements();
  if ($('#category_block a[href*="category2=22"]') || ach.hasBlk) {
    if (!achState.p) fetchAchProgress();
    const b = formatAchBadge(ach);
    out.push([L("Steam Achievements", "Steam Başarımları"), "https://steamcommunity.com/stats/" + APPID + "/achievements/", false, "ach", b.text, b.cls]);
  }
  if ($('a[href*="/points/shop/app/' + APPID + '"]')) out.push([L("Points Shop items", "Puan Dükkanı ögeleri"), "https://store.steampowered.com/points/shop/app/" + APPID + "/", false, "shop"]);
  $$("#category_block .DRM_notice").filter(isEulaNotice).forEach((d) => {
    $$("a[href]", d).forEach((a) => out.push([(a.textContent || "").trim() || L("Third-party EULA", "Üçüncü taraf sözleşmesi"), a.href, false, "eula", "", "", a]));
  });
  out.push([L("View on IsThereAnyDeal", "IsThereAnyDeal'da gör"), "https://isthereanydeal.com/steam/app/" + APPID + "/", true, "itad"]);
  out.push([L("View on SteamDB", "SteamDB'de gör"), "https://steamdb.info/app/" + APPID + "/", true, "db"]);
  return out;
}

const ML_PAGE = /^\/recommended\/morelike\//.test(location.pathname);
function moreLikePage() {
  const blk = $(".morelikethis_block");
  const grids = $$(".similar_grid_ctn", blk || document);
  if (!blk || !grids.length) throw new Error("no More like grid");
  root.classList.add("sd-sm", "sd-mlp");
  const hl = $(".page_header_ctn.more_like .recommendation_highlight");
  const desc = hl && $(".highlight_description", hl);
  if (desc) {
    hl.classList.add("sd-mlp-hero");
    const eyebrow = $(":scope > h2", desc);
    if (eyebrow) eyebrow.classList.add("sd-mlp-eyebrow");
    const q = $(":scope > h4", desc);
    if (q) q.classList.add("sd-mlp-q");
    const title = $(".page_header_ctn.more_like h2.pageheader");
    const gameA = $(".header_image a", hl);
    if (title) {
      title.classList.add("sd-mlp-title");
      if (gameA && !$("a", title)) {
        const a = el("a", "", esc(title.textContent.trim()));
        a.href = gameA.href;
        title.textContent = "";
        title.appendChild(a);
      }
      desc.insertBefore(title, eyebrow ? eyebrow.nextSibling : desc.firstChild);
    }
    const intro = $(":scope > h4", blk);
    if (intro) { intro.classList.add("sd-mlp-intro"); desc.appendChild(intro); }
    const pr = $(":scope > div", desc);
    if (pr && $(".price, .discount_block", pr)) { pr.classList.add("sd-mlp-price"); desc.appendChild(pr); }
  }
  const items = [];
  grids.forEach((g, gi) => {
    g.classList.add("sd-mlp-grid");
    const prev = g.previousElementSibling;
    const head = el("div", "sd-sm-sh sd-mlp-head");
    if (prev && prev.matches("h2.morelike_section_divider")) {
      prev.classList.add("sd-sm-h2");
      g.parentNode.insertBefore(head, g);
      head.appendChild(prev);
    } else {
      head.innerHTML = '<h2 class="sd-sm-h2">' + esc(gi ? L("More like this", "Benzer oyunlar") : L("Similar games", "Benzer oyunlar")) + "</h2>";
      g.parentNode.insertBefore(head, g);
    }
    $$(".similar_grid_item", g).forEach((it) => {
      const cap = $("a.similar_grid_capsule", it);
      const id = cap && +cap.getAttribute("data-ds-appid");
      if (!id) return;
      it.classList.add("sd-sm-mlcard", "sd-mlp-card");
      cap.classList.add("sd-sm-mlcov");
      const name = el("a", "sd-sm-mlname", "&nbsp;");
      name.href = cap.href;
      cap.after(name);
      const acts = $(".buttons", it);
      if (acts) {
        acts.classList.add("sd-mlp-acts");
        const more = $("a.recommendation_btn", acts);
        if (more) { more.classList.add("sd-mlp-more"); more.innerHTML = SVG("M4 6h10|M4 12h16|M4 18h7") + "<span>" + esc(L("More like this", "Benzerleri")) + "</span>"; }
        const wl = $("a.recommendation_imgbtn.wishlist", acts);
        if (wl) { wl.classList.add("sd-mlp-wl"); wl.innerHTML = ML_MARK.wish; wl.setAttribute("aria-label", wl.title || L("Add to your wishlist", "İstek listene ekle")); }
      }
      const sync = () => {
        const m = cap.classList.contains("ds_owned") || owns(id) ? "own" : cap.classList.contains("ds_wishlist") || wants(id) ? "wish" : "";
        if (it.dataset.sdMl === m) return;
        it.dataset.sdMl = m;
        it.classList.toggle("is-own", m === "own");
        it.classList.toggle("is-wish", m === "wish");
        const old = $(":scope > .sd-sm-mlmark", cap);
        if (old) old.remove();
        if (m) cap.insertAdjacentHTML("beforeend", mlMarkHtml(m));
      };
      const done = it.querySelector('[id^="wishlist_success_"]');
      it.__sdSync = () => {
        if (done && done.style.display !== "none" && !cap.classList.contains("ds_wishlist")) cap.classList.add("ds_wishlist");
        sync();
      };
      sync();
      items.push({ id, it, cap, name, sync: it.__sdSync });
    });
    new MutationObserver((muts) => {
      const seen = new Set();
      for (const m of muts) {
        const card = m.target.closest && m.target.closest(".sd-mlp-card");
        if (card && card.__sdSync && !seen.has(card)) { seen.add(card); card.__sdSync(); }
      }
    }).observe(g, { subtree: true, attributes: true, attributeFilter: ["class", "style"] });
  });
  const ready = () => root.classList.add("sd-sm-ready");
  setTimeout(ready, 1200);
  dsReady().then(() => {
    items.forEach((x) => x.sync());
    return storeItems(Array.from(new Set(items.map((x) => x.id))));
  }).then((data) => {
    items.forEach(({ id, it, cap, name }) => {
      const v = data[id];
      if (!v) return;
      if (v.n) name.textContent = v.n;
      const img = $("img", cap);
      if (img && v.img) { img.removeAttribute("srcset"); img.src = v.img; }
      const p = mlPrice(v);
      if (p) cap.insertAdjacentHTML("beforeend", p);
    });
  }).catch(() => {}).then(() => {
    items.forEach(({ it, cap, name }) => {
      if (!name.textContent.trim()) {
        const slug = (cap.pathname.match(/\/app\/\d+\/([^/]+)/) || [])[1];
        if (slug) {
          let dec = slug;
          try { dec = decodeURIComponent(slug); } catch (e) { dec = slug; }
          name.textContent = dec.replace(/_/g, " ");
        }
      }
      if ($(":scope > .sd-sm-mlprice", cap)) return;
      const t = (($(".similar_grid_price", it) || {}).textContent || "").replace(/\s+/g, " ").trim();
      if (t) cap.insertAdjacentHTML("beforeend", '<span class="sd-sm-mlprice"><span class="now">' + esc(t) + "</span></span>");
    });
  }).catch(() => {}).then(ready);
}

async function build() {
  if (!(await waitFor(isOn, 3000))) return;
  if (ML_PAGE) {
    try { moreLikePage(); } catch (e) { root.classList.add("sd-sm-off"); console.warn("[BAHADEX] More like page left as Steam's", e); }
    return;
  }
  const measureBg = () => {
    try {
      const bg = getComputedStyle(document.body).backgroundColor;
      if (!bg || bg === "transparent") { root.style.removeProperty("--sm-bg"); return; }
      const m = bg.match(/rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)|\/\s*([\d.]+)%?\s*\)/);
      const a = m ? (m[1] != null ? parseFloat(m[1]) : parseFloat(m[2]) / (bg.includes("%") ? 100 : 1)) : 1;
      if (isNaN(a) || a < 0.5) { root.style.removeProperty("--sm-bg"); return; }
      root.style.setProperty("--sm-bg", bg);
    } catch (e) {}
  };
  measureBg();
  document.addEventListener("sd-theme", () => requestAnimationFrame(measureBg));
  try {
    header();
    owned();
    facts();
    setTimeout(placeMenu, 1500);
    media().catch((e) => console.warn("[BAHADEX] store page (Modern): media strip left as Steam's", e)).then(placeMenu);
    const rev = reviews();
    tags();
    root.classList.add("sd-sm");
    try { rail(); } catch (e) { console.warn("[BAHADEX] store page (Modern): right column left as Steam's", e); }
    try { addonGlance(); } catch (e) { console.warn("[BAHADEX] store page (Modern): base game card left as Steam's", e); }
    gameData().then(applyGameData).catch(() => {});
    lastUpdate().catch(() => {});
    const updAgain = () => { syncUpdSetting(true).then((on) => { if (on && !$(".sd-sm-fact-upd")) lastUpdate().catch(() => {}); }); };
    window.addEventListener("focus", updAgain);
    document.addEventListener("sd-setting", updAgain);
    try { body(); root.classList.add("sd-sm-body-on"); } catch (e) { console.warn("[BAHADEX] store page (Modern): page body left as Steam's", e); }
    const ready = () => root.classList.add("sd-sm-ready");
    setTimeout(ready, 1500);
    plainPrices();
    dsReady().then(() => { plainPrices(); try { purchase(); } catch (e) { console.warn("[BAHADEX] store page (Modern): purchase section left as Steam's", e); } ready(); });
    hltb(rev).catch(() => {});
  } catch (e) {
    root.classList.add("sd-sm-off");
    console.warn("[BAHADEX] store page (Modern) fell back to Steam's layout:", e);
  }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build, { once: true });
else build();
})();
