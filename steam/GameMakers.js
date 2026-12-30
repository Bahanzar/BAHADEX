/* Who made each game in the library, who published it and which series it belongs to, for the search box. */
(function () {
    "use strict";
    if (window.__sdMakers) return;
    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
    const KEY = "sd-makers-v1", BATCH = 250, OLD = 90, OLD_EMPTY = 30;
    const today = () => Math.floor(Date.now() / 864e5);

    /* Names are kept once; a game is [day, developers, publishers, series], each a list of places in that list. */
    let names = [], place = new Map();
    const of = new Map();
    let version = 0;
    const deco = document.createElement("textarea");
    function nameId(t) {
        t = String(t || "").trim();
        if (t.indexOf("&") >= 0) { deco.innerHTML = t; t = deco.value; }
        if (!t) return -1;
        if (!place.has(t)) { place.set(t, names.length); names.push(t); }
        return place.get(t);
    }
    const ids = (list) => (Array.isArray(list) ? list : []).map((x) => nameId(x && x.name)).filter((i, n, l) => i >= 0 && l.indexOf(i) === n);

    async function ask(todo) {
        const r = await fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=" + encodeURIComponent(JSON.stringify({
            ids: todo.map((id) => ({ appid: id })),
            context: { language: "english", country_code: "US" },
            data_request: { include_basic_info: true },
        })), { credentials: "omit", signal: AbortSignal.timeout(20000) });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const j = await r.json(), items = j && j.response && j.response.store_items;
        if (!Array.isArray(items)) throw new Error("no items");
        const got = new Map(), day = today();
        items.forEach((x) => { if (x && x.basic_info) got.set(x.appid, x.basic_info); });
        todo.forEach((id) => {
            const b = got.get(id), old = of.get(id);
            again.delete(id);
            of.set(id, b ? [day, ids(b.developers), ids(b.publishers), ids(b.franchises)] : old ? [day].concat(old.slice(1)) : [day, [], [], []]);
        });
        version++;
    }
    function save() {
        const g = {};
        of.forEach((v, k) => { g[k] = v; });
        try { CS().setItem(KEY, JSON.stringify({ n: names, g: g })); } catch (e) {}
    }
    /* Asked for once more by hand. */
    const again = new Set();
    const stale = (id) => { const c = of.get(id); return !c || again.has(id) || today() - c[0] > (c[1].length || c[2].length ? OLD : OLD_EMPTY); };

    const report = (state, a, b) => { if (window.sdJobs) window.sdJobs.set("makers", state, a, b); };
    let busy = false, failed = 0;
    async function sweep() {
        if (busy) return;
        const todo = [];
        try {
            (window.__sdNav ? window.__sdNav.games() : []).forEach((a) => { if (a.appid > 0 && a.appid < 0x80000000 && stale(a.appid)) todo.push(a); });
        } catch (e) { return; }
        if (!todo.length) { report("ok"); return; }
        todo.sort((x, y) => (y.rt_last_time_played || 0) - (x.rt_last_time_played || 0));
        busy = true;
        const free = window.sdJobs ? await window.sdJobs.turn("makers") : () => {};
        try {
            for (let i = 0; i < todo.length; i += BATCH) {
                report("run", i, todo.length);
                await ask(todo.slice(i, i + BATCH).map((a) => a.appid));
                failed = 0;
                await new Promise((r) => setTimeout(r, 400));
            }
            report("ok");
        } catch (e) { failed++; report("bad"); }
        free();
        busy = false;
        save();
    }

    /* Every name with its games among the given ones. A series name the user wrote for a game comes before Steam's. */
    function list(games) {
        const out = new Map();
        const put = (kind, name, a) => {
            const k = (kind === "series" ? "s" : "m") + name.toLowerCase();
            let m = out.get(k);
            if (!m) out.set(k, m = { name: name, kinds: new Set(), apps: new Set() });
            m.kinds.add(kind);
            m.apps.add(a);
        };
        games.forEach((a) => {
            const v = of.get(a.appid);
            let own = "";
            try { own = String((O.__sdOverride && (O.__sdOverride(a.appid) || {}).f) || "").trim(); } catch (e) {}
            if (own && own !== "-") put("series", own, a);
            if (!v) return;
            if (!own) v[3].forEach((i) => put("series", names[i], a));
            v[1].forEach((i) => put("dev", names[i], a));
            v[2].forEach((i) => put("pub", names[i], a));
        });
        return Array.from(out.values());
    }

    const ready = CS().ready.then(() => {
        try {
            const d = JSON.parse(CS().getItem(KEY) || "null");
            if (!d || !Array.isArray(d.n) || !d.g) return;
            names = d.n.map(String);
            place = new Map(names.map((n, i) => [n, i]));
            const good = (l) => Array.isArray(l) && l.every((i) => i >= 0 && i < names.length);
            Object.keys(d.g).forEach((k) => { const v = d.g[k]; if (Array.isArray(v) && good(v[1]) && good(v[2]) && good(v[3])) of.set(Number(k), v); });
            version++;
        } catch (e) {}
    });
    (window.sdJobsWith = window.sdJobsWith || []).push((J) => {
        J.retry("makers", sweep);
        J.source("makers", { when: () => { let d = 0; of.forEach((v) => { if (v[0] > d) d = v[0]; }); return { day: d }; }, all: async () => {
            while (busy) await new Promise((r) => setTimeout(r, 500));
            of.forEach((v, id) => again.add(id));
            await sweep();
        } });
    });
    window.__sdMakers = { list: list, get version() { return version; }, get size() { return of.size; }, get busy() { return busy; } };
    let tries = 0;
    (function start() {
        let n = 0;
        try { n = O.appStore.m_mapApps.size; } catch (e) { n = 0; }
        if (!n) { if (tries++ < 240) setTimeout(start, 500); return; }
        ready.then(() => {
            setTimeout(sweep, 12000);
            let wait = 0;
            setInterval(() => {
                if (document.hidden) return;
                if (wait > 0) { wait--; return; }
                wait = Math.min(12, failed * 2);
                sweep();
            }, 300000);
        });
    })();
})();
