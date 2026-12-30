/* Fills in release dates the library does not have. */
(function () {
    "use strict";
    if (window.__sdReleaseDates) return;
    window.__sdReleaseDates = true;

    const KEY = "sd-reldates-v1";
    const RETRY = 30 * 86400 * 1000;
    const BATCH = 100;

    function O() { try { return window.opener || window; } catch (e) { return window; } }
    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, removeItem: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
    function lsGet() {
        try {
            const v = JSON.parse(CS().getItem(KEY) || "null");
            return v && typeof v === "object" && !Array.isArray(v) ? v : { d: {}, at: {} };
        } catch (e) { return { d: {}, at: {} }; }
    }
    function lsSet(v) { try { CS().setItem(KEY, JSON.stringify(v)); } catch (e) {} }
    const store = lsGet();
    if (!store.d || typeof store.d !== "object" || Array.isArray(store.d)) store.d = {};
    if (!store.at || typeof store.at !== "object" || Array.isArray(store.at)) store.at = {};

    function games() {
        try {
            const m = O().appStore && O().appStore.m_mapApps;
            if (!m || typeof m.forEach !== "function") return [];
            const out = [];
            m.forEach(function (a) { if (a && a.visible_in_game_list) out.push(a); });
            return out;
        } catch (e) { return []; }
    }
    function noDate(a) {
        return a && a.appid && a.appid > 0 && a.appid < 0x80000000 && a.app_type !== 1073741824 &&
            !(Number(a.rt_original_release_date) > 0) && !(Number(a.rt_steam_release_date) > 0);
    }

    let applied = 0;
    function apply(list) {
        let n = 0;
        (list || games()).forEach(function (a) {
            if (!noDate(a)) return;
            const t = Number(store.d[a.appid]) || 0;
            if (!(t > 0)) return;
            try {
                a.rt_steam_release_date = t;
                if ("__cachedReleaseYearString" in a) a.__cachedReleaseYearString = undefined;
                n++;
            } catch (e) {}
        });
        applied += n;
        return n;
    }

    async function ask(ids) {
        const u = "https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=" + encodeURIComponent(JSON.stringify({
            ids: ids.map(function (id) { return { appid: id }; }),
            context: { language: "english", country_code: "US" },
            data_request: { include_release: true },
        }));
        const opts = { credentials: "omit" };
        if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) opts.signal = AbortSignal.timeout(20000);
        const r = await fetch(u, opts);
        if (!r.ok) throw new Error("HTTP " + r.status);
        const j = await r.json();
        const out = {};
        ((j && j.response && j.response.store_items) || []).forEach(function (s) {
            const rel = s.release || {};
            out[s.appid] = Number(rel.original_release_date) || Number(rel.steam_release_date) || 0;
        });
        return out;
    }

    let busy = false;
    async function lookUp() {
        if (busy) return;
        busy = true;
        try {
            const now = Date.now();
            const todo = games().filter(function (a) {
                if (!noDate(a)) return false;
                if (!(a.appid in store.d)) return true;
                return !(store.d[a.appid] > 0) && now - (store.at[a.appid] || 0) > RETRY;
            }).map(function (a) { return a.appid; });
            for (let i = 0; i < todo.length; i += BATCH) {
                const ids = todo.slice(i, i + BATCH);
                let got = null;
                try { got = await ask(ids); } catch (e) { got = null; }
                if (!got) continue;
                ids.forEach(function (id) { store.d[id] = got[id] || 0; store.at[id] = now; });
                lsSet(store);
            }
        } finally { busy = false; }
        apply();
    }

    let tries = 0;
    CS().ready.then(function () {
        const s = lsGet();
        ["d", "at"].forEach(function (m) {
            const src = s[m] && typeof s[m] === "object" && !Array.isArray(s[m]) ? s[m] : {};
            Object.keys(src).forEach(function (k) { if (!(k in store[m])) store[m][k] = src[k]; });
        });
        start();
    });
    function start() {
        const list = games();
        if (!list.length) { if (tries++ < 120) setTimeout(start, 1000); return; }
        apply(list);
        setTimeout(lookUp, 5000);
        setInterval(function () { if (!document.hidden) apply(); }, 60000);
    }

    window.__sdReleaseDatesInfo = function () {
        const d = store.d;
        const kept = Object.keys(d).filter(function (k) { return d[k] > 0; }).length;
        return { asked: Object.keys(d).length, withDate: kept, applied: applied, missing: games().filter(noDate).length };
    };
})();
