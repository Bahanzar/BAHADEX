/* Steam's reviews as a score out of 10, for the library. */
(function () {
    "use strict";
    if (window.sdSteamScore) return;
    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
    const KEY = "sd-rvcount-v1", OLD = 30, BATCH = 250;
    const FEWEST = [0, 500, 50, 10, 10, 10, 10, 10, 50, 500];
    const today = () => Math.floor(Date.now() / 864e5);
    const TR = /^tr/i.test((() => { try { return (O.LocalizationManager.m_rgLocalesToUse || [])[0]; } catch (e) { return ""; } })() || document.documentElement.lang || navigator.language || "");

    const num = new Map();
    const memo = new Map();
    const pick = (a, x, y) => { const v = Number(a[x]); return v > 0 ? v : Number(a[y]) || 0; };

    function of(a) {
        if (a && typeof a !== "object") { try { a = O.appStore.GetAppOverviewByAppID(Number(a)); } catch (e) { a = null; } }
        if (!a) return null;
        const p = pick(a, "review_percentage_without_bombs", "review_percentage_with_bombs");
        const s = pick(a, "review_score_without_bombs", "review_score_with_bombs");
        if (!(p > 0) || !(s > 0) || s > 9 || !window.sdRating) return null;
        const m = memo.get(a.appid);
        if (m && m.p === p && m.s === s) return m;
        const c = num.get(a.appid), n = c && c[0] > 0 ? c[0] : 0;
        const r = { p: p, s: s, n: n, est: !n, v: window.sdRating.steam(p, n || FEWEST[s]) };
        memo.set(a.appid, r);
        return r;
    }

    async function ask(ids) {
        const r = await fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=" + encodeURIComponent(JSON.stringify({
            ids: ids.map((id) => ({ appid: id })),
            context: { language: "english", country_code: "US" },
            data_request: { include_reviews: true },
        })), { credentials: "omit", signal: AbortSignal.timeout(20000) });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const j = await r.json(), list = j && j.response && j.response.store_items;
        if (!Array.isArray(list)) throw new Error("no items");
        const got = new Map(), day = today();
        list.forEach((x) => { const v = x.reviews && x.reviews.summary_filtered; got.set(x.appid, v ? Number(v.review_count) || -1 : -1); });
        ids.forEach((id) => {
            const old = num.get(id), n = got.get(id) || -1;
            num.set(id, [n < 0 && old && old[0] > 0 ? old[0] : n, day]);
            again.delete(id);
            memo.delete(id);
        });
    }
    function save() {
        const d = {};
        num.forEach((v, k) => { d[k] = v; });
        try { CS().setItem(KEY, JSON.stringify(d)); } catch (e) {}
    }
    const tell = () => document.dispatchEvent(new CustomEvent("sd-steam-score"));
    /* Asked for once more by hand. */
    const again = new Set();
    const stale = (id) => { const c = num.get(id); return !c || again.has(id) || today() - c[1] > OLD; };

    const one = new Map();
    function need(id) {
        id = Number(id);
        if (!(id > 0) || id >= 0x80000000) return Promise.resolve();
        if (one.has(id)) return one.get(id);
        const p = ready.then(() => (stale(id) ? ask([id]).then(save) : null)).catch(() => {}).finally(() => one.delete(id));
        one.set(id, p);
        return p;
    }

    const report = (state, a, b) => { if (window.sdJobs) window.sdJobs.set("scores", state, a, b); };
    let busy = false, failed = 0;
    async function sweep() {
        if (busy || document.hidden) return;
        const todo = [];
        try {
            O.appStore.m_mapApps.forEach((a) => {
                if (a && a.appid > 0 && a.appid < 0x80000000 && pick(a, "review_percentage_without_bombs", "review_percentage_with_bombs") > 0 && stale(a.appid)) todo.push(a.appid);
            });
        } catch (e) { return; }
        if (!todo.length) { report("ok"); return; }
        busy = true;
        const free = window.sdJobs ? await window.sdJobs.turn("scores") : () => {};
        try {
            for (let i = 0; i < todo.length; i += BATCH) {
                report("run", i, todo.length);
                await ask(todo.slice(i, i + BATCH));
                failed = 0;
                await new Promise((r) => setTimeout(r, 250));
            }
            report("ok");
        } catch (e) { failed++; report("bad"); }
        free();
        busy = false;
        save();
        tell();
    }

    const BANDS = [[9, TR ? "9 ve üstü" : "9 and Up"], [8, "8 – 9"], [7, "7 – 8"], [6, "6 – 7"], [5, "5 – 6"], [0, TR ? "5'in altı" : "Below 5"]];
    const CODE = 100;
    const patched = new Set();
    function names() {
        try {
            const m = O.LocalizationManager.m_mapTokens;
            BANDS.forEach((b) => { if (m.get("SteamReviewScore_" + (CODE + b[0])) !== b[1]) m.set("SteamReviewScore_" + (CODE + b[0]), b[1]); });
            return true;
        } catch (e) { return false; }
    }
    function patch(a) {
        let p = Object.getPrototypeOf(a);
        while (p && p !== Object.prototype && !Object.prototype.hasOwnProperty.call(p, "review_score")) p = Object.getPrototypeOf(p);
        if (!p || p === Object.prototype || patched.has(p)) return;
        const kept = p.__sdReviewOwn || { s: Object.getOwnPropertyDescriptor(p, "review_score"), p: Object.getOwnPropertyDescriptor(p, "review_percentage") };
        if (!kept.s || !kept.p || !kept.s.get || !kept.p.get || !kept.s.configurable || !kept.p.configurable) return;
        Object.defineProperty(p, "__sdReviewOwn", { value: kept, configurable: true });
        Object.defineProperty(p, "review_score", { configurable: true, enumerable: kept.s.enumerable, get() {
            const r = of(this);
            if (!r) return kept.s.get.call(this);
            const t = Math.floor(Math.round(r.v) / 10);
            return CODE + (t >= 9 ? 9 : t >= 5 ? t : 0);
        } });
        Object.defineProperty(p, "review_percentage", { configurable: true, enumerable: kept.p.enumerable, get() {
            const r = of(this);
            return r ? r.v : kept.p.get.call(this);
        } });
        patched.add(p);
    }
    function unpatch() {
        patched.forEach((p) => {
            try {
                const k = p.__sdReviewOwn;
                Object.defineProperty(p, "review_score", k.s);
                Object.defineProperty(p, "review_percentage", k.p);
                delete p.__sdReviewOwn;
            } catch (e) {}
        });
        patched.clear();
    }
    function sorts() {
        if (!window.sdRating || !names()) return;
        try { let last = null; O.appStore.m_mapApps.forEach((a) => { const c = a && Object.getPrototypeOf(a); if (c && c !== last) { last = c; patch(a); } }); } catch (e) {}
    }
    window.addEventListener("pagehide", unpatch);

    const ready = CS().ready.then(() => {
        try {
            const d = JSON.parse(CS().getItem(KEY) || "{}") || {};
            Object.keys(d).forEach((k) => { if (Array.isArray(d[k])) num.set(Number(k), d[k]); });
        } catch (e) {}
        memo.clear();
    });
    window.sdSteamScore = { of: of, need: need };
    (window.sdJobsWith = window.sdJobsWith || []).push((J) => {
        J.retry("scores", sweep);
        J.source("scores", { when: () => { let d = 0; num.forEach((v) => { if (v[1] > d) d = v[1]; }); return { day: d }; }, all: async () => {
            while (busy) await new Promise((r) => setTimeout(r, 500));
            num.forEach((v, id) => again.add(id));
            await sweep();
        } });
    });
    let tries = 0;
    (function start() {
        let n = 0;
        try { n = O.appStore.m_mapApps.size; } catch (e) { n = 0; }
        if (!n || !window.sdRating) { if (tries++ < 240) setTimeout(start, 500); return; }
        ready.then(() => {
            sorts();
            tell();
            setTimeout(sweep, 6000);
            let wait = 0;
            setInterval(() => {
                if (document.hidden) return;
                sorts();
                if (wait > 0) { wait--; return; }
                wait = Math.min(12, failed * 2);
                sweep();
            }, 300000);
        });
    })();
})();
