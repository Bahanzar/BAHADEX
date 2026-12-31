/* Keeps timers running when Steam throttles its main window. */
(function () {
    "use strict";
    try {
        if (localStorage.getItem("sd-reset-pending") !== "1") return;
        Object.keys(localStorage).forEach(function (k) { if (/^(sd-|BAHADEX\.)/.test(k)) localStorage.removeItem(k); });
        ["sd-cache", "sd-achpage", "sd-media", "sd-cf-thumbs", "sd-play"].forEach(function (n) { indexedDB.deleteDatabase(n); });
    } catch (e) {}
})();

(function () {
    "use strict";
    if (window.__sdTimerGuard) return;
    window.__sdTimerGuard = true;

    const nST = window.setTimeout.bind(window);
    const nCT = window.clearTimeout.bind(window);
    const nSI = window.setInterval.bind(window);
    const nCI = window.clearInterval.bind(window);
    const now = function () { return performance.now(); };

    const STALE = 1500;
    const GRACE = 120;
    const S = { pumping: false };

    let beatAt = now(), beatToken = 0;
    function arm() {
        const tok = ++beatToken;
        const beat = function () {
            if (tok !== beatToken) return;
            beatAt = now();
            nST(beat, 500);
        };
        nST(beat, 500);
    }
    arm();
    const dead = function () { return now() - beatAt > STALE; };

    const jobs = new Map();

    function call(job) {
        try { job.fn.apply(window, job.args); } catch (e) {
            try { console.error("[BAHADEX TimerGuard]", e); } catch (x) {}
        }
    }

    window.setTimeout = function (fn, ms) {
        const args = Array.prototype.slice.call(arguments, 2);
        if (typeof fn !== "function") return nST.apply(window, arguments);
        const wait = Math.max(0, Number(ms) || 0);
        const job = { fn: fn, args: args, due: now() + wait, every: 0, last: 0 };
        const id = nST(function () {
            if (jobs.get(id) !== job) return;
            jobs.delete(id);
            call(job);
        }, wait);
        jobs.set(id, job);
        kick();
        return id;
    };

    window.setInterval = function (fn, ms) {
        const args = Array.prototype.slice.call(arguments, 2);
        if (typeof fn !== "function") return nSI.apply(window, arguments);
        const every = Math.max(10, Number(ms) || 0);
        const job = { fn: fn, args: args, due: now() + every, every: every, last: 0 };
        const id = nSI(function () {
            if (jobs.get(id) !== job) return;
            const t = now();
            if (t - job.last < every / 2) return;
            job.last = t;
            job.due = t + every;
            call(job);
        }, every);
        jobs.set(id, job);
        kick();
        return id;
    };

    window.clearTimeout = function (id) { jobs.delete(Number(id)); jobs.delete(id); nCT(id); };
    window.clearInterval = function (id) { jobs.delete(Number(id)); jobs.delete(id); nCI(id); };

    let lastArm = 0;
    function step() {
        const t = now();
        if (!dead() || !jobs.size) { S.pumping = false; return; }
        if (t - lastArm > 1000) { lastArm = t; arm(); }
        jobs.forEach(function (job, id) {
            if (t < job.due + GRACE) return;
            if (job.every) {
                job.last = t;
                job.due = t + job.every;
            } else {
                jobs.delete(id);
                nCT(id);
            }
            call(job);
        });
        requestAnimationFrame(step);
    }
    function kick() {
        if (S.pumping || !jobs.size || !dead()) return;
        S.pumping = true;
        requestAnimationFrame(step);
    }

    function watch() {
        try {
            new MutationObserver(kick).observe(document.documentElement, { childList: true, subtree: true });
        } catch (e) {}
    }
    if (document.documentElement) watch();
    else document.addEventListener("readystatechange", watch, { once: true });
    ["pointermove", "pointerdown", "keydown", "wheel", "focus", "visibilitychange"].forEach(function (ev) {
        window.addEventListener(ev, kick, { capture: true, passive: true });
    });
})();

(function () {
    "use strict";
    if (window.__sdStorageGuard) return;
    window.__sdStorageGuard = true;
    const TIER1 = ["sd-feed-items-v3", "sd-cal-v5", "sd-news-v2", "sd-franchise-v1",
        "sd-nw-v1", "sd-hltb-v1", "sd-ghc-genres-v1", "sd-reldates-v1", "sd-fnews-news-v1", "sd-feed-pkgs-v1",
        "sd-gpm-upd-v1", "sd-fnews-apps-v1", "sd-fx-rates-v1", "sd-cg-stats-v4", "sd-vx-counts-v1", "sd-critics-v1"];
    const TIER2 = ["sd-vx-apptypes-v1", "sd-ach-cache-v1", "sd-achpage-v1"];
    let P = null, ls = null;
    try { P = Storage.prototype; ls = window.localStorage; } catch (e) { return; }
    const nSet = P && P.setItem;
    if (typeof nSet !== "function" || !ls) return;
    const isFull = (e) => !!e && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED" || e.code === 22 || e.code === 1014);
    function order(store, keep) {
        const bySize = (list) => list.filter((k) => k !== keep).map((k) => {
            let n = 0;
            try { const v = store.getItem(k); n = v ? v.length : 0; } catch (e) {}
            return [k, n];
        }).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
        return bySize(TIER1).concat(bySize(TIER2));
    }
    P.setItem = function (k, v) {
        try { return nSet.call(this, k, v); }
        catch (e) {
            if (this !== ls || !isFull(e)) throw e;
            const drop = order(this, String(k));
            for (let i = 0; i < drop.length; i++) {
                try { this.removeItem(drop[i]); } catch (x) {}
                try { return nSet.call(this, k, v); } catch (x) { if (!isFull(x)) throw x; }
            }
            throw e;
        }
    };
})();

(function () {
    "use strict";
    if (window.sdCache) return;
    const KEYS = ["sd-cal-v5", "sd-news-v2", "sd-achpage-v1", "sd-vx-apptypes-v1", "sd-franchise-v1",
        "sd-feed-items-v3", "sd-feed-pkgs-v1", "sd-ach-cache-v1", "sd-nw-v1", "sd-hltb-v1",
        "sd-reldates-v1", "sd-fnews-news-v1", "sd-fnews-apps-v1", "sd-ghc-genres-v1", "sd-gpm-upd-v1",
        "sd-sizes-v1",
        "sd-yearrev-v1",
        "sd-rvcount-v1",
        "sd-makers-v1",
        "sd-critics-v1",
        "sd-friends-play",
        "sd-early-v1"];
    /* Left by the Bundles & Events page of older versions, the IsThereAnyDeal key included. */
    const GONE = ["sd-itad-key", "sd-itad-set-v1", "sd-itad-app-v1", "sd-itad-free-v1", "sd-itad-cache-v1", "sd-fevents-v1", "sd-rs-itad-mc-v1"];
    const moved = new Set(KEYS);
    const mem = new Map();
    const dirty = new Set();
    const early = new Set();
    let state = "loading";
    let db = null, flushT = 0, done = null;
    const ready = new Promise((r) => { done = r; });
    function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
    function isObj(s) {
        try { const v = JSON.parse(s); return v && typeof v === "object" && !Array.isArray(v) ? v : null; } catch (e) { return null; }
    }
    function flush() {
        flushT = 0;
        if (state !== "idb" || !dirty.size) return;
        const keys = Array.from(dirty);
        dirty.clear();
        try {
            const tx = db.transaction("kv", "readwrite");
            const st = tx.objectStore("kv");
            keys.forEach((k) => { const v = mem.get(k); if (v == null) st.delete(k); else st.put(v, k); });
            tx.oncomplete = () => { keys.forEach((k) => { if (lsGet(k) != null) lsDel(k); }); };
            tx.onerror = tx.onabort = () => { keys.forEach((k) => dirty.add(k)); };
        } catch (e) { keys.forEach((k) => dirty.add(k)); }
    }
    function later() { if (!flushT && state === "idb") flushT = setTimeout(flush, 400); }
    function toLs() {
        state = "ls";
        dirty.forEach((k) => { const v = mem.get(k); if (v == null) lsDel(k); else lsSet(k, v); });
        dirty.clear();
        mem.clear();
        done();
    }
    function start() {
        let rq;
        GONE.forEach(lsDel);
        try { rq = indexedDB.open("sd-cache", 1); } catch (e) { toLs(); return; }
        rq.onupgradeneeded = () => { try { if (!rq.result.objectStoreNames.contains("kv")) rq.result.createObjectStore("kv"); } catch (e) {} };
        rq.onerror = rq.onblocked = () => toLs();
        rq.onsuccess = () => {
            db = rq.result;
            try {
                const st = db.transaction("kv", "readonly").objectStore("kv");
                const qk = st.getAllKeys(), qv = st.getAll();
                qv.onsuccess = () => {
                    const ks = qk.result || [], vs = qv.result || [];
                    const stored = new Map();
                    for (let i = 0; i < ks.length; i++) if (moved.has(ks[i])) stored.set(ks[i], vs[i]);
                    KEYS.forEach((k) => {
                        const v = lsGet(k);
                        if (v == null) return;
                        if (!stored.has(k)) stored.set(k, v);
                        dirty.add(k);
                    });
                    stored.forEach((v, k) => {
                        if (!early.has(k)) { mem.set(k, v); return; }
                        const a = isObj(v), b = mem.get(k) != null ? isObj(mem.get(k)) : null;
                        if (a && b) mem.set(k, JSON.stringify(Object.assign(a, b)));
                    });
                    early.clear();
                    state = "idb";
                    const gone = GONE.filter((k) => ks.includes(k));
                    if (gone.length) {
                        const o = db.transaction("kv", "readwrite").objectStore("kv");
                        gone.forEach((k) => o.delete(k));
                    }
                    db.onversionchange = () => { try { db.close(); } catch (e) {} };
                    flush();
                    done();
                };
                qv.onerror = () => toLs();
            } catch (e) { toLs(); }
        };
    }
    window.sdCache = {
        keys: KEYS.slice(),
        ready: ready,
        isReady: () => state !== "loading",
        getItem(k) {
            k = String(k);
            if (!moved.has(k) || state === "ls") return lsGet(k);
            if (mem.has(k)) return mem.get(k);
            return state === "loading" ? lsGet(k) : null;
        },
        setItem(k, v) {
            k = String(k);
            if (!moved.has(k) || state === "ls") return lsSet(k, String(v));
            mem.set(k, String(v));
            dirty.add(k);
            if (state === "loading") early.add(k);
            later();
        },
        removeItem(k) {
            k = String(k);
            if (!moved.has(k) || state === "ls") return lsDel(k);
            mem.set(k, null);
            dirty.add(k);
            early.delete(k);
            lsDel(k);
            later();
        },
    };
    window.addEventListener("pagehide", () => { if (flushT) { clearTimeout(flushT); flush(); } });
    start();
})();

(function () {
    "use strict";
    if (window.sdCssVar) return;
    const vals = new Map(), T0 = Date.now();
    function forget() { vals.clear(); }
    function sheet(n) { return n && (n.nodeName === "STYLE" || n.nodeName === "LINK"); }
    function watch() {
        const h = document.head;
        if (!h) { setTimeout(watch, 100); return; }
        new MutationObserver(function (ms) {
            for (const m of ms) {
                for (const n of m.addedNodes) if (sheet(n)) {
                    forget();
                    if (n.nodeName === "LINK") n.addEventListener("load", forget, { once: true });
                }
                for (const n of m.removedNodes) if (sheet(n)) forget();
            }
        }).observe(h, { childList: true });
    }
    watch();
    window.sdCssVar = function (name) {
        const now = Date.now(), early = now - T0 < 15000, e = vals.get(name);
        if (e && (!early || now - e.t < 1500)) return e.v;
        let v = e ? e.v : "";
        try { v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); } catch (x) {}
        if (v || !early) vals.set(name, { v: v, t: now });
        return v;
    };
})();

(function () {
    "use strict";
    function bind() {
        try {
            const op = window.opener;
            const rt = op && op.SP_JSX_FACTORY;
            if (rt && typeof rt.jsx === "function" && typeof rt.jsxs === "function" && "Fragment" in rt) {
                if (!op.__sdJsxRT) op.__sdJsxRT = rt;
                return true;
            }
        } catch (e) {}
        return false;
    }
    if (!bind()) {
        let tries = 0;
        const iv = setInterval(function () {
            if (bind() || ++tries >= 40) clearInterval(iv);
        }, 150);
    }

    window.sdGetAppMenu = function () {
        try {
            const op = window.opener || window;
            if (op.__sdAppMenuParts && op.__sdAppMenuParts.Menu) return op.__sdAppMenuParts;
            const api = op.MILLENNIUM_API;
            const rt = op.__sdJsxRT || op.SP_JSX_FACTORY;
            if (!api || typeof api.showContextMenu !== "function" || !rt || typeof rt.jsx !== "function") return null;

            const findTrigger = function () {
                const cap = document.querySelector(".WYgDg9NyCcMIVuMyZ_NBC, ._8yMpZzQWXLQ-");
                if (cap) {
                    const fk = Object.keys(cap).find(function (k) { return k.indexOf("__reactFiber") === 0; });
                    for (let f = fk ? cap[fk] : null, d = 0; f && d < 16; d++, f = f.return) {
                        if (f.memoizedProps && typeof f.memoizedProps.onContextMenu === "function") {
                            return { fn: f.memoizedProps.onContextMenu, el: cap };
                        }
                    }
                }
                const btns = document.querySelectorAll("button, [role='button']");
                for (let i = 0; i < btns.length; i++) {
                    const b = btns[i];
                    const fk = Object.keys(b).find(function (k) { return k.indexOf("__reactFiber") === 0; });
                    for (let f = fk ? b[fk] : null, d = 0; f && d < 6; d++, f = f.return) {
                        if (f.memoizedProps && typeof f.memoizedProps.onClick === "function") {
                            let s = "";
                            try { s = Function.prototype.toString.call(f.memoizedProps.onClick); } catch (e) { continue; }
                            if (s.indexOf("BKioskModeLocked") >= 0 && s.indexOf("omitPrimaryAction") >= 0) {
                                return { fn: f.memoizedProps.onClick, el: b };
                            }
                        }
                    }
                }
                return null;
            };

            const trig = findTrigger();
            if (!trig) return null;

            let captured = null, launchSource = 600;
            const origJsx = rt.jsx;
            rt.jsx = function (type, props) {
                if (!captured && props && typeof props === "object" && props.overview && "bInGamepadUI" in props) {
                    captured = type;
                    if (typeof props.launchSource === "number") launchSource = props.launchSource;
                }
                return origJsx.apply(this, arguments);
            };
            try {
                trig.fn({
                    shiftKey: true,
                    preventDefault: function () {},
                    stopPropagation: function () {},
                    currentTarget: trig.el,
                    target: trig.el,
                    view: window,
                    clientX: 0,
                    clientY: 0,
                });
            } catch (e) {}
            rt.jsx = origJsx;

            if (!captured) return null;
            const parts = {
                show: api.showContextMenu,
                jsx: rt.jsx,
                Menu: captured,
                launchSource: launchSource || 600,
                options: function () { return { bFitToWindow: true }; },
                items: { tz: api.Menu, kt: api.MenuItem, K5: api.MenuSeparator },
            };
            op.__sdAppMenuParts = parts;
            return parts;
        } catch (e) { return null; }
    };

    window.sdViteProto = (function () {
        const OP = function () { try { return window.opener || window; } catch (e) { return window; } };
        let modCache = null, wrapperCache = null, localTransCache = null, commentCache = null;
        const td = new TextDecoder("utf-8"), te = new TextEncoder();

        function mods() {
            if (modCache && modCache.length) return modCache;
            try {
                const api = OP().MILLENNIUM_API;
                if (api && typeof api.findAllModules === "function") {
                    const list = api.findAllModules(function () { return true; });
                    if (list && list.length) modCache = list;
                }
            } catch (e) {}
            return modCache || [];
        }

        function getWrapper() {
            if (wrapperCache) return wrapperCache;
            const Dummy = class { serializeBinary() { return new Uint8Array(0); } };
            const list = mods();
            for (let i = 0; i < list.length; i++) {
                const m = list[i];
                if (!m || typeof m !== "object") continue;
                const keys = Object.getOwnPropertyNames(m);
                for (let j = 0; j < keys.length; j++) {
                    let v; try { v = m[keys[j]]; } catch (e) { continue; }
                    if (typeof v !== "function" || typeof v.Init !== "function") continue;
                    try {
                        const w = v.Init(Dummy);
                        if (w && typeof w.Body === "function" && typeof w.GetEResult === "function" && w.Body()) {
                            return (wrapperCache = v);
                        }
                    } catch (e) {}
                }
            }
            return null;
        }

        function getCMTransport() {
            const o = OP();
            try { const t = o.appActivityStore.m_CMInterface.GetServiceTransport(); if (t) return t; } catch (e) {}
            try { const t = o.g_FriendsUIApp.m_CMInterface.GetServiceTransport(); if (t) return t; } catch (e) {}
            try { const t = o.g_FriendsUIApp.m_CMInterface.m_ServiceTransport; if (t) return t; } catch (e) {}
            try { const t = o.App.m_CMInterface.GetServiceTransport(); if (t) return t; } catch (e) {}
            return null;
        }

        function getLocalTransport() {
            if (localTransCache) return localTransCache;
            const list = mods();
            for (let i = 0; i < list.length; i++) {
                const m = list[i];
                if (!m || typeof m !== "object") continue;
                const keys = Object.getOwnPropertyNames(m);
                for (let j = 0; j < keys.length; j++) {
                    let v; try { v = m[keys[j]]; } catch (e) { continue; }
                    if (typeof v === "function" && v.length === 0) {
                        try {
                            const s = Function.prototype.toString.call(v);
                            if (s.length < 200 && /return [A-Za-z0-9_$]+/.test(s)) {
                                const ret = v();
                                if (ret && typeof ret.GetDefaultTransport === "function") {
                                    const t = ret.GetDefaultTransport();
                                    if (t && typeof t.SendMsg === "function") return (localTransCache = t);
                                }
                            }
                        } catch (e) {}
                    }
                }
            }
            return null;
        }

        function findSvc(method, probe) {
            const list = mods();
            for (let i = 0; i < list.length; i++) {
                const m = list[i];
                if (!m || typeof m !== "object") continue;
                const keys = Object.getOwnPropertyNames(m);
                for (let j = 0; j < keys.length; j++) {
                    let v; try { v = m[keys[j]]; } catch (e) { continue; }
                    if (!v || (typeof v !== "object" && typeof v !== "function") || typeof v[method] !== "function") continue;
                    if (probe) {
                        try { if (Function.prototype.toString.call(v[method]).indexOf(probe) < 0) continue; } catch (e) { continue; }
                    }
                    return v;
                }
            }
            return null;
        }

        function findClass(clsName) {
            const list = mods();
            for (let i = 0; i < list.length; i++) {
                const m = list[i];
                if (!m || typeof m !== "object") continue;
                const keys = Object.getOwnPropertyNames(m);
                for (let j = 0; j < keys.length; j++) {
                    let v; try { v = m[keys[j]]; } catch (e) { continue; }
                    if (typeof v !== "function" || !v.prototype || typeof v.prototype.getClassName !== "function") continue;
                    try { if (new v().getClassName() === clsName) return v; } catch (e) {}
                }
            }
            return null;
        }

        function findCommentStore() {
            if (commentCache) return commentCache;
            const list = mods();
            for (let i = 0; i < list.length; i++) {
                const m = list[i];
                if (!m || typeof m !== "object") continue;
                const keys = Object.getOwnPropertyNames(m);
                for (let j = 0; j < keys.length; j++) {
                    let v; try { v = m[keys[j]]; } catch (e) { continue; }
                    if (!v || typeof v !== "object") continue;
                    const ts = v.m_CommentThreadStore || v.ThreadStore;
                    if (ts && typeof ts.FindOrLoadThread === "function") return (commentCache = ts);
                }
            }
            return null;
        }

        function encVarint(n) {
            let x = typeof n === "bigint" ? n : BigInt(Math.trunc(Number(n) || 0));
            if (x < 0n) x = BigInt.asUintN(64, x);
            const out = [];
            while (x > 0x7fn) { out.push(Number((x & 0x7fn) | 0x80n)); x >>= 7n; }
            out.push(Number(x));
            return out;
        }
        function encTag(fn, wt) { return encVarint((fn << 3) | wt); }
        function encUInt(fn, n) { return encTag(fn, 0).concat(encVarint(n)); }
        function encBool(fn, b) { return encTag(fn, 0).concat([b ? 1 : 0]); }
        function encFixed64(fn, n) {
            let x = typeof n === "bigint" ? n : BigInt(String(n || "0"));
            const out = encTag(fn, 1);
            for (let i = 0; i < 8; i++) { out.push(Number(x & 0xffn)); x >>= 8n; }
            return out;
        }
        function encBytes(fn, arr) {
            const b = arr instanceof Uint8Array ? arr : new Uint8Array(arr);
            return encTag(fn, 2).concat(encVarint(b.length), Array.from(b));
        }
        function encStr(fn, s) { return encBytes(fn, te.encode(String(s || ""))); }
        function decStr(buf) { try { return td.decode(buf); } catch (e) { return ""; } }

        function readFields(buf, onField) {
            if (!buf || !buf.length) return;
            let i = 0;
            const n = buf.length;
            function varint() {
                let v = 0n, sh = 0n;
                while (i < n) {
                    const b = buf[i++];
                    v |= BigInt(b & 0x7f) << sh;
                    if (!(b & 0x80)) break;
                    sh += 7n;
                }
                return v;
            }
            while (i < n) {
                const tag = Number(varint());
                if (!tag) break;
                const fn = tag >>> 3, wt = tag & 7;
                if (wt === 0) onField(fn, varint(), 0);
                else if (wt === 1) {
                    let v = 0n;
                    for (let k = 0; k < 8 && i < n; k++) v |= BigInt(buf[i++]) << BigInt(k * 8);
                    onField(fn, v, 1);
                } else if (wt === 2) {
                    const len = Number(varint());
                    const sl = buf.subarray(i, Math.min(n, i + len));
                    i += len;
                    onField(fn, sl, 2);
                } else if (wt === 5) {
                    const dv = new DataView(buf.buffer, buf.byteOffset + i, Math.min(4, n - i));
                    onField(fn, n - i >= 4 ? dv.getFloat32(0, true) : 0, 5);
                    i += 4;
                } else break;
            }
        }

        function parsePublishedFile(buf) {
            const f = { result: 0, publishedfileid: "", creator: "", consumer_appid: 0, file_url: "", preview_url: "", title: "", file_description: "", short_description: "", time_created: 0, visibility: 0, num_comments_public: 0, app_name: "", file_type: -1, subscriptions: 0, favorited: 0, views: 0, image_width: 0, image_height: 0, image_url: "", spoiler_tag: false, shortcutname: "", vote_data: null };
            readFields(buf, function (fn, v, wt) {
                if (fn === 1) f.result = Number(v);
                else if (fn === 2) f.publishedfileid = String(v);
                else if (fn === 3) f.creator = String(v);
                else if (fn === 5) f.consumer_appid = Number(v);
                else if (fn === 10 && wt === 2) f.file_url = decStr(v);
                else if (fn === 11 && wt === 2) f.preview_url = decStr(v);
                else if (fn === 16 && wt === 2) f.title = decStr(v);
                else if (fn === 17 && wt === 2) f.file_description = decStr(v);
                else if (fn === 18 && wt === 2) f.short_description = decStr(v);
                else if (fn === 19) f.time_created = Number(v);
                else if (fn === 21) f.visibility = Number(v);
                else if (fn === 27) f.num_comments_public = Number(v);
                else if (fn === 33 && wt === 2) f.app_name = decStr(v);
                else if (fn === 34) f.file_type = Number(v);
                else if (fn === 36) f.subscriptions = Number(v);
                else if (fn === 37) f.favorited = Number(v);
                else if (fn === 42) f.views = Number(v);
                else if (fn === 43) f.image_width = Number(v);
                else if (fn === 44) f.image_height = Number(v);
                else if (fn === 45 && wt === 2) f.image_url = decStr(v);
                else if (fn === 46) f.spoiler_tag = !!Number(v);
                else if (fn === 48 && wt === 2) f.shortcutname = decStr(v);
                else if (fn === 55 && wt === 2) {
                    const vd = { votes_up: 0, votes_down: 0 };
                    readFields(v, function (vfn, vv) {
                        if (vfn === 2) vd.votes_up = Number(vv);
                        else if (vfn === 3) vd.votes_down = Number(vv);
                    });
                    f.vote_data = vd;
                }
            });
            return f;
        }

        class RawResp {
            constructor(b) { this._raw = b || new Uint8Array(0); }
            static deserializeBinary(b) { return new RawResp(new Uint8Array(b)); }
            static deserializeBinaryFromReader(msg, reader) {
                const dec = (reader && (reader.decoder_ || (reader.getDecoder && reader.getDecoder()))) || null;
                if (dec && dec.bytes_) msg._raw = new Uint8Array(dec.bytes_.subarray(dec.cursor_ || 0, dec.end_ || dec.bytes_.length));
                return msg;
            }
        }

        function wrapRaw(bytes, reqName) {
            const W = getWrapper();
            if (!W) return null;
            const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
            const Req = class {
                serializeBinary() { return u8; }
                getClassName() { return reqName || "RawRequest"; }
            };
            return W.Init(Req);
        }

        async function sendRaw(method, bytes, reqName, opts) {
            const o = opts || {};
            const tr = o.local ? getLocalTransport() : getCMTransport();
            const q = wrapRaw(bytes, reqName);
            if (!tr || !q) return { er: 0, raw: new Uint8Array(0) };
            const sendOpts = o.local ? { ePrivilege: 1, eClientExecutionSite: 2 } : (o.sendOpts || undefined);
            const ms = o.timeout || 15000;
            let tid = 0;
            try {
                const r = await Promise.race([
                    tr.SendMsg(method, q, RawResp, sendOpts),
                    new Promise(function (_, rej) { tid = setTimeout(function () { rej(new Error("timeout")); }, ms); }),
                ]);
                const er = r && typeof r.GetEResult === "function" ? r.GetEResult() : 0;
                const raw = (r && r.Body && r.Body()._raw) || new Uint8Array(0);
                return { er: er, raw: raw };
            } finally {
                if (tid) clearTimeout(tid);
            }
        }

        return {
            getWrapper: getWrapper,
            getCMTransport: getCMTransport,
            getLocalTransport: getLocalTransport,
            findSvc: findSvc,
            findClass: findClass,
            findCommentStore: findCommentStore,
            encVarint: encVarint,
            encUInt: encUInt,
            encBool: encBool,
            encFixed64: encFixed64,
            encBytes: encBytes,
            encStr: encStr,
            decStr: decStr,
            readFields: readFields,
            parsePublishedFile: parsePublishedFile,
            wrapRaw: wrapRaw,
            sendRaw: sendRaw,
        };
    })();
})();
