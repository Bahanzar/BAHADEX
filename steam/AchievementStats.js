/* Statistics on a game's achievements page. */
(function () {
"use strict";
if (window.__sdAchStats) return;
window.__sdAchStats = true;
const SELF = (document.currentScript && document.currentScript.src) ||
  ([...document.scripts].map((x) => x.src).find((x) => /\/steam\/AchievementStats\.js/.test(x)) || "");

const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
const lang = (function () {
  try {
    const q = new URLSearchParams(O.location.search).get("LANGUAGE");
    if (q) return q;
    const l = O.LocalizationManager && O.LocalizationManager.m_rgLocalesToUse;
    if (Array.isArray(l) && l[0]) return l[0];
  } catch (e) {}
  return document.documentElement.lang || navigator.language || "";
})();
const TR = /^(turkish|tr)/i.test(lang);
const NUM = TR ? "tr-TR" : "en-US";
const T = TR ? {
  tab: "İstatistikler",
  unlocked: "Açılan", of: "/", rare: "Nadir açılan", rareSub: "Oyuncuların %10'undan azı",
  rareSubOf: (n) => n + " nadirden (< %10)",
  rarest: "En nadir açtığın", last: "Son açılış", first: "İlk", none: "Henüz yok",
  avgLeft: (p) => "kalan ort. " + p,
  spanInfo: (span, active) => (span > 1 ? span + " günde · " : "") + active + " aktif gün",
  rarity: "Nadirlik", rarityNote: "Küresel açılma oranına göre · açmak için tıkla",
  bands: ["Nadir", "Seyrek", "Yaygın", "Çok yaygın"],
  done: "açıldı", left: "kaldı",
  filterAll: "Tümü", filterLocked: "Kilitli", filterUnlocked: "Açılan",
  sets: "Başarım setleri", setsNote: "Ana oyun ve DLC dağılımı · detay için tıkla", baseSet: "Ana oyun",
  activity: "Oynama dönemi", sessions: "Aktif gün", days: "Gün", weeks: "Hafta", months: "Ay",
  inRange: (n) => n + " açılış", activeDays: (n) => n + " aktif gün",
  noUnlocks: "Zaman damgalı açılış yok", clickBar: "Detay için sütuna tıkla",
  unlockedIn: (label, n) => label + " · " + n + " açılış",
  closeTitle: "Açılmaya yakın", closeNote: "Devam eden ilerleme",
  rarestList: "En nadir açtıkların", easiest: "En kolay kalanlar",
  pin: "Sabitle (Steam listesi ve arayüz)", unpin: "Sabitlemeyi kaldır", pinned: "Sabitlendi",
  hidden: "Gizli başarım", hiddenDesc: "Açılınca görünür", hiddenTag: "Gizli", players: "oyuncu",
  loading: "Yükleniyor…", error: "Başarımlar okunamadı.", all: "Hepsi açıldı", close: "Kapat",
} : {
  tab: "Statistics",
  unlocked: "Unlocked", of: "/", rare: "Rare unlocks", rareSub: "Fewer than 10% of players",
  rareSubOf: (n) => "of " + n + " rare (< 10%)",
  rarest: "Your rarest", last: "Last unlock", first: "First", none: "None yet",
  avgLeft: (p) => "avg left " + p,
  spanInfo: (span, active) => (span > 1 ? span + "d span · " : "") + active + (active === 1 ? " active day" : " active days"),
  rarity: "Rarity", rarityNote: "By global unlock rate · click a row to inspect",
  bands: ["Rare", "Uncommon", "Common", "Very common"],
  done: "unlocked", left: "left",
  filterAll: "All", filterLocked: "Locked", filterUnlocked: "Unlocked",
  sets: "Achievement sets", setsNote: "Base game & DLC breakdown · click to inspect", baseSet: "Base Game",
  activity: "Play period", sessions: "Active days", days: "Days", weeks: "Weeks", months: "Months",
  inRange: (n) => n + (n === 1 ? " unlock" : " unlocks"), activeDays: (n) => n + (n === 1 ? " active day" : " active days"),
  noUnlocks: "No timestamped unlocks", clickBar: "Click a bar to inspect",
  unlockedIn: (label, n) => label + " · " + n + (n === 1 ? " unlock" : " unlocks"),
  closeTitle: "Close to unlocking", closeNote: "In-progress achievements",
  rarestList: "Your rarest unlocks", easiest: "Easiest still locked",
  pin: "Pin achievement (list & overlay)", unpin: "Unpin achievement", pinned: "Pinned",
  hidden: "Hidden achievement", hiddenDesc: "Shown once unlocked", hiddenTag: "Hidden", players: "of players",
  loading: "Loading…", error: "Couldn't read the achievements.", all: "All unlocked", close: "Close",
};
const BANDS = [
  { max: 10, key: "b1", label: TR ? "< %10" : "< 10%" },
  { max: 25, key: "b2", label: TR ? "%10–25" : "10–25%" },
  { max: 50, key: "b3", label: TR ? "%25–50" : "25–50%" },
  { max: Infinity, key: "b4", label: TR ? "%50+" : "50%+" },
];
const RARE_PCT = BANDS[0].max;
const NO_TIME = 1191999600;

const sdVars = new Map(), sdVarsT0 = Date.now();
function sdVar(name) {
  if (window.sdCssVar) return window.sdCssVar(name);
  const now = Date.now(), e = sdVars.get(name);
  if (e && now - e.t < (now - sdVarsT0 < 15000 ? 1500 : 5000)) return e.v;
  let v = e ? e.v : "";
  try { v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); } catch (x) {}
  sdVars.set(name, { v: v, t: now });
  return v;
}
const showHidden = () => sdVar("--sd-ach-hidden") === "show";

let achSvc = null;
function achService() {
  if (achSvc) return achSvc;
  let req = null;
  try { O.webpackChunksteamui.push([[Symbol("sdAchSvc")], {}, (r) => { req = r; }]); } catch (e) { req = null; }
  if (typeof req === "function" && req.m) {
    for (const id of Object.keys(req.m)) {
      let src = "";
      try { src = Function.prototype.toString.call(req.m[id]); } catch (e) { continue; }
      if (src.indexOf('"Achievements.GetInfo#1"') < 0) continue;
      let ex = null;
      try { ex = req(id); } catch (e) { ex = null; }
      for (const k of Object.keys(ex || {})) {
        try { if (ex[k] && typeof ex[k].GetInfo === "function") { achSvc = ex[k]; return achSvc; } } catch (e) {}
      }
    }
  }
  const vp = window.sdViteProto;
  if (vp && vp.getLocalTransport() && vp.getWrapper()) {
    achSvc = {
      async GetInfo(params) {
        const bytes = vp.encUInt(1, BigInt(String((params && params.gameid) || "0")));
        const res = await vp.sendRaw("Achievements.GetInfo#1", bytes, "CAchievements_GetInfo_Request", { local: true, timeout: 10000 });
        const achievements = [];
        if (res && res.er === 1) {
          vp.readFields(res.raw, (fn, v, wt) => {
            if (fn !== 1 || wt !== 2) return;
            const a = { id: "", name: "", desc: "", image_url_achieved: "", image_url_not_achieved: "", achieved: false, unlock_time: 0 };
            vp.readFields(v, (afn, av, awt) => {
              if (afn === 1 && awt === 2) a.id = vp.decStr(av);
              else if (afn === 2 && awt === 2) a.name = vp.decStr(av);
              else if (afn === 3 && awt === 2) a.desc = vp.decStr(av);
              else if (afn === 4 && awt === 2) a.image_url_achieved = vp.decStr(av);
              else if (afn === 5 && awt === 2) a.image_url_not_achieved = vp.decStr(av);
              else if (afn === 6) a.achieved = !!Number(av);
              else if (afn === 7) a.unlock_time = Number(av);
            });
            if (a.id) achievements.push(a);
          });
        }
        return {
          GetEResult: () => (res ? res.er : 0),
          Body: () => ({ toObject: () => ({ achievements }) }),
        };
      },
    };
    return achSvc;
  }
  return null;
}

async function myAchievements(appid) {
  const S = achService();
  if (!S) throw new Error("no achievements service");
  const r = await S.GetInfo({ gameid: String(appid) });
  const ok = r && typeof r.GetEResult === "function" && r.GetEResult() === 1;
  if (!ok) throw new Error("GetInfo " + (r && typeof r.GetEResult === "function" ? r.GetEResult() : "?"));
  const body = r.Body().toObject() || {};
  const list = (body.achievements || []).map((a) => ({
    strID: a.id,
    strName: a.name || "",
    strDescription: a.desc || "",
    bAchieved: !!a.achieved,
    rtUnlocked: Number(a.unlock_time) || 0,
    strImage: (a.achieved ? a.image_url_achieved : a.image_url_not_achieved) || a.image_url_achieved || "",
    flAchieved: 0,
    bHidden: false,
  }));
  return { result: 1, data: { rgAchievements: list } };
}
try { O.__sdMyAch = myAchievements; } catch (e) {}

const cache = new Map();
async function load(appid) {
  const c = cache.get(appid);
  if (c && Date.now() - c.t < 60000) return c.list;
  const r = await myAchievements(appid);
  const list = (r && r.data && r.data.rgAchievements) || [];
  if (!list.length) throw new Error("empty");
  cache.set(appid, { t: Date.now(), list });
  return list;
}

const pub = new Map();
function publicList(appid) {
  if (pub.has(appid)) return pub.get(appid);
  const u = "https://api.steampowered.com/IPlayerService/GetGameAchievements/v1/?input_json=" +
    encodeURIComponent(JSON.stringify({ appid: Number(appid), language: TR ? "turkish" : "english" }));
  const icon = (f) => (!f ? "" : /^https?:/.test(f) ? f : "https://shared.steamstatic.com/community_assets/images/apps/" + appid + "/" + f);
  const p = fetch(u, { credentials: "omit", signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined })
    .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then((j) => {
      const map = {};
      const resp = (j && j.response) || {};
      (resp.achievements || []).forEach((a) => {
        map[a.internal_name] = {
          name: a.localized_name || "", desc: a.localized_desc || "",
          icon: icon(a.icon), gray: icon(a.icon_gray), rate: parseFloat(a.player_percent_unlocked) || 0,
          hidden: !!a.hidden, groupid: a.groupid || 0, archived: !!a.archived,
        };
      });
      const groups = (resp.groups || [])
        .filter((g) => !g.archived && !g.developeronly && g.ispublic !== false && g.total_achievements > 0)
        .map((g) => ({
          id: g.groupid || 0,
          name: (g.localized_name || "").replace(/\s+Achievements?(\s+Group)?$/i, "").replace(/\s+Başarımları$/i, "") || g.localized_name || "",
          dlc: !!g.dlcappid,
          order: g.order || 0,
          total: g.total_achievements || 0,
        }))
        .sort((a, b) => (a.dlc !== b.dlc ? (a.dlc ? 1 : -1) : (!a.name !== !b.name ? (a.name ? 1 : -1) : (a.order - b.order || a.id - b.id))));
      return { map, groups };
    })
    .catch(() => { pub.delete(appid); return { map: {}, groups: [] }; });
  pub.set(appid, p);
  return p;
}

const isHiddenLocked = (a) => !a.bAchieved && (a.bHidden || a.sdRevealed);
const HIDDEN_MARK = "#sd-hidden";
const markIcon = (p) => (p.gray ? p.gray + HIDDEN_MARK : p.icon ? p.icon + HIDDEN_MARK + "-c" : "");
const markUrl = (u) => (!u || u.indexOf(HIDDEN_MARK) >= 0 ? u : u + HIDDEN_MARK);

async function complete(appid, list) {
  const show = showHidden();
  const pubData = await publicList(appid);
  const g = pubData.map || {};
  let progById = null;
  try {
    const det = O.appDetailsStore && O.appDetailsStore.GetAppDetails && O.appDetailsStore.GetAppDetails(Number(appid));
    const un = det && det.achievements && det.achievements.vecUnachieved;
    if (Array.isArray(un) && un.length) {
      progById = {};
      un.forEach((u) => { if (u && u.strID && Number(u.flMaxProgress) > 0) progById[u.strID] = u; });
    }
  } catch (e) {}
  const out = list.map((a) => {
    const p = g[a.strID];
    const b = Object.assign({}, a);
    if (p) {
      if (!(Number(b.flAchieved) > 0) && p.rate > 0) b.flAchieved = p.rate;
      if (p.hidden && !b.bAchieved) b.bHidden = true;
      b.sdGroupId = p.groupid || 0;
    } else {
      b.sdGroupId = 0;
    }
    if (progById && progById[b.strID] && !(Number(b.flMaxProgress) > 0)) {
      b.flCurrentProgress = Number(progById[b.strID].flCurrentProgress) || 0;
      b.flMaxProgress = Number(progById[b.strID].flMaxProgress) || 0;
    }
    if (isHiddenLocked(b)) {
      b.bHidden = true;
      b.sdHide = !show;
      if (show && p) {
        b.strName = b.strName || p.name;
        b.strDescription = b.strDescription || p.desc;
        b.strImage = b.strImage ? markUrl(b.strImage) : markIcon(p);
      }
    }
    return b;
  });
  return { list: out, groups: pubData.groups || [] };
}

// Unlocks Steam's servers never got
function phantomsOf(appid, achieved, count) {
  if (!achieved.length || !(count > 0)) return [];
  let v = null, last = 0;
  try {
    const m = O.appAchievementProgressCache.m_achievementProgress.mapCache;
    v = m.get(Number(appid)) || m.get(String(appid));
  } catch (e) { v = null; }
  const vetted = v && v.vetted ? Number(v.unlocked) : NaN;
  if (!(vetted >= 0) || count <= vetted) return [];
  try { last = Number(O.appStore.GetAppOverviewByAppID(Number(appid)).rt_last_time_played) || 0; } catch (e) { last = 0; }
  if (!last) return [];
  const bad = achieved.filter((a) => Number(a.rtUnlocked) > last + 86400)
    .sort((x, y) => y.rtUnlocked - x.rtUnlocked)
    .slice(0, count - vetted);
  bad.forEach((a) => { a.bAchieved = false; a.rtUnlocked = 0; a.sdPhantom = true; });
  return bad;
}
function dropPhantoms(appid, list) {
  if (!Array.isArray(list)) return 0;
  const got = list.filter((a) => a.bAchieved);
  return phantomsOf(appid, got, got.length).length;
}
try { O.__sdAchPhantom = dropPhantoms; } catch (e) {}

const hiddenLocked = new Map();
function readHidden(appid) {
  return myAchievements(appid).then(async (r) => {
    const list = (r && r.data && r.data.rgAchievements) || [];
    const pubData = await publicList(appid);
    const g = pubData.map || {};
    const hid = list.filter((a) => a && !a.bAchieved && g[a.strID] && g[a.strID].hidden);
    return hid.map((a) => {
      const p = g[a.strID];
      const b = Object.assign({}, a);
      if (p) {
        if (!b.strName) b.strName = p.name;
        if (!b.strDescription) b.strDescription = p.desc;
        if (!(Number(b.flAchieved) > 0) && p.rate > 0) b.flAchieved = p.rate;
      }
      b.strImage = b.strImage ? markUrl(b.strImage) : p ? markIcon(p) : "";
      b.bHidden = false;
      b.sdRevealed = true;
      return b;
    });
  });
}
function addHidden(appid, ach, again) {
  if (!showHidden()) return;
  const total = Number(ach.nTotal) || 0;
  const un = Array.isArray(ach.vecUnachieved) ? ach.vecUnachieved : [];
  if (!total || total - Number(ach.nAchieved || 0) <= un.length) return;
  const e = hiddenLocked.get(appid) || {};
  if (e.list) {
    const ids = new Set(un.concat(ach.vecHighlight || [], ach.vecAchievedHidden || []).map((a) => a && a.strID));
    const add = e.list.filter((a) => !ids.has(a.strID));
    if (add.length) ach.vecUnachieved = un.concat(add).sort((x, y) => (Number(y.flAchieved) || 0) - (Number(x.flAchieved) || 0));
  }
  if (e.reading || (e.list && Date.now() - e.t < 60000)) return;
  e.reading = true;
  hiddenLocked.set(appid, e);
  readHidden(appid).then((l) => {
    const changed = !e.list || e.list.map((a) => a.strID).join() !== l.map((a) => a.strID).join();
    hiddenLocked.set(appid, { list: l, t: Date.now() });
    if (changed && l.length && typeof again === "function") again();
  }, () => { hiddenLocked.delete(appid); });
}
function fixDetails(appid, d, again) {
  const ach = d && d.achievements;
  if (!ach) return;
  try { addHidden(appid, ach, again); } catch (e) {}
  if (!(Number(ach.nAchieved) > 0)) return;
  const hl = Array.isArray(ach.vecHighlight) ? ach.vecHighlight : [];
  const hid = Array.isArray(ach.vecAchievedHidden) ? ach.vecAchievedHidden : [];
  const bad = phantomsOf(appid, hl.concat(hid).filter((a) => a && a.bAchieved), Number(ach.nAchieved));
  if (!bad.length) return;
  ach.vecHighlight = hl.filter((a) => bad.indexOf(a) < 0);
  ach.vecAchievedHidden = hid.filter((a) => bad.indexOf(a) < 0);
  ach.vecUnachieved = bad.concat(Array.isArray(ach.vecUnachieved) ? ach.vecUnachieved : []);
  ach.nAchieved = Number(ach.nAchieved) - bad.length;
}
try { O.__sdAchDetailsSwap = fixDetails; } catch (e) {}

window.addEventListener("unload", () => {
  try { if (O.__sdAchPhantom === dropPhantoms) O.__sdAchPhantom = null; } catch (e) {}
  try { if (O.__sdAchDetailsSwap === fixDetails) O.__sdAchDetailsSwap = null; } catch (e) {}
  try { if (O.__sdMyAch === myAchievements) O.__sdMyAch = null; } catch (e) {}
});

(function wrapDetails() {
  let A = null;
  try { A = O.SteamClient && O.SteamClient.Apps; } catch (e) { A = null; }
  if (!A || typeof A.RegisterForAppDetails !== "function" || A.RegisterForAppDetails.__sdAchDetails2) return;
  const raw = A.RegisterForAppDetails;
  const fn = function (appid, cb) {
    const args = Array.prototype.slice.call(arguments);
    if (typeof cb === "function") {
      args[1] = function (d) {
        const self = this, rest = arguments;
        const again = () => {
          try { const f = O.__sdAchDetailsSwap; if (typeof f === "function") f(String(appid), d); } catch (e) {}
          try { cb.apply(self, rest); } catch (e) {}
        };
        try { const f = O.__sdAchDetailsSwap; if (typeof f === "function") f(String(appid), d, again); } catch (e) {}
        return cb.apply(this, arguments);
      };
    }
    return raw.apply(this || A, args);
  };
  fn.__sdAchDetails = true;
  fn.__sdAchDetails2 = true;
  try { A.RegisterForAppDetails = fn; } catch (e) {}
})();

function achStore() {
  let req = null;
  try { O.webpackChunksteamui.push([[Symbol("sdAchStore")], {}, (r) => { req = r; }]); } catch (e) { return null; }
  if (typeof req !== "function" || !req.m) return null;
  for (const id of Object.keys(req.m)) {
    let src = "";
    try { src = Function.prototype.toString.call(req.m[id]); } catch (e) { continue; }
    if (src.indexOf("LoadMyAchievements") < 0 || src.indexOf("m_mapMyAchievements") < 0) continue;
    let ex = null;
    try { ex = req(id); } catch (e) { ex = null; }
    for (const k of Object.keys(ex || {})) {
      try { if (ex[k] && ex[k].m_mapMyAchievements && typeof ex[k].m_mapMyAchievements.clear === "function") return ex[k]; } catch (e) {}
    }
  }
  return null;
}
let lastShow = showHidden();
function showCheck() {
  const now = showHidden();
  if (now === lastShow) return;
  lastShow = now;
  cache.clear();
  hiddenLocked.clear();
  const st = achStore();
  if (st) ["m_mapMyAchievements", "m_mapGlobalAchievements"].forEach((k) => { try { st[k].clear(); } catch (e) {} });
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) showCheck(); });

(function hookHiddenJsx() {
  const unhidMap = new WeakMap();
  const revealedCallers = new WeakSet();
  const revealedNames = new Set();
  let lastHidApp = "";
  let autoRevealedAt = 0;
  let baseJsx = null;

  function unhideAch(a) {
    let c = unhidMap.get(a);
    if (!c) {
      const img = a.icon_unachieved ? markUrl(a.icon_unachieved) : (a.icon_achieved ? a.icon_achieved + HIDDEN_MARK + "-c" : "");
      c = Object.assign({}, a, { hidden: false, __sdWasHidden: true, icon_unachieved: img });
      unhidMap.set(a, c);
    }
    return c;
  }

  function part(type, props) {
    if (!props || typeof props !== "object" || !showHidden()) return undefined;
    if (typeof type === "function") {
      if (typeof props.onReveal === "function" && typeof props.count === "number" && !("achievement" in props)) {
        if (!revealedCallers.has(props.onReveal)) {
          revealedCallers.add(props.onReveal);
          autoRevealedAt = Date.now();
          queueMicrotask(() => { try { props.onReveal(); } catch (e) {} });
        }
        return undefined;
      }
      const a = props.achievement;
      if (a && typeof a === "object" && typeof a.api_name === "string") {
        if (props.appid != null && String(props.appid) !== lastHidApp) {
          lastHidApp = String(props.appid);
          revealedNames.clear();
        }
        if ("unlockedForSelf" in props && "tableindex" in props) {
          const suppressFocus = props.autoFocus && Date.now() - autoRevealedAt < 1000;
          if (a.hidden && !props.unlockedForSelf) {
            const u = unhideAch(a);
            if (u.name) revealedNames.add(u.name);
            return Object.assign({}, props, { achievement: u, autoFocus: false });
          }
          if (a.__sdWasHidden && !props.unlockedForSelf && a.name) revealedNames.add(a.name);
          if (a.name && props.unlockedForSelf) revealedNames.delete(a.name);
          if (suppressFocus) return Object.assign({}, props, { autoFocus: false });
          return undefined;
        }
        const locked = "unlocked" in props
          ? !props.unlocked
          : ("progress" in props ? !(props.progress && props.progress.unlocked) : true);
        if (a.hidden && locked) {
          const u = unhideAch(a);
          if (u.name) revealedNames.add(u.name);
          const next = Object.assign({}, props, { achievement: u });
          if ("forceVisible" in props || "globalUnlockPercentage" in props) {
            next.forceVisible = true;
            next.hidden = false;
          }
          return next;
        }
        if (a.__sdWasHidden && locked && a.name) revealedNames.add(a.name);
        if (a.name && !locked) revealedNames.delete(a.name);
        return undefined;
      }
      if (typeof props.imgURL === "string" && props.imgURL.indexOf(HIDDEN_MARK) >= 0 && !props["data-sd-hid"]) {
        return Object.assign({}, props, {
          className: (props.className ? props.className + " " : "") + "sd-hid-icon",
          "data-sd-hid": T.hiddenTag,
        });
      }
      if (props.contrast === "title" && props.size === "4" && typeof props.children === "string" && revealedNames.has(props.children)) {
        if (typeof baseJsx === "function") {
          return Object.assign({}, props, {
            children: [props.children, baseJsx("span", { className: "sd-hid-badge", children: T.hiddenTag }, "sd-hid")],
          });
        }
      }
    }
    return undefined;
  }

  function getRuntime() {
    const c = [O, window];
    for (let i = 0; i < c.length; i++) {
      let rt = null;
      try { rt = c[i].__sdJsxRT; } catch (e) { rt = null; }
      if (rt && rt.__sdJsxParts_jsx) return rt;
    }
    return null;
  }
  function attach() {
    const rt = getRuntime();
    if (!rt) return false;
    baseJsx = (rt.jsx && rt.jsx.__sdJsxBase) || rt.jsx;
    ["jsx", "jsxs"].forEach((n) => {
      const list = rt["__sdJsxParts_" + n];
      if (!Array.isArray(list)) return;
      const idx = list.findIndex((x) => x.key === "achHidden");
      if (idx >= 0) list[idx] = { key: "achHidden", part: part };
      else list.push({ key: "achHidden", part: part });
    });
    return true;
  }
  if (!attach()) {
    let tries = 0;
    const iv = setInterval(() => {
      if (attach() || ++tries >= 60) clearInterval(iv);
    }, 150);
  }
  window.addEventListener("unload", () => {
    const rt = getRuntime();
    if (!rt) return;
    ["jsx", "jsxs"].forEach((n) => {
      const list = rt["__sdJsxParts_" + n];
      if (!Array.isArray(list)) return;
      const idx = list.findIndex((x) => x.key === "achHidden");
      if (idx >= 0) list.splice(idx, 1);
    });
  });
})();

function reactFiber(node) {
  if (!node) return null;
  for (const k of Object.keys(node)) {
    if (k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$")) return node[k];
  }
  return null;
}
function findPinContext(pg) {
  try {
    const start = (pg && (pg.querySelector('[role="switch"]') || pg)) || null;
    let f = reactFiber(start);
    for (let i = 0; f && i < 80; i++, f = f.return) {
      const p = f.memoizedProps;
      const v = p && p.value;
      if (v && typeof v === "object" && typeof v.pin === "function" && typeof v.unpin === "function" && typeof v.isPinned === "function") {
        return v;
      }
    }
  } catch (e) {}
  return null;
}
async function createPinBridge(pg, appid) {
  const getCtx = () => findPinContext(pg);
  if (!getCtx()) return null;
  return {
    has: (id) => {
      const ctx = getCtx();
      try { return !!(ctx && ctx.isPinned(id)); } catch (e) { return false; }
    },
    toggle: async (id) => {
      const ctx = getCtx();
      if (!ctx) return false;
      try {
        if (ctx.isPinned(id)) { ctx.unpin(id); return false; }
        ctx.pin(id);
        return true;
      } catch (e) { return !!(ctx.isPinned && ctx.isPinned(id)); }
    },
  };
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}
const pctFmt = (p) => { const s = p < 1 ? p.toLocaleString(NUM, { maximumFractionDigits: 1, minimumFractionDigits: 1 }) : Math.round(p).toLocaleString(NUM); return TR ? "%" + s : s + "%"; };
const dateFmt = (rt) => new Date(rt * 1000).toLocaleDateString(NUM, { year: "numeric", month: "short", day: "numeric" });
const dateShortFmt = (d, withYear) => d.toLocaleDateString(NUM, withYear ? { year: "numeric", month: "short", day: "numeric" } : { month: "short", day: "numeric" });
const timeFmt = (rt) => new Date(rt * 1000).toLocaleTimeString(NUM, { hour: "2-digit", minute: "2-digit" });
function bandOf(p) { for (let i = 0; i < BANDS.length; i++) if (p < BANDS[i].max) return i; return BANDS.length - 1; }

function card(cls) {
  return el("section", "sd-as-card" + (cls ? " " + cls : ""));
}
function head(c, title, note) {
  const h = el("header", "sd-as-head");
  h.append(el("h3", "", title));
  if (note) h.append(el("span", "", note));
  c.append(h);
  return h;
}

const PIN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17v5M9 4h6l1 6 3 2v2H5v-2l3-2 1-6z"/></svg>';
const CHEV_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4"/></svg>';

function startOf(d, unit) {
  const x = new Date(d.getFullYear(), d.getMonth(), unit === "m" ? 1 : d.getDate());
  if (unit === "w") x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}
function step(d, unit, n) {
  const x = new Date(d);
  if (unit === "m") x.setMonth(x.getMonth() + n);
  else x.setDate(x.getDate() + (unit === "w" ? 7 : 1) * n);
  return x;
}
function dayKey(d) {
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
function analyzeTimeline(timedItems) {
  if (!timedItems.length) return { firstT: 0, lastT: 0, spanDays: 0, activeDays: 0, maxGapDays: 0 };
  const sorted = timedItems.slice().sort((a, b) => a.rtUnlocked - b.rtUnlocked);
  const firstT = sorted[0].rtUnlocked;
  const lastT = sorted[sorted.length - 1].rtUnlocked;
  const firstDay = startOf(new Date(firstT * 1000), "d");
  const lastDay = startOf(new Date(lastT * 1000), "d");
  const spanDays = Math.round((lastDay.getTime() - firstDay.getTime()) / 86400000) + 1;
  const dayStarts = [];
  const seen = new Set();
  sorted.forEach((a) => {
    const ds = startOf(new Date(a.rtUnlocked * 1000), "d").getTime();
    if (!seen.has(ds)) { seen.add(ds); dayStarts.push(ds); }
  });
  let maxGapDays = 0;
  for (let i = 1; i < dayStarts.length; i++) {
    const gap = Math.round((dayStarts[i] - dayStarts[i - 1]) / 86400000);
    if (gap > maxGapDays) maxGapDays = gap;
  }
  return { firstT, lastT, spanDays, activeDays: dayStarts.length, maxGapDays };
}
function smartDefaultUnit(meta) {
  if (!meta.activeDays) return "d";
  if (meta.spanDays <= 35) return "d";
  if (meta.maxGapDays >= 30 && meta.activeDays <= 45) return "s";
  if (meta.spanDays <= 240) return "w";
  return "m";
}
function buckets(timedItems, unit) {
  if (!timedItems.length) return [];
  if (unit === "s") {
    const map = new Map();
    const sorted = timedItems.slice().sort((a, b) => a.rtUnlocked - b.rtUnlocked);
    sorted.forEach((a) => {
      const ds = startOf(new Date(a.rtUnlocked * 1000), "d");
      const k = dayKey(ds);
      let entry = map.get(k);
      if (!entry) {
        entry = { a: ds, b: step(ds, "d", 1), items: [], n: 0, gapBefore: false };
        map.set(k, entry);
      }
      entry.items.push(a);
      entry.n++;
    });
    const out = [...map.values()];
    for (let i = 1; i < out.length; i++) {
      const gap = Math.round((out[i].a.getTime() - out[i - 1].a.getTime()) / 86400000);
      if (gap > 14) out[i].gapBefore = true;
    }
    return out.length > 60 ? out.slice(-60) : out;
  }
  const times = timedItems.map((a) => a.rtUnlocked);
  const firstDate = new Date(Math.min.apply(null, times) * 1000);
  const lastDate = new Date(Math.max.apply(null, times) * 1000);
  const first = startOf(firstDate, unit);
  const end = startOf(lastDate, unit);
  const MAX = { d: 60, w: 52, m: 36 }[unit];
  const MIN = { d: 7, w: 4, m: 6 }[unit];
  let n = 1, s = end;
  while (s > first && n < MAX) { s = step(s, unit, -1); n++; }
  while (n < MIN) { s = step(s, unit, -1); n++; }
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = step(s, unit, i), b = step(s, unit, i + 1);
    out.push({ a, b, items: [], n: 0 });
  }
  timedItems.forEach((a) => {
    const ms = a.rtUnlocked * 1000;
    for (const k of out) if (ms >= k.a.getTime() && ms < k.b.getTime()) { k.items.push(a); k.n++; break; }
  });
  out.forEach((k) => k.items.sort((x, y) => x.rtUnlocked - y.rtUnlocked));
  return out;
}
function bucketLabel(k, unit, long, multiYear) {
  if (unit === "m") {
    return k.a.toLocaleDateString(NUM, long ? { month: "long", year: "numeric" } : multiYear ? { month: "short", year: "2-digit" } : { month: "short" });
  }
  if (unit === "w") {
    const endD = step(k.a, "d", 6);
    if (long) return dateShortFmt(k.a, multiYear) + " – " + dateShortFmt(endD, true);
    return dateShortFmt(k.a, false);
  }
  if (long) return k.a.toLocaleDateString(NUM, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  return dateShortFmt(k.a, multiYear && k.gapBefore);
}
function rangeSpanLabel(firstT, lastT) {
  if (!firstT || !lastT) return "";
  const d1 = new Date(firstT * 1000), d2 = new Date(lastT * 1000);
  if (dayKey(d1) === dayKey(d2)) return dateFmt(lastT);
  if (d1.getFullYear() === d2.getFullYear()) return dateShortFmt(d1, false) + " – " + dateFmt(lastT);
  return dateFmt(firstT) + " – " + dateFmt(lastT);
}

function render(root, list, groups, pinBridge) {
  root.textContent = "";
  const got = list.filter((a) => a.bAchieved);
  const locked = list.filter((a) => !a.bAchieved);
  const total = list.length;
  const pct = total ? Math.round((got.length / total) * 100) : 0;
  const rate = (a) => Number(a.flAchieved) || 0;
  const hasRates = list.some((a) => rate(a) > 0);
  const timedGot = got.filter((a) => a.rtUnlocked > NO_TIME);
  const tl = analyzeTimeline(timedGot);

  const syncPinButtons = (id, isOn) => {
    root.querySelectorAll('.sd-as-pin[data-pin-id="' + CSS.escape(id) + '"]').forEach((btn) => {
      btn.classList.toggle("is-pinned", isOn);
      btn.setAttribute("aria-pressed", isOn ? "true" : "false");
      btn.title = isOn ? T.unpin : T.pin;
    });
  };

  const tile = () => el("div", "sd-as-qtile", "?");
  const makeProg = (a) => {
    const max = Number(a.flMaxProgress) || 0;
    if (!(max > 0)) return null;
    const cur = Math.min(max, Number(a.flCurrentProgress) || 0);
    const p = Math.round((cur / max) * 100);
    const prog = el("div", "sd-as-prog");
    const pb = el("div", "sd-as-mini");
    const f = el("i");
    f.style.width = (cur / max) * 100 + "%";
    pb.append(f);
    prog.append(pb, el("span", "", cur.toLocaleString(NUM) + " / " + max.toLocaleString(NUM) + " (" + (TR ? "%" + p : p + "%") + ")"));
    return prog;
  };
  const makeItem = (a, right, opts) => {
    const o = opts || {};
    const li = el("li", "sd-as-item" + (a.bAchieved ? " is-done" : " is-locked"));
    const hide = !!a.sdHide || (isHiddenLocked(a) && !a.strName);
    let pic;
    if (hide || !a.strImage) pic = tile();
    else {
      pic = el("img");
      pic.alt = "";
      pic.addEventListener("error", () => { if (pic.isConnected) pic.replaceWith(tile()); }, { once: true });
      pic.src = a.strImage;
    }
    const txt = el("div", "sd-as-item-text");
    const top = el("div", "sd-as-item-top");
    top.append(el("b", "", hide ? T.hidden : a.strName));
    if (!hide && isHiddenLocked(a)) top.append(el("span", "sd-as-tag", T.hiddenTag));
    txt.append(top, el("small", "", hide ? T.hiddenDesc : a.strDescription));
    if (o.progress) txt.append(o.progress);
    const r = el("div", "sd-as-item-rate is-band-" + BANDS[bandOf(rate(a))].key);
    r.append(el("b", "", hasRates ? pctFmt(rate(a)) : "–"), el("small", "", right || ""));
    li.append(pic, txt, r);
    if (!a.bAchieved && o.pinnable && pinBridge && a.strID) {
      const pinned = pinBridge.has(a.strID);
      const pbtn = el("button", "sd-as-pin" + (pinned ? " is-pinned" : ""));
      pbtn.type = "button";
      pbtn.dataset.pinId = a.strID;
      pbtn.innerHTML = PIN_SVG;
      pbtn.setAttribute("aria-pressed", pinned ? "true" : "false");
      pbtn.title = pinned ? T.unpin : T.pin;
      pbtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        pinBridge.toggle(a.strID).then((nowPinned) => syncPinButtons(a.strID, nowPinned));
      });
      li.append(pbtn);
    }
    return li;
  };

  const sum = el("div", "sd-as-summary");
  const stat = (label, value, sub, cls, sub2) => {
    const c = card("sd-as-stat" + (cls ? " " + cls : ""));
    c.append(el("span", "sd-as-label", label), el("b", "sd-as-value", value));
    if (sub) c.append(el("small", "", sub));
    if (sub2) c.append(el("small", "sd-as-sub2", sub2));
    return c;
  };
  const lockedRates = hasRates ? locked.map(rate).filter((x) => x > 0) : [];
  const avgRem = lockedRates.length ? lockedRates.reduce((s, x) => s + x, 0) / lockedRates.length : 0;
  const unlSub = (TR ? "%" + pct : pct + "%") + (locked.length ? " · " + locked.length + " " + T.left + (avgRem > 0 ? " (" + T.avgLeft(pctFmt(avgRem)) + ")" : "") : "");
  const unl = stat(T.unlocked, got.length + " " + T.of + " " + total, unlSub);
  const bar = el("div", "sd-as-mini");
  const fillEl = el("i");
  fillEl.style.width = pct + "%";
  bar.append(fillEl);
  unl.append(bar);
  sum.append(unl);

  const counts = BANDS.map(() => ({ got: 0, all: 0, items: [] }));
  if (hasRates) {
    list.forEach((a) => {
      const i = bandOf(rate(a));
      counts[i].all++;
      if (a.bAchieved) counts[i].got++;
      counts[i].items.push(a);
    });
  }
  const rareN = hasRates ? counts[0].got : 0;
  const rareSub = hasRates && counts[0].all > 0 ? T.rareSubOf(counts[0].all) : T.rareSub;
  sum.append(stat(T.rare, hasRates ? String(rareN) : "–", rareSub));

  const rarest = hasRates ? got.filter((a) => rate(a) > 0).sort((a, b) => rate(a) - rate(b))[0] : null;
  sum.append(rarest ? stat(T.rarest, pctFmt(rate(rarest)), rarest.strName, "is-band-" + BANDS[bandOf(rate(rarest))].key) : stat(T.rarest, "–", T.none));

  if (tl.lastT) {
    const spanLine = T.spanInfo(tl.spanDays, tl.activeDays);
    sum.append(stat(T.last, dateFmt(tl.lastT), T.first + ": " + dateFmt(tl.firstT), "", spanLine));
  } else {
    sum.append(stat(T.last, "–", T.none));
  }
  root.append(sum);

  const rc = card("sd-as-rarity");
  head(rc, T.rarity, hasRates ? T.rarityNote : "");
  const maxAll = Math.max.apply(null, counts.map((c) => c.all)) || 1;
  const rows = el("div", "sd-as-bands");
  const bandDrawer = el("div", "sd-as-drawer");
  bandDrawer.hidden = true;
  let openBand = -1;
  let bandFilter = "all";

  function drawBandDrawer() {
    bandDrawer.textContent = "";
    if (openBand < 0 || !counts[openBand] || !counts[openBand].all) {
      bandDrawer.hidden = true;
      rows.querySelectorAll(".sd-as-band").forEach((r) => r.classList.remove("is-open"));
      return;
    }
    const b = BANDS[openBand];
    const c = counts[openBand];
    rows.querySelectorAll(".sd-as-band").forEach((r, idx) => r.classList.toggle("is-open", idx === openBand));
    bandDrawer.hidden = false;
    bandDrawer.className = "sd-as-drawer is-band-" + b.key;

    const dh = el("div", "sd-as-drawer-head");
    dh.append(el("span", "sd-as-drawer-title", T.bands[openBand] + " (" + b.label + ") · " + c.got + " / " + c.all));
    const hasBoth = c.got > 0 && c.got < c.all;
    if (hasBoth) {
      const pills = el("div", "sd-as-pills");
      [["all", T.filterAll + " (" + c.all + ")"], ["locked", T.filterLocked + " (" + (c.all - c.got) + ")"], ["done", T.filterUnlocked + " (" + c.got + ")"]].forEach(([k, label]) => {
        const pb = el("button", "sd-as-pill" + (bandFilter === k ? " is-on" : ""), label);
        pb.type = "button";
        pb.addEventListener("click", () => { bandFilter = k; drawBandDrawer(); });
        pills.append(pb);
      });
      dh.append(pills);
    }
    const xbtn = el("button", "sd-as-close", "×");
    xbtn.type = "button";
    xbtn.title = T.close;
    xbtn.addEventListener("click", () => { openBand = -1; drawBandDrawer(); });
    dh.append(xbtn);
    bandDrawer.append(dh);

    const ul = el("ul", "sd-as-drawer-list");
    const filtered = c.items.filter((a) => bandFilter === "all" || (bandFilter === "done" ? a.bAchieved : !a.bAchieved));
    filtered.sort((x, y) => {
      if (x.bAchieved !== y.bAchieved) return x.bAchieved ? -1 : 1;
      return x.bAchieved ? rate(x) - rate(y) : rate(y) - rate(x);
    });
    filtered.forEach((a) => {
      const right = a.bAchieved ? (a.rtUnlocked > NO_TIME ? dateFmt(a.rtUnlocked) : T.done) : T.players;
      ul.append(makeItem(a, right, { progress: !a.bAchieved ? makeProg(a) : null, pinnable: !a.bAchieved }));
    });
    bandDrawer.append(ul);
  }

  BANDS.forEach((b, i) => {
    const c = counts[i];
    const canOpen = hasRates && c.all > 0;
    const row = el("div", "sd-as-band is-band-" + b.key + (canOpen ? " is-click" : ""));
    if (canOpen) {
      row.setAttribute("role", "button");
      row.tabIndex = 0;
      const flip = () => {
        openBand = openBand === i ? -1 : i;
        bandFilter = "all";
        drawBandDrawer();
      };
      row.addEventListener("click", flip);
      row.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
    }
    const name = el("div", "sd-as-band-name");
    name.append(el("span", "", T.bands[i]), el("small", "", b.label));
    const track = el("div", "sd-as-band-track");
    const all = el("div", "sd-as-band-all");
    all.style.width = (c.all / maxAll) * 100 + "%";
    const gotEl = el("i");
    gotEl.style.width = c.all ? (c.got / c.all) * 100 + "%" : "0";
    all.append(gotEl);
    track.append(all);
    track.title = c.got + " " + T.done + " · " + (c.all - c.got) + " " + T.left;
    const num = el("div", "sd-as-band-num");
    num.append(el("b", "", String(c.got)), document.createTextNode(" / " + c.all));
    const chev = el("span", "sd-as-chev");
    if (canOpen) chev.innerHTML = CHEV_SVG;
    row.append(name, track, num, chev);
    rows.append(row);
  });
  rc.append(rows, bandDrawer);
  root.append(rc);

  const byGroup = new Map();
  list.forEach((a) => {
    const gid = a.sdGroupId || 0;
    if (!byGroup.has(gid)) byGroup.set(gid, []);
    byGroup.get(gid).push(a);
  });
  const activeSets = (groups || [])
    .map((g) => {
      const items = byGroup.get(g.id) || [];
      const done = items.filter((a) => a.bAchieved).length;
      const rare = hasRates ? items.filter((a) => a.bAchieved && rate(a) > 0 && rate(a) < RARE_PCT).length : 0;
      return { id: g.id, name: g.name || T.baseSet, dlc: g.dlc, total: items.length, done, rare, items };
    })
    .filter((s) => s.total > 0);
  if (activeSets.length > 1) {
    const sc = card("sd-as-sets");
    head(sc, T.sets, T.setsNote);
    const grid = el("div", "sd-as-setgrid");
    const setDrawer = el("div", "sd-as-drawer");
    setDrawer.hidden = true;
    let openSet = -1;

    function drawSetDrawer() {
      setDrawer.textContent = "";
      if (openSet < 0 || !activeSets[openSet]) {
        setDrawer.hidden = true;
        grid.querySelectorAll(".sd-as-set").forEach((x) => x.classList.remove("is-open"));
        return;
      }
      const s = activeSets[openSet];
      grid.querySelectorAll(".sd-as-set").forEach((x, idx) => x.classList.toggle("is-open", idx === openSet));
      setDrawer.hidden = false;
      const dh = el("div", "sd-as-drawer-head");
      dh.append(el("span", "sd-as-drawer-title", s.name + " · " + s.done + " / " + s.total));
      const xbtn = el("button", "sd-as-close", "×");
      xbtn.type = "button";
      xbtn.title = T.close;
      xbtn.addEventListener("click", () => { openSet = -1; drawSetDrawer(); });
      dh.append(xbtn);
      setDrawer.append(dh);
      const ul = el("ul", "sd-as-drawer-list");
      const sorted = s.items.slice().sort((x, y) => {
        if (x.bAchieved !== y.bAchieved) return x.bAchieved ? 1 : -1;
        return rate(y) - rate(x);
      });
      sorted.forEach((a) => {
        const right = a.bAchieved ? (a.rtUnlocked > NO_TIME ? dateFmt(a.rtUnlocked) : T.done) : T.players;
        ul.append(makeItem(a, right, { progress: !a.bAchieved ? makeProg(a) : null, pinnable: !a.bAchieved }));
      });
      setDrawer.append(ul);
    }

    activeSets.forEach((s, i) => {
      const box = el("div", "sd-as-set" + (s.done >= s.total ? " is-complete" : ""));
      box.setAttribute("role", "button");
      box.tabIndex = 0;
      const flip = () => { openSet = openSet === i ? -1 : i; drawSetDrawer(); };
      box.addEventListener("click", flip);
      box.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
      const top = el("div", "sd-as-set-top");
      const nm = el("span", "sd-as-set-name");
      if (s.dlc) nm.append(el("span", "sd-as-dlc-tag", "DLC"));
      nm.append(document.createTextNode(s.name));
      const spct = Math.round((s.done / s.total) * 100);
      const cnt = el("span", "sd-as-set-cnt", s.done + " / " + s.total + (s.done >= s.total ? " ✓" : " · " + (TR ? "%" + spct : spct + "%")));
      top.append(nm, cnt);
      const sb = el("div", "sd-as-set-bar");
      const f1 = el("i", "is-common");
      const f2 = el("i", "is-rare");
      f1.style.width = ((s.done - s.rare) / s.total) * 100 + "%";
      f2.style.width = (s.rare / s.total) * 100 + "%";
      sb.append(f1, f2);
      box.append(top, sb);
      grid.append(box);
    });
    sc.append(grid, setDrawer);
    root.append(sc);
  }

  const ac = card("sd-as-activity");
  const ah = head(ac, T.activity);
  const info = el("span", "sd-as-range");
  ah.append(info);
  const seg = el("div", "sd-as-seg");
  const units = [["s", T.sessions], ["d", T.days], ["w", T.weeks], ["m", T.months]];
  const chart = el("div", "sd-as-chart");
  const axis = el("div", "sd-as-axis");
  const barDrawer = el("div", "sd-as-drawer sd-as-bar-drawer");
  barDrawer.hidden = true;
  let unit = smartDefaultUnit(tl);
  let selectedBucket = -1;

  function drawBarDrawer(ks, multiYear) {
    barDrawer.textContent = "";
    const k = ks[selectedBucket];
    chart.querySelectorAll(".sd-as-col").forEach((c, idx) => c.classList.toggle("is-selected", idx === selectedBucket));
    if (!k || !k.n) {
      barDrawer.hidden = true;
      return;
    }
    barDrawer.hidden = false;
    const dh = el("div", "sd-as-drawer-head");
    dh.append(el("span", "sd-as-drawer-title", T.unlockedIn(bucketLabel(k, unit, true, multiYear), k.n)));
    const xbtn = el("button", "sd-as-close", "×");
    xbtn.type = "button";
    xbtn.title = T.close;
    xbtn.addEventListener("click", () => { selectedBucket = -1; drawBarDrawer(ks, multiYear); });
    dh.append(xbtn);
    barDrawer.append(dh);
    const ul = el("ul", "sd-as-drawer-list");
    k.items.forEach((a) => {
      const right = unit === "d" || unit === "s" ? timeFmt(a.rtUnlocked) : dateFmt(a.rtUnlocked);
      ul.append(makeItem(a, right));
    });
    barDrawer.append(ul);
  }

  function drawTimeline() {
    seg.querySelectorAll("button").forEach((x) => x.classList.toggle("is-on", x.dataset.u === unit));
    chart.textContent = "";
    axis.textContent = "";
    selectedBucket = -1;
    barDrawer.hidden = true;
    barDrawer.textContent = "";

    const ks = buckets(timedGot, unit);
    if (!ks.length) {
      info.textContent = T.noUnlocks;
      chart.style.setProperty("--n", 1);
      axis.style.setProperty("--n", 1);
      chart.append(el("div", "sd-as-chart-empty", T.noUnlocks));
      return;
    }
    const max = Math.max.apply(null, ks.map((k) => k.n)) || 1;
    const sumN = ks.reduce((s, k) => s + k.n, 0);
    const multiYear = ks[0].a.getFullYear() !== ks[ks.length - 1].a.getFullYear();
    const spanStr = rangeSpanLabel(tl.firstT, tl.lastT);
    info.textContent = (spanStr ? spanStr + " · " : "") + T.inRange(sumN) + " · " + T.activeDays(tl.activeDays);

    const showVal = ks.length <= 20;
    const every = Math.max(1, Math.ceil(ks.length / 8));
    ks.forEach((k, i) => {
      const col = el("div", "sd-as-col" + (k.n ? " is-click" : " is-zero") + (k.gapBefore ? " has-gap" : ""));
      if (showVal && k.n) col.append(el("em", "sd-as-col-val", String(k.n)));
      const b = el("i");
      b.style.height = k.n ? Math.max(6, (k.n / max) * 100) + "%" : "2px";
      col.append(b);
      const longLbl = bucketLabel(k, unit, true, multiYear);
      col.title = longLbl + ": " + T.inRange(k.n) + (k.n ? " (" + T.clickBar + ")" : "");
      if (k.n) {
        col.setAttribute("role", "button");
        col.tabIndex = 0;
        const pick = () => {
          selectedBucket = selectedBucket === i ? -1 : i;
          drawBarDrawer(ks, multiYear);
        };
        col.addEventListener("click", pick);
        col.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
      }
      chart.append(col);
      const showLbl = ks.length <= 12 || i % every === 0 || i === ks.length - 1 || k.gapBefore;
      axis.append(el("span", k.gapBefore ? "has-gap" : "", showLbl ? bucketLabel(k, unit, false, multiYear) : ""));
    });
    chart.style.setProperty("--n", ks.length);
    axis.style.setProperty("--n", ks.length);
  }
  units.forEach(([u, label]) => {
    const btn = el("button", "", label);
    btn.type = "button";
    btn.dataset.u = u;
    btn.addEventListener("click", () => { unit = u; drawTimeline(); });
    seg.append(btn);
  });
  ah.append(seg);
  ac.append(chart, axis, barDrawer);
  drawTimeline();
  root.append(ac);

  const inProg = locked
    .filter((a) => Number(a.flMaxProgress) > 0 && Number(a.flCurrentProgress) > 0 && Number(a.flCurrentProgress) < Number(a.flMaxProgress))
    .sort((a, b) => (Number(b.flCurrentProgress) / Number(b.flMaxProgress)) - (Number(a.flCurrentProgress) / Number(a.flMaxProgress)))
    .slice(0, 6);
  if (inProg.length) {
    const pc = card("sd-as-list sd-as-close");
    head(pc, T.closeTitle, T.closeNote);
    const up = el("ul", "sd-as-close-grid");
    inProg.forEach((a) => up.append(makeItem(a, T.players, { progress: makeProg(a), pinnable: true })));
    pc.append(up);
    root.append(pc);
  }

  const lists = el("div", "sd-as-lists");
  const l1 = card("sd-as-list");
  head(l1, T.rarestList);
  const u1 = el("ul");
  got.slice().sort((a, b) => rate(a) - rate(b)).slice(0, 5).forEach((a) => u1.append(makeItem(a, a.rtUnlocked > NO_TIME ? dateFmt(a.rtUnlocked) : "")));
  if (!got.length) u1.append(el("li", "sd-as-empty", T.none));
  l1.append(u1);

  const l2 = card("sd-as-list");
  head(l2, T.easiest);
  const u2 = el("ul");
  locked.slice().sort((a, b) => rate(b) - rate(a)).slice(0, 5).forEach((a) => u2.append(makeItem(a, T.players, { progress: makeProg(a), pinnable: true })));
  if (!locked.length) u2.append(el("li", "sd-as-empty", T.all));
  l2.append(u2);

  lists.append(l1, l2);
  root.append(lists);
}

function fill(root, appid, pg) {
  root.classList.add("sd-as");
  root.textContent = "";
  root.append(el("div", "sd-as-msg", T.loading));
  Promise.all([load(appid).then((list) => complete(appid, list)), createPinBridge(pg, appid)])
    .then(([res, pinBridge]) => {
      if (root.isConnected && root.dataset.appid == appid) render(root, res.list, res.groups, pinBridge);
    })
    .catch(() => { if (root.dataset.appid == appid) { root.textContent = ""; root.append(el("div", "sd-as-msg", T.error)); } });
}

const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>';
let shown = null;
function pageAppid() {
  let path = "";
  try { path = O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname; } catch (e) { path = ""; }
  const m = /\/library\/app\/(\d+)\/achievements/.exec(path || "");
  return m ? m[1] : null;
}
function setShown(pg, appid, on) {
  shown = on ? appid : null;
  if (on) pg.setAttribute("data-sd-as", "on"); else pg.removeAttribute("data-sd-as");
  const b = pg.querySelector(".sd-as-btn");
  if (b) { b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }
  let panel = pg.querySelector(".sd-as-panel");
  if (!on) { if (panel) panel.remove(); return; }
  const bar = pg.querySelector(".sd-as-btn") && pg.querySelector(".sd-as-btn").closest("[data-sd-as-bar]");
  if (!bar) return;
  if (!panel) {
    panel = el("div", "sd-as-panel");
    bar.after(panel);
  }
  if (panel.dataset.appid !== String(appid)) { panel.dataset.appid = appid; fill(panel, appid, pg); }
}
function place() {
  const appid = pageAppid();
  if (!appid) { shown = null; return; }
  showCheck();
  const pg = document.querySelector(".AchievementsPage");
  if (!pg) { shown = null; return; }
  const sw = pg.querySelector('[role="switch"]');
  const row = sw && sw.parentElement && sw.parentElement.parentElement;
  const line = row && row.parentElement;
  const bar = line && line.parentElement;
  if (!bar || !bar.parentElement || !pg.contains(bar)) return;
  if (!row.hasAttribute("data-sd-as-left")) row.setAttribute("data-sd-as-left", "");
  if (!line.hasAttribute("data-sd-as-line")) line.setAttribute("data-sd-as-line", "");
  if (!bar.hasAttribute("data-sd-as-bar")) bar.setAttribute("data-sd-as-bar", "");
  if (!bar.parentElement.hasAttribute("data-sd-as-col")) bar.parentElement.setAttribute("data-sd-as-col", "");
  let btn = row.querySelector(":scope > .sd-as-btn");
  if (!btn) {
    btn = el("button", "sd-as-btn");
    btn.type = "button";
    btn.innerHTML = ICON;
    btn.append(el("span", "", T.tab));
    btn.setAttribute("aria-pressed", "false");
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const p = btn.closest(".AchievementsPage");
      const id = pageAppid();
      if (p && id) setShown(p, id, shown !== id);
    });
    row.append(btn);
  }
  if (shown && shown !== appid) setShown(pg, appid, false);
  else if (shown === appid && !pg.querySelector(".sd-as-panel")) setShown(pg, appid, true);
  else if (!shown && pg.hasAttribute("data-sd-as")) setShown(pg, appid, false);
}
setInterval(() => { if (!document.hidden) { try { place(); } catch (e) {} } }, 600);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { try { place(); } catch (e) {} } });
try { place(); } catch (e) {}

(function page() {
  const dir = SELF.replace(/[^/]*$/, "");
  if (!dir || document.getElementById("sd-ap-js")) return;
  const l = document.createElement("link");
  l.id = "sd-ap-css";
  l.rel = "stylesheet";
  l.href = dir + "AchievementPage.css";
  const s = document.createElement("script");
  s.id = "sd-ap-js";
  s.src = dir + "AchievementPage.js";
  (document.head || document.documentElement).append(l, s);
})();
})();
