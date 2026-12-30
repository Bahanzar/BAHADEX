/* Scores, play times and lowest prices shared by the store pages. */
(function () {
    "use strict";
    if (location.hostname !== "store.steampowered.com" || window.sdGameData) return;

    const DB = "sd-store-hovermeta", V = 2;
    const TTL = 24 * 3600e3, RETRY = 2 * 60e3, HT_OK = 14 * 86400e3, HT_NONE = 3 * 86400e3, GID_TTL = 30 * 86400e3;
    const mem = new Map(), pending = new Map();
    const key = () => { try { return (localStorage.getItem("sd-wl-itad-key") || "").trim(); } catch (e) { return ""; } };
    try { localStorage.removeItem("sd-sm-as-v1"); localStorage.removeItem("sd-sm-itad-mc-v1"); indexedDB.deleteDatabase("sd-wl-itad"); } catch (e) {}

    let dbP = null;
    function db() {
        return dbP || (dbP = new Promise((res) => {
            try {
                const q = indexedDB.open(DB, 1);
                q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains("meta")) q.result.createObjectStore("meta", { keyPath: "k" }); };
                q.onsuccess = () => res(q.result);
                q.onerror = () => res(null);
            } catch (e) { res(null); }
        }));
    }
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
    async function save(row) {
        const d = await db();
        try { if (d) d.transaction("meta", "readwrite").objectStore("meta").put(row); } catch (e) {}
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

    async function scores(id, old) {
        const k = key();
        const row = { k: id, v: V, mc: 0, mcCnt: 0, mcUrl: "", mu: 0, oc: 0, ocCnt: 0, ocUrl: "", now: 0, peak: 0, hltb: null, ht: 0, key: k ? 1 : 0, at: Date.now() };
        if (old) { row.hltb = old.hltb; row.ht = old.ht; row.g = old.g; row.gt = old.gt; }
        let failed = false;
        if (k) {
            const q = "key=" + encodeURIComponent(k), api = "https://api.isthereanydeal.com/games/";
            if (!row.g || Date.now() - (row.gt || 0) > GID_TTL) {
                const l = await json(api + "lookup/v1?appid=" + id + "&" + q, "omit");
                if (!l) failed = true;
                else { row.g = (l.found && l.game && l.game.id) || ""; row.gt = row.g ? Date.now() : 0; }
            }
            if (!failed && row.g) {
                const i = await json(api + "info/v2?id=" + encodeURIComponent(row.g) + "&" + q, "omit");
                if (!i) failed = true;
                else {
                    const by = {};
                    (Array.isArray(i.reviews) ? i.reviews : []).forEach((r) => { if (r && r.source) by[String(r.source).toLowerCase()] = r; });
                    const mc = by.metascore, oc = by.opencritic, mu = by["metacritic user score"], p = i.players;
                    if (mc && n(mc.score)) { row.mc = n(mc.score); row.mcCnt = n(mc.count); row.mcUrl = link(mc.url); }
                    if (oc && n(oc.score)) { row.oc = n(oc.score); row.ocCnt = n(oc.count); row.ocUrl = link(oc.url); }
                    if (mu) row.mu = n(mu.score);
                    if (p) { row.now = n(p.recent); row.peak = n(p.peak); }
                }
            }
        }
        if (!row.mc) {
            const s = await json("https://store.steampowered.com/api/appdetails?appids=" + id + "&filters=metacritic", "same-origin");
            if (!s) failed = true;
            else {
                const m = s[id] && s[id].success && s[id].data && s[id].data.metacritic;
                if (m) row.mc = n(m.score);
            }
        }
        if (failed) row.at = Date.now() - TTL + RETRY;
        else save(row);
        mem.set(id, row);
        return row;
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
                if (Date.now() - row.at < TTL - RETRY) save(row);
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

    const fresh = (row, maxAge) => !!row && row.v === V && Date.now() - row.at < (maxAge || TTL) && (row.key === 1 || !key());
    async function get(appid, o) {
        const id = Number(appid), opt = o || {};
        if (!id) return null;
        let row = mem.get(id);
        if (!fresh(row, opt.maxAge)) {
            if (!pending.has(id)) {
                pending.set(id, (async () => {
                    try {
                        const kept = await read("get", id);
                        const old = kept && kept.v === V ? kept : null;
                        if (fresh(old, opt.maxAge)) { mem.set(id, old); return old; }
                        return await scores(id, old);
                    } catch (e) { return null; } finally { pending.delete(id); }
                })());
            }
            row = await pending.get(id);
        }
        if (row && opt.times !== false && !timesOk(row)) times(id, opt.late);
        return row;
    }
    async function all() {
        const rows = (await read("getAll")) || [];
        return rows.filter((r) => fresh(r)).map((r) => { if (!mem.has(r.k)) mem.set(r.k, r); return mem.get(r.k); });
    }
    document.addEventListener("sd-itad-key", () => { if (key()) mem.forEach((r, id) => { if (!r.key) mem.delete(id); }); });

    /* The lowest price on Steam, from the price history. Where Steam changed the currency, the old one is kept apart. */
    const LV = 1, LOW_TTL = 14 * 86400e3, LOW_NONE = 3 * 86400e3, LOW_STALE = 12 * 3600e3, NEW = 21 * 86400e3;
    const SPAN = 5 * 60e3, SHARE = 600;
    const lowMem = new Map(), lowWait = new Map(), sent = [];
    let rest = 0, bad = false;
    const TR = /^tr/i.test(document.documentElement.lang || "");
    const country = () => { try { return JSON.parse(document.getElementById("application_config").dataset.userinfo).country_code || ""; } catch (e) { return ""; } };

    const land = (it) => String((it && it.cc) || country()).toUpperCase();

    async function itad(path, body) {
        const k = key();
        if (!k || Date.now() < rest) return null;
        sent.push(Date.now());
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 14000);
        try {
            const r = await fetch("https://api.isthereanydeal.com" + path + (path.includes("?") ? "&" : "?") + "key=" + encodeURIComponent(k),
                { method: body ? "POST" : "GET", body: body ? JSON.stringify(body) : undefined, credentials: "omit", signal: ctl.signal });
            bad = r.status === 401 || r.status === 403;
            if (r.status === 429) rest = Date.now() + 60e3;
            return r.ok ? await r.json() : null;
        } catch (e) { return null; } finally { clearTimeout(t); }
    }
    /* A long list leaves room for the pages opened meanwhile: IsThereAnyDeal takes 1,000 questions in five minutes. */
    async function room() {
        for (;;) {
            const now = Date.now();
            while (sent.length && now - sent[0] > SPAN) sent.shift();
            if (sent.length < SHARE && now >= rest) return;
            await new Promise((r) => setTimeout(r, 2000));
        }
    }
    async function gids(ids) {
        const out = new Map();
        for (let i = 0; i < ids.length; i += 200) {
            const part = ids.slice(i, i + 200), j = await itad("/lookup/id/shop/61/v1", part.map((id) => "app/" + id));
            if (!j) return out;
            part.forEach((id) => out.set(id, j["app/" + id] || ""));
        }
        return out;
    }
    const cents = (p) => Math.round(Number(p.amount) * 100);
    async function history(id, g, cc) {
        const row = { k: "low:" + id, lv: LV, cc, g, at: Date.now(), cur: "", reg: 0, low: null, old: null };
        if (g) {
            const list = await itad("/games/history/v2?id=" + encodeURIComponent(g) + "&country=" + cc + "&shops=61&since=2012-01-01T00:00:00Z");
            if (!list) return null;
            const deals = (Array.isArray(list) ? list : []).filter((x) => x && x.deal && x.deal.price && Number(x.deal.price.amount) > 0)
                .map((x) => ({ c: x.deal.price.currency, p: cents(x.deal.price), reg: x.deal.regular ? cents(x.deal.regular) : 0, cut: Number(x.deal.cut) || 0, ts: Date.parse(x.timestamp) || 0 }))
                .sort((a, b) => a.ts - b.ts);
            const last = deals[deals.length - 1];
            const least = (a) => a.reduce((m, d) => (!m || d.p < m.p ? { p: d.p, c: d.c, cut: d.cut, first: d.ts, ts: d.ts } : (d.p === m.p ? Object.assign(m, { ts: d.ts, cut: d.cut }) : m)), null);
            if (last) {
                row.cur = last.c;
                row.reg = last.reg;
                row.low = least(deals.filter((d) => d.c === last.c));
                const before = deals.filter((d) => d.c !== last.c);
                if (before.length) row.old = least(before.filter((d) => d.c === before[before.length - 1].c));
            }
        }
        save(row);
        lowMem.set(id, row);
        return row;
    }
    /* The history must be about the price on the page: for some regions IsThereAnyDeal only knows another country's. */
    const sameShop = (row, it) => !row.reg || !it.reg || Math.abs(row.reg - it.reg) <= it.reg * 0.03;
    async function kept(it) {
        const row = lowMem.get(it.id) || await read("get", "low:" + it.id);
        if (!row || row.lv !== LV || row.cc !== land(it)) return null;
        lowMem.set(it.id, row);
        const age = Date.now() - row.at;
        return age < (row.low ? LOW_TTL : LOW_NONE) && (sameShop(row, it) || age < LOW_STALE) ? row : null;
    }
    function judge(row, it) {
        const l = row && row.low;
        if (!l || !(it.now > 0) || !sameShop(row, it)) return null;
        const at = it.now <= l.p;
        if (at && !(it.pct > 0)) return null;
        const t = Date.now();
        if (at && row.reg && (it.now < l.p || t - l.ts > 86400e3)) {
            row.low = { p: it.now, c: l.c, cut: it.pct, first: it.now < l.p ? t : l.first, ts: t };
            save(row);
            return judge(row, it);
        }
        return { at, fresh: at && (it.now < l.p || t - l.first < NEW), low: at ? { p: it.now, c: l.c, cut: it.pct, ts: 0 } : l, old: row.old };
    }
    /* it: { id, now, reg, pct, cc }, prices in cents. Null when there is nothing to say. */
    async function low(it) {
        if (!it || !it.id || !key()) return null;
        let row = await kept(it);
        if (!row) {
            const cc = land(it);
            if (!cc) return null;
            if (!lowWait.has(it.id)) {
                lowWait.set(it.id, (async () => {
                    try {
                        const had = lowMem.get(it.id), g = had && had.g ? had.g : (await gids([it.id])).get(it.id);
                        return g == null ? null : await history(it.id, g, cc);
                    } finally { lowWait.delete(it.id); }
                })());
            }
            row = await lowWait.get(it.id);
        }
        return judge(row, it);
    }
    /* Many games: known ones first, the rest one by one. each(id, answer) runs for every game; alive() false stops it. */
    async function lows(items, each, alive) {
        if (!key()) return { ok: false, bad: false };
        const cc = land(items[0]), ask = [];
        await Promise.all(items.map(async (it) => { const row = await kept(it); if (row) each(it.id, judge(row, it)); else ask.push(it); }));
        if (!ask.length) return { ok: true };
        if (!cc) return { ok: false, bad: false };
        const known = await gids(ask.map((it) => it.id));
        if (!known.size) return { ok: false, bad };
        let at = 0, ok = true;
        const run = async () => {
            while (at < ask.length && (!alive || alive()) && key()) {
                const it = ask[at++], g = known.get(it.id);
                if (g == null) { ok = false; continue; }
                await room();
                const row = await history(it.id, g, cc);
                if (row) each(it.id, judge(row, it)); else ok = false;
            }
        };
        await Promise.all([run(), run(), run()]);
        return { ok, bad };
    }

    const LOC = TR ? "tr-TR" : "en-US";
    const NAMES = TR ? { USD: "Dolarla en düşük", TRY: "Lirayla en düşük", ARS: "Pesoyla en düşük" } : { USD: "Lowest in dollars", TRY: "Lowest in lira", ARS: "Lowest in pesos" };
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    function money(p, c) {
        const v = p / 100;
        if (c === "TRY") return v.toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL";
        try { return v.toLocaleString(LOC, { style: "currency", currency: c, currencyDisplay: "narrowSymbol" }); } catch (e) { return v.toFixed(2) + " " + c; }
    }
    const day = (ts, o) => new Date(ts).toLocaleDateString(TR ? "tr-TR" : "en-GB", o);
    const when = (l) => (l.ts ? day(l.ts, { day: "numeric", month: "long", year: "numeric" }) : (TR ? "Bugün" : "Today")) + (l.cut > 0 ? (TR ? ", -%" + l.cut : ", -" + l.cut + "%") : "");
    const named = (c, two) => (!two ? (TR ? "En düşük" : "Lowest") : NAMES[c] || (TR ? c + " ile en düşük" : "Lowest in " + c));
    const say = {
        tag: (v) => (TR ? "En düşük" : v.fresh ? "New lowest" : "Lowest"),
        line: (v) => (v.at ? '<span class="sd-low is-at">' + (v.fresh ? (TR ? "Yeni en düşük fiyat" : "New lowest price") : (TR ? "Şimdiye kadarki en düşük fiyat" : "Lowest price so far")) + "</span>"
            : '<span class="sd-low">' + (TR ? "En düşük " : "Lowest ") + "<b>" + esc(money(v.low.p, v.low.c)) + "</b>, " + day(v.low.ts, { month: "long", year: "numeric" }) + "</span>"),
        rows: (v) => [v.low].concat(v.old || []).map((l) => ({ name: named(l.c, !!v.old), when: when(l), price: money(l.p, l.c), old: l === v.old })),
        tip: (v) => say.rows(v).map((r) => r.name + ": " + r.price + " (" + r.when + ")").join(" · "),
    };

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

    window.sdGameData = { get, all, low, lows, say, play, lift, viewMenu };
    document.dispatchEvent(new CustomEvent("sd-gamedata"));
})();
