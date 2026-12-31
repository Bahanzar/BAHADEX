/* Collection tiles as a fan of covers. */
(function () {
    "use strict";
    if (window.__sdCollectionFan) return;
    window.__sdCollectionFan = true;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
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
    const GAMES = TR ? (n) => n + " oyun" : (n, one) => n + (one ? " game" : " games");
    const TILE = "._3IWn-2rn7x98o5fDd0rAxb";
    const NEW_TILE = "._2_dwxMdH27kBf-gQ3Wrk7z";
    const ROUTE = /^\/library\/collections\/?$/;
    const SHORTCUT_MIN = 2147483648;
    const RECHECK = 10000;
    const SCROLLER = ".xOfwJtO8ewM-";
    const HEADER = "._2Th-vimU76KOpmdy45yu52";
    const ADD = TR ? "Yeni koleksiyon" : "New collection";
    const COVER_KEY = "sd-cf-cover-sort";
    const CARD_KEY = "sd-cf-card-sort";
    const COVER_OPTS = [
        { id: "release", label: TR ? "Çıkış Tarihi" : "Release Date" },
        { id: "hours", label: TR ? "Oynama Süresi" : "Hours Played" },
        { id: "recent", label: TR ? "Son Oynanan" : "Last Played" },
        { id: "added", label: TR ? "Kütüphaneye Eklenme" : "Date Added" },
        { id: "size", label: TR ? "Disk Boyutu" : "Size on Disk" },
        { id: "metacritic", label: "Metacritic" },
        { id: "review", label: TR ? "Steam İncelemesi" : "Steam Review" },
        { id: "ach", label: TR ? "Başarım %" : "% Achievements" },
        { id: "friends", label: TR ? "Oynayan Arkadaşlar" : "Friends Playing" },
    ];
    const CARD_OPTS = [
        { id: "default", label: TR ? "Varsayılan" : "Default" },
        { id: "count", label: TR ? "Oyun Sayısı" : "Game Count" },
        { id: "hours", label: TR ? "Oynama Süresi" : "Hours Played" },
        { id: "recent", label: TR ? "Son Oynanan" : "Last Played" },
    ];
    const T = {
        cards: TR ? "Koleksiyonlar" : "Order",
        covers: TR ? "Kapaklar" : "Covers",
        unique: TR ? "Benzersiz kapaklar" : "Unique covers",
        uniqueTip: TR ? "Bir oyunun kapağı yalnız bir koleksiyonda görünür" : "A game's cover shows in one collection only",
        all: TR ? "Tümü" : "All",
        manual: TR ? "Manuel" : "Manual",
        dynamic: TR ? "Dinamik" : "Dynamic",
        kindTip: TR ? "Gösterilen koleksiyonlar" : "Collections shown",
        pin: TR ? "Sabitle (en üstte kalır)" : "Pin (stays on top)",
        unpin: TR ? "Sabitlemeyi kaldır" : "Unpin",
        dice: TR ? "Ne Oynasam? Bu koleksiyondan rastgele bir oyun" : "What to play? A random game from this collection",
        inst: TR ? (n) => n + " yüklü" : (n) => n + " installed",
        instTip: TR ? "Bu koleksiyonda yüklü oyunlar" : "Installed games in this collection",
    };
    const UNIQUE_KEY = "sd-cf-unique";
    const KIND_KEY = "sd-cf-kind";
    const PIN_KEY = "sd-cf-pins";
    let unique = false, kindFilter = "all", pins = [];
    try { unique = localStorage.getItem(UNIQUE_KEY) === "1"; } catch (e) {}
    try { const k = localStorage.getItem(KIND_KEY); if (k === "manual" || k === "dynamic") kindFilter = k; } catch (e) {}
    try { const j = JSON.parse(localStorage.getItem(PIN_KEY) || "[]"); if (Array.isArray(j)) pins = j.filter((x) => typeof x === "string"); } catch (e) {}
    function savePins() { try { localStorage.setItem(PIN_KEY, JSON.stringify(pins)); } catch (e) {} }
    const PIN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M15.4 2.6a1 1 0 0 1 1.4 0l4.6 4.6a1 1 0 0 1 0 1.4l-.9.9a1 1 0 0 1-1 .25l-3.3 3.3.4 3.6a1 1 0 0 1-.3.8l-1 1a1 1 0 0 1-1.4 0L10 14.6l-5.3 5.3a1 1 0 0 1-1.4-1.4L8.6 13 4.7 9.1a1 1 0 0 1 0-1.4l1-1a1 1 0 0 1 .8-.3l3.6.4 3.3-3.3a1 1 0 0 1 .25-1z"/></svg>';
    const DICE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.5" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.5" fill="currentColor"/></svg>';
    function readOpt(key, list, def) {
        try {
            const v = localStorage.getItem(key);
            if (v && list.some((x) => x.id === v)) return v;
        } catch (e) {}
        return def;
    }
    let coverSort = readOpt(COVER_KEY, COVER_OPTS, "release");
    let cardSort = readOpt(CARD_KEY, CARD_OPTS, "default");
    try { localStorage.removeItem("sd-col-shelves-v1"); } catch (e) {}

    let onAt = 0, onVal = true;
    const on = () => {
        const now = Date.now();
        if (now - onAt > 5000) {
            onAt = now;
            try { onVal = (window.sdCssVar ? window.sdCssVar("--sd-cf") : getComputedStyle(root).getPropertyValue("--sd-cf")).trim() !== "off"; } catch (e) {}
        }
        return onVal;
    };
    function path() {
        try { return O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || ""; } catch (e) { return location.pathname || ""; }
    }
    function el(tag, cls) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        return e;
    }

    function collectionOf(tile) {
        const k = Object.keys(tile).find((x) => x.startsWith("__reactFiber"));
        let f = k ? tile[k] : null;
        for (let i = 0; f && i < 10; i++, f = f.return) {
            const p = f.memoizedProps;
            if (p && p.collection && typeof p.collection === "object") return p.collection;
        }
        return null;
    }
    function released(o) {
        const t = (o && (Number(o.rt_original_release_date) || Number(o.rt_steam_release_date))) || 0;
        return t > 0 ? t : 0;
    }
    function friendsPlayingMap() {
        const map = new Map();
        try {
            const fs = O.g_FriendsUIApp && O.g_FriendsUIApp.FriendStore;
            const on = fs && fs.online_friends ? Array.from(fs.online_friends) : [];
            for (let i = 0; i < on.length; i++) {
                const per = on[i] && on[i].persona;
                if (!per || !per.m_gameid || per.m_gameid === "0") continue;
                const id = Number(per.m_unGamePlayedAppID) || Number(per.m_gameid) || 0;
                if (id > 0) map.set(id, (map.get(id) || 0) + 1);
            }
        } catch (e) {}
        return map;
    }
    function achProgressMap() {
        try {
            const c = O.appAchievementProgressCache;
            return (c && c.m_achievementProgress && c.m_achievementProgress.mapCache) || null;
        } catch (e) { return null; }
    }
    function gameMetric(o, mode, now, fMap, aMap) {
        if (!o) return 0;
        switch (mode) {
            case "hours": return Number(o.minutes_playtime_forever) || 0;
            case "recent": return Number(o.rt_last_time_played) || 0;
            case "added": return Number(o.rt_purchased_time) || 0;
            case "size": return Number(o.size_on_disk) || 0;
            case "metacritic": return Number(o.metacritic_score) || 0;
            case "review": {
                const r = window.sdSteamScore && window.sdSteamScore.of(o);
                return r ? r.v : 0;
            }
            case "ach": {
                if (!aMap) return 0;
                const v = aMap.get(o.appid) || aMap.get(String(o.appid));
                if (!v) return 0;
                const tot = Number(v.total) || 0;
                if (tot <= 0) return 0;
                const unl = Number(v.unlocked) || 0;
                return unl > 0 ? (unl / tot) * 100000 + unl : 0;
            }
            case "friends": return fMap ? (fMap.get(o.appid) || 0) : 0;
            default: {
                const t = released(o);
                return t && t <= now ? t : 0;
            }
        }
    }
    function analyzeCollection(c, now, fMap, aMap, want) {
        const N = Math.max(DECK, want || DECK);
        let list = null;
        try { list = c.visibleApps; } catch (e) { list = null; }
        if (!list || !list.length) { try { list = c.allApps; } catch (e) { list = null; } }
        if (!list || !list.length) return { deck: [], score: 0, inst: 0 };
        const top = [];
        const fb = [];
        const needFb = coverSort !== "release";
        let sumHours = 0, maxRecent = 0, inst = 0;
        let flt = null;
        try { flt = O.uiStore && O.uiStore.collectionsAppFilter; if (flt && typeof flt.Matches !== "function") flt = null; } catch (e) { flt = null; }
        for (let i = 0; i < list.length; i++) {
            const o = list[i];
            if (!o) continue;
            try { if (o.installed && (!flt || flt.Matches(o))) inst++; } catch (e) {}
            if (cardSort === "hours") sumHours += Number(o.minutes_playtime_forever) || 0;
            else if (cardSort === "recent") {
                const rt = Number(o.rt_last_time_played) || 0;
                if (rt > maxRecent) maxRecent = rt;
            }
            const m = gameMetric(o, coverSort, now, fMap, aMap);
            if (m > 0) {
                if (top.length < N || m > top[N - 1][1]) {
                    const tie = needFb ? released(o) : 0;
                    if (top.length === N) top.pop();
                    top.push([o, m, tie]);
                    top.sort((a, b) => (b[1] - a[1]) || (b[2] - a[2]));
                }
            } else if (needFb && top.length < N) {
                const t = released(o);
                if (t && t <= now && (fb.length < N || t > fb[N - 1][1])) {
                    if (fb.length === N) fb.pop();
                    fb.push([o, t]);
                    fb.sort((a, b) => b[1] - a[1]);
                }
            }
        }
        const out = top.map((x) => x[0]);
        for (let i = 0; out.length < N && i < fb.length; i++) if (out.indexOf(fb[i][0]) < 0) out.push(fb[i][0]);
        for (let i = 0; out.length < N && i < list.length; i++) if (list[i] && out.indexOf(list[i]) < 0) out.push(list[i]);
        const score = cardSort === "count" ? list.length : cardSort === "hours" ? sumHours : cardSort === "recent" ? maxRecent : 0;
        return { deck: out, score: score, inst: inst };
    }
    const SNAP_KEY = "sd-cf-snap-v1";
    const THUMB_DB = "sd-cf-thumbs";
    const THUMB_STORE = "t";
    const MAX_THUMBS = 250;
    const THUMB_W = 140, THUMB_H = 210;
    const BG_RECHECK = 45000;

    const okUrl = new Map();
    const colMem = new Map();
    const thumbMap = new Map();
    const thumbQueued = new Set();
    let thumbDb = null, thumbLoadP = null, thumbReady = false;
    let thumbQueue = [], thumbBusy = false, snapTimer = 0;

    function modeKeyNow() { return coverSort + "|" + cardSort + "|" + (unique ? 1 : 0); }

    let snap = null;
    try {
        const raw = JSON.parse(localStorage.getItem(SNAP_KEY) || "null");
        if (raw && raw.v === 1 && raw.cols && typeof raw.cols === "object") snap = raw;
    } catch (e) { snap = null; }

    function saveSnapSoon(shown, decks) {
        if (snapTimer) clearTimeout(snapTimer);
        snapTimer = setTimeout(() => {
            snapTimer = 0;
            const cols = {};
            for (let i = 0; i < shown.length; i++) {
                const s = shown[i].s;
                const d = decks[i] || [];
                if (!s || !s.id) continue;
                cols[s.id] = {
                    dyn: !!s.dyn,
                    score: Number(s.score) || 0,
                    inst: Number(s.inst) || 0,
                    deck: d.map((o) => {
                        const k = coverKey(o);
                        const u = (k && okUrl.get(k)) || (o && o._u) || "";
                        return { id: o.appid, mt: o.rt_custom_image_mtime || 0, u: u };
                    }),
                };
            }
            snap = { v: 1, modeKey: modeKeyNow(), at: Date.now(), cols: cols };
            try { localStorage.setItem(SNAP_KEY, JSON.stringify(snap)); } catch (e) {}
        }, 450);
    }

    function openThumbDb() {
        if (thumbDb) return Promise.resolve(thumbDb);
        return new Promise((resolve) => {
            try {
                const req = indexedDB.open(THUMB_DB, 1);
                req.onupgradeneeded = () => {
                    const db = req.result;
                    if (!db.objectStoreNames.contains(THUMB_STORE)) {
                        db.createObjectStore(THUMB_STORE, { keyPath: "k" });
                    }
                };
                req.onsuccess = () => {
                    thumbDb = req.result;
                    thumbDb.onversionchange = () => { try { thumbDb.close(); } catch (e) {} thumbDb = null; };
                    resolve(thumbDb);
                };
                req.onerror = () => resolve(null);
            } catch (e) { resolve(null); }
        });
    }

    function ensureThumbsLoaded() {
        if (thumbReady) return Promise.resolve();
        if (thumbLoadP) return thumbLoadP;
        if (!on()) return Promise.resolve();
        thumbLoadP = openThumbDb().then((db) => new Promise((resolve) => {
            if (!db) { thumbReady = true; return resolve(); }
            try {
                const tx = db.transaction(THUMB_STORE, "readonly");
                const req = tx.objectStore(THUMB_STORE).getAll();
                req.onsuccess = () => {
                    const rows = req.result || [];
                    for (let i = 0; i < rows.length; i++) {
                        if (rows[i] && rows[i].k && rows[i].d) thumbMap.set(rows[i].k, rows[i].d);
                    }
                    thumbReady = true;
                    resolve();
                };
                req.onerror = () => { thumbReady = true; resolve(); };
            } catch (e) { thumbReady = true; resolve(); }
        }));
        return thumbLoadP;
    }

    function putThumbDb(k, d) {
        openThumbDb().then((db) => {
            if (!db) return;
            try {
                const tx = db.transaction(THUMB_STORE, "readwrite");
                const st = tx.objectStore(THUMB_STORE);
                st.put({ k: k, d: d, at: Date.now() });
                if (thumbMap.size > MAX_THUMBS + 15) {
                    const rq = st.getAll();
                    rq.onsuccess = () => {
                        const rows = (rq.result || []).sort((a, b) => (a.at || 0) - (b.at || 0));
                        const cut = rows.length - MAX_THUMBS;
                        for (let i = 0; i < cut; i++) {
                            st.delete(rows[i].k);
                            thumbMap.delete(rows[i].k);
                        }
                    };
                }
            } catch (e) {}
        });
    }

    let thumbCv = null, thumbCtx = null;
    async function encodeThumb(url) {
        try {
            const resp = await fetch(url, { signal: AbortSignal.timeout(15000) });
            if (!resp.ok) return "";
            const blob = await resp.blob();
            const bmp = await createImageBitmap(blob);
            if (!thumbCv) {
                thumbCv = document.createElement("canvas");
                thumbCv.width = THUMB_W;
                thumbCv.height = THUMB_H;
                thumbCtx = thumbCv.getContext("2d");
            }
            thumbCtx.clearRect(0, 0, THUMB_W, THUMB_H);
            const sr = bmp.width / (bmp.height || 1), tr = THUMB_W / THUMB_H;
            let sx = 0, sy = 0, sw = bmp.width, sh = bmp.height;
            if (sr > tr) { sw = bmp.height * tr; sx = (bmp.width - sw) / 2; }
            else if (sr < tr) { sh = bmp.width / tr; sy = (bmp.height - sh) / 2; }
            thumbCtx.drawImage(bmp, sx, sy, sw, sh, 0, 0, THUMB_W, THUMB_H);
            bmp.close();
            const dataUrl = thumbCv.toDataURL("image/webp", 0.82);
            return dataUrl && dataUrl.indexOf("data:image/webp") === 0 ? dataUrl : "";
        } catch (e) { return ""; }
    }

    function pumpThumbQueue() {
        if (thumbBusy || !thumbQueue.length) return;
        if (document.hidden) { setTimeout(pumpThumbQueue, 1500); return; }
        thumbBusy = true;
        const job = thumbQueue.shift();
        encodeThumb(job.u).then((dataUrl) => {
            if (dataUrl) {
                thumbMap.set(job.k, dataUrl);
                putThumbDb(job.k, dataUrl);
            }
        }).finally(() => {
            thumbBusy = false;
            if (thumbQueue.length) setTimeout(pumpThumbQueue, 45);
        });
    }

    function enqueueThumb(k, u) {
        if (!k || !u || u.indexOf("data:") === 0 || thumbMap.has(k) || thumbQueued.has(k)) return;
        thumbQueued.add(k);
        thumbQueue.push({ k: k, u: u });
        if (!thumbBusy) setTimeout(pumpThumbQueue, 250);
    }

    function coverKey(o) { return o ? o.appid + ":" + (o.rt_custom_image_mtime || 0) : ""; }
    function coverUrls(o) {
        const k = coverKey(o);
        const out = [];
        const add = (v) => { (Array.isArray(v) ? v : [v]).forEach((u) => { if (u && typeof u === "string" && out.indexOf(u) < 0) out.push(u); }); };
        if (k && okUrl.has(k)) add(okUrl.get(k));
        if (o && o._u) add(o._u);
        let ov = o;
        if (o && o._stub && O.appStore && typeof O.appStore.GetAppOverviewByAppID === "function") {
            try { ov = O.appStore.GetAppOverviewByAppID(o.appid) || o; } catch (e) { ov = o; }
        }
        if (ov && !ov._stub) {
            if (ov.rt_custom_image_mtime > 0 || ov.appid >= SHORTCUT_MIN) {
                try { add(O.appStore.GetCustomVerticalCapsuleURLs(ov)); } catch (e) {}
            }
            try { add(O.appStore.GetCachedVerticalCapsuleURL(ov)); } catch (e) {}
            try { add(O.appStore.GetVerticalCapsuleURLForApp(ov)); } catch (e) {}
            try { add(O.appStore.GetPregeneratedVerticalCapsuleForApp(ov)); } catch (e) {}
        }
        if (o && o.appid > 0 && o.appid < SHORTCUT_MIN) add("/assets/" + o.appid + "/library_600x900.jpg");
        return out.map((u) => (u[0] === "/" ? "https://steamloopback.host" + u : u));
    }
    function imgOf(o) {
        const k = coverKey(o);
        const i = el("img");
        i.alt = "";
        i.decoding = "async";
        i.draggable = false;
        const hit = k ? thumbMap.get(k) : "";
        if (hit) {
            i.src = hit;
            requestAnimationFrame(() => i.classList.add("is-in"));
            return i;
        }
        const urls = coverUrls(o);
        const next = () => { const u = urls.shift(); if (u) i.src = u; else i.remove(); };
        i.addEventListener("error", () => { if (k && okUrl.get(k) === i.src) okUrl.delete(k); next(); });
        i.addEventListener("load", () => {
            if (k && i.src) {
                okUrl.set(k, i.src);
                enqueueThumb(k, i.src);
            }
            i.classList.add("is-in");
        });
        next();
        return i;
    }
    function countText(raw) {
        const n = String(raw || "").match(/\d+/g);
        if (!n || !n.length) return "";
        const f = n.map((x) => Number(x).toLocaleString(NUM));
        return f.length > 1 ? GAMES(f[0] + " / " + f[1]) : GAMES(f[0], n[0] === "1");
    }

    const SLOTS = ["f", "l1", "r1", "l2", "r2"];
    const DECK = SLOTS.length;
    function fanOf(deck) {
        const fan = el("div", "sd-cf-fan");
        fan.setAttribute("aria-hidden", "true");
        fan.append(el("div", "sd-cf-floor"));
        ["l2", "r2", "l1", "r1", "f"].forEach((slot) => {
            const o = deck[SLOTS.indexOf(slot)];
            if (!o && deck.length) return;
            const cv = el("div", "sd-cf-cv is-" + slot);
            if (o) cv.append(imgOf(o));
            fan.append(cv);
        });
        return fan;
    }
    function sigOf(deck) {
        return coverSort + (unique ? "u" : "") + "|" + deck.map((o) => o.appid + ":" + (o.rt_custom_image_mtime || 0)).join(",");
    }

    const seen = new WeakMap();
    function look(tile, now, fMap, aMap, force, want) {
        const cnt = tile.querySelector(".CollectionLabelCount");
        if (cnt) {
            const t = countText(cnt.textContent);
            if (cnt.getAttribute("data-sd-n") !== t) cnt.setAttribute("data-sd-n", t);
        }
        const key = coverSort + "|" + cardSort + "|" + want;
        const s = seen.get(tile) || {};
        const nowMs = Date.now();
        if (!force && s.key === key && !s.fromSnap && nowMs - s.at < RECHECK) return s;
        const c = collectionOf(tile);
        if (!c) return null;
        let dyn = false, id = "";
        try { dyn = !!c.bIsDynamic; id = String(c.id || ""); } catch (e) {}

        if (!force && id) {
            const mem = colMem.get(id);
            if (mem && mem.key === key) {
                Object.assign(s, { key, at: mem.at, c, id, dyn: mem.dyn, score: mem.score, cands: mem.cands, inst: mem.inst, fromSnap: false });
                seen.set(tile, s);
                return s;
            }
            if (snap && snap.modeKey === modeKeyNow() && snap.cols && snap.cols[id]) {
                const sc = snap.cols[id];
                const stubs = (sc.deck || []).map((x) => ({ appid: x.id, rt_custom_image_mtime: x.mt || 0, _u: x.u || "", _stub: true }));
                if (stubs.length) {
                    Object.assign(s, { key, at: 0, c, id, dyn: sc.dyn != null ? !!sc.dyn : dyn, score: sc.score || 0, cands: stubs, inst: sc.inst || 0, fromSnap: true });
                    seen.set(tile, s);
                    return s;
                }
            }
        }

        const res = analyzeCollection(c, now, fMap, aMap, want);
        const entry = { key, at: nowMs, id, dyn, score: res.score, cands: res.deck, inst: res.inst };
        if (id) colMem.set(id, entry);
        Object.assign(s, entry, { c, fromSnap: false });
        seen.set(tile, s);
        return s;
    }
    function putFan(tile, s, deck) {
        const sig = sigOf(deck);
        const fan = tile.querySelector(":scope > .sd-cf-fan");
        if (fan && s.sig === sig) return;
        const n = fanOf(deck);
        if (fan) fan.replaceWith(n); else tile.prepend(n);
        s.sig = sig;
    }
    function stopAll(e) { e.stopPropagation(); }
    function putExtras(tile, s) {
        let x = tile.querySelector(":scope > .sd-cf-x");
        if (!x) {
            x = el("div", "sd-cf-x");
            const pin = el("button", "sd-cf-pin");
            pin.type = "button";
            pin.innerHTML = PIN_SVG;
            const dice = el("button", "sd-cf-dice");
            dice.type = "button";
            dice.innerHTML = DICE_SVG;
            dice.title = T.dice;
            dice.setAttribute("aria-label", T.dice);
            const inst = el("span", "sd-cf-inst");
            inst.title = T.instTip;
            [pin, dice].forEach((b) => ["pointerdown", "mousedown", "mouseup", "dblclick", "contextmenu"].forEach((ev) => b.addEventListener(ev, stopAll)));
            pin.addEventListener("click", (e) => {
                e.stopPropagation();
                e.preventDefault();
                const cur = seen.get(tile);
                const id = cur && cur.id;
                if (!id) return;
                const i = pins.indexOf(id);
                if (i >= 0) pins.splice(i, 1); else pins.push(id);
                savePins();
                scan(false);
            });
            dice.addEventListener("click", (e) => {
                e.stopPropagation();
                e.preventDefault();
                const cur = seen.get(tile);
                let list = null;
                try { list = cur && cur.c && (cur.c.visibleApps && cur.c.visibleApps.length ? cur.c.visibleApps : cur.c.allApps); } catch (err) { list = null; }
                if (!list || !list.length) return;
                const o = list[Math.floor(Math.random() * list.length)];
                if (!o || !o.appid) return;
                dice.classList.add("is-roll");
                setTimeout(() => {
                    dice.classList.remove("is-roll");
                    try { O.SteamUIStore.WindowStore.MainWindowInstance.m_history.push("/library/app/" + o.appid); } catch (err) {}
                }, 380);
            });
            x.append(pin, dice, inst);
            tile.append(x);
        }
        const pinned = !!s.id && pins.indexOf(s.id) >= 0;
        const pin = x.querySelector(".sd-cf-pin");
        if (pin.classList.contains("is-on") !== pinned) pin.classList.toggle("is-on", pinned);
        const tip = pinned ? T.unpin : T.pin;
        if (pin.title !== tip) { pin.title = tip; pin.setAttribute("aria-label", tip); pin.setAttribute("aria-pressed", pinned ? "true" : "false"); }
        const inst = x.querySelector(".sd-cf-inst");
        const txt = s.inst > 0 ? T.inst(Number(s.inst).toLocaleString(NUM)) : "";
        if (inst.textContent !== txt) inst.textContent = txt;
    }
    let nameCtx = null;
    const nameOf = new WeakMap();
    function measureNameWidths(shown) {
        let font = "";
        for (let i = 0; i < shown.length; i++) {
            const tile = shown[i].t;
            if (!shown[i].s.dyn) continue;
            const nm = tile.querySelector(".CollectionLabel > div");
            const txt = nm ? nm.textContent : "";
            if (!txt || (nameOf.get(tile) === txt && tile.style.getPropertyValue("--sd-cf-nw"))) continue;
            if (!font) {
                font = getComputedStyle(nm).font;
                if (!font || (document.fonts && !document.fonts.check(font, txt))) return;
                if (!nameCtx) nameCtx = document.createElement("canvas").getContext("2d");
                nameCtx.font = font;
            }
            const w = Math.ceil(nameCtx.measureText(txt).width);
            if (w > 0) { tile.style.setProperty("--sd-cf-nw", w + "px"); nameOf.set(tile, txt); }
        }
    }
    function uniqueDecks(items) {
        const used = new Set();
        const decks = items.map(() => []);
        items.forEach((it, i) => {
            const pick = it.s.cands.find((o) => !used.has(o.appid)) || it.s.cands[0];
            if (pick) { decks[i].push(pick); used.add(pick.appid); }
        });
        items.forEach((it, i) => {
            const d = decks[i];
            for (let j = 0; d.length < DECK && j < it.s.cands.length; j++) {
                const o = it.s.cands[j];
                if (!used.has(o.appid) && d.indexOf(o) < 0) { d.push(o); used.add(o.appid); }
            }
            for (let j = 0; d.length < DECK && j < it.s.cands.length; j++) if (d.indexOf(it.s.cands[j]) < 0) d.push(it.s.cands[j]);
        });
        return decks;
    }
    function undress() {
        closeMenus();
        document.querySelectorAll(".sd-cf-fan, .sd-cf-x").forEach((f) => f.remove());
        document.querySelectorAll(".sd-cf-bar, .sd-cf-add").forEach((b) => b.remove());
        document.querySelectorAll(TILE).forEach((t) => { if (t.style.order) t.style.order = ""; t.removeAttribute("data-sd-cf-off"); });
        document.querySelectorAll(".CollectionLabelCount[data-sd-n]").forEach((c) => c.removeAttribute("data-sd-n"));
    }

    let wasOn = false;
    let bgTimer = 0, bgQueue = [], bgToken = 0;

    function cancelBgRefresh() {
        bgToken++;
        bgQueue = [];
        if (bgTimer) { clearTimeout(bgTimer); bgTimer = 0; }
    }

    function scheduleBgRefresh(staleList, want) {
        if (!staleList.length) return;
        if (bgTimer) return;
        const tok = ++bgToken;
        bgQueue = staleList.slice();
        const key = coverSort + "|" + cardSort + "|" + want;
        const step = () => {
            bgTimer = 0;
            const t0 = performance.now();
            if (tok !== bgToken || document.hidden || !ROUTE.test(path())) { bgQueue = []; return; }
            const now = Date.now() / 1000;
            const nowMs = Date.now();
            const fMap = coverSort === "friends" ? friendsPlayingMap() : null;
            const aMap = coverSort === "ach" ? achProgressMap() : null;
            let done = 0;
            while (bgQueue.length && done < 2 && (!done || performance.now() - t0 < 4)) {
                const it = bgQueue.shift();
                if (!it || !it.t || !it.t.isConnected || !it.s || !it.s.c) continue;
                try {
                    const res = analyzeCollection(it.s.c, now, fMap, aMap, want);
                    const entry = { key, at: nowMs, id: it.s.id, dyn: it.s.dyn, score: res.score, cands: res.deck, inst: res.inst };
                    if (it.s.id) colMem.set(it.s.id, entry);
                    Object.assign(it.s, entry, { fromSnap: false });
                    done++;
                } catch (e) {}
            }
            if (bgQueue.length) {
                bgTimer = setTimeout(idleStep, 50);
            } else {
                scan(false);
            }
        };
        const idleStep = () => {
            if (typeof requestIdleCallback !== "function") { step(); return; }
            bgTimer = -1;
            requestIdleCallback(() => { if (tok === bgToken) step(); }, { timeout: 1500 });
        };
        bgTimer = setTimeout(idleStep, 420);
    }

    function scan(force) {
        if (document.hidden) return;
        if (!ROUTE.test(path())) return;
        if (!on()) { if (wasOn) { undress(); wasOn = false; } return; }
        wasOn = true;
        if (!thumbReady) {
            ensureThumbsLoaded().then(() => { if (ROUTE.test(path())) scan(force); });
        }
        const tiles = document.querySelectorAll(TILE);
        if (!tiles.length) return;
        if (force) cancelBgRefresh();
        const now = Date.now() / 1000;
        const nowMs = Date.now();
        const fMap = coverSort === "friends" ? friendsPlayingMap() : null;
        const aMap = coverSort === "ach" ? achProgressMap() : null;
        const want = unique ? Math.min(150, DECK * tiles.length) : DECK;
        const items = [];
        tiles.forEach((t, idx) => {
            if (t.matches(NEW_TILE)) return;
            try {
                const s = look(t, now, fMap, aMap, force, want);
                if (s) items.push({ t, s, idx });
            } catch (e) {}
        });
        items.forEach((it) => {
            const off = kindFilter !== "all" && (kindFilter === "dynamic") !== it.s.dyn;
            if (it.t.hasAttribute("data-sd-cf-off") !== off) it.t.toggleAttribute("data-sd-cf-off", off);
        });
        const pinAt = (it) => { const i = it.s.id ? pins.indexOf(it.s.id) : -1; return i < 0 ? 1e6 : i; };
        const anyPin = items.some((it) => pinAt(it) < 1e6);
        const sorted = items.slice().sort((a, b) => (pinAt(a) - pinAt(b)) || (cardSort === "default" ? 0 : (b.s.score - a.s.score)) || (a.idx - b.idx));
        if (cardSort === "default" && !anyPin) {
            items.forEach((it) => { if (it.t.style.order) it.t.style.order = ""; });
        } else {
            sorted.forEach((it, i) => {
                const ord = String(i + 1);
                if (it.t.style.order !== ord) it.t.style.order = ord;
            });
        }
        const shown = sorted.filter((it) => !it.t.hasAttribute("data-sd-cf-off"));
        const allFromSnap = shown.length > 0 && shown.every((it) => it.s.fromSnap);
        const decks = (unique && !allFromSnap) ? uniqueDecks(shown) : shown.map((it) => it.s.cands.slice(0, DECK));
        shown.forEach((it, i) => { try { putFan(it.t, it.s, decks[i]); putExtras(it.t, it.s); } catch (e) {} });
        try { placeBar(tiles[0]); } catch (e) {}
        try { measureNameWidths(shown); } catch (e) {}

        if (shown.some((it) => !it.s.fromSnap)) saveSnapSoon(shown, decks);
        if (!force) {
            const needBg = items.filter((it) => it.s.fromSnap || (nowMs - (it.s.at || 0) > BG_RECHECK));
            if (needBg.length) scheduleBgRefresh(needBg, want);
        }
    }

    function closeMenus(except) {
        document.querySelectorAll(".sd-cf-dd.is-open").forEach((d) => {
            if (d === except) return;
            d.classList.remove("is-open");
            const b = d.querySelector(".sd-cf-btn");
            if (b) b.setAttribute("aria-expanded", "false");
        });
    }
    function buildDropdown(prefix, opts, getVal, onPick) {
        const dd = el("div", "sd-cf-dd");
        const btn = el("button", "sd-cf-btn");
        btn.type = "button";
        btn.setAttribute("aria-haspopup", "listbox");
        btn.setAttribute("aria-expanded", "false");
        const lbl = el("span", "sd-cf-lbl");
        lbl.textContent = prefix + ":";
        const val = el("span", "sd-cf-val");
        const chev = el("span", "sd-cf-chev");
        chev.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M2.5 4.5L6 8l3.5-3.5"/></svg>';
        btn.append(lbl, val, chev);
        const menu = el("div", "sd-cf-menu");
        menu.setAttribute("role", "listbox");
        const items = opts.map((opt) => {
            const it = el("button", "sd-cf-opt");
            it.type = "button";
            it.setAttribute("role", "option");
            it.dataset.id = opt.id;
            it.textContent = opt.label;
            it.addEventListener("click", (e) => {
                e.stopPropagation();
                closeMenus();
                if (getVal() !== opt.id) {
                    onPick(opt.id);
                    sync();
                    scan(true);
                }
            });
            menu.append(it);
            return it;
        });
        function sync() {
            const cur = getVal();
            const found = opts.find((x) => x.id === cur) || opts[0];
            val.textContent = found.label;
            items.forEach((it) => {
                const onItem = it.dataset.id === cur;
                it.classList.toggle("is-on", onItem);
                it.setAttribute("aria-selected", onItem ? "true" : "false");
            });
        }
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const opening = !dd.classList.contains("is-open");
            closeMenus(opening ? dd : null);
            dd.classList.toggle("is-open", opening);
            btn.setAttribute("aria-expanded", opening ? "true" : "false");
        });
        sync();
        dd.append(btn, menu);
        return dd;
    }
    function placeBar(tile) {
        const sc = tile.closest(SCROLLER);
        const header = sc && sc.querySelector(HEADER);
        if (!header || header.querySelector(".sd-cf-bar")) return;
        const bar = el("div", "sd-cf-bar");
        const cardDd = buildDropdown(T.cards, CARD_OPTS, () => cardSort, (v) => {
            cardSort = v;
            try { localStorage.setItem(CARD_KEY, v); } catch (e) {}
        });
        const coverDd = buildDropdown(T.covers, COVER_OPTS, () => coverSort, (v) => {
            coverSort = v;
            try { localStorage.setItem(COVER_KEY, v); } catch (e) {}
        });
        const add = el("button", "sd-cf-add");
        add.type = "button";
        add.title = ADD;
        add.setAttribute("aria-label", ADD);
        add.innerHTML = '<svg viewBox="0 0 36 36" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M15.8 5.7a2.2 2.2 0 0 1 4.4 0v10.1h10.1a2.2 2.2 0 0 1 0 4.4h-10.1v10.1a2.2 2.2 0 0 1 -4.4 0v-10.1h-10.1a2.2 2.2 0 0 1 0 -4.4h10.1Z"/></svg>';
        add.addEventListener("click", (e) => {
            e.stopPropagation();
            closeMenus();
            const t = document.querySelector(NEW_TILE);
            if (t) t.click();
        });
        const menu = coverDd.querySelector(".sd-cf-menu");
        const sep = el("div", "sd-cf-sep");
        const uq = el("button", "sd-cf-opt sd-cf-tog");
        uq.type = "button";
        uq.title = T.uniqueTip;
        uq.setAttribute("role", "menuitemcheckbox");
        uq.innerHTML = '<span>' + T.unique + '</span><span class="sd-cf-sw" aria-hidden="true"></span>';
        const syncUq = () => { uq.classList.toggle("is-on", unique); uq.setAttribute("aria-checked", unique ? "true" : "false"); };
        uq.addEventListener("click", (e) => {
            e.stopPropagation();
            unique = !unique;
            try { localStorage.setItem(UNIQUE_KEY, unique ? "1" : "0"); } catch (err) {}
            syncUq();
            scan(true);
        });
        syncUq();
        menu.append(sep, uq);
        const seg = el("div", "sd-cf-seg");
        seg.setAttribute("role", "group");
        seg.setAttribute("aria-label", T.kindTip);
        [["all", T.all], ["manual", T.manual], ["dynamic", T.dynamic]].forEach(([k, label]) => {
            const b = el("button", "sd-cf-segb" + (k === "dynamic" ? " is-dyn" : ""));
            b.type = "button";
            b.dataset.k = k;
            b.textContent = label;
            b.addEventListener("click", (e) => {
                e.stopPropagation();
                if (kindFilter === k) return;
                kindFilter = k;
                try { localStorage.setItem(KIND_KEY, k); } catch (err) {}
                seg.querySelectorAll(".sd-cf-segb").forEach((x) => { const onK = x.dataset.k === kindFilter; x.classList.toggle("is-on", onK); x.setAttribute("aria-pressed", onK ? "true" : "false"); });
                scan(true);
            });
            const onK = k === kindFilter;
            b.classList.toggle("is-on", onK);
            b.setAttribute("aria-pressed", onK ? "true" : "false");
            seg.append(b);
        });
        bar.append(seg, cardDd, coverDd, add);
        header.append(bar);
    }
    const onDocClick = (e) => { if (!e.target || !e.target.closest || !e.target.closest(".sd-cf-dd")) closeMenus(); };
    const onDocKey = (e) => { if (e.key === "Escape") closeMenus(); };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onDocKey);

    function optionId(it) {
        const fk = Object.keys(it).find((k) => k.startsWith("__reactFiber"));
        let f = fk ? it[fk] : null;
        for (let i = 0; i < 5 && f; i++) {
            const p = f.memoizedProps;
            if (p && p.option) return typeof p.option.data === "string" ? p.option.data : null;
            f = f.return;
        }
        return null;
    }
    function pinMenu(menu) {
        if (menu.hasAttribute("data-sd-cfmenu")) return;
        menu.setAttribute("data-sd-cfmenu", "");
        let end = null, max = -1;
        /* Attributes, not classes: Steam writes a row's classes and aria-selected again as the mouse moves. */
        menu.querySelectorAll(':scope > :is(.DialogDropDownMenu_Item, [role="option"])').forEach((it) => {
            if (it.getAttribute("aria-selected") === "true") it.setAttribute("data-sd-cur", "");
            const i = pins.indexOf(optionId(it));
            if (i < 0) return;
            it.style.order = String(i - pins.length);
            if (i > max) { max = i; end = it; }
        });
        if (!end) return;
        end.setAttribute("data-sd-pinend", "");
        menu.setAttribute("data-sd-cfmenu", "pins");
    }
    let mpF = 0;
    const onShelfPress = (e) => {
        if (mpF || !e.target || !e.target.closest || !e.target.closest(".CollectionDropDown")) return;
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        let n = 0;
        const look = () => {
            const menu = document.querySelector(".CollectionDropDownContainer .DialogDropDownMenu");
            if (menu) { mpF = 0; pinMenu(menu); return; }
            mpF = ++n < 40 ? requestAnimationFrame(look) : 0;
        };
        mpF = requestAnimationFrame(look);
    };
    document.addEventListener("pointerdown", onShelfPress, true);
    document.addEventListener("keydown", onShelfPress, true);

    let hooked = false, unlisten = null;
    function hook() {
        if (hooked) return;
        try {
            const h = O.SteamUIStore.WindowStore.MainWindowInstance.m_history;
            if (h && typeof h.listen === "function") {
                unlisten = h.listen(() => { closeMenus(); setTimeout(scan, 0); setTimeout(scan, 300); });
                hooked = true;
            }
        } catch (e) {}
    }
    window.addEventListener("unload", () => {
        cancelBgRefresh();
        document.removeEventListener("click", onDocClick);
        document.removeEventListener("keydown", onDocKey);
        document.removeEventListener("pointerdown", onShelfPress, true);
        document.removeEventListener("keydown", onShelfPress, true);
        if (unlisten) { try { unlisten(); } catch (e) {} unlisten = null; }
    });
    setTimeout(() => { if (!document.hidden) ensureThumbsLoaded(); }, 1200);
    setInterval(() => { hook(); scan(); }, 2500);
    let moF = 0;
    new MutationObserver((muts) => {
        if (moF || !ROUTE.test(path())) return;
        for (let i = 0; i < muts.length; i++) {
            const t = muts[i].target;
            if (t && t.nodeType === 1 && t.closest && t.closest(".sd-cf-fan, .sd-cf-bar, .sd-cf-add, .sd-cf-x")) continue;
            moF = requestAnimationFrame(() => { moF = 0; scan(); });
            return;
        }
    }).observe(document.documentElement, { childList: true, subtree: true });
})();
