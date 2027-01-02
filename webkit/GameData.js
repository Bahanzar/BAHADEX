/* Scores, play times and player counts shared by the store pages. */
(function () {
    "use strict";
    if (location.hostname !== "store.steampowered.com" || window.sdGameData) return;

    const DB = "sd-store-hovermeta", V = 3;
    const TTL_SCORED = 30 * 86400e3, TTL_NONE = 10 * 86400e3, TTL_NEW = 3 * 86400e3, NEW_WIN = 90 * 86400e3;
    const RETRY = 2 * 60e3, HT_OK = 14 * 86400e3, HT_NONE = 3 * 86400e3, FAR = 20;
    const mem = new Map(), pending = new Map(), smPending = new Map();
    try { localStorage.removeItem("sd-sm-as-v1"); localStorage.removeItem("sd-sm-itad-mc-v1"); indexedDB.deleteDatabase("sd-wl-itad"); } catch (e) {}
    const langCookie = (/\bSteam_Language=([^;]+)/i.exec(document.cookie || "") || [])[1] || "";
    const TR = /^tr\b|turkish/i.test(langCookie || document.documentElement.lang || navigator.language || "");

    const relMs = (rel) => { const x = Number(rel || 0); return x > 0 ? (x < 1e12 ? x * 1000 : x) : 0; };
    const ttlFor = (row, rel) => {
        const rm = relMs(rel || (row && row.rel));
        if (rm > 0 && Date.now() - rm < NEW_WIN) return TTL_NEW;
        return row && (row.mc || row.oc) ? TTL_SCORED : TTL_NONE;
    };

    let dbP = null;
    function db() {
        return dbP || (dbP = new Promise((res) => {
            try {
                const q = indexedDB.open(DB, 1);
                q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains("meta")) q.result.createObjectStore("meta", { keyPath: "k" }); };
                q.onsuccess = () => {
                    const d = q.result;
                    d.onversionchange = () => { try { d.close(); } catch (e) {} dbP = null; };
                    res(d);
                };
                q.onerror = () => res(null);
            } catch (e) { res(null); }
        }));
    }
    /* Left by older versions: the IsThereAnyDeal key and the price history it brought. */
    (async () => {
        const old = ["sd-wl-itad-key", "sd-itad-sync"];
        try {
            if (!old.some((k) => localStorage.getItem(k) != null)) return;
            const d = await db();
            if (d) d.transaction("meta", "readwrite").objectStore("meta").delete(IDBKeyRange.bound("low:", "low:\uffff"));
            old.forEach((k) => localStorage.removeItem(k));
        } catch (e) {}
    })();
    async function read(how, arg) {
        const d = await db();
        if (!d) return null;
        return new Promise((res) => {
            try {
                const q = d.transaction("meta", "readonly").objectStore("meta")[how](arg);
                q.onsuccess = () => res(q.result || null);
                q.onerror = () => res(null);
            } catch (e) { res(null); }
        });
    }
    async function readMany(ids) {
        const out = new Map();
        if (!ids.length) return out;
        const d = await db();
        if (!d) return out;
        return new Promise((res) => {
            try {
                const tx = d.transaction("meta", "readonly"), st = tx.objectStore("meta");
                for (let i = 0; i < ids.length; i++) {
                    const id = ids[i], q = st.get(id);
                    q.onsuccess = () => { if (q.result) out.set(id, q.result); };
                }
                tx.oncomplete = () => res(out);
                tx.onerror = () => res(out);
                tx.onabort = () => res(out);
            } catch (e) { res(out); }
        });
    }
    async function save(row) {
        const d = await db();
        try { if (d) d.transaction("meta", "readwrite").objectStore("meta").put(row); } catch (e) {}
    }
    async function saveBatch(rows) {
        if (!rows || !rows.length) return;
        const d = await db();
        if (!d) return;
        return new Promise((res) => {
            try {
                const tx = d.transaction("meta", "readwrite"), st = tx.objectStore("meta");
                for (let i = 0; i < rows.length; i++) st.put(rows[i]);
                tx.oncomplete = () => res();
                tx.onerror = () => res();
                tx.onabort = () => res();
            } catch (e) { res(); }
        });
    }

    async function json(url, credentials) {
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), 8000);
        try {
            const r = await fetch(url, { signal: ctl.signal, credentials });
            return r.ok ? await r.json() : (r.status === 404 ? {} : null);
        } catch (e) { return null; } finally { clearTimeout(t); }
    }
    const n = (v) => { const x = Math.round(Number(v)); return x > 0 ? x : 0; };
    const link = (u) => (typeof u === "string" && /^https?:\/\//i.test(u) ? u : "");

    const critics = () => (window.sdCritics && window.sdCritics.on() ? window.sdCritics : null);

    function buildRow(id, old, C, c, steamMc, steamOk, rel) {
        const rm = relMs(rel || (old && old.rel));
        const row = { k: id, v: V, mc: 0, mcUrl: "", mcSay: "", oc: 0, ocCnt: 0, ocUrl: "", ocSay: "", hltb: null, ht: 0, on: C ? 1 : 0, sm: steamOk ? 1 : 0, at: Date.now() };
        if (rm) row.rel = rm;
        if (old) {
            row.hltb = old.hltb || null; row.ht = old.ht || 0; row.g = old.g; row.gt = old.gt;
            if (!steamOk && old.sm === 1) { row.sm = 1; if (old.mc > 0 && !old.mcSay) row.mc = old.mc; }
        }
        if (steamMc > 0) { row.mc = steamMc; row.mcSay = ""; }
        if (c) {
            if (!row.mc && c.mc) { row.mc = c.mc; row.mcSay = C ? C.say.mc(c) : ""; }
            Object.assign(row, { mcUrl: link(c.mcUrl), oc: c.oc || 0, ocCnt: c.ocCnt || 0, ocUrl: link(c.ocUrl), ocSay: C ? C.say.oc(c) : "" });
        }
        if (steamMc > 0 && row.oc > 0 && Math.abs(steamMc - row.oc) > FAR) row.oc = 0;
        return row;
    }

    async function fetchSteamMc(id) {
        const s = await json("https://store.steampowered.com/api/appdetails?appids=" + id + "&filters=metacritic", "same-origin");
        if (!s) return { ok: false, mc: 0 };
        const m = s[id] && s[id].success && s[id].data && s[id].data.metacritic;
        return { ok: true, mc: m ? n(m.score) : 0 };
    }

    /* Parallel fetch: Wikidata/PCGamingWiki does not wait behind Steam appdetails. */
    async function scores(id, old, rel, wantSteamMc) {
        const C = window.sdCritics && (await window.sdCritics.allowed()) ? window.sdCritics : null;
        const needSteam = wantSteamMc !== false || !C;
        const [st, c] = await Promise.all([
            needSteam ? fetchSteamMc(id) : Promise.resolve({ ok: false, mc: 0 }),
            C ? C.get(id, 0, rel) : Promise.resolve(null),
        ]);
        const row = buildRow(id, old, C, c, st.mc, st.ok, rel);
        const failed = (needSteam && !st.ok && !c) || (!!C && !c && !st.ok);
        if (failed) row.at = Date.now() - ttlFor(row, rel) + RETRY;
        else save(row);
        mem.set(id, row);
        return row;
    }

    /* Fill Steam Metacritic lazily for a single hovered/opened game that came from bulk prefetch with mc=0. */
    function fillSteamMc(id, base, late) {
        if (smPending.has(id)) return smPending.get(id);
        const p = fetchSteamMc(id).then((st) => {
            if (!st.ok) return base;
            const cur = mem.get(id) || base;
            const row = Object.assign({}, cur, { sm: 1 });
            if (st.mc > 0) {
                row.mc = st.mc; row.mcSay = "";
                if (row.oc > 0 && Math.abs(st.mc - row.oc) > FAR) row.oc = 0;
            }
            mem.set(id, row);
            save(row);
            if (late && st.mc > 0) { try { late(row); } catch (e) {} }
            return row;
        }).catch(() => base).finally(() => smPending.delete(id));
        smPending.set(id, p);
        return p;
    }

    const line = [], askers = new Map(), nope = new Set();
    let busy = false, off = false;
    const timesOk = (row) => !!(row && row.ht && Date.now() - row.ht < (row.hltb ? HT_OK : HT_NONE));
    async function plugin() {
        for (let i = 0; i < 40; i++) {
            const M = window.Millennium;
            if (M && typeof M.callServerMethod === "function") return M;
            await new Promise((r) => setTimeout(r, 200));
        }
        return null;
    }
    /* The plugin answers one at a time, and four waiting hold up all of Steam: never more than two. */
    const RUN = "sd-hltb-run", RUN_MAX = 65e3, RUN_LATE = 5000;
    const running = () => { try { return JSON.parse(localStorage.getItem(RUN) || "[]").filter((t) => t <= Date.now() && Date.now() - t < RUN_MAX); } catch (e) { return []; } };
    const keep = (l) => { try { if (l.length) localStorage.setItem(RUN, JSON.stringify(l)); else localStorage.removeItem(RUN); } catch (e) {} };
    async function turn() {
        for (;;) {
            const l = running();
            if (!l.length || (l.length < 2 && Date.now() - l[0] > RUN_LATE)) { const t = Date.now(); keep(l.concat(t)); return t; }
            await new Promise((r) => setTimeout(r, 400));
        }
    }
    async function askPlugin(id, force) {
        const M = await plugin();
        if (!M) { off = true; return null; }
        let t = 0;
        const at = await turn(), done = () => keep(running().filter((x) => x !== at));
        try {
            const call = M.callServerMethod("hltb-for-millennium", "GetHltbData", { app_id: id, fallback_name: "", force_refresh: !!force });
            call.then(done, done);
            const r = await Promise.race([
                call,
                new Promise((a, b) => { t = setTimeout(() => b(new Error("timeout")), 12000); }),
            ]);
            const j = typeof r === "string" ? JSON.parse(r) : r;
            return j && j.success ? j : null;
        } catch (e) {
            if (/not running|not found|disabled/i.test(String((e && e.message) || e))) off = true;
            return null;
        } finally { clearTimeout(t); }
    }
    async function work() {
        if (busy) return;
        busy = true;
        try {
            while (line.length && !off) {
                const id = line.pop();
                const had = mem.get(id);
                let j = await askPlugin(id, !!(had && had.ht));
                const got = (x) => x && x.data && [x.data.comp_main, x.data.comp_plus, x.data.comp_100].some((h) => h > 0);
                if (j && j.fromCache && j.isStale && !got(j)) j = (await askPlugin(id, true)) || j;
                const calls = askers.get(id) || [];
                askers.delete(id);
                if (!j) { nope.add(id); continue; }
                if (!mem.has(id)) continue;
                const m = (h) => (h > 0 ? Math.round(h * 60) : 0);
                const row = Object.assign({}, mem.get(id), {
                    hltb: got(j) ? { story: m(j.data.comp_main), extras: m(j.data.comp_plus), complete: m(j.data.comp_100) } : null,
                    ht: Date.now(),
                });
                mem.set(id, row);
                if (Date.now() - row.at < ttlFor(row) - RETRY) save(row);
                calls.forEach((f) => { try { f(row); } catch (e) {} });
                if (!j.fromCache) await new Promise((r) => setTimeout(r, 250));
            }
        } finally { busy = false; if (off) { line.length = 0; askers.clear(); } }
    }
    function times(id, late) {
        if (off || nope.has(id)) return;
        const at = line.indexOf(id);
        if (at >= 0) line.splice(at, 1);
        if (at >= 0 || !askers.has(id)) line.push(id);
        if (!askers.has(id)) askers.set(id, []);
        if (late) askers.get(id).push(late);
        while (line.length > 60) askers.delete(line.shift());
        work();
    }

    const fresh = (row, maxAge, rel) => !!row && row.v === V && Date.now() - row.at < (maxAge || ttlFor(row, rel)) && (row.on === 1 || !critics());

    async function get(appid, o) {
        const id = Number(appid), opt = o || {};
        if (!id) return null;
        let row = mem.get(id);
        if (!fresh(row, opt.maxAge, opt.rel)) {
            if (!pending.has(id)) {
                pending.set(id, (async () => {
                    try {
                        const kept = await read("get", id);
                        const old = kept && kept.v === V ? kept : null;
                        if (fresh(old, opt.maxAge, opt.rel)) { mem.set(id, old); return old; }
                        return await scores(id, old, opt.rel, opt.steamMc);
                    } catch (e) { return null; } finally { pending.delete(id); }
                })());
            }
            row = await pending.get(id);
        }
        if (row && !row.mc && !row.sm && opt.steamMc !== false) {
            if (opt.late) fillSteamMc(id, row, opt.late);
            else row = await fillSteamMc(id, row, null);
        }
        if (row && opt.times !== false && !timesOk(row)) times(id, opt.late);
        return row;
    }

    /* Bulk-load critic scores for up to 100+ games in 1-2s via Wikidata/PCGamingWiki without blocking on Steam appdetails. */
    async function prefetch(items, o) {
        const opt = o || {}, hits = new Map();
        if (!Array.isArray(items) || !items.length) return hits;
        const list = [], seen = new Set();
        for (let i = 0; i < items.length; i++) {
            const raw = items[i];
            const id = Number(typeof raw === "object" && raw ? raw.id : raw);
            if (!Number.isInteger(id) || id <= 0 || seen.has(id)) continue;
            seen.add(id);
            list.push({ id, rel: relMs(typeof raw === "object" && raw ? raw.rel : 0) });
        }
        if (!list.length) return hits;

        const needDb = [];
        for (let i = 0; i < list.length; i++) {
            if (!mem.has(list[i].id)) needDb.push(list[i].id);
        }
        const fromDb = needDb.length ? await readMany(needDb) : new Map();
        const oldById = new Map(), missing = [];
        for (let i = 0; i < list.length; i++) {
            const it = list[i];
            const cur = mem.get(it.id) || fromDb.get(it.id) || null;
            const old = cur && cur.v === V ? cur : null;
            if (old) oldById.set(it.id, old);
            if (fresh(old, null, it.rel)) {
                mem.set(it.id, old);
                hits.set(it.id, old);
            } else {
                missing.push(it);
            }
        }
        if (hits.size && opt.onBatch) { try { opt.onBatch(hits); } catch (e) {} }
        if (!missing.length) return hits;

        const C = window.sdCritics && (await window.sdCritics.allowed()) ? window.sdCritics : null;
        if (!C || typeof C.getMany !== "function") return hits;
        const got = await C.getMany(missing.map((it) => ({ id: it.id, mc: 0, rel: it.rel })));
        if (!got || !got.size) return hits;

        const updated = new Map(), toSave = [];
        for (let i = 0; i < missing.length; i++) {
            const it = missing[i], c = got.get(it.id);
            if (!c) continue;
            const old = oldById.get(it.id) || null;
            const row = buildRow(it.id, old, C, c, 0, false, it.rel);
            mem.set(it.id, row);
            hits.set(it.id, row);
            updated.set(it.id, row);
            toSave.push(row);
        }
        if (toSave.length) saveBatch(toSave);
        if (updated.size && opt.onBatch) { try { opt.onBatch(updated); } catch (e) {} }
        return hits;
    }

    /* Without the last part, popular games come from a cache that pages are not allowed to read. */
    async function players(id) {
        const j = await json("https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1?appid=" + id + "&t=" + Date.now(), "omit");
        return n(j && j.response && j.response.player_count);
    }
    async function all() {
        const rows = (await read("getAll")) || [];
        return rows.filter((r) => fresh(r)).map((r) => { if (!mem.has(r.k)) mem.set(r.k, r); return mem.get(r.k); });
    }
    /* Who a game can be played with, from Steam's categories; the kinds that tell the most come first. */
    const MAIN = [[38, "Online Co-op", "Çevrimiçi Eşli"], [36, "Online PvP", "Çevrimiçi PvP"], [39, "Local Co-op", "Yerel Eşli"]];
    const REST = [[20, "MMO", "MMO"], [48, "LAN Co-op", "LAN Eşli"], [9, "Co-op", "Eşli"], [37, "Local PvP", "Yerel PvP"], [47, "LAN PvP", "LAN PvP"],
        [49, "PvP", "PvP"], [24, "Shared Screen", "Ortak Ekran"], [1, "Multiplayer", "Çok Oyunculu"]];
    const person = (x) => '<circle cx="' + x + '" cy="5" r="2.6"/><path d="M' + (x - 4.5) + ' 13.5c0-2.7 2-4.4 4.5-4.4s4.5 1.7 4.5 4.4z"/>';
    const icon = (w, d) => '<svg viewBox="0 0 ' + w + ' 16" width="' + w * 0.75 + '" height="12" fill="currentColor" aria-hidden="true">' + d + "</svg>";
    const ONE = icon(10, person(5)), TWO = icon(17, person(5) + person(12));
    function play(ids) {
        const has = (k) => (ids || []).indexOf(k[0]) >= 0, solo = has([2]);
        let l = MAIN.filter(has);
        if (!l.length) l = REST.filter(has).slice(0, 1);
        if (!l.length && !solo) return "";
        return '<div class="sd-play">' + l.map((k, i) => '<span class="is-with">' + (i ? "" : TWO) + k[TR ? 2 : 1] + "</span>").join("") +
            (solo ? "<span>" + ONE + (TR ? "Tek Oyunculu" : "Single-player") + "</span>" : "") + "</div>";
    }

    /* A card that grows at the bottom of the window moves up, but not over the bar at the top. */
    let liftEye = null;
    function lift(card) {
        const box = card.firstElementChild, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, k = calm ? 1 : 1.06, up = calm ? 0 : 5;
        if (!box) return;
        if (liftEye) liftEye.disconnect();
        const bar = document.querySelector(".sd-sp-bar, .sd-wl-bar");
        let was = "";
        const fit = () => {
            if (!card.classList.contains("is-preview")) { liftEye.disconnect(); return; }
            const h = box.offsetHeight, top = card.getBoundingClientRect().top - up - h * (k - 1) / 2, edge = bar ? Math.max(0, bar.getBoundingClientRect().bottom) : 0;
            const v = Math.round(Math.max(0, Math.min(top + h * k + 10 - innerHeight, top - edge - 6))) + "px";
            if (v !== was) box.style.setProperty("--sd-lift", was = v);
        };
        liftEye = new ResizeObserver(fit);
        fit();
        liftEye.observe(box);
    }

    /* The View menu of every store page. The page handles data-view and data-per; per 0 leaves the second part out. */
    const TILES = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
    const ROWS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
    function viewMenu(view, per) {
        const part = (name, l) => '<div class="sd-vm-f"><span>' + name + '</span><div class="sd-vm-seg" role="group" aria-label="' + name + '">' + l.map((o) => '<button type="button" data-' + o[0] + '="' + o[1] + '" aria-pressed="' + o[2] + '"' + (o[2] ? ' class="is-on"' : "") + ">" + o[3] + "</button>").join("") + "</div></div>";
        return '<div class="sd-vm">' + part(TR ? "Yerleşim" : "Layout", [["view", "grid", view !== "list", TILES + (TR ? "Kartlar" : "Cards")], ["view", "list", view === "list", ROWS + (TR ? "Liste" : "List")]]) +
            (per ? part(TR ? "Sayfa başına" : "Per page", [24, 48, 96].map((n) => ["per", n, n === per, n])) : "") + "</div>";
    }

    /* Bilingual Steam tag dictionary (local + English aliases), cached 7 days across all store pages. */
    const TAG_KEY = "sd-store-tags-v1", TAG_TTL = 7 * 86400e3;
    const foldTag = (s) => String(s || "").replace(/\u0130/g, "i").replace(/I/g, "i").toLowerCase()
        .replace(/\u0131/g, "i").replace(/\u011f/g, "g").replace(/\u00fc/g, "u").replace(/\u015f/g, "s").replace(/\u00f6/g, "o").replace(/\u00e7/g, "c");
    let tagCatalog = null, tagLoadP = null;
    function buildTagCatalog(enArr, trArr) {
        const byId = new Map(), list = [];
        const enMap = new Map((enArr || []).map((x) => [Number(x[0]), String(x[1])]));
        const trMap = new Map((trArr || []).map((x) => [Number(x[0]), String(x[1])]));
        const allIds = new Set([...enMap.keys(), ...trMap.keys()]);
        allIds.forEach((id) => {
            if (!id) return;
            const en = enMap.get(id) || "", tr = trMap.get(id) || "";
            const name = TR ? (tr || en) : (en || tr);
            if (!name) return;
            const entry = { id, name, en: en || name, fName: foldTag(name), fEn: foldTag(en || name) };
            byId.set(id, entry);
            list.push(entry);
        });
        const search = (rawQ, limit) => {
            const q = foldTag(String(rawQ || "").trim());
            if (!q) return [];
            const max = limit || 14, scored = [];
            for (let i = 0; i < list.length; i++) {
                const t = list[i];
                const mLoc = t.fName.indexOf(q), mEn = t.fEn.indexOf(q);
                if (mLoc < 0 && mEn < 0) continue;
                const exact = t.fName === q || t.fEn === q ? 0 : (mLoc === 0 || mEn === 0 ? 1 : 2);
                const viaEn = mLoc < 0 && mEn >= 0 && t.en.toLowerCase() !== t.name.toLowerCase();
                scored.push({ t, r: exact, pos: mLoc >= 0 ? mLoc : mEn + 50, viaEn });
            }
            scored.sort((a, b) => a.r - b.r || a.pos - b.pos || a.t.name.length - b.t.name.length);
            return scored.slice(0, max).map((x) => ({ id: x.t.id, name: x.t.name, en: x.t.en, viaEn: x.viaEn }));
        };
        const matchesQuery = (tagIds, rawQ) => {
            const q = foldTag(String(rawQ || "").trim());
            if (!q || !Array.isArray(tagIds)) return false;
            for (let i = 0; i < tagIds.length; i++) {
                const t = byId.get(Number(tagIds[i]));
                if (t && (t.fName.indexOf(q) >= 0 || t.fEn.indexOf(q) >= 0)) return true;
            }
            return false;
        };
        const label = (id) => { const t = byId.get(Number(id)); return t ? t.name : ""; };
        return { list, byId, search, matchesQuery, label, fold: foldTag };
    }
    function tagsSync() {
        if (tagCatalog) return tagCatalog;
        try {
            const raw = JSON.parse(localStorage.getItem(TAG_KEY) || "null");
            if (raw && raw.at && Date.now() - raw.at < TAG_TTL && Array.isArray(raw.en) && raw.en.length && (!TR || (Array.isArray(raw.tr) && raw.tr.length))) {
                tagCatalog = buildTagCatalog(raw.en, raw.tr);
                return tagCatalog;
            }
        } catch (e) {}
        return null;
    }
    function tags() {
        const hit = tagsSync();
        if (hit) return Promise.resolve(hit);
        if (tagLoadP) return tagLoadP;
        tagLoadP = (async () => {
            const pull = async (lang) => {
                const arr = await json("https://store.steampowered.com/tagdata/populartags/" + lang, "omit");
                return Array.isArray(arr) ? arr.filter((x) => x && x.tagid && x.name).map((x) => [Number(x.tagid), String(x.name)]) : [];
            };
            const [en, tr] = await Promise.all([pull("english"), TR ? pull("turkish") : Promise.resolve([])]);
            if (en.length) {
                try { localStorage.setItem(TAG_KEY, JSON.stringify({ at: Date.now(), en, tr })); } catch (e) {}
                tagCatalog = buildTagCatalog(en, tr);
            }
            tagLoadP = null;
            return tagCatalog;
        })();
        return tagLoadP;
    }

    window.sdGameData = { get, prefetch, fresh, all, players, play, lift, viewMenu, tags, tagsSync, foldTag };
    document.dispatchEvent(new CustomEvent("sd-gamedata"));
})();
