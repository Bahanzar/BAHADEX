/* Counts playtime for non-Steam games, on this computer only. Steam's own games are never touched. */
(function () {
    "use strict";
    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    if (O.__sdPlay) { window.__sdPlay = O.__sdPlay; return; }

    /* Runs in Steam's background page, so it keeps counting while the main window is closed. */
    function core() {
        "use strict";
        if (window.__sdPlay) return;
        const DB = "sd-play", STORE = "kv", KEY = "games", LS = "sd-play-v1";
        const SHORTCUT = 1073741824, ID_MIN = 2147483648;
        const CHECK = 30000, GAP = 150000;
        const MAX_BASE = 6000000;
        let games = {}, db = null, loaded = false, dirty = false, savedAt = 0;
        const running = new Map();

        const dayOf = (t) => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
        const overview = (id) => { try { return appStore.m_mapApps.get(Number(id)) || null; } catch (e) { return null; } };
        const isShortcut = (o) => !!o && o.app_type === SHORTCUT && o.appid >= ID_MIN;
        const steamName = (o) => String((o.__sdOrig && o.__sdOrig.n) || o.display_name || "");
        const entry = (id, o) => games[id] || (games[id] = { n: o ? steamName(o) : "", b: 0, c: 0, d: {} });

        function clean(src) {
            const out = {};
            if (!src || typeof src !== "object" || Array.isArray(src)) return out;
            Object.keys(src).forEach((id) => {
                const g = src[id];
                if (!/^\d{10}$/.test(id) || Number(id) < ID_MIN || !g || typeof g !== "object") return;
                const d = {};
                Object.keys(g.d && typeof g.d === "object" ? g.d : {}).forEach((k) => {
                    const s = Math.floor(Number(g.d[k]));
                    if (/^\d{4}-\d\d-\d\d$/.test(k) && s > 0 && s <= 90000) d[k] = s;
                });
                out[id] = { n: String(g.n || "").slice(0, 300), b: Math.max(0, Math.min(MAX_BASE, Math.round(Number(g.b) || 0))), c: Math.max(0, Math.floor(Number(g.c) || 0)), d: d };
            });
            return out;
        }
        function seconds(g, since) { let s = 0; for (const k in g.d) if (!since || k >= since) s += g.d[k]; return s; }
        function counted(id) { const g = games[id]; return g ? Math.floor(seconds(g) / 60) : 0; }
        function total(id) { const g = games[id]; return g ? g.b + counted(id) : 0; }
        function recent(id) { const g = games[id]; return g ? Math.floor(seconds(g, dayOf(Date.now() - 13 * 864e5)) / 60) : 0; }

        function save() {
            dirty = false;
            savedAt = Date.now();
            const v = JSON.stringify(games);
            if (!db) { try { localStorage.setItem(LS, v); } catch (e) { dirty = true; } return; }
            try {
                const tx = db.transaction(STORE, "readwrite");
                tx.objectStore(STORE).put(v, KEY);
                tx.onerror = tx.onabort = () => { dirty = true; };
            } catch (e) { dirty = true; }
        }

        function show(id, redraw) {
            const o = overview(id);
            if (!isShortcut(o)) return;
            const all = total(id), two = recent(id);
            if (o.minutes_playtime_forever === all && o.minutes_playtime_last_two_weeks === two) return;
            if (!redraw) { o.minutes_playtime_forever = all; o.minutes_playtime_last_two_weeks = two; return; }
            const c = Object.assign(Object.create(Object.getPrototypeOf(o)), o);
            c.minutes_playtime_forever = all;
            c.minutes_playtime_last_two_weeks = two;
            try { appStore.m_mapApps.set(o.appid, c); } catch (e) {}
        }
        /* Steam reads a changed game anew, without hours for a shortcut: filled in here before a page sees it. */
        let filled = false;
        function fill() {
            if (filled) return;
            try {
                let p = appStore.m_mapApps.values().next().value;
                while (p && !Object.prototype.hasOwnProperty.call(p, "InitFromProto")) p = Object.getPrototypeOf(p);
                if (!p || p === Object.prototype) return;
                const fn = p.InitFromProto;
                const own = function () {
                    const r = fn.apply(this, arguments);
                    try {
                        if (loaded && games[this.appid] && isShortcut(this)) {
                            this.minutes_playtime_forever = total(this.appid);
                            this.minutes_playtime_last_two_weeks = recent(this.appid);
                        }
                    } catch (e) {}
                    return r;
                };
                Object.assign(own, fn);
                p.InitFromProto = own;
                filled = true;
            } catch (e) {}
        }
        function showAll() { if (loaded) Object.keys(games).forEach((id) => show(id, true)); }

        /* Steam gives a shortcut a new number when its name or file changes; its record moves along. */
        function adopt(id, o) {
            if (games[id]) return;
            const name = steamName(o);
            const lost = name ? Object.keys(games).filter((k) => games[k].n === name && !overview(k)) : [];
            if (lost.length !== 1) return;
            games[id] = games[lost[0]];
            delete games[lost[0]];
            dirty = true;
        }
        function adoptAll() {
            try {
                if (!appStore.m_bIsInitialized || !Object.keys(games).some((k) => !overview(k))) return;
                appStore.m_mapApps.forEach((o) => { if (isShortcut(o)) adopt(o.appid, o); });
            } catch (e) {}
            if (dirty) save();
        }

        function check() {
            if (!loaded) return;
            let ids = [];
            try { ids = Array.from(SteamUIStore.RunningApps).filter(isShortcut).map((o) => o.appid); } catch (e) { ids = []; }
            const now = Date.now();
            let ended = false;
            running.forEach((last, id) => {
                const dt = now - last, g = entry(id, overview(id));
                if (dt > 0 && dt <= GAP) {
                    const k = dayOf(now);
                    g.d[k] = (g.d[k] || 0) + dt / 1000;
                    dirty = true;
                }
                running.set(id, now);
                if (ids.indexOf(id) < 0) {
                    running.delete(id);
                    for (const k in g.d) g.d[k] = Math.round(g.d[k]);
                    ended = true;
                }
                show(id, ended);
            });
            ids.forEach((id) => {
                if (running.has(id)) return;
                const o = overview(id);
                adopt(id, o);
                const g = entry(id, o);
                g.n = steamName(o) || g.n;
                g.c++;
                dirty = true;
                running.set(id, now);
            });
            if (dirty && (ended || now - savedAt >= 55000)) save();
        }

        function load() {
            return new Promise((res) => {
                const fallback = () => { db = null; try { res(JSON.parse(localStorage.getItem(LS) || "{}")); } catch (e) { res({}); } };
                let rq;
                try { rq = indexedDB.open(DB, 1); } catch (e) { fallback(); return; }
                rq.onupgradeneeded = () => { try { rq.result.createObjectStore(STORE); } catch (e) {} };
                rq.onerror = rq.onblocked = fallback;
                rq.onsuccess = () => {
                    db = rq.result;
                    db.onversionchange = () => { try { db.close(); } catch (e) {} db = null; games = {}; running.clear(); setTimeout(() => load(), 3000); };
                    try {
                        const q = db.transaction(STORE, "readonly").objectStore(STORE).get(KEY);
                        q.onsuccess = () => { try { res(JSON.parse(q.result || "{}")); } catch (e) { res({}); } };
                        q.onerror = fallback;
                    } catch (e) { fallback(); }
                };
            });
        }

        const ready = load().then((v) => {
            games = clean(v);
            loaded = true;
            adoptAll();
            showAll();
            fill();
            check();
        });
        try { SteamClient.GameSessions.RegisterForAppLifetimeNotifications(() => { check(); setTimeout(check, 1500); }); } catch (e) {}
        try { SteamClient.Apps.RegisterForAppOverviewChanges(() => { if (loaded) { fill(); adoptAll(); showAll(); } }); } catch (e) {}
        setInterval(check, CHECK);

        window.__sdPlay = {
            ready: ready,
            isShortcut: (id) => isShortcut(overview(id)),
            base: (id) => (games[id] ? games[id].b : 0),
            counted: counted,
            total: total,
            games: () => Object.keys(games).filter((id) => total(id) > 0).length,
            setBase(id, minutes) {
                const o = overview(id);
                if (!loaded || !isShortcut(o)) return false;
                entry(id, o).b = Math.max(0, Math.min(MAX_BASE, Math.round(Number(minutes) || 0)));
                if (!games[id].b && !games[id].c) delete games[id];
                save();
                show(id, true);
                return true;
            },
            dump: () => JSON.stringify(clean(games)),
            /* A backup never lowers what was counted here since. */
            restore(text) {
                let src;
                try { src = clean(JSON.parse(text)); } catch (e) { return false; }
                if (!loaded) return false;
                Object.keys(src).forEach((id) => {
                    const a = games[id], b = src[id];
                    if (!a) { games[id] = b; return; }
                    a.b = b.b;
                    a.c = Math.max(a.c, b.c);
                    a.n = a.n || b.n;
                    for (const k in b.d) a.d[k] = Math.max(a.d[k] || 0, b.d[k]);
                });
                adoptAll();
                save();
                showAll();
                return true;
            },
            clear() {
                const ids = Object.keys(games);
                games = {};
                save();
                ids.forEach((id) => show(id, true));
            },
        };
    }

    try {
        const s = O.document.createElement("script");
        s.textContent = "(" + core.toString() + ")();";
        (O.document.head || O.document.documentElement).appendChild(s);
        s.remove();
        window.__sdPlay = O.__sdPlay;
    } catch (e) {}
})();
