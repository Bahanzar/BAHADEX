/* "Not in Store": your games that left the store. */
(function () {
    "use strict";
    if (window.__sdDelistedUI) return;
    window.__sdDelistedUI = true;

    const O = (() => { try { return window.opener || null; } catch (e) { return null; } })();
    if (!O) return;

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
    const L = TR ? {
        title: "Mağazada Olmayanlar",
        all: "Tümü", removed: "Mağazadan Kaldırıldı", nosale: "Satışa Kapalı", region: "Bölge Kilitli",
        tipAll: "Mağazada satılmayan tüm oyunların",
        tipRemoved: "Mağaza sayfası artık olmayan oyunlar",
        tipNosale: "Sayfası duran ama satın alınamayan oyunlar",
        tipRegion: "Bulunduğun ülkede satılmayan oyunlar",
        last: "Son kontrol: ", never: "Henüz kontrol edilmedi", scanning: "Kontrol ediliyor… ",
        wait: "Steam bekletiyor, birazdan sürecek… ", again: "Yeniden kontrol et",
        failed: "Kontrol yarım kaldı; Steam açılışında sürecek",
    } : {
        title: "Not in Store",
        all: "All", removed: "Removed from Store", nosale: "Not for Sale", region: "Region Locked",
        tipAll: "All your games the store no longer sells",
        tipRemoved: "Games whose store page is gone",
        tipNosale: "Store page still there, but nothing to buy",
        tipRegion: "Not sold in your country",
        last: "Last checked: ", never: "Not checked yet", scanning: "Checking… ",
        wait: "Steam asked to slow down, continuing soon… ", again: "Check again",
        failed: "Check unfinished; it continues when Steam starts",
    };
    const ID = "sd-delisted";
    const ROUTE = "/library/collection/" + ID;

    const ENGINE = String.raw`
        if (window.__sdDelisted) { window.__sdDelisted.SetTitle(TITLE); return window.__sdDelisted; }
        const KEY = "BAHADEX.delisted.v1";
        const BATCH = 250, GAP = 3000, BACKOFF = 60000, START = 30000, WEEK = 7 * 864e5, TRIES = 5;
        const OK = 1;
        const C = { removed: 1, nosale: 2, region: 3 };
        const OPTS = { include_all_purchase_options: true, include_release: true, include_basic_info: true };

        const E = {
            codes: {}, last: 0, cc: "", filter: "all",
            scanning: false, waiting: false, done: 0, total: 0, failed: false,
            coll: null,
        };
        const curCC = () => { try { return (/[?&]COUNTRY=([A-Z]{2})/i.exec(location.search) || [])[1] || ""; } catch (e) { return ""; } };

        let idb = null;
        function openDb() {
            return new Promise((res) => {
                let rq;
                try { rq = indexedDB.open("sd-cache", 1); } catch (e) { res(null); return; }
                rq.onupgradeneeded = () => { try { if (!rq.result.objectStoreNames.contains("kv")) rq.result.createObjectStore("kv"); } catch (e) {} };
                rq.onerror = rq.onblocked = () => res(null);
                rq.onsuccess = () => { const d = rq.result; d.onversionchange = () => { try { d.close(); } catch (e) {} }; res(d); };
            });
        }
        function idbGet() {
            return new Promise((res) => {
                try {
                    const q = idb.transaction("kv", "readonly").objectStore("kv").get(KEY);
                    q.onsuccess = () => res(q.result == null ? null : q.result);
                    q.onerror = () => res(null);
                } catch (e) { res(null); }
            });
        }
        function use(text) {
            const cc = curCC();
            try {
                const v = JSON.parse(text || "null");
                if (v && v.c && typeof v.c === "object" && (!v.cc || !cc || v.cc === cc)) {
                    E.codes = v.c; E.last = +v.t || 0; E.cc = v.cc || cc;
                    return;
                }
            } catch (e) {}
            E.cc = cc;
        }
        async function load() {
            let ls = null;
            try { ls = localStorage.getItem(KEY); } catch (e) {}
            idb = await openDb();
            let text = idb ? await idbGet() : null;
            if (text == null) text = ls;
            use(text);
            if (idb && ls != null) save();
        }
        function save() {
            const text = JSON.stringify({ t: E.last, cc: E.cc || curCC(), c: E.codes });
            if (!idb) { try { localStorage.setItem(KEY, text); } catch (e) {} return; }
            try {
                const tx = idb.transaction("kv", "readwrite");
                tx.objectStore("kv").put(text, KEY);
                tx.oncomplete = () => { try { localStorage.removeItem(KEY); } catch (e) {} };
            } catch (e) { try { localStorage.setItem(KEY, text); } catch (x) {} }
        }

        function owned() {
            try {
                return appStore.allApps.filter((a) => a && a.app_type === 1 && a.appid < 2147483648 &&
                    typeof a.BIsOwned === "function" && a.BIsOwned()).map((a) => a.appid);
            } catch (e) { return []; }
        }

        function classify(id) {
            const S = StoreItemCache;
            if (S.BIsAppUnavailableDueToCountryRestriction(id)) return 3;
            if (S.BIsAppMissing(id)) return 1;
            const it = S.GetApp(id);
            if (!it) return null;
            if (!it.BIsVisible()) return 1;
            if (it.BIsFree() || it.BIsComingSoon()) return 4;
            return it.GetAllPurchaseOptions().length ? 0 : 2;
        }

        function ids(key, mine) {
            mine = mine || new Set(owned());
            const out = [];
            for (const k in E.codes) {
                const c = E.codes[k], id = +k;
                if (!mine.has(id)) continue;
                if (key === "all" ? (c === 1 || c === 2 || c === 3) : c === C[key]) out.push(id);
            }
            return out;
        }
        E.Counts = function () {
            const r = {}, mine = new Set(owned());
            for (const k of ["all", "removed", "nosale", "region"]) r[k] = ids(k, mine).length;
            return r;
        };
        function fill() {
            if (E.list) E.list.SetApps(ids(E.filter));
        }
        E.SetFilter = function (k) {
            E.filter = k === "removed" || k === "nosale" || k === "region" ? k : "all";
            fill();
        };
        E.SetTitle = function (t) { if (t) E.title = t; };

        function makeColl() {
            const tmp = collectionStore.NewUnsavedCollection("", undefined, []);
            const Plain = Object.getPrototypeOf(Object.getPrototypeOf(tmp)).constructor;
            const list = E.list = new Plain(ID, TITLE);
            E.title = TITLE;
            const face = Object.create(Plain.prototype);
            const get = (fn) => ({ get: fn, configurable: true, enumerable: true });
            Object.defineProperties(face, {
                id: get(() => ID),
                displayName: get(() => E.title),
                apps: get(() => list.apps),
                allApps: get(() => list.allApps),
                visibleApps: get(() => list.allApps),
            });
            face.GetAppCountWithToolsFilter = function () { return list.allApps.length; };
            face.ClearAppCounts = function () {};
            face.SetApps = function (a) { list.SetApps(a); };
            face.UpdateApps = function () {};
            E.coll = face;
            fill();
        }
        function hookLookup() {
            const m = collectionStore.collectionsFromStorage;
            if (!m || typeof m.get !== "function") return false;
            if (m.__sdDelisted) return true;
            const get = m.get;
            m.get = function (k) { return k === ID && window.__sdDelisted ? window.__sdDelisted.coll : get.apply(this, arguments); };
            m.__sdDelisted = true;
            return true;
        }

        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
        async function ask(batch) {
            const S = StoreItemCache, gone = S.m_setUnavailableApps;
            const before = batch.filter((id) => gone.has(id));
            batch.forEach((id) => gone.delete(id));
            let r;
            try { r = await S.QueueMultipleAppRequests(batch, OPTS); } catch (e) { r = -1; }
            if (r === OK) return true;
            batch.forEach((id) => gone.delete(id));
            before.forEach((id) => gone.add(id));
            return false;
        }
        E.Scan = async function (all) {
            await E.loaded;
            if (E.scanning) return;
            const list = owned();
            const todo = all && E.last ? list : list.filter((id) => !(id in E.codes));
            if (!todo.length) { if (all) { E.last = Date.now(); save(); } return; }
            E.scanning = true; E.failed = false; E.done = 0; E.total = todo.length;
            try {
                for (let i = 0; i < todo.length; i += BATCH) {
                    const batch = todo.slice(i, i + BATCH);
                    let ok = false;
                    for (let t = 0; t < TRIES && !ok; t++) {
                        if (t) { E.waiting = true; await sleep(BACKOFF); E.waiting = false; }
                        ok = await ask(batch);
                    }
                    if (!ok) { E.failed = true; break; }
                    for (const id of batch) { const c = classify(id); if (c != null) E.codes[id] = c; }
                    E.done = Math.min(todo.length, i + BATCH);
                    save();
                    fill();
                    if (E.done < todo.length) await sleep(GAP);
                }
                if (!E.failed && (all || !E.last)) { E.last = Date.now(); save(); }
            } finally { E.scanning = false; E.waiting = false; fill(); }
        };

        E.loaded = load().catch(() => {}).then(() => fill());
        makeColl();
        window.__sdDelisted = E;
        (function refill(n) { if (owned().length) fill(); else if (n < 60) setTimeout(() => refill(n + 1), 2000); })(0);
        (function hook(n) { if (!hookLookup() && n < 60) setTimeout(() => hook(n + 1), 1000); })(0);
        setTimeout(() => { E.Scan(!E.last || Date.now() - E.last > WEEK).catch(() => {}); }, START);
        return E;
    `;

    let engine = null;
    function getEngine() {
        if (engine) return engine;
        try {
            if (!O.collectionStore || !O.appStore || !O.StoreItemCache) return null;
            engine = new O.Function("ID", "TITLE", ENGINE)(ID, L.title);
        } catch (e) { engine = null; }
        return engine;
    }

    const CHIPS = [
        { key: "all", label: L.all, tip: L.tipAll },
        { key: "removed", label: L.removed, tip: L.tipRemoved },
        { key: "nosale", label: L.nosale, tip: L.tipNosale },
        { key: "region", label: L.region, tip: L.tipRegion },
    ];
    const fmt = (n) => n.toLocaleString(TR ? "tr-TR" : "en-US");
    let bar = null, ref = null;

    function build() {
        bar = document.createElement("div");
        bar.className = "sd-dl";
        const chips = document.createElement("div");
        chips.className = "sd-dl-chips";
        chips.setAttribute("role", "group");
        CHIPS.forEach(function (c) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "sd-dl-chip";
            b.setAttribute("data-k", c.key);
            b.title = c.tip;
            const name = document.createElement("span");
            name.textContent = c.label;
            const n = document.createElement("b");
            n.textContent = "–";
            b.append(name, n);
            b.addEventListener("click", function (e) {
                e.preventDefault();
                e.stopPropagation();
                const en = getEngine();
                if (!en || b.disabled) return;
                en.SetFilter(c.key);
                paint();
            });
            chips.append(b);
        });
        ref = document.createElement("div");
        ref.className = "sd-refresh";
        const status = document.createElement("span");
        status.className = "sd-refresh-status";
        const again = document.createElement("button");
        again.type = "button";
        again.className = "sd-refresh-btn";
        again.title = L.again;
        again.setAttribute("aria-label", L.again);
        again.addEventListener("click", function (e) {
            e.preventDefault();
            e.stopPropagation();
            const en = getEngine();
            if (en && !en.scanning) { en.Scan(true).catch(() => {}); paint(); }
        });
        bar.append(chips);
        ref.append(status, again);
    }

    function when(t) {
        try {
            return new Date(t).toLocaleString(TR ? "tr-TR" : "en-US", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
        } catch (e) { return ""; }
    }

    function paint() {
        const en = getEngine();
        if (!bar || !en) return;
        let c = null;
        try { c = en.Counts(); } catch (e) { c = null; }
        bar.querySelectorAll(".sd-dl-chip").forEach(function (b) {
            const k = b.getAttribute("data-k");
            const n = c ? c[k] : null;
            const txt = n == null ? "–" : fmt(n);
            const nEl = b.querySelector("b");
            if (nEl.textContent !== txt) nEl.textContent = txt;
            const on = en.filter === k;
            const off = n === 0 && !on && k !== "all";
            if (b.disabled !== off) b.disabled = off;
            b.classList.toggle("is-on", on);
            b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        let s;
        if (en.scanning) {
            const pct = en.total ? Math.floor((en.done / en.total) * 100) : 0;
            s = (en.waiting ? L.wait : L.scanning) + pct + "%";
        } else if (en.failed) s = L.failed;
        else s = en.last ? L.last + when(en.last) : L.never;
        const st = ref.querySelector(".sd-refresh-status");
        if (st.textContent !== s) st.textContent = s;
        const again = ref.querySelector(".sd-refresh-btn");
        if (again.disabled !== !!en.scanning) again.disabled = !!en.scanning;
        const tip = s ? (s + " · " + L.again) : L.again;
        if (again.title !== tip) again.title = tip;
        ref.classList.toggle("is-busy", !!en.scanning);
    }

    function path() {
        try { return O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || ""; } catch (e) { return ""; }
    }

    let wasHere = false;
    function place() {
        const here = path() === ROUTE;
        if (here && !wasHere) { const en = getEngine(); try { if (en) en.SetFilter(en.filter); } catch (e) {} }
        wasHere = here;
        if (!here) {
            if (bar && bar.isConnected) bar.remove();
            if (ref && ref.isConnected) ref.remove();
            return false;
        }
        const slot = document.querySelector(".CollectionOptionsRightJustified");
        const name = document.querySelector(".CollectionName");
        if (!slot) return true;
        if (!bar) build();
        let moved = false;
        if (bar.parentElement !== slot) { slot.append(bar); moved = true; }
        if (name && ref.parentElement !== name.parentElement) { name.parentElement.append(ref); moved = true; }
        if (moved) paint();
        return true;
    }

    let startTries = 0;
    (function start() {
        if (!getEngine()) { if (++startTries < 60) setTimeout(start, 1000); return; }
        let frame = 0, unlisten = null;
        const queue = function () {
            if (frame || (!wasHere && path() !== ROUTE)) return;
            frame = requestAnimationFrame(function () { frame = 0; try { place(); } catch (e) {} });
        };
        new MutationObserver(queue).observe(document.documentElement, { childList: true, subtree: true });
        try {
            const h = O.SteamUIStore.WindowStore.MainWindowInstance.m_history;
            if (h && typeof h.listen === "function") unlisten = h.listen(function () { try { place(); } catch (e) {} });
        } catch (e) {}
        window.addEventListener("unload", function () { if (unlisten) { try { unlisten(); } catch (e) {} unlisten = null; } });
        const round = function () { if (!wasHere && path() !== ROUTE) return; try { if (place()) paint(); } catch (e) {} };
        setInterval(function () { if (!document.hidden) round(); }, 1000);
        document.addEventListener("visibilitychange", function () { if (!document.hidden) round(); });
        /* The engine lives in Steam's shared window; what it does is told to DataJobs.js from here. */
        (window.sdJobsWith = window.sdJobsWith || []).push(function (J) {
            let was = false;
            J.retry("delisted", function () { const en = getEngine(); if (en && !en.scanning) en.Scan(!en.last || Date.now() - en.last > 7 * 864e5).catch(function () {}); });
            J.source("delisted", { when: function () { return { at: getEngine().last }; }, all: async function () {
                const en = getEngine();
                while (en.scanning) await new Promise(function (r) { setTimeout(r, 500); });
                await en.Scan(true);
                return !en.failed;
            } });
            setInterval(function () {
                const en = getEngine();
                if (!en) return;
                if (en.scanning) J.set("delisted", "run", en.done, en.total);
                else if (was) J.set("delisted", en.failed ? "bad" : "ok", { at: en.last, final: true });
                was = !!en.scanning;
            }, 1000);
        });
        try { place(); } catch (e) {}
    })();
})();
