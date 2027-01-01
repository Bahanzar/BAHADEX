/* Achievement Statistics: a page for the whole library. */
(function () {
"use strict";
if (window.__sdAchPage) return;

const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
const SC = () => O.SteamClient || window.SteamClient;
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
  title: "Başarım İstatistikleri", sub: "Zaman içindeki ilerlemen", close: "Kapat",
  overall: "Genel ilerleme", overallSub: (a, b) => a.toLocaleString(NUM) + " / " + b.toLocaleString(NUM) + " başarım",
  perfect: "Mükemmel oyunlar", perfectSub: (n) => (n > 0 ? "+" + n : "0") + " bu yıl",
  rareTotalSub: (n) => n.toLocaleString(NUM) + " nadir (<%10)",
  avg: "Ortalama tamamlama", avgSub: (n) => "Başladığın " + n + " oyunda",
  play: "Toplam oyun süresi", playSub: (n) => n.toLocaleString(NUM) + " oyunda", hours: "sa",
  playAch: (h, n) => "Başarımlı oyunlarda " + h.toLocaleString(NUM) + " sa (" + n.toLocaleString(NUM) + " oyun)",
  timeline: "Başarım grafiği",
  tlDaily: "Günlük", tlTotal: "Toplam",
  last30: "Son 30 gün", month: "Ay", allYear: "Tüm yıl", year: "Yıl",
  allGames: "Tüm oyunlar", gameFilter: "Oyun seç",
  tlSummary: (u, g, d) => u.toLocaleString(NUM) + " açılış · " + g.toLocaleString(NUM) + " oyun · " + d.toLocaleString(NUM) + " aktif gün",
  tlSummaryOne: (u, d) => u.toLocaleString(NUM) + " açılış · " + d.toLocaleString(NUM) + " aktif gün",
  tlLast: (d) => "Son açılış: " + d,
  tlActive: (n) => n.toLocaleString(NUM) + " aktif gün",
  tlPeak: (d, n) => "Zirve: " + d + " (+" + n.toLocaleString(NUM) + ")",
  tlRare: (n) => n.toLocaleString(NUM) + " nadir",
  tlNone: "Bu dönemde açılan başarım yok",
  tlPickHint: "Detay için grafikteki bir güne tıkla",
  tlTipGames: (n) => n + " oyun",
  tlTipUnlocks: (n) => "+" + n.toLocaleString(NUM) + " açılış",
  tlDayUnlocks: (n) => n.toLocaleString(NUM) + " açılış",
  tlBands: ["Çok yaygın (%50+)", "Yaygın (%25–50)", "Seyrek (%10–25)", "Nadir (<%10)"],
  unlocks: "açılış", nothing: "Bu dönemde açılış yok",
  library: "Kütüphane ilerlemesi", games: (n) => n.toLocaleString(NUM) + " oyun",
  cats: ["Mükemmel", "Neredeyse bitti", "Devam ediyor", "Başlanmadı"],
  libSearch: "Oyun ara…",
  libSortLeft: "Kalan", libSortPct: "%", libSortRecent: "Son",
  left: "kaldı",
  completed: "Tamamlandı", playedH: (h) => h.toLocaleString(NUM) + " sa oynandı", noGames: "Bu grupta oyun yok",
  calendar: "Başarım takvimi",
  calNote: (n, d) => n.toLocaleString(NUM) + " açılış · " + d.toLocaleString(NUM) + " gün",
  calPerfect: (n) => n + " mükemmel oyun",
  calHint: "Günü grafikte açmak için tıkla",
  calSummary: (y) => y + " özeti",
  calLongest: "En uzun seri", calCurrent: "Mevcut seri", calActivePct: "Aktif gün oranı",
  calBestMonth: "En verimli ay", calBestDay: "En verimli gün",
  calDays: (n) => n.toLocaleString(NUM) + " gün",
  calPerfHead: "Mükemmel oyunlar", calPerfNone: "Bu yıl tamamlanan yok",
  dayNone: "Bu gün açılan başarım yok",
  rarity: "Nadirlik", rarityNote: "Açtığın başarımlar, küresel açılma oranına göre",
  bands: ["Nadir", "Seyrek", "Yaygın", "Çok yaygın"],
  bandTip: (g, a) => g.toLocaleString(NUM) + " açıldı · başladığın oyunlarda toplam " + a.toLocaleString(NUM),
  unknown: (n) => n.toLocaleString(NUM) + " başarımın oranı bilinmiyor",
  loading: "Yükleniyor…", none: "Bu aralıkta açtığın başarım yok",
  showMore: (n) => "Daha fazla göster (" + n.toLocaleString(NUM) + ")",
  sortTime: "Zaman", sortRarity: "Nadirlik",
  sortTip: { t1: "En yeni önce", t0: "En eski önce", r0: "En nadir önce", r1: "En yaygın önce" },
  scanning: (a, b) => "Başarımlar okunuyor… " + a + " / " + b, scanned: "Güncel",
  last: "Son kontrol: ", never: "Henüz kontrol edilmedi", again: "Yeniden kontrol et",
  empty: "Henüz başarım açtığın bir oyun yok.",
} : {
  title: "Achievement Statistics", sub: "Your progress over time", close: "Close",
  overall: "Overall progress", overallSub: (a, b) => a.toLocaleString(NUM) + " of " + b.toLocaleString(NUM) + " achievements",
  perfect: "Perfect games", perfectSub: (n) => (n > 0 ? "+" + n : "0") + " this year",
  rareTotalSub: (n) => n.toLocaleString(NUM) + " rare (<10%)",
  avg: "Average completion", avgSub: (n) => "Across " + n + " started games",
  play: "Total playtime", playSub: (n) => "In " + n.toLocaleString(NUM) + " games", hours: "h",
  playAch: (h, n) => h.toLocaleString(NUM) + " h in games with achievements (" + n.toLocaleString(NUM) + ")",
  timeline: "Achievement timeline",
  tlDaily: "Daily", tlTotal: "Total",
  last30: "Last 30 days", month: "Month", allYear: "All year", year: "Year",
  allGames: "All games", gameFilter: "Filter game",
  tlSummary: (u, g, d) => u.toLocaleString(NUM) + (u === 1 ? " unlock" : " unlocks") + " · " + g.toLocaleString(NUM) + (g === 1 ? " game" : " games") + " · " + d.toLocaleString(NUM) + (d === 1 ? " active day" : " active days"),
  tlSummaryOne: (u, d) => u.toLocaleString(NUM) + (u === 1 ? " unlock" : " unlocks") + " · " + d.toLocaleString(NUM) + (d === 1 ? " active day" : " active days"),
  tlLast: (d) => "Last unlock: " + d,
  tlActive: (n) => n.toLocaleString(NUM) + (n === 1 ? " active day" : " active days"),
  tlPeak: (d, n) => "Peak: " + d + " (+" + n.toLocaleString(NUM) + ")",
  tlRare: (n) => n.toLocaleString(NUM) + " rare",
  tlNone: "No achievements unlocked in this period",
  tlPickHint: "Click any point to inspect that day",
  tlTipGames: (n) => n + (n === 1 ? " game" : " games"),
  tlTipUnlocks: (n) => "+" + n.toLocaleString(NUM) + (n === 1 ? " unlock" : " unlocks"),
  tlDayUnlocks: (n) => n.toLocaleString(NUM) + (n === 1 ? " unlock" : " unlocks"),
  tlBands: ["Very Common (50%+)", "Common (25–50%)", "Uncommon (10–25%)", "Rare (<10%)"],
  unlocks: "unlocks", nothing: "No unlocks in this period",
  library: "Library progress", games: (n) => n.toLocaleString(NUM) + " games",
  cats: ["Perfect", "Almost complete", "In progress", "Not started"],
  libSearch: "Filter games…",
  libSortLeft: "Left", libSortPct: "%", libSortRecent: "Recent",
  left: "left",
  completed: "Completed", playedH: (h) => h.toLocaleString(NUM) + " h played", noGames: "No games in this group",
  calendar: "Achievement calendar",
  calNote: (n, d) => n.toLocaleString(NUM) + " unlocks · " + d.toLocaleString(NUM) + (d === 1 ? " day" : " days"),
  calPerfect: (n) => n + (n === 1 ? " perfect game" : " perfect games"),
  calHint: "Click a day to inspect it in the timeline",
  calSummary: (y) => y + " summary",
  calLongest: "Longest streak", calCurrent: "Current streak", calActivePct: "Active days",
  calBestMonth: "Best month", calBestDay: "Best day",
  calDays: (n) => n.toLocaleString(NUM) + (n === 1 ? " day" : " days"),
  calPerfHead: "Perfect games", calPerfNone: "None completed this year",
  dayNone: "No achievements unlocked on this day",
  rarity: "Rarity", rarityNote: "Your unlocks by global unlock rate",
  bands: ["Rare", "Uncommon", "Common", "Very common"],
  bandTip: (g, a) => g.toLocaleString(NUM) + " unlocked · " + a.toLocaleString(NUM) + " in your started games",
  unknown: (n) => n.toLocaleString(NUM) + (n === 1 ? " achievement" : " achievements") + " with an unknown rate",
  loading: "Loading…", none: "No unlocked achievements in this range",
  showMore: (n) => "Show more (" + n.toLocaleString(NUM) + ")",
  sortTime: "Time", sortRarity: "Rarity",
  sortTip: { t1: "Newest first", t0: "Oldest first", r0: "Rarest first", r1: "Most common first" },
  scanning: (a, b) => "Reading achievements… " + a + " / " + b, scanned: "Up to date",
  last: "Last checked: ", never: "Not checked yet", again: "Check again",
  empty: "No game with an unlocked achievement yet.",
};
const ALMOST = 75;
const BANDS = [
  { max: 10, key: "b1", label: TR ? "< %10" : "< 10%" },
  { max: 25, key: "b2", label: TR ? "%10–25" : "10–25%" },
  { max: 50, key: "b3", label: TR ? "%25–50" : "25–50%" },
  { max: Infinity, key: "b4", label: TR ? "%50+" : "50%+" },
];
function bandOf(p) { for (let i = 0; i < BANDS.length; i++) if (p < BANDS[i].max) return i; return BANDS.length - 1; }
const LIST_STEP = 50;
const NO_TIME = 1191999600;

const KEY = "sd-achpage-v1";
const VERSION = 4;
function currentUid() {
  try {
    const u = (O.App && O.App.m_CurrentUser) || (window.App && window.App.m_CurrentUser);
    if (u && u.strSteamID) return String(u.strSteamID);
  } catch (e) {}
  return String(window.__sdMyAccountId || "");
}
const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, removeItem: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
function lsGet() {
  try {
    const v = JSON.parse(CS().getItem(KEY) || "null");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch (e) { return {}; }
}
function lsSet(v) { try { CS().setItem(KEY, JSON.stringify(v)); } catch (e) {} }
let store = lsGet();
const LAST_KEY = "sd-achpage-last";
const CLEAR_KEY = "sd-achpage-cleardb";
let lastAt = (() => { try { return Number(localStorage.getItem(LAST_KEY)) || 0; } catch (e) { return 0; } })();
let accountSwitched = (() => { try { return localStorage.getItem(CLEAR_KEY) === "1"; } catch (e) { return false; } })();
function checkAccountScope() {
  const uid = currentUid();
  if (!uid) return;
  if (store._uid && store._uid !== uid) {
    store = { _uid: uid };
    lastAt = 0;
    accountSwitched = true;
    lsSet(store);
    try { localStorage.removeItem(LAST_KEY); localStorage.setItem(CLEAR_KEY, "1"); } catch (e) {}
  } else if (!store._uid) {
    store._uid = uid;
  }
}
checkAccountScope();
CS().ready.then(() => {
  const s = lsGet();
  if (s === store) return;
  Object.keys(store).forEach((k) => { if (k !== "_uid") s[k] = store[k]; });
  if (!s._uid && store._uid) s._uid = store._uid;
  store = s;
  checkAccountScope();
});
function clearIdb() {
  return db().then((d) => {
    if (!d) return;
    return new Promise((res) => {
      try {
        const tx = d.transaction("games", "readwrite");
        tx.objectStore("games").clear();
        tx.oncomplete = () => {
          accountSwitched = false;
          try { localStorage.removeItem(CLEAR_KEY); } catch (e) {}
          res();
        };
        tx.onerror = tx.onabort = () => res();
      } catch (e) { res(); }
    });
  });
}
if (accountSwitched) clearIdb();
Object.keys(store).forEach((k) => {
  if (k === "_uid") return;
  const e = store[k];
  if (e && e.v !== VERSION) e.u = -1;
  if (e && e.r) delete e.r;
});

let dbP = null;
function db() {
  if (dbP) return dbP;
  dbP = new Promise((res) => {
    try {
      const rq = indexedDB.open("sd-achpage", 1);
      rq.onupgradeneeded = () => { try { rq.result.createObjectStore("games"); } catch (e) {} };
      rq.onsuccess = () => res(rq.result);
      rq.onerror = rq.onblocked = () => res(null);
    } catch (e) { res(null); }
  });
  return dbP;
}
async function dbPut(appid, val) {
  const d = await db();
  if (!d) return;
  return new Promise((res) => {
    try {
      const tx = d.transaction("games", "readwrite");
      tx.objectStore("games").put(val, String(appid));
      tx.oncomplete = tx.onerror = tx.onabort = () => res();
    } catch (e) { res(); }
  });
}
async function dbAll() {
  const d = await db();
  if (!d) return {};
  return new Promise((res) => {
    const out = {};
    try {
      const rq = d.transaction("games").objectStore("games").openCursor();
      rq.onsuccess = () => { const c = rq.result; if (c) { out[c.key] = c.value; c.continue(); } else res(out); };
      rq.onerror = () => res(out);
    } catch (e) { res(out); }
  });
}
async function dbDel(keys) {
  const d = await db();
  if (!d || !keys.length) return;
  try { const os = d.transaction("games", "readwrite").objectStore("games"); keys.forEach((k) => os.delete(String(k))); } catch (e) {}
}

function progress() {
  try {
    const m = O.appAchievementProgressCache.m_achievementProgress.mapCache;
    return [...m.entries()].map(([id, v]) => ({ appid: Number(id), u: Number(v.unlocked) || 0, n: Number(v.total) || 0 }))
      .filter((g) => g.appid && g.n > 0);
  } catch (e) { return []; }
}
function libraryPlay() {
  try {
    const cs = O.collectionStore;
    const c = cs.allGamesCollection || cs.GetCollection("type-games");
    const all = c && Array.isArray(c.allApps) ? c.allApps : [];
    let mins = 0, games = 0;
    all.forEach((a) => {
      if (!a || a.appid >= 0x80000000 || a.app_type === 1073741824) return;
      const m = Number(a.minutes_playtime_forever) || 0;
      if (m > 0) { mins += m; games++; }
    });
    return all.length ? { hours: Math.floor(mins / 60), games } : null;
  } catch (e) { return null; }
}
function overview(appid) { try { return O.appStore.GetAppOverviewByAppID(appid); } catch (e) { return null; } }
function name(appid) { const o = overview(appid); return (o && o.display_name) || String(appid); }
function minutes(appid) { const o = overview(appid); return (o && Number(o.minutes_playtime_forever)) || 0; }
function header(appid) {
  const o = overview(appid);
  const cdn = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/" + appid + "/";
  const out = [];
  if (o && o.header_filename) out.push("/assets/" + appid + "/" + o.header_filename, cdn + o.header_filename);
  out.push(cdn + "header.jpg");
  return out;
}

async function globalRates(appid) {
  const u = "https://api.steampowered.com/IPlayerService/GetGameAchievements/v1/?input_json=" +
    encodeURIComponent(JSON.stringify({ appid: Number(appid), language: TR ? "turkish" : "english" }));
  const opts = { credentials: "omit" };
  if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) opts.signal = AbortSignal.timeout(10000);
  const r = await fetch(u, opts);
  if (!r.ok) {
    const err = new Error("HTTP " + r.status);
    err.status = r.status;
    throw err;
  }
  const j = await r.json();
  const out = {};
  ((j && j.response && j.response.achievements) || []).forEach((a) => { out[a.internal_name] = parseFloat(a.player_percent_unlocked) || 0; });
  return out;
}

async function readGame(appid) {
  const my = O.__sdMyAch;
  if (typeof my !== "function") throw new Error("no achievements reader");
  const r = await my(String(appid));
  const list = (r && r.data && r.data.rgAchievements) || [];
  try { if (typeof O.__sdAchPhantom === "function") O.__sdAchPhantom(appid, list); } catch (e) {}
  const got = list.filter((a) => a.bAchieved);
  const rate = {};
  list.forEach((a) => { rate[a.strID] = Number(a.flAchieved) || 0; });
  let needRates = false;
  if (got.length && list.some((a) => !(rate[a.strID] > 0))) {
    try {
      const g = await globalRates(appid);
      list.forEach((a) => { if (!(rate[a.strID] > 0) && g[a.strID] > 0) rate[a.strID] = g[a.strID]; });
    } catch (e) {
      needRates = true;
    }
  }
  const b = BANDS.map(() => 0), ba = BANDS.map(() => 0);
  list.forEach((a) => {
    const p = rate[a.strID];
    if (!(p > 0)) return;
    const i = bandOf(p);
    ba[i]++;
    if (a.bAchieved) b[i]++;
  });
  const res = {
    b,
    ba,
    q: got.filter((a) => !(rate[a.strID] > 0)).length,
    a: got.map((a) => [a.strName, a.strDescription || "", a.strImage || "", rate[a.strID] > 0 ? rate[a.strID] : 0, a.rtUnlocked > NO_TIME ? a.rtUnlocked : 0]),
    u: got.length,
    t: got.map((a) => a.rtUnlocked).filter((x) => x > NO_TIME),
    at: Date.now(),
    v: VERSION,
  };
  if (needRates) res.needRates = 1;
  return res;
}

let scanning = null;
let scanAt = [0, 0];
function emitScan(name, detail) {
  try { document.dispatchEvent(new CustomEvent(name, { detail })); } catch (e) {}
}
function onScanStep(a, b) {
  scanAt = [a, b];
  emitScan("sd-achpage-step", { done: a, total: b });
  try { if (window.sdJobs && b > 0) window.sdJobs.set("achhist", "run", a, b); } catch (e) {}
  if (!page || !scrollEl) return;
  status(a, b);
  if (a % 150 === 0) { const top = scrollEl.scrollTop; render(scrollEl); scrollEl.scrollTop = top; status(a, b); }
}
function scan(force) {
  if (scanning) return scanning;
  let done = 0;
  scanning = (async () => {
    try { await CS().ready; } catch (e) {}
    const uid = currentUid();
    if (uid && store._uid && store._uid !== uid) {
      store = { _uid: uid };
      accountSwitched = true;
      try { localStorage.setItem(CLEAR_KEY, "1"); } catch (e) {}
    } else if (uid && !store._uid) {
      store._uid = uid;
    }
    if (accountSwitched) await clearIdb();
    const todo = progress().filter((g) => g.u > 0 && (force || !store[g.appid] || store[g.appid].u !== g.u || store[g.appid].needRates));
    const total = todo.length;
    if (total > 0) onScanStep(0, total);
    const workers = Array.from({ length: Math.min(3, total) }, async () => {
      while (todo.length) {
        const g = todo.shift();
        try {
          const r = await readGame(g.appid);
          await dbPut(g.appid, { u: r.u, a: r.a });
          if (full) full[g.appid] = { u: r.u, a: r.a };
          delete r.a;
          store[g.appid] = r;
        } catch (e) {}
        done++;
        if (done % 15 === 0) lsSet(store);
        onScanStep(done, total);
      }
    });
    await Promise.all(workers);
    const live = new Set(progress().filter((g) => g.u > 0).map((g) => String(g.appid)));
    const gone = Object.keys(store).filter((k) => k !== "_uid" && !live.has(k));
    const changed = total > 0 || gone.length > 0 || accountSwitched;
    if (gone.length) {
      gone.forEach((k) => { delete store[k]; });
      dbDel(gone);
    }
    if (changed) lsSet(store);
    lastAt = Date.now();
    try { localStorage.setItem(LAST_KEY, String(lastAt)); } catch (e) {}
    emitScan("sd-achpage-done", { changed, lastAt });
    try { if (window.sdJobs) window.sdJobs.set("achhist", "ok"); } catch (e) {}
    return changed;
  })().finally(() => { scanning = null; scanAt = [0, 0]; status(0, 0); });
  return scanning;
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}
function img(src, cls) {
  const i = el("img", cls);
  i.alt = "";
  i.loading = "lazy";
  const list = (Array.isArray(src) ? src : [src]).filter(Boolean);
  let k = 0;
  if (list.length) i.src = list[0];
  i.addEventListener("error", () => {
    if (++k < list.length) i.src = list[k];
    else i.style.visibility = "hidden";
  });
  return i;
}
const fmtPct = (n) => (TR ? "%" + n : n + "%");
const rateFmt = (p) => {
  const d = p < 0.1 ? 2 : p < 10 ? 1 : 0;
  return fmtPct(p.toLocaleString(NUM, { minimumFractionDigits: d, maximumFractionDigits: d }));
};
const dateFmt = (rt) => new Date(rt * 1000).toLocaleDateString(NUM, { year: "numeric", month: "short", day: "numeric" });
function openGame(appid) {
  close();
  try { SC().URL.ExecuteSteamURL("steam://nav/games/details/" + appid); } catch (e) {}
}

let page = null, scrollEl = null, unlisten = null;
let tlMode = "30d";
let tlChart = "daily";
let tlYear = new Date().getFullYear();
let tlMonth = new Date().getMonth();
let tlGame = 0;
let tlDay = "";
let tlSortBy = "t", tlSortDesc = true;
let tlApi = null;

function place() {
  if (!page) return;
  const vx = document.getElementById("sd-vx");
  let left = 0, right = 0, top = 0;
  if (vx && vx.getBoundingClientRect().width > 0) {
    const r = vx.getBoundingClientRect();
    if (r.left < innerWidth / 2) left = r.right; else right = innerWidth - r.left;
  }
  ["._39oUCO1OuizVPwcnnv88no", "._3Z7VQ1IMk4E3HsHvrkLNgo", "._1_yS5UP7el0aN4vntx3dx"].forEach((s) => {
    document.querySelectorAll(s).forEach((e) => {
      const r = e.getBoundingClientRect();
      if (r.width > innerWidth / 3 && r.height > 0 && r.height < 200 && r.top < 10) top = Math.max(top, r.bottom);
    });
  });
  Object.assign(page.style, { left: left + "px", right: right + "px", top: top + "px" });
}

let pageOpener = null;
let openScanTimer = 0;
function close(restore) {
  if (!page) return;
  if (openScanTimer) { clearTimeout(openScanTimer); openScanTimer = 0; }
  const prev = pageOpener;
  pageOpener = null;
  const leaving = page;
  page = null;
  scrollEl = null;
  if (window.__sdMotion && typeof window.__sdMotion.leave === "function") window.__sdMotion.leave(leaving);
  else leaving.remove();
  document.documentElement.classList.remove("sd-ap-open");
  if (unlisten) { try { unlisten(); } catch (e) {} unlisten = null; }
  tlApi = null;
  full = null;
  window.removeEventListener("resize", place);
  document.removeEventListener("keydown", onKey, true);
  document.removeEventListener("click", onVx, true);
  if (restore) { try { if (prev && prev.isConnected && typeof prev.focus === "function") prev.focus(); } catch (e) {} }
}
function onKey(e) { if (e.key === "Escape") { e.stopPropagation(); close(true); } }
let reopenAt = 0;
function onVx(e) {
  if (!page) return;
  const t = e.target;
  if (!t || !t.closest || !t.closest("#sd-vx") || t.closest(".sd-vx-toggle")) return;
  const it = t.closest(".sd-vx-item, .sd-vx-link");
  if (!it || it.matches(".sd-vx-feed, .sd-vx-friends, .sd-vx-steam, .sd-vx-listtoggle, .sd-vx-top")) return;
  const at = Date.now();
  setTimeout(() => { if (page && reopenAt < at) close(); }, 150);
}

function open() {
  reopenAt = Date.now();
  if (!page) pageOpener = document.activeElement || null;
  let h = null;
  try { h = O.SteamUIStore.WindowStore.MainWindowInstance.m_history; } catch (e) { h = null; }
  const path = (h && h.location && h.location.pathname) || "";
  if (h && !/^\/library(\/|$)/.test(path)) {
    if (page) close();
    try { h.push("/library/home"); } catch (e) {}
    setTimeout(openHere, 250);
    return;
  }
  openHere();
}
function openHere() {
  try { if (window.__sdReleaseCal && typeof window.__sdReleaseCal.close === "function") window.__sdReleaseCal.close(); } catch (e) {}
  try { if (window.__sdFeed && typeof window.__sdFeed.close === "function") window.__sdFeed.close(); } catch (e) {}
  try { if (window.__sdYearRev && typeof window.__sdYearRev.close === "function") window.__sdYearRev.close(); } catch (e) {}
  if (page) { place(); return; }
  page = el("div", "sd-ap");
  page.setAttribute("role", "dialog");
  const scroll = el("div", "sd-ap-scroll");
  page.append(scroll);
  document.body.appendChild(page);
  document.documentElement.classList.add("sd-ap-open");
  place();
  window.addEventListener("resize", place);
  document.addEventListener("keydown", onKey, true);
  document.addEventListener("click", onVx, true);
  try {
    for (const w of O.SteamUIStore.WindowStore.SteamUIWindows) {
      if (w.BrowserWindow === window && w.m_history) { unlisten = w.m_history.listen(() => close()); break; }
    }
  } catch (e) { unlisten = null; }
  scrollEl = scroll;
  const openedPage = page;
  requestAnimationFrame(() => {
    if (page !== openedPage || !scrollEl) return;
    render(scrollEl);
  });
  if (openScanTimer) clearTimeout(openScanTimer);
  openScanTimer = setTimeout(() => {
    openScanTimer = 0;
    if (page !== openedPage || !scrollEl) return;
    scan().then((changed) => {
      if (changed && page === openedPage && scrollEl) {
        const top = scrollEl.scrollTop;
        render(scrollEl);
        scrollEl.scrollTop = top;
      }
    });
  }, 340);
}

let statusEl = null, refEl = null, againEl = null;
function when(t) {
  try { return new Date(t).toLocaleString(NUM, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; }
}
function status(a, b) {
  if (!statusEl) return;
  const busy = !!scanning && a < b;
  statusEl.textContent = busy ? T.scanning(a, b) : scanning ? T.scanning(b, b) : lastAt ? T.last + when(lastAt) : T.never;
  refEl.classList.toggle("is-busy", !!scanning);
  againEl.disabled = !!scanning;
}
function checkAgain() {
  if (scanning) return;
  const run = scan();
  status(0, 1);
  run.then(() => { if (page && scrollEl) { const top = scrollEl.scrollTop; render(scrollEl); scrollEl.scrollTop = top; } });
}

function render(root) {
  root.textContent = "";
  const games = progress();
  const played = games.filter((g) => g.u > 0 || minutes(g.appid) > 0);
  const started = games.filter((g) => g.u > 0);
  const perfect = games.filter((g) => g.u >= g.n);
  const sumU = started.reduce((s, g) => s + g.u, 0), sumN = started.reduce((s, g) => s + g.n, 0);
  const yearStart = new Date(new Date().getFullYear(), 0, 1).getTime() / 1000;
  const perfectThisYear = perfect.filter((g) => doneAt(g.appid) >= yearStart).length;
  const avg = started.length ? Math.round(started.reduce((s, g) => s + g.u / g.n, 0) / started.length * 100) : 0;
  const playGames = played.filter((g) => minutes(g.appid) > 0);
  const playH = Math.round(playGames.reduce((s, g) => s + minutes(g.appid), 0) / 60);
  const libPlay = libraryPlay();

  const head = el("header", "sd-ap-head");
  const ht = el("div", "sd-ap-titles");
  ht.append(el("h1", "", T.title), el("p", "", T.sub));
  refEl = el("div", "sd-refresh");
  statusEl = el("span", "sd-refresh-status");
  againEl = el("button", "sd-refresh-btn");
  againEl.type = "button";
  againEl.title = T.again;
  againEl.setAttribute("aria-label", T.again);
  againEl.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); checkAgain(); });
  refEl.append(statusEl, againEl);
  status(scanAt[0], scanAt[1]);
  head.append(ht, refEl);
  root.append(head);

  if (!started.length && !scanning) { root.append(el("div", "sd-ap-msg", T.empty)); return; }

  const overallPct = sumN ? Math.round((sumU / sumN) * 100) : 0;
  let rareTotal = 0;
  Object.keys(store).forEach((id) => {
    const e = store[id];
    if (e && e.b && e.v === VERSION) rareTotal += e.b[0] || 0;
  });
  const kpi = el("div", "sd-ap-kpis");
  const k = (label, value, sub, opts) => {
    const o = opts || {};
    const c = el("section", "sd-ap-card sd-ap-kpi" + (o.cls ? " " + o.cls : ""));
    c.append(el("span", "sd-ap-label", label), el("b", "sd-ap-value", value), el("small", "", sub));
    if (o.sub2) c.append(el("small", "sd-ap-kpi-2", o.sub2));
    if (typeof o.bar === "number") {
      const pb = el("div", "sd-ap-mini sd-ap-kpi-bar");
      const f = el("i");
      f.style.width = Math.max(0, Math.min(100, o.bar)) + "%";
      pb.append(f);
      c.append(pb);
    }
    return c;
  };
  kpi.append(
    k(T.overall, fmtPct(overallPct), T.overallSub(sumU, sumN), { bar: overallPct }),
    k(T.perfect, perfect.length.toLocaleString(NUM), T.perfectSub(perfectThisYear), { cls: "is-gold", sub2: rareTotal ? T.rareTotalSub(rareTotal) : "" }),
    k(T.avg, fmtPct(avg), T.avgSub(started.length), { bar: avg }),
    libPlay
      ? k(T.play, libPlay.hours.toLocaleString(NUM) + " " + T.hours, T.playSub(libPlay.games), { sub2: T.playAch(playH, playGames.length) })
      : k(T.play, playH.toLocaleString(NUM) + " " + T.hours, T.playSub(playGames.length)),
  );
  root.append(kpi);

  root.append(timelineCard());

  root.append(calendarCard());

  root.append(rarityCard());

  root.append(libraryCard(played));
}

function allUnlocks() {
  const out = [];
  Object.keys(store).forEach((id) => {
    if (id === "_uid") return;
    (store[id].t || []).forEach((t) => { if (t > NO_TIME) out.push([t, Number(id)]); });
  });
  return out;
}

function buildSpline(coords) {
  const n = coords.length;
  if (n < 2) return "";
  const m = new Array(n).fill(0);
  const d = new Array(n - 1);
  for (let i = 0; i < n - 1; i++) {
    const dx = coords[i + 1].x - coords[i].x;
    d[i] = dx ? (coords[i + 1].y - coords[i].y) / dx : 0;
  }
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else {
      const dx1 = coords[i].x - coords[i - 1].x;
      const dx2 = coords[i + 1].x - coords[i].x;
      m[i] = (3 * (dx1 + dx2)) / ((2 * dx2 + dx1) / d[i - 1] + (dx2 + 2 * dx1) / d[i]);
    }
  }
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(d[i]) < 1e-6) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  let path = "M " + coords[0].x.toFixed(1) + " " + coords[0].y.toFixed(1);
  for (let i = 0; i < n - 1; i++) {
    const p0 = coords[i], p1 = coords[i + 1];
    const dx = (p1.x - p0.x) / 3;
    const c1x = p0.x + dx, c1y = p0.y + m[i] * dx;
    const c2x = p1.x - dx, c2y = p1.y - m[i + 1] * dx;
    path += " C " + c1x.toFixed(1) + " " + c1y.toFixed(1) + ", " + c2x.toFixed(1) + " " + c2y.toFixed(1) + ", " + p1.x.toFixed(1) + " " + p1.y.toFixed(1);
  }
  return path;
}

function sortTlItems(items) {
  const by = tlSortBy === "t"
    ? (tlSortDesc
        ? (x, y) => y.t - x.t || (x.p || 101) - (y.p || 101)
        : (x, y) => x.t - y.t || (x.p || 101) - (y.p || 101))
    : (tlSortDesc
        ? (x, y) => (y.p > 0 ? y.p : -1) - (x.p > 0 ? x.p : -1) || y.t - x.t
        : (x, y) => (x.p > 0 ? x.p : 101) - (y.p > 0 ? y.p : 101) || y.t - x.t);
  return items.slice().sort(by);
}

const CHEV_DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';

function timelineCard() {
  const c = el("section", "sd-ap-card sd-ap-tl");
  const main = el("div", "sd-ap-tl-main");
  const side = el("aside", "sd-ap-rar-side sd-ap-tl-side");
  const head = el("header", "sd-ap-card-head sd-ap-tl-head");
  const titles = el("div");
  const subEl = el("p", "sd-ap-trend");
  titles.append(el("h2", "", T.timeline), subEl);

  const ctrls = el("div", "sd-ap-ctrls sd-ap-tl-ctrls");
  const modeSeg = el("div", "sd-ap-seg sd-ap-tl-mode");
  [["daily", T.tlDaily], ["cum", T.tlTotal]].forEach(([m, label]) => {
    const b = el("button", tlChart === m ? "is-on" : "", label);
    b.type = "button";
    b.dataset.cm = m;
    b.addEventListener("click", () => { if (tlChart === m) return; tlChart = m; draw(); });
    modeSeg.append(b);
  });
  const btn30 = el("button", "sd-ap-year-btn sd-ap-tl-30", T.last30);
  btn30.type = "button";

  const makeDrop = (cls) => {
    const wrap = el("div", "sd-ap-year" + (cls ? " " + cls : ""));
    const btn = el("button", "sd-ap-year-btn");
    btn.type = "button";
    const menu = el("div", "sd-ap-year-menu");
    menu.hidden = true;
    wrap.append(btn, menu);
    return { wrap, btn, menu };
  };
  const gDrop = makeDrop("sd-ap-tl-gdrop");
  const mDrop = makeDrop("sd-ap-tl-mdrop");
  const yDrop = makeDrop("sd-ap-tl-ydrop");
  const closeDrops = (except) => {
    [gDrop, mDrop, yDrop].forEach((d) => { if (d !== except) d.menu.hidden = true; });
  };
  ctrls.append(modeSeg, btn30, gDrop.wrap, mDrop.wrap, yDrop.wrap);
  head.append(titles, ctrls);

  const curveBox = el("div", "sd-ap-tl-curve");
  const spreadBox = el("div", "sd-ap-tl-spread");
  const footEl = el("div", "sd-ap-tl-foot");
  main.append(head, curveBox, spreadBox, footEl);
  c.append(main, side);

  const unlocks = allUnlocks();
  const now = new Date();
  const thisYear = now.getFullYear();
  const first = firstYear(unlocks);
  if (tlYear > thisYear || tlYear < first) tlYear = thisYear;

  const setDropLabel = (btn, text, active) => {
    btn.classList.toggle("is-on", !!active);
    btn.innerHTML = "";
    btn.append(el("span", "", text));
    btn.insertAdjacentHTML("beforeend", CHEV_DOWN);
  };
  const monthName = (m) => new Date(2024, m, 1).toLocaleDateString(NUM, { month: "long" });
  const monthShort = (m) => new Date(2024, m, 1).toLocaleDateString(NUM, { month: "short" });
  const shortDay = (ts, withYear) => new Date(ts * 1000).toLocaleDateString(NUM, withYear ? { year: "numeric", month: "short", day: "numeric" } : { month: "short", day: "numeric" });

  function periodRange() {
    if (tlMode === "30d") {
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29);
      return { t0: start.getTime(), t1: end.getTime() };
    }
    if (tlMode === "month") {
      const start = new Date(tlYear, tlMonth, 1);
      const end = new Date(tlYear, tlMonth + 1, 1);
      return { t0: start.getTime(), t1: end.getTime() };
    }
    return { t0: new Date(tlYear, 0, 1).getTime(), t1: new Date(tlYear + 1, 0, 1).getTime() };
  }

  let sideToken = 0;
  let lastFilteredIds = new Set();
  let lastDayMap = new Map();

  async function renderSide() {
    const run = ++sideToken;
    side.textContent = "";
    const hasDay = !!tlDay && lastDayMap.has(tlDay);
    const dayEntry = hasDay ? lastDayMap.get(tlDay) : null;
    const h = el("div", "sd-ap-rar-head sd-ap-tl-shead");
    const subDay = el("div", "sd-ap-tl-ssub");
    if (dayEntry) {
      const d = new Date(Number(tlDay.slice(0, 4)), Number(tlDay.slice(5, 7)) - 1, Number(tlDay.slice(8, 10)));
      const headTitle = el("div", "sd-ap-tl-stitle");
      headTitle.append(
        el("b", "", d.toLocaleDateString(NUM, { weekday: "short", month: "short", day: "numeric", year: "numeric" })),
        el("span", "", dayEntry.n.toLocaleString(NUM))
      );
      h.append(headTitle);
    } else {
      h.append(el("b", "", T.timeline));
    }
    const seg = el("div", "sd-ap-seg sd-ap-rar-sort");
    [["t", T.sortTime], ["r", T.sortRarity]].forEach(([k, label]) => {
      const b = el("button", k === tlSortBy ? "is-on" : "");
      b.type = "button";
      b.append(el("span", "", label));
      if (k === tlSortBy) {
        b.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="' + (tlSortDesc ? "M12 5v14M6 13l6 6 6-6" : "M12 19V5M6 11l6-6 6 6") + '"/></svg>');
        b.title = T.sortTip[k + (tlSortDesc ? "1" : "0")];
      } else {
        b.title = T.sortTip[k + (k === "t" ? "1" : "0")];
      }
      b.addEventListener("click", () => {
        if (k === tlSortBy) tlSortDesc = !tlSortDesc;
        else { tlSortBy = k; tlSortDesc = k === "t"; }
        renderSide();
      });
      seg.append(b);
    });
    h.append(seg);

    const box = el("div", "sd-ap-rar-scroll sd-ap-tl-scroll");
    const ul = el("ul", "sd-ap-games sd-ap-cal-items");
    box.append(ul);
    side.append(h, subDay, box);

    if (!dayEntry) {
      ul.append(el("li", "sd-ap-msg", lastDayMap.size ? T.tlPickHint : T.tlNone));
      return;
    }
    ul.append(el("li", "sd-ap-msg", T.loading));
    const ids = [...dayEntry.games.keys()].map(String);
    await ensureFull(ids);
    if (run !== sideToken || !side.isConnected) return;
    const f = full || {};
    const out = [];
    ids.forEach((id) => ((f[id] && f[id].a) || []).forEach((a) => {
      if (a[4] > NO_TIME && dayKey(a[4]) === tlDay) {
        out.push({ appid: Number(id), n: a[0], d: a[1], i: a[2], p: a[3], t: a[4] });
      }
    }));
    const rareCnt = out.filter((a) => a.p > 0 && a.p < 10).length;
    const gameCnt = new Set(out.map((a) => a.appid)).size;
    subDay.textContent = "";
    if (out.length) {
      subDay.append(el("span", "", T.tlDayUnlocks(out.length)));
      if (rareCnt > 0) subDay.append(el("span", "sd-ap-tl-sep", "·"), el("b", "is-rare", T.tlRare(rareCnt)));
      if (!tlGame && gameCnt > 0) subDay.append(el("span", "sd-ap-tl-sep", "·"), el("span", "", T.tlTipGames(gameCnt)));
    }
    ul.textContent = "";
    if (!out.length) { ul.append(el("li", "sd-ap-msg", T.dayNone)); return; }
    sortTlItems(out).forEach((a) => ul.append(dayItem(a)));
  }

  let enrichToken = 0;
  function buildRichMeta(t0, t1, gameId, dayMap) {
    const f = full;
    if (!f) return null;
    const bands = [0, 0, 0, 0];
    const rareByDay = new Map();
    const ids = gameId ? [String(gameId)] : [...lastFilteredIds];
    ids.forEach((id) => {
      const rec = f[id];
      if (!rec || !Array.isArray(rec.a)) return;
      rec.a.forEach((a) => {
        const t = a[4];
        if (!(t > NO_TIME)) return;
        const ms = t * 1000;
        if (ms < t0 || ms >= t1) return;
        const p = Number(a[3]) || 0;
        if (p > 0) {
          const bi = p < 10 ? 3 : p < 25 ? 2 : p < 50 ? 1 : 0;
          bands[bi]++;
          if (p < 10) {
            const dk = dayKey(t);
            if (dayMap.has(dk)) rareByDay.set(dk, (rareByDay.get(dk) || 0) + 1);
          }
        }
      });
    });
    return { bands, rareByDay };
  }

  function draw(skipEnrich) {
    const { t0, t1 } = periodRange();
    const periodUnlocks = [];
    const periodGames = new Map();
    unlocks.forEach(([t, id]) => {
      const ms = t * 1000;
      if (ms >= t0 && ms < t1) {
        periodUnlocks.push([t, id]);
        periodGames.set(id, (periodGames.get(id) || 0) + 1);
      }
    });
    if (tlGame && !periodGames.has(tlGame)) tlGame = 0;

    modeSeg.querySelectorAll("button").forEach((b) => b.classList.toggle("is-on", b.dataset.cm === tlChart));
    btn30.classList.toggle("is-on", tlMode === "30d");
    setDropLabel(mDrop.btn, tlMode === "month" ? monthShort(tlMonth) : T.month, tlMode === "month");
    setDropLabel(yDrop.btn, tlMode === "30d" ? T.year : String(tlYear), tlMode !== "30d");
    setDropLabel(gDrop.btn, tlGame ? name(tlGame) : T.allGames, !!tlGame);
    gDrop.btn.title = tlGame ? name(tlGame) : T.gameFilter;
    mDrop.menu.querySelectorAll("button").forEach((b) => {
      const v = b.dataset.m;
      b.classList.toggle("is-on", (v === "all" && tlMode === "year") || (v !== "all" && tlMode === "month" && Number(v) === tlMonth));
    });
    yDrop.menu.querySelectorAll("button").forEach((b) => {
      b.classList.toggle("is-on", tlMode !== "30d" && Number(b.dataset.y) === tlYear);
    });

    gDrop.menu.textContent = "";
    const gAllBtn = el("button", !tlGame ? "is-on" : "");
    gAllBtn.type = "button";
    gAllBtn.append(el("span", "sd-ap-tl-gname", T.allGames), el("b", "sd-ap-tl-gcnt", String(periodUnlocks.length)));
    gAllBtn.addEventListener("click", () => { tlGame = 0; tlDay = ""; gDrop.menu.hidden = true; draw(); });
    gDrop.menu.append(gAllBtn);
    [...periodGames.entries()]
      .sort((a, b) => b[1] - a[1] || name(a[0]).localeCompare(name(b[0])))
      .forEach(([id, cnt]) => {
        const b = el("button", tlGame === id ? "is-on" : "");
        b.type = "button";
        b.append(el("span", "sd-ap-tl-gname", name(id)), el("b", "sd-ap-tl-gcnt", String(cnt)));
        b.title = name(id);
        b.addEventListener("click", () => { tlGame = id; tlDay = ""; gDrop.menu.hidden = true; draw(); });
        gDrop.menu.append(b);
      });
    gDrop.wrap.hidden = periodGames.size <= 1 && !tlGame;

    const filtered = tlGame ? periodUnlocks.filter(([, id]) => id === tlGame) : periodUnlocks;
    const dayMap = new Map();
    const filteredGames = new Set();
    let lastTs = 0;
    filtered.forEach(([t, id]) => {
      filteredGames.add(String(id));
      if (t > lastTs) lastTs = t;
      const dk = dayKey(t);
      let e = dayMap.get(dk);
      if (!e) {
        const dt = new Date(t * 1000);
        const ds = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
        e = { key: dk, ts: Math.floor(ds.getTime() / 1000), n: 0, games: new Map(), rare: 0 };
        dayMap.set(dk, e);
      }
      e.n++;
      e.games.set(id, (e.games.get(id) || 0) + 1);
    });
    lastFilteredIds = filteredGames;
    lastDayMap = dayMap;

    const days = [...dayMap.values()].sort((a, b) => a.ts - b.ts);
    const totalUnlocks = filtered.length;
    subEl.textContent = !totalUnlocks
      ? T.tlNone
      : tlGame
        ? T.tlSummaryOne(totalUnlocks, days.length)
        : T.tlSummary(totalUnlocks, filteredGames.size, days.length);

    if (!tlDay || !dayMap.has(tlDay)) tlDay = days.length ? days[days.length - 1].key : "";

    const rich = buildRichMeta(t0, t1, tlGame, dayMap);
    if (rich) {
      days.forEach((d) => { d.rare = rich.rareByDay.get(d.key) || 0; });
    } else if (!skipEnrich && filteredGames.size) {
      const tok = ++enrichToken;
      ensureFull([...filteredGames]).then(() => {
        if (tok === enrichToken && c.isConnected) draw(true);
      });
    }

    let cum = 0, peakIdx = 0, maxDaily = 1;
    const activePts = days.map((d, idx) => {
      cum += d.n;
      if (d.n > maxDaily) maxDaily = d.n;
      if (d.n > days[peakIdx].n || (d.n === days[peakIdx].n && d.rare > days[peakIdx].rare)) peakIdx = idx;
      return { key: d.key, ts: d.ts, cum, add: d.n, rare: d.rare, games: d.games };
    });

    curveBox.textContent = "";
    spreadBox.textContent = "";
    footEl.textContent = "";

    if (!activePts.length) {
      curveBox.append(el("div", "sd-ap-tl-empty", T.tlNone));
      renderSide();
      return;
    }

    const isDaily = tlChart === "daily";
    const tomorrowMs = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
    const clampedEndMs = Math.min(t1, tomorrowMs);
    let series;
    if (isDaily) {
      if (tlMode === "30d" || tlMode === "month") {
        series = [];
        const dStart = new Date(t0);
        const dEnd = new Date(Math.max(t0 + 86400000, clampedEndMs));
        for (let dt = new Date(dStart); dt.getTime() < dEnd.getTime(); dt.setDate(dt.getDate() + 1)) {
          const dk = dayKeyOf(dt);
          const found = activePts.find((p) => p.key === dk);
          if (found) series.push({ ...found, val: found.add, isDot: true });
          else series.push({ key: dk, ts: Math.floor(dt.getTime() / 1000), cum: 0, add: 0, rare: 0, games: null, val: 0, isDot: false });
        }
      } else {
        series = [];
        const minTs = Math.floor(t0 / 1000);
        const maxTs = Math.floor((Math.max(t0 + 86400000, clampedEndMs) - 86400000) / 1000);
        if (activePts[0].ts - minTs >= 86400) {
          series.push({ key: "", ts: minTs, cum: 0, add: 0, rare: 0, games: null, val: 0, isDot: false });
          if (activePts[0].ts - minTs >= 2 * 86400) series.push({ key: "", ts: activePts[0].ts - 86400, cum: 0, add: 0, rare: 0, games: null, val: 0, isDot: false });
        }
        activePts.forEach((p, i) => {
          if (i > 0) {
            const gap = Math.round((p.ts - activePts[i - 1].ts) / 86400);
            if (gap >= 2) {
              series.push({ key: "", ts: activePts[i - 1].ts + 86400, cum: 0, add: 0, rare: 0, games: null, val: 0, isDot: false });
              if (gap >= 3) series.push({ key: "", ts: p.ts - 86400, cum: 0, add: 0, rare: 0, games: null, val: 0, isDot: false });
            }
          }
          series.push({ ...p, val: p.add, isDot: true });
        });
        const lastP = activePts[activePts.length - 1];
        if (maxTs - lastP.ts >= 86400) {
          series.push({ key: "", ts: lastP.ts + 86400, cum: 0, add: 0, rare: 0, games: null, val: 0, isDot: false });
          if (maxTs - lastP.ts >= 2 * 86400) series.push({ key: "", ts: maxTs, cum: 0, add: 0, rare: 0, games: null, val: 0, isDot: false });
        }
      }
    } else {
      series = activePts.map((p) => ({ ...p, val: p.cum, isDot: true }));
    }

    const sn = series.length;
    const firstTs = series[0].ts, endTs = series[sn - 1].ts;
    const span = Math.max(1, endTs - firstTs);
    const multiYear = new Date(firstTs * 1000).getFullYear() !== new Date(endTs * 1000).getFullYear();
    const W = 680, H = 136;
    const PX = 12, PT = 12, PB = 10;
    const innerW = W - PX * 2, innerH = H - PT - PB;
    const maxVal = Math.max(1, isDaily ? maxDaily : activePts[activePts.length - 1].cum);

    const coords = series.map((p) => {
      const tx = sn === 1 ? 0.5 : (p.ts - firstTs) / span;
      const x = PX + tx * innerW;
      const y = PT + innerH * (1 - p.val / maxVal);
      return { x, y, xp: (x / W) * 100, yp: (y / H) * 100, ...p };
    });
    const dotCoords = coords.filter((pt) => pt.isDot);

    const gridWrap = el("div", "sd-ap-tl-cmain");
    const yaxis = el("div", "sd-ap-tl-y");
    const midVal = Math.round(maxVal / 2);
    yaxis.append(
      el("span", "", maxVal.toLocaleString(NUM)),
      el("span", "", midVal > 0 && midVal < maxVal ? midVal.toLocaleString(NUM) : ""),
      el("span", "", "0")
    );
    gridWrap.append(yaxis);

    const plot = el("div", "sd-ap-tl-plot" + (dotCoords.length > 40 ? " is-dense" : ""));
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "sd-ap-tl-svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("preserveAspectRatio", "none");

    const gradId = "sd-ap-tlg-" + Math.random().toString(36).slice(2, 8);
    const defs = document.createElementNS(NS, "defs");
    const lg = document.createElementNS(NS, "linearGradient");
    lg.setAttribute("id", gradId);
    lg.setAttribute("x1", "0"); lg.setAttribute("y1", "0");
    lg.setAttribute("x2", "0"); lg.setAttribute("y2", "1");
    const st1 = document.createElementNS(NS, "stop");
    st1.setAttribute("offset", "0%"); st1.setAttribute("stop-color", "var(--sd-ap-tl-col)"); st1.setAttribute("stop-opacity", "0.26");
    const st2 = document.createElementNS(NS, "stop");
    st2.setAttribute("offset", "100%"); st2.setAttribute("stop-color", "var(--sd-ap-tl-col)"); st2.setAttribute("stop-opacity", "0.01");
    lg.append(st1, st2);
    defs.append(lg);
    svg.append(defs);

    [PT, PT + innerH / 2, H - PB].forEach((gy) => {
      const gl = document.createElementNS(NS, "line");
      gl.setAttribute("class", "sd-ap-tl-grid");
      gl.setAttribute("x1", "0"); gl.setAttribute("x2", String(W));
      gl.setAttribute("y1", gy.toFixed(1)); gl.setAttribute("y2", gy.toFixed(1));
      gl.setAttribute("vector-effect", "non-scaling-stroke");
      svg.append(gl);
    });

    if (sn >= 2) {
      const lineD = buildSpline(coords);
      const area = document.createElementNS(NS, "path");
      area.setAttribute("fill", "url(#" + gradId + ")");
      area.setAttribute("d", lineD + " L " + coords[sn - 1].x.toFixed(1) + " " + (H - PB) + " L " + coords[0].x.toFixed(1) + " " + (H - PB) + " Z");
      svg.append(area);

      const line = document.createElementNS(NS, "path");
      line.setAttribute("class", "sd-ap-tl-line");
      line.setAttribute("d", lineD);
      line.setAttribute("vector-effect", "non-scaling-stroke");
      svg.append(line);
    }
    plot.append(svg);

    const guide = el("div", "sd-ap-tl-guide");
    const pinGuide = el("div", "sd-ap-tl-guide is-pin");
    const tip = el("div", "sd-ap-tl-tip");
    plot.append(guide, pinGuide, tip);

    const dots = [];
    dotCoords.forEach((pt) => {
      const dot = el("span", "sd-ap-tl-dot" + (pt.rare > 0 ? " is-rare" : ""));
      dot.style.left = pt.xp.toFixed(2) + "%";
      dot.style.top = pt.yp.toFixed(2) + "%";
      plot.append(dot);
      dots.push(dot);
    });

    let hoverIdx = -1;
    const syncDots = () => {
      let pinC = null;
      dots.forEach((dt, j) => {
        const isPin = dotCoords[j].key === tlDay;
        dt.classList.toggle("is-hot", j === hoverIdx);
        dt.classList.toggle("is-pin", isPin);
        if (isPin) pinC = dotCoords[j];
      });
      if (pinC) {
        pinGuide.style.left = pinC.xp.toFixed(2) + "%";
        pinGuide.classList.add("is-on");
      } else {
        pinGuide.classList.remove("is-on");
      }
    };
    const showHover = (idx) => {
      hoverIdx = idx;
      syncDots();
      if (idx < 0 || !dotCoords[idx]) {
        guide.classList.remove("is-on");
        tip.classList.remove("is-on");
        return;
      }
      const pt = dotCoords[idx];
      guide.style.left = pt.xp.toFixed(2) + "%";
      guide.classList.add("is-on");
      tip.textContent = "";
      const th = el("div", "sd-ap-tl-tip-head");
      th.append(
        el("b", "", shortDay(pt.ts, true)),
        el("span", "", isDaily ? T.tlTipUnlocks(pt.add) : "+" + pt.add.toLocaleString(NUM) + " → " + pt.cum.toLocaleString(NUM))
      );
      tip.append(th);
      const subParts = [];
      if (!tlGame && pt.games) subParts.push(T.tlTipGames(pt.games.size));
      if (pt.rare > 0) subParts.push(T.tlRare(pt.rare));
      if (subParts.length) tip.append(el("div", "sd-ap-tl-tip-sub", subParts.join(" · ")));
      tip.classList.add("is-on");
      const pw = plot.clientWidth || 0;
      const tw = tip.offsetWidth || 0;
      if (pw > 0 && tw > 0) {
        const targetPx = (pt.xp / 100) * pw;
        const half = tw / 2;
        tip.style.left = Math.max(half + 4, Math.min(pw - half - 4, targetPx)).toFixed(1) + "px";
      } else {
        tip.style.left = Math.min(84, Math.max(16, pt.xp)).toFixed(2) + "%";
      }
    };
    const nearestIdx = (e) => {
      const r = plot.getBoundingClientRect();
      if (!(r.width > 0) || !dotCoords.length) return -1;
      const px = ((e.clientX - r.left) / r.width) * 100;
      let best = 0, bestDist = Infinity;
      for (let i = 0; i < dotCoords.length; i++) {
        const dist = Math.abs(dotCoords[i].xp - px);
        if (dist < bestDist) { bestDist = dist; best = i; }
      }
      return best;
    };
    plot.addEventListener("pointermove", (e) => showHover(nearestIdx(e)));
    plot.addEventListener("pointerleave", () => showHover(-1));
    plot.addEventListener("click", (e) => {
      const idx = nearestIdx(e);
      if (idx < 0 || !dotCoords[idx]) return;
      tlDay = dotCoords[idx].key;
      syncDots();
      renderSide();
    });
    syncDots();
    gridWrap.append(plot);
    curveBox.append(gridWrap);

    const xaxis = el("div", "sd-ap-tl-x");
    const tickIdx = [];
    if (sn === 1) tickIdx.push(0);
    else {
      const want = Math.min(5, sn);
      for (let i = 0; i < want; i++) {
        const idx = Math.round((i * (sn - 1)) / (want - 1));
        if (!tickIdx.length || coords[idx].xp - coords[tickIdx[tickIdx.length - 1]].xp >= 14 || i === want - 1) {
          if (i === want - 1 && tickIdx.length && coords[idx].xp - coords[tickIdx[tickIdx.length - 1]].xp < 12) {
            tickIdx[tickIdx.length - 1] = idx;
          } else {
            tickIdx.push(idx);
          }
        }
      }
    }
    tickIdx.forEach((idx, ti) => {
      const pt = coords[idx];
      const isLast = ti === tickIdx.length - 1;
      const isFirst = ti === 0;
      const sp = el("span", isFirst && sn > 1 ? "is-first" : isLast && sn > 1 ? "is-last" : "", shortDay(pt.ts, isLast || (isFirst && multiYear)));
      sp.style.left = pt.xp.toFixed(2) + "%";
      xaxis.append(sp);
    });
    curveBox.append(xaxis);

    if (rich) {
      const sumB = rich.bands.reduce((s, v) => s + v, 0);
      if (sumB > 0) {
        const leg = el("div", "sd-ap-tl-bleg");
        const bCls = ["is-band-b4", "is-band-b3", "is-band-b2", "is-band-b1"];
        rich.bands.forEach((cnt, bi) => {
          const item = el("span", "sd-ap-tl-bi " + bCls[bi]);
          item.append(document.createTextNode(T.tlBands[bi] + " "), el("b", "", cnt.toLocaleString(NUM)));
          leg.append(item);
        });
        const bar = el("div", "sd-ap-tl-bbar");
        rich.bands.forEach((cnt, bi) => {
          if (!cnt) return;
          const seg = el("i", bCls[bi]);
          seg.style.flexGrow = String(cnt);
          seg.title = T.tlBands[bi] + ": " + cnt.toLocaleString(NUM);
          bar.append(seg);
        });
        spreadBox.append(leg, bar);
      }
    }

    const pk = activePts[peakIdx];
    const parts = [];
    if (lastTs) parts.push(el("span", "", T.tlLast(shortDay(lastTs, true))));
    parts.push(el("span", "", T.tlActive(days.length)));
    if (pk) {
      const pkBtn = el("button", "sd-ap-tl-peak", T.tlPeak(shortDay(pk.ts, false), pk.add));
      pkBtn.type = "button";
      pkBtn.addEventListener("click", () => { tlDay = pk.key; syncDots(); renderSide(); });
      parts.push(pkBtn);
    }
    parts.forEach((node, i) => {
      if (i > 0) footEl.append(el("span", "sd-ap-tl-sep", "·"));
      footEl.append(node);
    });

    renderSide();
  }

  const allYrBtn = el("button", "", T.allYear);
  allYrBtn.type = "button";
  allYrBtn.dataset.m = "all";
  allYrBtn.addEventListener("click", () => { tlMode = "year"; tlDay = ""; mDrop.menu.hidden = true; draw(); });
  mDrop.menu.append(allYrBtn);
  for (let m = 0; m < 12; m++) {
    const b = el("button", "", monthName(m));
    b.type = "button";
    b.dataset.m = String(m);
    b.addEventListener("click", () => { tlMode = "month"; tlMonth = m; tlDay = ""; mDrop.menu.hidden = true; draw(); });
    mDrop.menu.append(b);
  }
  for (let y = thisYear; y >= first; y--) {
    const b = el("button", "", String(y));
    b.type = "button";
    b.dataset.y = String(y);
    b.addEventListener("click", () => {
      tlYear = y;
      if (tlMode === "30d") tlMode = "year";
      tlDay = "";
      yDrop.menu.hidden = true;
      draw();
    });
    yDrop.menu.append(b);
  }

  btn30.addEventListener("click", () => {
    tlMode = "30d";
    tlDay = "";
    closeDrops(null);
    draw();
  });
  [gDrop, mDrop, yDrop].forEach((d) => {
    d.btn.addEventListener("click", () => {
      const open = d.menu.hidden;
      closeDrops(d);
      d.menu.hidden = !open;
    });
  });
  const outside = (e) => {
    if (!c.isConnected) { document.removeEventListener("pointerdown", outside, true); return; }
    if (!ctrls.contains(e.target)) closeDrops(null);
  };
  document.addEventListener("pointerdown", outside, true);

  tlApi = {
    focusDay(key) {
      if (!key || !c.isConnected) return;
      tlMode = "month";
      tlYear = Number(key.slice(0, 4));
      tlMonth = Number(key.slice(5, 7)) - 1;
      tlGame = 0;
      tlDay = key;
      closeDrops(null);
      draw();
      try { c.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
    },
    focusMonth(y, m) {
      if (!c.isConnected) return;
      tlMode = "month";
      tlYear = y;
      tlMonth = m;
      tlGame = 0;
      tlDay = "";
      closeDrops(null);
      draw();
      try { c.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
    }
  };
  draw();
  return c;
}

let band = -1;
let bandPicked = false;
let full = null;
let sortBy = "t", sortDesc = true;
const NEWEST = (x, y) => (y.t > NO_TIME) - (x.t > NO_TIME) || y.t - x.t;
function sortItems(items) {
  const by = sortBy === "t"
    ? (sortDesc ? (x, y) => NEWEST(x, y) || x.p - y.p
                : (x, y) => (y.t > NO_TIME) - (x.t > NO_TIME) || x.t - y.t || x.p - y.p)
    : (sortDesc ? (x, y) => y.p - x.p || NEWEST(x, y)
                : (x, y) => x.p - y.p || NEWEST(x, y));
  return items.slice().sort(by);
}

async function pool(items, n, fn) {
  const q = items.slice();
  await Promise.all(Array.from({ length: Math.min(n, q.length) }, async () => { while (q.length) await fn(q.shift()); }));
}

async function ensureFull(ids) {
  if (!full) full = await dbAll();
  const f = full;
  if (!f) return;
  const miss = ids.filter((id) => !f[id] || f[id].u !== (store[id] || {}).u);
  await pool(miss, 5, async (id) => {
    try {
      const r = await readGame(id);
      f[id] = { u: r.u, a: r.a };
      dbPut(id, f[id]);
    } catch (e) {}
  });
}

async function bandItems(i) {
  const ids = Object.keys(store).filter((id) => id !== "_uid" && store[id].b && store[id].b[i] > 0);
  await ensureFull(ids);
  const f = full;
  if (!f) return [];
  const out = [];
  ids.forEach((id) => ((f[id] && f[id].a) || []).forEach((a) => {
    if (a[3] > 0 && bandOf(a[3]) === i) out.push({ appid: Number(id), n: a[0], d: a[1], i: a[2], p: a[3], t: a[4] });
  }));
  return out.sort((x, y) => x.p - y.p || y.t - x.t);
}

function rarityItem(a) {
  const li = el("li");
  li.addEventListener("click", () => openGame(a.appid));
  const txt = el("div", "sd-ap-game-text");
  const top = el("div", "sd-ap-game-top");
  top.append(el("b", "", a.n), el("span", "", name(a.appid)));
  txt.append(top);
  if (a.d) txt.append(el("small", "", a.d));
  const r = el("div", "sd-ap-rar-rate");
  r.append(el("b", "sd-ap-rate is-band-" + BANDS[bandOf(a.p)].key, rateFmt(a.p)));
  if (a.t > NO_TIME) r.append(el("small", "", dateFmt(a.t)));
  li.append(img(a.i, "sd-ap-icon"), txt, r);
  return li;
}

function rarityCard() {
  const c = el("section", "sd-ap-card sd-ap-rarity");
  const main = el("div", "sd-ap-rar-main");
  const side = el("div", "sd-ap-rar-side");
  const head = el("header", "sd-ap-card-head");
  const titles = el("div");
  titles.append(el("h2", "", T.rarity), el("p", "sd-ap-trend", T.rarityNote));
  head.append(titles);
  main.append(head);
  c.append(main, side);

  const got = BANDS.map(() => 0), all = BANDS.map(() => 0);
  let unknown = 0;
  Object.keys(store).forEach((id) => {
    const e = store[id];
    if (!e || !e.b || e.v !== VERSION) return;
    e.b.forEach((n, i) => { got[i] += n || 0; });
    (e.ba || []).forEach((n, i) => { all[i] += n || 0; });
    unknown += e.q || 0;
  });
  if (band < 0 || !bandPicked) band = Math.max(0, got.findIndex((n) => n > 0));

  const maxAll = Math.max.apply(null, all) || 1;
  const rows = el("div", "sd-ap-bands");
  BANDS.forEach((b, i) => {
    const row = el("button", "sd-ap-band is-band-" + b.key + (i === band ? " is-on" : ""));
    row.type = "button";
    row.title = T.bandTip(got[i], all[i]);
    const nm = el("span", "sd-ap-band-name");
    nm.append(el("b", "", T.bands[i]), el("small", "", b.label));
    const track = el("span", "sd-ap-band-track");
    const bar = el("span", "sd-ap-band-all");
    bar.style.width = (all[i] / maxAll) * 100 + "%";
    const fill = el("i");
    fill.style.width = all[i] ? (got[i] / all[i]) * 100 + "%" : "0";
    bar.append(fill);
    track.append(bar);
    const num = el("span", "sd-ap-band-num");
    num.append(el("b", "", got[i].toLocaleString(NUM)), document.createTextNode(" / " + all[i].toLocaleString(NUM)));
    row.append(nm, track, num);
    row.addEventListener("click", () => {
      band = i;
      bandPicked = true;
      rows.querySelectorAll(".sd-ap-band").forEach((r, k) => r.classList.toggle("is-on", k === i));
      list();
    });
    rows.append(row);
  });
  main.append(rows);
  if (unknown) main.append(el("small", "sd-ap-rar-note", T.unknown(unknown)));

  let token = 0;
  async function list() {
    const run = ++token;
    side.textContent = "";
    const h = el("div", "sd-ap-rar-head is-band-" + BANDS[band].key);
    h.append(el("b", "", T.bands[band]), el("span", "", got[band].toLocaleString(NUM)));
    const seg = el("div", "sd-ap-seg sd-ap-rar-sort");
    [["t", T.sortTime], ["r", T.sortRarity]].forEach(([k, label]) => {
      const b = el("button", k === sortBy ? "is-on" : "");
      b.type = "button";
      b.append(el("span", "", label));
      if (k === sortBy) {
        b.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="' + (sortDesc ? "M12 5v14M6 13l6 6 6-6" : "M12 19V5M6 11l6-6 6 6") + '"/></svg>');
        b.title = T.sortTip[k + (sortDesc ? "1" : "0")];
      } else b.title = T.sortTip[k + (k === "t" ? "1" : "0")];
      b.addEventListener("click", () => {
        if (k === sortBy) sortDesc = !sortDesc;
        else { sortBy = k; sortDesc = k === "t"; }
        list();
      });
      seg.append(b);
    });
    h.append(seg);
    const box = el("div", "sd-ap-rar-scroll");
    const ul = el("ul", "sd-ap-games sd-ap-rar-items");
    const more = el("button", "sd-ap-rar-more");
    more.type = "button";
    more.hidden = true;
    box.append(ul, more);
    side.append(h, box);
    if (!got[band]) { ul.append(el("li", "sd-ap-msg", T.none)); return; }
    ul.append(el("li", "sd-ap-msg", T.loading));
    const items = sortItems(await bandItems(band));
    if (run !== token || !side.isConnected) return;
    ul.textContent = "";
    if (!items.length) { ul.append(el("li", "sd-ap-msg", T.none)); return; }
    let shown = 0;
    const next = () => {
      items.slice(shown, shown + LIST_STEP).forEach((a) => ul.append(rarityItem(a)));
      shown = Math.min(items.length, shown + LIST_STEP);
      more.hidden = shown >= items.length;
      more.textContent = T.showMore(items.length - shown);
    };
    more.addEventListener("click", next);
    next();
  }
  list();
  return c;
}

let libCat = 0;
let libSort = "";
let libQuery = "";

function doneAt(appid) {
  const s = store[appid];
  const t = s && s.t ? Math.max.apply(null, s.t.concat(0)) : 0;
  return t > NO_TIME ? t : 0;
}

const LIB_DEFAULTS = ["recent", "left", "pct", "recent"];
function libComparator(cat, mode) {
  if (mode === "left") return (a, b) => (a.n - a.u) - (b.n - b.u) || b.u / b.n - a.u / a.n;
  if (mode === "pct") return (a, b) => b.u / b.n - a.u / a.n || (a.n - a.u) - (b.n - b.u);
  if (cat === 0) return (a, b) => doneAt(b.appid) - doneAt(a.appid);
  if (cat === 3) return (a, b) => minutes(b.appid) - minutes(a.appid) || (((overview(b.appid) || {}).rt_last_time_played || 0) - ((overview(a.appid) || {}).rt_last_time_played || 0));
  return (a, b) => (((overview(b.appid) || {}).rt_last_time_played || 0) - ((overview(a.appid) || {}).rt_last_time_played || 0)) || b.u / b.n - a.u / a.n;
}

function libGameItem(g, cat) {
  const li = el("li");
  li.addEventListener("click", () => openGame(g.appid));
  const txt = el("div", "sd-ap-game-text");
  const top = el("div", "sd-ap-game-top");
  top.append(el("b", "", name(g.appid)), el("span", "", g.u + " / " + g.n));
  const pb = el("div", "sd-ap-mini");
  const f = el("i");
  f.style.width = (g.u / g.n) * 100 + "%";
  pb.append(f);
  txt.append(top, pb);
  const right = el("div", "sd-ap-left");
  if (cat === 0) {
    right.classList.add("is-done");
    right.append(el("span", "", T.completed));
    const t = doneAt(g.appid);
    if (t) right.append(el("small", "", dateFmt(t)));
  } else {
    const n = el("div");
    n.append(el("b", "", String(g.n - g.u)), el("span", "", " " + T.left));
    right.append(n);
    if (cat === 3 && minutes(g.appid) > 0) right.append(el("small", "", T.playedH(Math.max(1, Math.round(minutes(g.appid) / 60)))));
  }
  li.append(img(header(g.appid), "sd-ap-cap"), txt, right);
  return li;
}

function libraryCard(played) {
  const c = el("section", "sd-ap-card sd-ap-lib");
  const main = el("div", "sd-ap-lib-main");
  const side = el("div", "sd-ap-rar-side");
  const h = el("header", "sd-ap-card-head");
  const t = el("h2", "", T.library);
  t.append(el("span", "", " · " + T.games(played.length)));
  h.append(t);
  main.append(h);
  c.append(main, side);
  const cats = [[], [], [], []];
  played.forEach((g) => {
    const p = (g.u / g.n) * 100;
    cats[g.u >= g.n ? 0 : p >= ALMOST ? 1 : g.u > 0 ? 2 : 3].push(g);
  });
  const recent = (a) => a.slice().sort((x, y) => ((overview(y.appid) || {}).rt_last_time_played || 0) - ((overview(x.appid) || {}).rt_last_time_played || 0));
  const bar = el("div", "sd-ap-stack");
  cats.forEach((list, i) => {
    if (!list.length) return;
    const s = el("i", "is-c" + i);
    s.style.flex = String(list.length);
    s.title = T.cats[i] + ": " + list.length;
    bar.append(s);
  });
  main.append(bar);
  const ul = el("ul", "sd-ap-cats");
  cats.forEach((list, i) => {
    const li = el("li", "is-c" + i + (i === libCat ? " is-on" : ""));
    li.setAttribute("role", "button");
    li.tabIndex = 0;
    const nm = el("span", "sd-ap-cat-name");
    nm.append(el("i"), document.createTextNode(T.cats[i]));
    const thumbs = el("span", "sd-ap-thumbs");
    recent(list).slice(0, 3).forEach((g) => {
      const im = img(header(g.appid));
      im.title = name(g.appid);
      im.addEventListener("click", (e) => { e.stopPropagation(); openGame(g.appid); });
      thumbs.append(im);
    });
    li.append(nm, thumbs, el("b", "", list.length.toLocaleString(NUM)), el("small", "", fmtPct(played.length ? Math.round((list.length / played.length) * 100) : 0)));
    const pick = () => {
      libCat = i;
      libSort = "";
      libQuery = "";
      ul.querySelectorAll("li").forEach((x, k) => x.classList.toggle("is-on", k === i));
      listGames();
    };
    li.addEventListener("click", pick);
    li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    ul.append(li);
  });
  main.append(ul);

  function listGames() {
    side.textContent = "";
    const baseList = cats[libCat];
    const activeSort = libSort || LIB_DEFAULTS[libCat];
    const hd = el("div", "sd-ap-rar-head sd-ap-lib-head is-c" + libCat);
    const cntSpan = el("span", "", baseList.length.toLocaleString(NUM));
    hd.append(el("b", "", T.cats[libCat]), cntSpan);
    const sortOpts = libCat === 0 ? []
      : libCat === 3 ? [["recent", T.libSortRecent], ["left", T.libSortLeft]]
      : [["left", T.libSortLeft], ["pct", T.libSortPct], ["recent", T.libSortRecent]];
    if (sortOpts.length > 1) {
      const seg = el("div", "sd-ap-seg sd-ap-rar-sort");
      sortOpts.forEach(([k, label]) => {
        const b = el("button", k === activeSort ? "is-on" : "", label);
        b.type = "button";
        b.addEventListener("click", () => { libSort = k; listGames(); });
        seg.append(b);
      });
      hd.append(seg);
    }
    side.append(hd);

    let searchInp = null;
    if (baseList.length > 8) {
      const sw = el("div", "sd-ap-lib-search");
      searchInp = el("input");
      searchInp.type = "text";
      searchInp.spellcheck = false;
      searchInp.placeholder = T.libSearch;
      searchInp.value = libQuery;
      const clr = el("button", "sd-ap-lib-sclr", "×");
      clr.type = "button";
      clr.hidden = !libQuery;
      clr.addEventListener("click", () => { libQuery = ""; searchInp.value = ""; clr.hidden = true; paintList(); searchInp.focus(); });
      searchInp.addEventListener("input", () => { libQuery = searchInp.value; clr.hidden = !libQuery; paintList(); });
      searchInp.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key === "Escape" && searchInp.value) { e.preventDefault(); libQuery = ""; searchInp.value = ""; clr.hidden = true; paintList(); }
      });
      sw.append(searchInp, clr);
      side.append(sw);
    }

    const box = el("div", "sd-ap-rar-scroll");
    const items = el("ul", "sd-ap-games sd-ap-lib-items");
    const more = el("button", "sd-ap-rar-more");
    more.type = "button";
    more.hidden = true;
    box.append(items, more);
    side.append(box);

    let curSorted = [];
    let shown = 0;
    const next = () => {
      curSorted.slice(shown, shown + LIST_STEP).forEach((g) => items.append(libGameItem(g, libCat)));
      shown = Math.min(curSorted.length, shown + LIST_STEP);
      more.hidden = shown >= curSorted.length;
      more.textContent = T.showMore(curSorted.length - shown);
    };
    more.addEventListener("click", next);

    function paintList() {
      const q = libQuery.trim().toLowerCase();
      curSorted = (q ? baseList.filter((g) => name(g.appid).toLowerCase().indexOf(q) >= 0) : baseList).slice().sort(libComparator(libCat, activeSort));
      cntSpan.textContent = q ? curSorted.length.toLocaleString(NUM) + " / " + baseList.length.toLocaleString(NUM) : baseList.length.toLocaleString(NUM);
      items.textContent = "";
      shown = 0;
      if (!curSorted.length) { more.hidden = true; items.append(el("li", "sd-ap-msg", T.noGames)); return; }
      next();
    }
    paintList();
  }
  listGames();
  return c;
}

let calYear = new Date().getFullYear();
let calDay = "";

const pad2 = (n) => (n < 10 ? "0" : "") + n;
const dayKeyOf = (d) => d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
const dayKey = (t) => dayKeyOf(new Date(t * 1000));
const timeFmt = (t) => new Date(t * 1000).toLocaleTimeString(NUM, { hour: "2-digit", minute: "2-digit" });
function firstYear(unlocks) {
  const now = new Date().getFullYear();
  let first = now;
  unlocks.forEach(([t]) => { const y = new Date(t * 1000).getFullYear(); if (y >= 2007 && y < first) first = y; });
  return first;
}
const LEVELS = [1, 2, 4, 8, 16];
const levelOf = (n) => { let l = 0; LEVELS.forEach((x, i) => { if (n >= x) l = i + 1; }); return l; };

function dayItem(a) {
  const li = el("li");
  li.addEventListener("click", () => openGame(a.appid));
  const txt = el("div", "sd-ap-game-text");
  txt.append(el("b", "", a.n), el("small", "", name(a.appid)));
  const r = el("div", "sd-ap-rar-rate");
  if (a.p > 0) r.append(el("b", "sd-ap-rate is-band-" + BANDS[bandOf(a.p)].key, rateFmt(a.p)));
  r.append(el("small", "", timeFmt(a.t)));
  li.title = a.d || "";
  li.append(img(a.i, "sd-ap-icon"), txt, r);
  return li;
}

function calendarCard() {
  const c = el("section", "sd-ap-card sd-ap-cal");
  const main = el("div", "sd-ap-cal-main");
  const side = el("div", "sd-ap-rar-side sd-ap-cal-side");
  const head = el("header", "sd-ap-card-head");
  const titles = el("div");
  const note = el("p", "sd-ap-trend");
  titles.append(el("h2", "", T.calendar), note);
  const ysel = el("div", "sd-ap-year");
  const ybtn = el("button", "sd-ap-year-btn is-on");
  ybtn.type = "button";
  const ymenu = el("div", "sd-ap-year-menu");
  ymenu.hidden = true;
  ysel.append(ybtn, ymenu);
  head.append(titles, ysel);
  const wrap = el("div", "sd-ap-cal-wrap");
  main.append(head, wrap);
  c.append(main, side);

  const unlocks = allUnlocks();
  const thisYear = new Date().getFullYear();
  const first = firstYear(unlocks);
  if (calYear > thisYear || calYear < first) calYear = thisYear;
  const counts = new Map();
  unlocks.forEach(([t]) => { const k = dayKey(t); counts.set(k, (counts.get(k) || 0) + 1); });
  const todayKey = dayKeyOf(new Date());
  const perfDays = new Map();
  progress().forEach((g) => {
    if (g.u < g.n) return;
    const t = doneAt(g.appid);
    if (!t) return;
    const k = dayKey(t);
    if (!perfDays.has(k)) perfDays.set(k, []);
    perfDays.get(k).push({ appid: g.appid, name: name(g.appid), t });
  });
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.94 6.05 6.66.92-4.86 4.62 1.2 6.61L12 17.53 6.06 20.7l1.2-6.61L2.4 9.47l6.66-.92z"/></svg>';

  function draw() {
    ybtn.innerHTML = "";
    ybtn.append(el("span", "", String(calYear)));
    ybtn.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>');
    ymenu.querySelectorAll("button").forEach((b) => b.classList.toggle("is-on", Number(b.dataset.y) === calYear));

    const jan1 = new Date(calYear, 0, 1);
    const lead = (jan1.getDay() + 6) % 7;
    const days = [];
    for (let d = new Date(jan1); d.getFullYear() === calYear; d.setDate(d.getDate() + 1)) days.push(new Date(d));
    const cols = Math.ceil((lead + days.length) / 7);

    let total = 0, active = 0, elapsedDays = 0;
    let curRun = 0, curRunStart = "", bestStreak = { len: 0, start: "", end: "" };
    let bestDay = { key: "", n: 0 };
    const monthTotals = new Array(12).fill(0);
    const yearPerf = [];
    days.forEach((d) => {
      const k = dayKeyOf(d);
      const isFuture = k > todayKey;
      if (!isFuture) elapsedDays++;
      const n = counts.get(k) || 0;
      if (n) {
        total += n;
        active++;
        monthTotals[d.getMonth()] += n;
        if (n > bestDay.n) bestDay = { key: k, n };
        if (curRun === 0) curRunStart = k;
        curRun++;
        if (curRun > bestStreak.len) bestStreak = { len: curRun, start: curRunStart, end: k };
      } else {
        curRun = 0;
      }
      const pf = perfDays.get(k);
      if (pf) pf.forEach((x) => yearPerf.push({ ...x, key: k }));
    });
    let liveStreak = 0;
    if (calYear === thisYear) {
      const check = new Date();
      if (!(counts.get(dayKeyOf(check)) > 0)) check.setDate(check.getDate() - 1);
      while (check.getFullYear() === calYear && (counts.get(dayKeyOf(check)) || 0) > 0) {
        liveStreak++;
        check.setDate(check.getDate() - 1);
      }
    }
    let bestMonth = { m: -1, n: 0 };
    monthTotals.forEach((n, m) => { if (n > bestMonth.n) bestMonth = { m, n }; });

    note.textContent = T.calNote(total, active) + (yearPerf.length ? " · ★ " + T.calPerfect(yearPerf.length) : "") + " · " + T.calHint;

    wrap.textContent = "";
    wrap.style.setProperty("--cols", cols);
    const months = el("div", "sd-ap-cal-months");
    for (let m = 0; m < 12; m++) {
      const d = new Date(calYear, m, 1);
      const col = Math.floor((lead + Math.round((d - jan1) / 86400000)) / 7);
      const s = el("span", "", d.toLocaleDateString(NUM, { month: "short" }));
      s.style.gridColumnStart = String(col + 1);
      months.append(s);
    }
    const wd = el("div", "sd-ap-cal-wd");
    for (let i = 0; i < 7; i++) wd.append(el("span", "", i % 2 === 0 ? new Date(2024, 0, 1 + i).toLocaleDateString(NUM, { weekday: "short" }) : ""));
    const grid = el("div", "sd-ap-cal-grid");
    for (let i = 0; i < lead; i++) grid.append(el("i", "is-pad"));
    days.forEach((d) => {
      const k = dayKeyOf(d);
      const n = counts.get(k) || 0;
      const pf = perfDays.get(k);
      const b = el("button", "sd-ap-day" + (n ? " is-l" + levelOf(n) : "") + (pf ? " is-perfect" : "") + (k === calDay ? " is-on" : "") + (k === todayKey ? " is-today" : "") + (k > todayKey ? " is-future" : ""));
      b.type = "button";
      b.dataset.k = k;
      if (pf) b.innerHTML = STAR;
      else if (n) b.textContent = String(n);
      b.title = d.toLocaleDateString(NUM, { weekday: "short", year: "numeric", month: "short", day: "numeric" }) + ": " + n
        + (pf ? "\n★ " + pf.map((x) => x.name).join("\n★ ") : "");
      b.addEventListener("click", () => {
        if (k > todayKey) return;
        calDay = k;
        grid.querySelectorAll(".sd-ap-day.is-on").forEach((x) => x.classList.remove("is-on"));
        b.classList.add("is-on");
        if (tlApi) tlApi.focusDay(k);
      });
      grid.append(b);
    });
    const body = el("div", "sd-ap-cal-body");
    body.append(wd, grid);
    wrap.append(months, body);

    renderYearSummary({ bestStreak, liveStreak, active, elapsedDays, bestMonth, bestDay, yearPerf });
  }

  const fmtKeyShort = (k) => {
    const d = new Date(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, Number(k.slice(8, 10)));
    return d.toLocaleDateString(NUM, { month: "short", day: "numeric" });
  };

  function renderYearSummary(st) {
    side.textContent = "";
    const h = el("div", "sd-ap-rar-head sd-ap-cal-head");
    h.append(el("b", "", T.calSummary(calYear)));
    side.append(h);

    const grid = el("div", "sd-ap-cal-stats");
    const makeStat = (label, val, sub, onClick) => {
      const box = el(onClick ? "button" : "div", "sd-ap-cal-st" + (onClick ? " is-click" : ""));
      if (onClick) { box.type = "button"; box.addEventListener("click", onClick); }
      box.append(el("span", "sd-ap-cal-st-l", label), el("b", "sd-ap-cal-st-v", val));
      if (sub) box.append(el("small", "sd-ap-cal-st-s", sub));
      return box;
    };

    const streakSub = st.bestStreak.len > 1
      ? fmtKeyShort(st.bestStreak.start) + " – " + fmtKeyShort(st.bestStreak.end)
      : st.bestStreak.len === 1 ? fmtKeyShort(st.bestStreak.start) : "";
    grid.append(makeStat(
      T.calLongest,
      T.calDays(st.bestStreak.len),
      streakSub,
      st.bestStreak.end ? () => { if (tlApi) tlApi.focusDay(st.bestStreak.end); } : null
    ));

    if (calYear === thisYear) {
      const pctAct = st.elapsedDays ? Math.round((st.active / st.elapsedDays) * 100) : 0;
      grid.append(makeStat(T.calCurrent, T.calDays(st.liveStreak), fmtPct(pctAct) + " " + T.calActivePct.toLowerCase()));
    } else {
      const pctAct = st.elapsedDays ? Math.round((st.active / st.elapsedDays) * 100) : 0;
      grid.append(makeStat(T.calActivePct, fmtPct(pctAct), T.calDays(st.active)));
    }

    if (st.bestMonth.m >= 0) {
      const mName = new Date(calYear, st.bestMonth.m, 1).toLocaleDateString(NUM, { month: "long" });
      grid.append(makeStat(
        T.calBestMonth,
        mName,
        T.tlDayUnlocks(st.bestMonth.n),
        () => { if (tlApi) tlApi.focusMonth(calYear, st.bestMonth.m); }
      ));
    } else {
      grid.append(makeStat(T.calBestMonth, "–", ""));
    }

    if (st.bestDay.n > 0) {
      grid.append(makeStat(
        T.calBestDay,
        fmtKeyShort(st.bestDay.key),
        T.tlTipUnlocks(st.bestDay.n),
        () => { if (tlApi) tlApi.focusDay(st.bestDay.key); }
      ));
    } else {
      grid.append(makeStat(T.calBestDay, "–", ""));
    }
    side.append(grid);

    const pHead = el("div", "sd-ap-cal-phead");
    pHead.append(el("span", "", T.calPerfHead), el("b", "", String(st.yearPerf.length)));
    side.append(pHead);
    if (!st.yearPerf.length) {
      side.append(el("div", "sd-ap-cal-pnone", T.calPerfNone));
    } else {
      const ul = el("ul", "sd-ap-cal-plist");
      st.yearPerf.slice().sort((a, b) => b.t - a.t).forEach((p) => {
        const li = el("li");
        const b = el("button");
        b.type = "button";
        b.innerHTML = STAR;
        b.append(el("span", "sd-ap-cal-pname", p.name), el("small", "", fmtKeyShort(p.key)));
        b.addEventListener("click", () => openGame(p.appid));
        li.append(b);
        ul.append(li);
      });
      side.append(ul);
    }
  }

  for (let y = thisYear; y >= first; y--) {
    const b = el("button", "", String(y));
    b.type = "button";
    b.dataset.y = String(y);
    b.addEventListener("click", () => { calYear = y; calDay = ""; ymenu.hidden = true; draw(); });
    ymenu.append(b);
  }
  ybtn.addEventListener("click", () => { ymenu.hidden = !ymenu.hidden; });
  const outside = (e) => {
    if (!c.isConnected) { document.removeEventListener("pointerdown", outside, true); return; }
    if (!ysel.contains(e.target)) ymenu.hidden = true;
  };
  document.addEventListener("pointerdown", outside, true);
  draw();
  return c;
}

window.__sdAchPage = { open, close, label: T.title, scan, isScanning: () => !!scanning, progress: () => scanAt.slice(), lastAt: () => lastAt };
(window.sdJobsWith = window.sdJobsWith || []).push((J) => {
  J.retry("achhist", () => { scan(false).catch(() => {}); });
  J.source("achhist", { when: () => ({ at: lastAt }), all: async () => { await scan(false); return true; } });
});
setTimeout(() => { if (!page && lastAt > 0) scan(); }, 60000);
})();
