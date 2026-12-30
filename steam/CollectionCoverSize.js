/* A cover size of its own for All Games and every collection; hidden games and kinds shown, hidden or alone. */
(function () {
    "use strict";
    if (window.__sdCollectionCoverSize) return;
    window.__sdCollectionCoverSize = true;

    const O = window.opener || window;
    const KEY = "sd-collection-size-v1";
    const OLD_KEY = "sd-allgames-size-v1";
    const HID_KEY = "sd-allgames-hidden";
    const KINDS_KEY = "sd-allgames-kinds";
    const ROUTE = /^\/library\/collection\/([^/]+)\/?$/;
    const TITLE_ROW = "._2rqTSCLSSEycEiuCS_OkpX";
    const OPTIONS = ".CollectionOptions";

    /* "" shows, "hide" leaves out, "only" shows nothing else. Hidden games start left out. */
    const MODES = ["", "hide", "only"];
    let hidden = "hide";
    try { const v = localStorage.getItem(HID_KEY); hidden = v === "1" ? "" : v === "only" ? "only" : "hide"; } catch (e) {}
    function saveHidden() { try { localStorage.setItem(HID_KEY, hidden === "" ? "1" : hidden === "only" ? "only" : "0"); } catch (e) {} }
    const KIND_KEYS = ["f2p", "ea", "demo", "playtest", "nonsteam"];
    const kinds = { f2p: "", ea: "", demo: "", playtest: "", nonsteam: "", unplayed: false };
    try {
        const j = JSON.parse(localStorage.getItem(KINDS_KEY) || "null");
        if (j && typeof j === "object") {
            KIND_KEYS.forEach((k) => { kinds[k] = j[k] === true ? (j.only ? "only" : "hide") : MODES.indexOf(j[k]) > 0 ? j[k] : ""; });
            kinds.unplayed = !!j.unplayed;
        }
    } catch (e) {}
    function saveKinds() { try { localStorage.setItem(KINDS_KEY, JSON.stringify(kinds)); } catch (e) {} }
    const kindsOn = () => KIND_KEYS.some((k) => kinds[k]);
    const kindsKey = () => KIND_KEYS.map((k) => kinds[k].charAt(0) || "-").join("") + (kinds.unplayed ? "u" : "") + (kinds.ea && window.sdEarly ? window.sdEarly.ver() : "");
    const isEarly = (a) => !!window.sdEarly && window.sdEarly.is(a.appid);
    function kindOf(a) {
        if (!a) return "";
        const t = a.app_type;
        if (t === 8) return "demo";
        if (t === 65536) return "playtest";
        if (t === 1073741824) return "nonsteam";
        let tags = a.m_setStoreTags;
        try { if (tags && typeof tags.has === "function" && tags.has(113)) return "f2p"; } catch (e) {}
        return "";
    }
    function modeOf(a) {
        const k = kindOf(a);
        if (!k || !kinds[k]) return "";
        return k === "f2p" && kinds.unplayed && Number(a.minutes_playtime_forever || 0) > 0 ? "" : kinds[k];
    }
    const kindCache = new WeakMap();
    function withoutKinds(list) {
        if (!Array.isArray(list) || !kindsOn()) return list;
        const key = kindsKey();
        const hit = kindCache.get(list);
        if (hit && hit.key === key) return hit.out;
        const alone = KIND_KEYS.some((k) => kinds[k] === "only");
        /* A game can be in Early Access and free at once: "Hide" wins over "Only". */
        const out = list.filter((a) => { const m = modeOf(a), e = kinds.ea && isEarly(a) ? kinds.ea : ""; return m !== "hide" && e !== "hide" && (!alone || m === "only" || e === "only"); });
        kindCache.set(list, { key: key, out: out });
        return out;
    }
    const aloneCache = new WeakMap();
    function hiddenOnly(list, id) {
        const all = withHiddenApps(list, id);
        if (!Array.isArray(list) || all === list) return [];
        let out = aloneCache.get(all);
        if (!out) { const have = new Set(list); out = all.filter((a) => !have.has(a)); aloneCache.set(all, out); }
        return out;
    }
    function allGamesList(list, id) { return withoutKinds(hidden === "hide" ? list : hidden === "only" ? hiddenOnly(list, id) : withHiddenApps(list, id)); }
    const allGamesChanged = () => hidden !== "hide" || kindsOn();

    const ok = (n) => [1, 2, 3].indexOf(Number(n)) >= 0;
    let sizes = {};
    try {
        const s = JSON.parse(localStorage.getItem(KEY) || "null");
        if (s && s.sizes && typeof s.sizes === "object") Object.keys(s.sizes).forEach((k) => { if (ok(s.sizes[k])) sizes[k] = Number(s.sizes[k]); });
        else {
            const o = JSON.parse(localStorage.getItem(OLD_KEY) || "null");
            if (o && ok(o.size)) sizes["type-games"] = Number(o.size);
        }
    } catch (e) {}
    try { localStorage.removeItem("sd-allgames-size-mod"); } catch (e) {}
    let cachedHist = null, lastPagePath = "", lastPageId = "", lastSize = 0, sizeGen = 0, lastSizeGen = -1;
    function save() {
        sizeGen++;
        try { localStorage.setItem(KEY, JSON.stringify({ sizes })); localStorage.removeItem(OLD_KEY); } catch (e) {}
    }

    function history() {
        if (cachedHist) return cachedHist;
        try { return (cachedHist = O.SteamUIStore.WindowStore.MainWindowInstance.m_history || null); } catch (e) { return null; }
    }
    const HOME_ROUTE = /^\/library\/home\/?$/;
    /* What is hooked into Steam's shared code outlives this window and must change nothing in Big Picture. */
    const gone = () => { try { return window.closed; } catch (e) { return true; } };
    function pageId() {
        if (gone()) return "";
        const h = cachedHist || history();
        const p = (h && h.location && h.location.pathname) || "";
        if (p === lastPagePath) return lastPageId;
        lastPagePath = p;
        if (HOME_ROUTE.test(p)) lastPageId = "sd-home";
        else {
            const m = ROUTE.exec(p);
            if (!m) lastPageId = "";
            else { try { lastPageId = decodeURIComponent(m[1]); } catch (e) { lastPageId = m[1]; } }
        }
        lastSizeGen = -1;
        return lastPageId;
    }
    function sizeNow() {
        if (gone()) return 0;
        const h = cachedHist || history();
        const p = (h && h.location && h.location.pathname) || "";
        if (p === lastPagePath && lastSizeGen === sizeGen) return lastSize;
        const id = pageId();
        lastSizeGen = sizeGen;
        return (lastSize = (id && sizes[id]) || 0);
    }
    function isAllGames(id) {
        if (!id) return false;
        const low = String(id).toLowerCase();
        if (low === "type-games" || low === "all-games" || low === "all") return true;
        try {
            const cs = O && O.collectionStore;
            const ag = cs && (cs.allGamesCollection || cs.allAppsCollection);
            if (ag && ag.id && low === String(ag.id).toLowerCase()) return true;
        } catch (e) {}
        return false;
    }

    function here(id) {
        if (!id) return false;
        const low = String(id).toLowerCase();
        return low !== "hidden" && low !== "sd-delisted" && low !== "sd-home";
    }
    function sameCol(a, b) { return String(a) === String(b) || (isAllGames(a) && isAllGames(b)); }
    function origCol(id) {
        try {
            const cs = O.collectionStore;
            return cs.__sdOrigGetCollection ? cs.__sdOrigGetCollection.call(cs, id) : cs.GetCollection(id);
        } catch (e) { return null; }
    }
    const colOf = (id) => origCol(isAllGames(id) ? "type-games" : id);

    let store = null, storeTried = 0, orig = null;
    const MOD_KEY = "sd-collection-size-mod";
    function storeIn(req, id) {
        let ex;
        try { ex = req(id); } catch (e) { return null; }
        if (!ex || typeof ex !== "object") return null;
        for (const k of Object.keys(ex)) {
            let v;
            try { v = ex[k]; } catch (e) { continue; }
            if (v && typeof v === "object" && typeof v.GetComputedDisplaySize === "function" && "m_nRightPanelWidth" in v) return v;
        }
        return null;
    }
    function findStore() {
        if (store) return store;
        if (Date.now() - storeTried < 10000) return null;
        storeTried = Date.now();
        let req = O.__sdReq || null;
        if (!req) {
            try { O.webpackChunksteamui.push([[Symbol("sdCollectionCoverSize")], {}, (r) => { req = r; }]); } catch (e) { return null; }
            O.__sdReq = req;
        }
        if (!req || !req.m) return null;
        let kept = null;
        try { kept = localStorage.getItem(MOD_KEY); } catch (e) {}
        if (kept && req.m[kept]) { store = storeIn(req, kept); if (store) return store; }
        for (const id of Object.keys(req.m)) {
            let src = "";
            try { src = Function.prototype.toString.call(req.m[id]); } catch (e) { continue; }
            if (src.indexOf("GetComputedDisplaySize(") < 0 || src.indexOf("m_nRightPanelWidth") < 0) continue;
            store = storeIn(req, id);
            if (store) { try { localStorage.setItem(MOD_KEY, id); } catch (e) {} return store; }
        }
        return null;
    }
    const SIZE_W = [0, 110, 154, 220];
    let sizeJsxOk = false;
    function sizePart(type, props) {
        if (typeof type === "string" || !props || typeof props !== "object") return undefined;
        const hasGrid = typeof props.childWidth === "number";
        const hasSecs = !hasGrid && Array.isArray(props.childSections);
        if (!hasGrid && !hasSecs) return undefined;
        const n = sizeNow();
        if (!n) return undefined;
        const w = SIZE_W[n];
        if (!w) return undefined;
        let out = null;
        if (hasGrid && typeof props.childHeight === "number" &&
            props.childWidth >= 100 && props.childWidth <= 230 &&
            ("gridColumnGap" in props || "nGridRowGap" in props || "subSectionName" in props || "scaleGridItems" in props)) {
            if (props.childWidth !== w) {
                const ratio = props.childHeight / props.childWidth;
                const h = Math.round(w * ratio * 10) / 10;
                out = Object.assign({}, props, { childWidth: w, childHeight: h });
                if ("bShort" in props) out.bShort = n === 1;
            }
        }
        if (Array.isArray(props.childSections) && props.childSections.length && "strCollectionId" in props) {
            let changed = false;
            const next = props.childSections.map((sec) => {
                if (!sec || typeof sec.childWidth !== "number" || typeof sec.childHeight !== "number" || sec.childWidth === w) return sec;
                if (sec.childWidth < 100 || sec.childWidth > 230) return sec;
                changed = true;
                const ratio = sec.childHeight / sec.childWidth;
                const copy = Object.assign({}, sec, { childWidth: w, childHeight: Math.round(w * ratio * 10) / 10 });
                if ("bShort" in sec) copy.bShort = n === 1;
                return copy;
            });
            if (changed) out = Object.assign({}, out || props, { childSections: next });
        }
        return out || undefined;
    }
    function installSizeJsx() {
        const ctxs = [];
        try { if (O && O !== window) ctxs.push(O); } catch (e) {}
        ctxs.push(window);
        for (let i = 0; i < ctxs.length; i++) {
            let rt = null;
            try { rt = ctxs[i].__sdJsxRT || ctxs[i].SP_JSX_FACTORY; } catch (e) { rt = null; }
            if (isRuntime(rt)) {
                try { if (!ctxs[i].__sdJsxRT) ctxs[i].__sdJsxRT = rt; } catch (e) {}
                const a = sdJsxPrepend(rt, "jsx", "coverSize", sizePart);
                const b = sdJsxPrepend(rt, "jsxs", "coverSize", sizePart);
                if (a || b) { sizeJsxOk = true; return true; }
            }
        }
        return false;
    }
    function install() {
        const s = findStore();
        if (!s) return installSizeJsx();
        s.__sdSizeNow = sizeNow;
        if (s.__sdCollectionCoverSize) {
            orig = s.__sdOrigGetComputedDisplaySize || orig;
            return true;
        }
        orig = s.GetComputedDisplaySize;
        s.__sdOrigGetComputedDisplaySize = orig;
        s.GetComputedDisplaySize = function () {
            const fn = s.__sdSizeNow;
            const n = fn ? fn() : 0;
            if (n) return n;
            return s.__sdOrigGetComputedDisplaySize.apply(this, arguments);
        };
        Object.defineProperty(s, "__sdCollectionCoverSize", { value: true, configurable: true });
        return true;
    }
    function shown() {
        const n = sizeNow();
        if (n) return n;
        try {
            const v = O.settingsStore && O.settingsStore.clientSettings && O.settingsStore.clientSettings.library_display_size;
            if (v === undefined) return 0;
            return orig && store ? orig.call(store, v) : v;
        } catch (e) { return 0; }
    }

    const mergeCache = new WeakMap();
    function libFilter() {
        try {
            const f = O && O.uiStore && O.uiStore.collectionsAppFilter;
            return f && typeof f.Matches === "function" ? f : null;
        } catch (e) { return null; }
    }
    function filterKey(f) {
        if (!f) return "";
        try {
            const s = f.m_filterSpec;
            if (!s) return "";
            let out = String(s.strSearchText || "");
            const gs = s.filterGroups;
            if (Array.isArray(gs)) {
                for (let i = 0; i < gs.length; i++) {
                    const g = gs[i], o = g && g.rgOptions;
                    if (o && o.length) out += "|" + i + (g.bAcceptUnion ? "u:" : ":") + o.join(",");
                }
            }
            if (Array.isArray(s.setSuggestions) && s.setSuggestions.length) out += "|s:" + s.setSuggestions.length;
            return out;
        } catch (e) { return String(Math.random()); }
    }
    function typeGroupKey(f) {
        if (!f) return "";
        try {
            const g0 = f.m_filterSpec && f.m_filterSpec.filterGroups && f.m_filterSpec.filterGroups[0];
            if (!g0 || !Array.isArray(g0.rgOptions)) return "";
            return (g0.bAcceptUnion ? "u:" : ":") + g0.rgOptions.join(",");
        } catch (e) { return ""; }
    }
    let allSetSrc = null, allSet = null;
    function allGamesIds() {
        try {
            const cs = O.collectionStore;
            const c = cs.__sdOrigGetCollection ? cs.__sdOrigGetCollection.call(cs, "type-games") : cs.GetCollection("type-games");
            const all = c && c.allApps;
            if (!Array.isArray(all)) return null;
            if (all !== allSetSrc || all.length !== allSet.size) { allSetSrc = all; allSet = new Set(all.map((a) => a.appid)); }
            return allSet;
        } catch (e) { return null; }
    }
    function withHiddenApps(origApps, id) {
        if (!Array.isArray(origApps)) return origApps;
        const onAll = !id || isAllGames(id);
        let hidApps = null;
        try {
            const h = onAll ? origCol("hidden") : origCol(id);
            hidApps = h && Array.isArray(h.allApps) ? h.allApps : null;
        } catch (e) { hidApps = null; }
        if (!hidApps || !hidApps.length) return origApps;
        const f = libFilter(), fk = filterKey(f);
        const inAll = onAll ? allGamesIds() : null;
        const hit = mergeCache.get(origApps);
        if (hit && hit.hid === hidApps && hit.fk === fk) return hit.merged;
        const have = new Set();
        for (let i = 0; i < origApps.length; i++) {
            if (origApps[i] && origApps[i].appid != null) have.add(origApps[i].appid);
        }
        const extra = [];
        for (let i = 0; i < hidApps.length; i++) {
            const a = hidApps[i];
            if (!a || a.appid == null || have.has(a.appid)) continue;
            if (onAll && (inAll ? !inAll.has(a.appid) : (a.app_type != null && a.app_type !== 1))) continue;
            if (f) { let ok = true; try { ok = !!f.Matches(a); } catch (e) { ok = true; } if (!ok) continue; }
            have.add(a.appid);
            extra.push(a);
        }
        const merged = extra.length ? origApps.concat(extra) : origApps;
        mergeCache.set(origApps, { hid: hidApps, fk: fk, merged: merged });
        return merged;
    }

    function sdJsxInstall(rt, name, list) {
        const cur = rt[name];
        if (typeof cur !== "function") return false;
        const desc = Object.getOwnPropertyDescriptor(rt, name);
        if (desc && !desc.writable && !desc.set) return false;
        const orig = cur;
        const fn = function (type, props, key) {
            if (props && typeof props === "object") {
                if (props === list.ping) { list.seen = true; return arguments.length <= 3 ? orig(type, props, key) : orig.apply(this, arguments); }
                let p = props;
                for (let i = 0; i < list.length; i++) {
                    let r;
                    try { r = list[i].part(type, p); } catch (e) { r = undefined; }
                    if (r && r !== p) p = r;
                }
                if (p !== props) {
                    if (arguments.length <= 3) return orig(type, p, key);
                    const args = Array.prototype.slice.call(arguments);
                    args[1] = p;
                    return orig.apply(this, args);
                }
            }
            return arguments.length <= 3 ? orig(type, props, key) : orig.apply(this, arguments);
        };
        fn.__sdJsxParts = list;
        fn.__sdJsxBase = orig;
        try { rt[name] = fn; } catch (e) { return false; }
        if (rt[name] !== fn) return false;
        try { Object.defineProperty(rt, "__sdJsxParts_" + name, { value: list, configurable: true }); } catch (e) { return false; }
        return true;
    }
    function sdJsxAlive(rt, name) {
        const list = rt ? rt["__sdJsxParts_" + name] : null;
        if (!list || typeof rt[name] !== "function") return false;
        if (!list.ping) list.ping = {};
        list.seen = false;
        try { rt[name]("div", list.ping); } catch (e) {}
        return list.seen === true;
    }
    function sdJsxPrepend(rt, name, key, part) {
        if (typeof rt[name] !== "function") return false;
        let list = rt["__sdJsxParts_" + name];
        if (!list) {
            list = [];
            list.ping = {};
            if (!sdJsxInstall(rt, name, list)) return false;
        } else if (!sdJsxAlive(rt, name)) {
            if (!sdJsxInstall(rt, name, list)) return false;
        }
        for (let i = 0; i < list.length; i++) if (list[i].key === key) { list[i].part = part; return true; }
        list.unshift({ key: key, part: part });
        return true;
    }
    function isRuntime(ex) {
        return ex && typeof ex === "object" && typeof ex.jsx === "function" &&
            typeof ex.jsxs === "function" && "Fragment" in ex;
    }
    function hiddenPart(type, props) {
        if (typeof type === "string" || !props || !Array.isArray(props.appOverviews)) return undefined;
        if (!allGamesChanged()) return undefined;
        if (!("eSortBy" in props || "strCollectionId" in props)) return undefined;
        if (props.childSections) return undefined;
        const pid = pageId();
        const cid = props.strCollectionId || pid;
        if (!here(pid) || !sameCol(cid, pid)) return undefined;
        const next = allGamesList(props.appOverviews, pid);
        if (next === props.appOverviews) return undefined;
        return Object.assign({}, props, { appOverviews: next });
    }
    /* A large PNG cover of the user's own is decoded beside the scrolling, not in its way. */
    const OWN_PNG = /\/customimages\/\d+p\.png/i;
    function ownCoverPart(type, props) {
        if (type !== "img" || !props || typeof props.src !== "string" || props.decoding || !OWN_PNG.test(props.src)) return undefined;
        return Object.assign({ decoding: "async" }, props);
    }
    function installHiddenJsx() {
        const ctxs = [];
        try { if (O && O !== window) ctxs.push(O); } catch (e) {}
        ctxs.push(window);
        for (let i = 0; i < ctxs.length; i++) {
            let rt = null;
            try { rt = ctxs[i].__sdJsxRT; } catch (e) { rt = null; }
            if (isRuntime(rt)) {
                sdJsxPrepend(rt, "jsx", "ownCover", ownCoverPart);
                const a = sdJsxPrepend(rt, "jsx", "allGamesHidden", hiddenPart);
                const b = sdJsxPrepend(rt, "jsxs", "allGamesHidden", hiddenPart);
                if (a || b) return true;
            }
        }
        for (let i = 0; i < ctxs.length; i++) {
            let req = null;
            try { req = ctxs[i].__sdReq; } catch (e) { req = null; }
            if (!req) {
                let chunk = null;
                try { chunk = ctxs[i].webpackChunksteamui; } catch (e) { chunk = null; }
                if (!chunk || typeof chunk.push !== "function") continue;
                try { chunk.push([[Symbol("sdAllGamesHidden")], {}, function (r) { req = r; }]); } catch (e) { req = null; }
            }
            if (typeof req !== "function" || !req.m) continue;
            const ids = Object.keys(req.m);
            for (let k = 0; k < ids.length; k++) {
                let src = "";
                try { src = Function.prototype.toString.call(req.m[ids[k]]); } catch (e) { continue; }
                if (src.length > 4000 || src.indexOf(".jsxs=") < 0 || src.indexOf(".Fragment=") < 0) continue;
                let ex = null;
                try { ex = req(ids[k]); } catch (e) { ex = null; }
                if (isRuntime(ex)) {
                    try { ctxs[i].__sdJsxRT = ex; } catch (e) {}
                    sdJsxPrepend(ex, "jsx", "ownCover", ownCoverPart);
                    const a = sdJsxPrepend(ex, "jsx", "allGamesHidden", hiddenPart);
                    const b = sdJsxPrepend(ex, "jsxs", "allGamesHidden", hiddenPart);
                    if (a || b) return true;
                }
            }
        }
        return false;
    }

    function installHidden() {
        let ok = installHiddenJsx();
        try {
            const cs = O && O.collectionStore;
            if (!cs || typeof cs.GetCollection !== "function") return ok;
            cs.__sdAllGamesHidden = () => allGamesChanged() && here(pageId());
            if (cs.__sdAllGamesHiddenHooked) return true;
            const origGet = cs.GetCollection;
            cs.__sdOrigGetCollection = origGet;
            const faces = new WeakMap();
            cs.GetCollection = function (id) {
                const c = cs.__sdOrigGetCollection.apply(this, arguments);
                if (c && cs.__sdAllGamesHidden && cs.__sdAllGamesHidden() && sameCol(id, pageId())) {
                    let face = faces.get(c);
                    if (!face) {
                        const pid = String(id);
                        face = Object.create(c);
                        Object.defineProperties(face, {
                            visibleApps: { get: () => allGamesList(c.visibleApps, pid), configurable: true, enumerable: true },
                            GetAppCountWithToolsFilter: { value: () => { const v = allGamesList(c.visibleApps, pid); return v ? v.length : 0; }, configurable: true },
                        });
                        faces.set(c, face);
                    }
                    return face;
                }
                return c;
            };
            Object.defineProperty(cs, "__sdAllGamesHiddenHooked", { value: true, configurable: true });
            return true;
        } catch (e) { return ok; }
    }

    function fiberOf(el) {
        if (!el) return null;
        const k = Object.keys(el).find((x) => x.startsWith("__reactFiber"));
        return k ? el[k] : null;
    }
    function pokeMobx(f) {
        if (typeof f.type === "function" && f.stateNode && typeof f.stateNode.forceUpdate === "function") {
            try { f.stateNode.forceUpdate(); return true; } catch (e) {}
        }
        for (let h = f.memoizedState; h; h = h.next) {
            const v = h.memoizedState;
            const adm = v && typeof v === "object" && v.current;
            if (adm && typeof adm.onStoreChange === "function" && "stateVersion" in adm) {
                adm.stateVersion = Symbol();
                adm.onStoreChange();
                return true;
            }
        }
        return false;
    }
    function redraw() {
        if (pageId() === "sd-home") {
            let any = false;
            const seen = new Set();
            document.querySelectorAll(".LibraryHome .ShowcaseHeader, .LibraryHome .CSSGrid_Measure, ._3Sb2o_mQ30IDRh0C72QUUu .ShowcaseHeader, ._3Sb2o_mQ30IDRh0C72QUUu .CSSGrid_Measure").forEach((m) => {
                let f = fiberOf(m), n = 0;
                while (f && n < 80) {
                    const s = f.stateNode, p = f.memoizedProps;
                    if (s && typeof s.ComputeChildSizes === "function" && typeof s.forceUpdate === "function" && !seen.has(s)) {
                        seen.add(s);
                        try { s.forceUpdate(); any = true; } catch (e) {}
                        break;
                    }
                    if (typeof f.type === "function" && p && p.appOverviews && "strCollectionId" in p && !p.childSections && !seen.has(f)) {
                        seen.add(f);
                        if (pokeMobx(f)) any = true;
                    }
                    f = f.return;
                    n++;
                }
            });
            try { window.dispatchEvent(new Event("resize")); } catch (e) {}
            return any;
        }
        let f = fiberOf(document.querySelector(OPTIONS) || document.querySelector(".WYgDg9NyCcMIVuMyZ_NBC"));
        let n = 0;
        while (f && n < 80) {
            const p = f.memoizedProps;
            if (typeof f.type === "function" && p && p.appOverviews && "strCollectionId" in p && !p.childSections) break;
            f = f.return;
            n++;
        }
        if (!f || n >= 80) return false;
        return pokeMobx(f);
    }
    function redrawCollection() {
        const start = document.querySelector(".CSSGrid_Measure") || document.querySelector(".SortingDropDown") || document.querySelector(OPTIONS) || document.querySelector(TITLE_ROW);
        if (!start) return false;
        let target = null;
        const classes = [];
        for (let f = fiberOf(start), d = 0; f && d < 90; d++, f = f.return) {
            const s = f.stateNode, p = f.memoizedProps;
            if (!s || typeof s.forceUpdate !== "function" || s.nodeType) continue;
            if (p && "collectionId" in p && "labelId" in p) { target = s; break; }
            classes.push(s);
        }
        let hit = false;
        if (target) {
            try { target.forceUpdate(); hit = true; } catch (e) {}
        } else {
            for (let i = 0; i < Math.min(classes.length, 6); i++) {
                try { classes[i].forceUpdate(); hit = true; } catch (e) {}
            }
        }
        redraw();
        return hit;
    }
    let typeOnly = null, typeOnlyKey = "";
    function typeFilter() {
        const f = libFilter();
        if (!f) return null;
        const k = typeGroupKey(f);
        if (typeOnly && typeOnlyKey === k) return typeOnly;
        try {
            const spec = f.m_filterSpec;
            const g = Object.create(Object.getPrototypeOf(f));
            g.m_filterSpec = Object.assign({}, spec, { strSearchText: "", filterGroups: spec.filterGroups.map((x, i) => (i === 0 ? x : Object.assign({}, x, { rgOptions: [] }))) });
            typeOnly = g; typeOnlyKey = k;
            return g;
        } catch (e) { return null; }
    }
    /* The games of this page before the kinds are taken out. */
    function pageGames() {
        const c = colOf(pageId());
        if (!c) return [];
        if (hidden === "hide") return c.visibleApps || [];
        return hidden === "" ? c.allApps || [] : hiddenOf(c);
    }
    let hidList = null, hidKey = null;
    function hiddenOf(c) {
        const h = origCol("hidden"), all = (c && c.allApps) || [], ids = (h && h.allApps) || [];
        if (hidList && hidKey[0] === all && hidKey[1] === ids && hidKey[2] === all.length && hidKey[3] === ids.length) return hidList;
        const set = new Set(ids.map((a) => a.appid));
        hidKey = [all, ids, all.length, ids.length];
        return (hidList = all.filter((a) => set.has(a.appid)));
    }
    function kindCounts() {
        const early = !!window.sdEarly && window.sdEarly.ready();
        const n = { f2p: 0, unplayedF2p: 0, ea: early ? 0 : null, demo: 0, playtest: 0, nonsteam: 0, hidden: 0 };
        try {
            pageGames().forEach((a) => {
                if (early && isEarly(a)) n.ea++;
                const k = kindOf(a);
                if (!k) return;
                n[k]++;
                if (k === "f2p" && !Number(a.minutes_playtime_forever || 0)) n.unplayedF2p++;
            });
            n.hidden = hiddenOf(colOf(pageId())).length;
        } catch (e) {}
        return n;
    }
    function apply() {
        installHidden();
        redrawCollection();
    }
    window.__sdCCSAPI = {
        here: () => here(pageId()),
        hidden: () => hidden,
        setHidden(v) {
            if (MODES.indexOf(v) < 0 || hidden === v) return;
            hidden = v;
            saveHidden();
            apply();
        },
        kinds: () => Object.assign({}, kinds),
        kindCounts: () => kindCounts(),
        setKind(k, v) {
            if (!(k in kinds) || kinds[k] === v || (k === "unplayed" ? typeof v !== "boolean" : MODES.indexOf(v) < 0)) return;
            kinds[k] = v;
            saveKinds();
            apply();
        },
        size: () => shown(),
        setSize(v) {
            const id = pageId();
            v = Number(v);
            if (!id || !(v >= 1 && v <= 3) || sizes[id] === v) return;
            sizes[id] = v;
            save();
            if (install()) {
                if (id === "sd-home") redraw();
                else if (store) redraw();
                else redrawCollection();
            }
        },
        total() {
            try {
                const id = pageId();
                const c = colOf(id);
                const l = hidden === "" ? c.allApps : hidden === "only" ? pageGames() : c.visibleApps;
                if (!Array.isArray(l)) return 0;
                const tk = typeGroupKey(libFilter());
                const len = l.length;
                const first = len && l[0] ? l[0].appid : 0;
                const last = len && l[len - 1] ? l[len - 1].appid : 0;
                if (totalCache && totalCache.id === id && totalCache.hid === hidden &&
                    totalCache.len === len && totalCache.first === first &&
                    totalCache.last === last && totalCache.tk === tk) {
                    return totalCache.n;
                }
                const g = typeFilter();
                let n = 0;
                if (!g) {
                    n = len;
                } else {
                    for (let i = 0; i < len; i++) { try { if (g.Matches(l[i])) n++; } catch (e) { n++; } }
                }
                totalCache = { id: id, hid: hidden, len: len, first: first, last: last, tk: tk, n: n };
                return n;
            } catch (e) { return 0; }
        }
    };
    let totalCache = null;
    let lastIdleSig = "";
    function idleSig(id) {
        let cl = "";
        try {
            const c = colOf(id);
            if (c) cl = (c.visibleApps ? c.visibleApps.length : 0) + ":" + (c.allApps ? c.allApps.length : 0);
        } catch (e) {}
        const fk = window.__sdToolbar ? "" : filterKey(libFilter());
        return [
            id,
            sizeNow(),
            shown(),
            hidden,
            kindsKey(),
            cl,
            fk,
            run.applied ? 1 : 0,
            run.hidApplied ? 1 : 0,
            store ? 1 : 0
        ].join("§");
    }
    function run() {
        const id = pageId();
        if (!id) { lastIdleSig = ""; return; }
        const size = sizeNow();
        const wasIn = size || Object.keys(sizes).length ? install() : false;
        if (id === "sd-home") {
            if (wasIn && size && !run.applied) { run.applied = redraw(); }
            lastIdleSig = idleSig(id);
            return;
        }
        const onAll = here(id);
        if (onAll) installHidden();
        if (onAll && allGamesChanged() && !run.hidApplied) { run.hidApplied = redrawCollection(); }
        if (wasIn && size && !run.applied) { run.applied = redraw(); }
        lastIdleSig = idleSig(id);
    }

    let queued = 0, unlisten = null;
    function queue() {
        if (queued) return;
        queued = setTimeout(() => { queued = 0; try { run(); } catch (e) {} }, 120);
    }
    (function listen() {
        const h = history();
        if (!h || typeof h.listen !== "function") { setTimeout(listen, 1000); return; }
        unlisten = h.listen(() => { run.applied = false; run.hidApplied = false; lastIdleSig = ""; queue(); });
    })();
    window.addEventListener("unload", () => {
        if (unlisten) { try { unlisten(); } catch (e) {} unlisten = null; }
        /* The parts of the library's other files leave with this window as well; the next one brings its own. */
        let rt = null;
        try { rt = O.__sdJsxRT; } catch (e) { rt = null; }
        if (rt && O !== window) ["jsx", "jsxs"].forEach((n) => { const l = rt["__sdJsxParts_" + n]; if (Array.isArray(l)) l.length = 0; });
    });
    setInterval(() => {
        if (document.hidden) return;
        const id = pageId();
        if (!id) return;
        if ((!sizeNow() || store || sizeJsxOk) && idleSig(id) === lastIdleSig) return;
        queue();
    }, 1000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { lastIdleSig = ""; queue(); } });
    document.addEventListener("sd-early", () => { if (kinds.ea && here(pageId())) apply(); });
    installHidden();
    queue();
})();
