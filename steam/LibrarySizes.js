/* "Size on Disk" for games that are not installed. */
(function () {
    "use strict";
    if (window.__sdLibSizes) return;
    window.__sdLibSizes = true;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const SIZE = 8;
    const KEY = "sd-sizes-v1", WEEK = 7 * 86400e3, BATCH = 200;
    const ROUTE = /^\/library\/collection\/[^/]+\/?$/;

    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
    function path() { try { return O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || ""; } catch (e) { return ""; } }
    function fiberOf(el) {
        if (!el) return null;
        const k = Object.keys(el).find((x) => x.startsWith("__reactFiber"));
        return k ? el[k] : null;
    }

    const est = new Map();
    let at = 0, read = false, running = false;
    function readCache() {
        if (read) return;
        read = true;
        try {
            const j = JSON.parse(CS().getItem(KEY) || "null");
            if (j && j.v === 1 && j.m && typeof j.m === "object") {
                at = Number(j.at) || 0;
                Object.keys(j.m).forEach((k) => { const b = Number(j.m[k]); if (b >= 0) est.set(Number(k), b); });
            }
        } catch (e) {}
    }
    function saveCache() {
        const m = {};
        est.forEach((b, id) => { m[id] = b; });
        try { CS().setItem(KEY, JSON.stringify({ v: 1, at: at, m: m })); } catch (e) {}
    }
    function batch(ids) {
        return new Promise((done) => {
            const regs = [], seen = new Set();
            const end = () => { clearTimeout(to); regs.forEach((h) => { try { h.unregister(); } catch (e) {} }); done(); };
            const to = setTimeout(end, 3000);
            ids.forEach((id) => {
                try {
                    regs.push(O.SteamClient.Apps.RegisterForAppDetails(id, (d) => {
                        if (seen.has(id)) return;
                        seen.add(id);
                        est.set(id, Math.max(0, Number(d && d.lDiskSpaceRequiredBytes) || 0));
                        if (seen.size >= ids.length) end();
                    }));
                } catch (e) { seen.add(id); }
            });
            if (!regs.length) end();
        });
    }
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const report = (state, a, b) => { if (window.sdJobs) window.sdJobs.set("sizes", state, a, b); };
    async function load(all) {
        if (running) return;
        running = true;
        try {
            await CS().ready;
            readCache();
            const full = all === true || !at || Date.now() - at > WEEK;
            const ids = [];
            O.appStore.m_mapApps.forEach((a) => { if (a && a.app_type === 1 && !a.installed && (full || !est.has(a.appid))) ids.push(a.appid); });
            if (!ids.length) { report("ok"); return; }
            for (let i = 0; i < ids.length; i += BATCH) {
                while (document.hidden) await wait(1000);
                report("run", i, ids.length);
                await batch(ids.slice(i, i + BATCH));
                await wait(50);
                if (i && i % (BATCH * 10) === 0) redraw();
            }
            if (full) at = Date.now();
            saveCache();
            report("ok");
            redraw();
        } catch (e) { report("bad", { at: at }); } finally {
            running = false;
        }
    }
    (window.sdJobsWith = window.sdJobsWith || []).push((J) => {
        J.retry("sizes", load);
        J.source("sizes", { when: () => { if (CS().isReady && CS().isReady()) readCache(); return { at: at }; }, all: async () => {
            while (running) await wait(500);
            await load(true);
        } });
    });
    /* For the filter of the same order; the first one to ask starts the reading. */
    window.__sdSizes = {
        ver: () => (read ? est.size + ":" + at : (want(), "")),
        of: (app) => (app.installed ? Number(app.size_on_disk) || 0 : est.get(app.appid) || 0)
    };
    let asked = 0;
    function want() {
        if (running || Date.now() - asked < 60000) return;
        asked = Date.now();
        setTimeout(load, 0);
    }

    const made = new WeakSet(), shadows = new Map();
    function holder(elm) {
        let e = elm;
        for (let d = 0; e && d < 6; d++) {
            const p = e.props;
            if (!p) return null;
            if (p.app && p.app.appid) return p;
            e = Array.isArray(p.children) ? p.children[0] : p.children;
        }
        return null;
    }
    function shadow(app, b) {
        const s = shadows.get(app.appid);
        if (s && s.__sdB === b && Object.getPrototypeOf(s) === app) return s;
        const o = Object.create(app, { size_on_disk: { value: String(b) }, library_id: { value: "~" }, __sdB: { value: b } });
        shadows.set(app.appid, o);
        return o;
    }
    function part(type, props) {
        if (Array.isArray(props.childElements) && typeof props.gridRowGap === "number" && "childWidth" in props) {
            const list = props.childElements;
            if (list.length < 2 || made.has(list)) return undefined;
            const h = holder(list[0]);
            if (!h || Number(h.sortByType) !== SIZE || !h.app || h.app.installed) return undefined;
            want();
            if (!est.size) return undefined;
            const keyed = list.map((e, i) => { const p = holder(e); return { e: e, i: i, b: p && p.app ? (est.get(p.app.appid) || 0) : 0 }; });
            keyed.sort((a, b) => (b.b - a.b) || (a.i - b.i));
            const out = keyed.map((x) => x.e);
            made.add(out);
            return Object.assign({}, props, { childElements: out });
        }
        if (props.app && props.sortByType === SIZE && "id" in props && "onClick" in props && !("nWidth" in props) && !("children" in props)) {
            const app = props.app;
            if (app.installed || app.size_on_disk != null) return undefined;
            const b = est.get(app.appid);
            if (!b) return undefined;
            return Object.assign({}, props, { app: shadow(app, b) });
        }
        return undefined;
    }

    function runtime() {
        const c = [window, O];
        for (let i = 0; i < c.length; i++) {
            let rt = null;
            try { rt = c[i].__sdJsxRT; } catch (e) { rt = null; }
            if (rt && rt.__sdJsxParts_jsx) return rt;
        }
        return null;
    }
    function hook() {
        const rt = runtime();
        if (!rt) return false;
        ["jsx", "jsxs"].forEach((n) => {
            const list = rt["__sdJsxParts_" + n];
            if (!Array.isArray(list)) return;
            const i = list.findIndex((x) => x.key === "libSizes");
            const j = list.findIndex((x) => x.key === "sortDir");
            if (i >= 0 && list[i].part !== part) list[i].part = part;
            if (i >= 0 && (j < 0 || i === j - 1)) return;
            if (i >= 0) list.splice(i, 1);
            const k = list.findIndex((x) => x.key === "sortDir");
            const item = { key: "libSizes", part: part };
            if (k >= 0) list.splice(k, 0, item); else list.push(item);
        });
        return true;
    }
    function redraw() {
        if (!ROUTE.test(path())) return;
        let start = null;
        document.querySelectorAll(".CSSGrid_Measure, .CollectionOptions .SortingDropDown").forEach((x) => { if (!start && !x.closest("._3Sb2o_mQ30IDRh0C72QUUu")) start = x; });
        for (let f = fiberOf(start), d = 0; f && d < 90; d++, f = f.return) {
            const s = f.stateNode, p = f.memoizedProps;
            if (s && typeof s.forceUpdate === "function" && !s.nodeType && p && "collectionId" in p && "labelId" in p) {
                try { s.forceUpdate(); } catch (e) {}
                return;
            }
        }
    }

    let hooked = false, queued = 0;
    function queue() {
        if (queued) return;
        queued = setTimeout(() => {
            queued = 0;
            try {
                if (hook() && !hooked) {
                    hooked = true;
                    CS().ready.then(() => { readCache(); redraw(); });
                }
            } catch (e) {}
        }, 80);
    }
    (function listen() {
        let h = null;
        try { h = O.SteamUIStore.WindowStore.MainWindowInstance.m_history; } catch (e) { h = null; }
        if (!h || typeof h.listen !== "function") { setTimeout(listen, 1000); return; }
        h.listen(() => { queue(); setTimeout(queue, 400); });
    })();
    setInterval(() => { if (!document.hidden && ROUTE.test(path())) queue(); }, 1000);
    queue();
})();
