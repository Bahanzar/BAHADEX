/* Recordings & Screenshots: date groups, sorting, card size. */
(function () {
    "use strict";
    if (window.__sdMediaMgr) return;
    window.__sdMediaMgr = true;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
    const TR = /^tr/i.test(root.lang || navigator.language || "");
    const KEY = "sd-media-v1";
    const T = (tr, en) => (TR ? tr : en);

    const DEF = { tab: "local", dir: "desc", group: "session", size: "s", cloud: "all" };
    const OPEN_VIEW = { tab: "local", group: "session" };
    const ZOOM = 1.12;
    let PREF = Object.assign({}, DEF);
    try { Object.assign(PREF, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
    const subs = new Set();
    function savePref() { try { localStorage.setItem(KEY, JSON.stringify(PREF)); } catch (e) {} }
    function setPref(p) {
        let changed = false;
        for (const k in p) if (PREF[k] !== p[k]) { PREF[k] = p[k]; changed = true; }
        if (!changed) return;
        savePref();
        subs.forEach((f) => { try { f(); } catch (e) {} });
    }

    let R = null, RD = null, CLS = null, ITEM_CLS = null;
    function modules() {
        if (!R && O && O.SP_REACT && O.SP_REACT.useState && O.SP_REACT.createElement) R = O.SP_REACT;
        if (!RD && O && O.SP_REACTDOM && O.SP_REACTDOM.createPortal) RD = O.SP_REACTDOM;
        if ((!CLS || !ITEM_CLS) && O && O.MILLENNIUM_API && typeof O.MILLENNIUM_API.findAllModules === "function") {
            try {
                if (!CLS) {
                    const m1 = O.MILLENNIUM_API.findAllModules((m) => m && typeof m === "object" && typeof m.ScreenshotList === "string" && typeof m.ScreenshotListItemRow === "string");
                    if (m1 && m1.length) CLS = m1[0];
                }
                if (!ITEM_CLS) {
                    const m2 = O.MILLENNIUM_API.findAllModules((m) => m && typeof m === "object" && typeof m.BackgroundImageGlow === "string" && typeof m.ListItemThumbnailImg === "string");
                    if (m2 && m2.length) ITEM_CLS = m2[0];
                }
            } catch (e) {}
        }
        if (R && RD && CLS && ITEM_CLS) return true;
        let req = null;
        try { O.webpackChunksteamui.push([[Symbol("sdMedia")], {}, (r) => { req = r; }]); } catch (e) { req = null; }
        if (!req || !req.m) return !!(R && RD);
        const ids = Object.keys(req.m);
        for (let i = 0; i < ids.length && !(R && RD && CLS); i++) {
            let src = "";
            try { src = Function.prototype.toString.call(req.m[ids[i]]); } catch (e) { continue; }
            if (!R && src.indexOf(".useLayoutEffect=") >= 0 && src.indexOf(".createElement=") >= 0 && src.indexOf(".useSyncExternalStore=") >= 0) {
                try { const ex = req(ids[i]); if (ex && ex.useState && ex.createElement) R = ex; } catch (e) {}
            } else if (!RD && src.indexOf(".createPortal=") >= 0 && src.indexOf(".flushSync=") >= 0) {
                try { const ex = req(ids[i]); if (ex && ex.createPortal) RD = ex; } catch (e) {}
            } else if (!CLS && src.length < 20000 && src.indexOf("ScreenshotListItemRow:") >= 0) {
                try { const ex = req(ids[i]); if (ex && ex.ScreenshotList) CLS = ex; } catch (e) {}
            }
        }
        return !!(R && RD);
    }

    let QC = null;
    function fiberOf(el) { for (const k in el) if (k.indexOf("__reactFiber$") === 0) return el[k]; return null; }
    function findQC(el) {
        if (QC) return QC;
        let f = el ? fiberOf(el) : null;
        for (let d = 0; f && d < 400; d++, f = f.return) {
            const p = f.memoizedProps;
            if (p && p.client && typeof p.client.getQueryData === "function") { QC = p.client; break; }
        }
        return QC;
    }
    let kept = false;
    function keepCloud() {
        if (kept || !QC || typeof QC.setQueryDefaults !== "function") return;
        try { QC.setQueryDefaults(["screenshots", "remote"], { gcTime: Infinity, staleTime: Infinity }); kept = true; } catch (e) {}
    }
    function localData() {
        if (!QC) return null;
        try { return QC.getQueryData(["screenshots", "local"]) || null; } catch (e) { return null; }
    }

    /* Steam learns a non-Steam game's cloud number only here; without it the game page counts every screenshot. */
    let cloudGames = null;
    const plain = (s) => String(s || "").trim().toLowerCase();
    async function askCloudGames() {
        const vp = window.sdViteProto, sid = O.App && O.App.m_CurrentUser && O.App.m_CurrentUser.strSteamID;
        if (!vp || !sid) return null;
        const bytes = [].concat(vp.encFixed64(1, sid), vp.encUInt(4, 1), vp.encUInt(5, 1), vp.encStr(6, "myfiles"), vp.encUInt(9, 30), vp.encUInt(14, 4), vp.encBool(36, true));
        const res = await vp.sendRaw("PublishedFile.GetUserFiles#1", bytes, "CPublishedFile_GetUserFiles_Request", { timeout: 8000 });
        if (!res || res.er !== 1) return null;
        const games = new Map();
        vp.readFields(res.raw, (fn, v, wt) => {
            if (fn !== 4 || wt !== 2) return;
            let name = "", no = 0;
            vp.readFields(v, (f, x, w) => { if (f === 2 && w === 2) name = vp.decStr(x); else if (f === 3 && w === 0) no = Number(x); });
            if (no) games.set(plain(name), { no: no, name: name });
        });
        return games;
    }
    async function learnCloudGame(st, known, id) {
        const ov = O.appStore.GetAppOverviewByAppID(id);
        if (!ov) return;
        cloudGames = cloudGames || askCloudGames().catch(() => null);
        const games = await cloudGames;
        if (!games) { cloudGames = null; return; }
        const hit = games.get(plain(ov.display_name)) || games.get(plain(st.GetShortcutDisplayName(ov.gameid)));
        if (!hit || known(id) !== undefined) return;
        st.SetShortcutOverride(id, hit.no);
        st.SetShortcutDisplayName(ov.gameid, hit.name);
        findQC(document.querySelector("#root > div") || document.body.firstElementChild);
        if (QC) QC.invalidateQueries({ predicate: (q) => { const k = q.queryKey; return k[0] === "screenshots" && k[1] === "remote" && !!k[2] && !!k[2].listSource && k[2].listSource.gameid === ov.gameid; } });
    }
    let countTries = 0;
    (function countShortcuts() {
        const st = O.screenshotStore;
        if (!st || typeof st.GetShortcutOverride !== "function") { if (countTries++ < 30) setTimeout(countShortcuts, 1000); return; }
        const known = st.__sdKnown || (st.__sdKnown = st.GetShortcutOverride.bind(st)), asked = new Set();
        st.GetShortcutOverride = (id) => {
            const no = known(id);
            if (no !== undefined) return no;
            if (!asked.has(id)) { asked.add(id); setTimeout(() => { learnCloudGame(st, known, id).catch(() => {}); }, 0); }
            return id;
        };
    })();

    function timeOf(it) {
        if (!it) return 0;
        if (it.type === "screenshot") return it.rtCreated || 0;
        const s = it.summary || {};
        if (it.type === "clip") return s.date_clipped ? s.date_clipped + (parseInt(s.duration_ms, 10) || 0) / 1000 : (s.date_recorded || 0);
        if (it.type === "recording") return s.most_recent_start_time || 0;
        return 0;
    }
    function gameOf(it) {
        if (!it) return "";
        if (it.strGameID) return String(it.strGameID);
        const s = it.summary || {};
        return String(s.game_id || "");
    }
    function keyOf(it) {
        if (it && it.local && it.local.hHandle != null) return it.local.strGameID + "_" + it.local.hHandle;
        return it ? String(it.type + ":" + it.id) : "";
    }
    function uploaded(it) { return !!(it && (it.bUploaded || (it.local && it.local.bUploaded) || it.remote)); }
    const nameCache = new Map();
    function gameName(id, it) {
        if (it && it.strShortcutName) return it.strShortcutName;
        if (nameCache.has(id)) return nameCache.get(id);
        let n = "";
        try {
            const ov = O.appStore && (O.appStore.GetAppOverviewByGameID ? O.appStore.GetAppOverviewByGameID(id) : O.appStore.GetAppOverviewByAppID(Number(id)));
            n = (ov && ov.display_name) || "";
        } catch (e) { n = ""; }
        if (n) nameCache.set(id, n);
        return n || id;
    }
    const LOC = TR ? "tr-TR" : "en-US";
    const fmtMonth = (d) => d.toLocaleDateString(LOC, { month: "long", year: "numeric" });
    const fmtDay = (d) => d.toLocaleDateString(LOC, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const fmtShortDay = (d) => d.toLocaleDateString(LOC, { day: "numeric", month: "short" });
    const fmtTime = (d) => d.toLocaleTimeString(LOC, { hour: "2-digit", minute: "2-digit" });
    const monthKey = (t) => { const d = new Date(t * 1000); return d.getFullYear() * 100 + d.getMonth(); };
    const SESSION_GAP = 3600;

    const S = {
        list: null,
        steamList: null,
        ordered: [],
        filter: null, onFilterChange: null, setSelected: null, onSelectModeActiveChange: null,
        memo: { key: "", base: null, local: null, tab: "", out: null },
        mem: {},
        grid: null,
        active: false,
        opened: false,
        win: null,
        lastOpenedKey: ""
    };
    const gridSubs = new Set();
    function gridChanged() { gridSubs.forEach((f) => { try { f(); } catch (e) {} }); }
    function sweepNavTrees() {
        try {
            const F = O.FocusNavController;
            const ctxs = (F && F.m_rgAllContexts) || [];
            ctxs.forEach((ctx) => {
                const list = ctx && ctx.m_rgGamepadNavigationTrees;
                if (!Array.isArray(list) || typeof ctx.UnregisterGamepadNavigationTree !== "function") return;
                list.filter((t) => {
                    try {
                        return t && /^root-clipmanager/.test(String(t.m_ID || "")) && t.m_window && t.m_window.closed &&
                            t !== ctx.m_LastActiveNavTree && t !== ctx.m_LastActiveFocusNavTree;
                    } catch (e) { return false; }
                }).forEach((t) => { try { ctx.UnregisterGamepadNavigationTree(t).catch(() => {}); } catch (e) {} });
            });
        } catch (e) {}
    }
    function freshOpen() {
        let closed = false;
        try { closed = !!(S.win && S.win.closed); } catch (e) { closed = true; }
        if (S.opened && !closed) return;
        S.opened = true;
        S.win = null;
        sweepNavTrees();
        S.mem = {};
        goneSeen = null;
        goneT = 0;
        let changed = false;
        for (const k in OPEN_VIEW) if (PREF[k] !== OPEN_VIEW[k]) { PREF[k] = OPEN_VIEW[k]; changed = true; }
        if (changed) savePref();
    }
    function refresh() {
        if (S.onFilterChange && S.filter) { try { S.onFilterChange(Object.assign({}, S.filter)); } catch (e) {} }
    }
    function filterKey(f) {
        if (!f) return "";
        const ls = f.listSource || {};
        return [PREF.tab, ls.type, ls.gameid || (ls.phase && ls.phase.game_id) || "", f.mediaType, f.uploadStatus].join("|");
    }
    function canOverride(f) {
        if (!f) return false;
        const ls = f.listSource || {};
        if (ls.type === "phase") return false;
        return true;
    }
    function buildList(props) {
        const f = props.filter;
        const base = props.sortedItems || [];
        if (!canOverride(f)) return null;
        const ls = f.listSource || {};
        const game = ls.type === "app" ? String(ls.gameid) : "";
        const mt = f.mediaType || "all";
        const us = f.uploadStatus || "all";
        const local = localData();
        if (local) watchGone(local);
        const m = S.memo;
        const k = filterKey(f);
        if (m.key === k && m.base === base && m.local === local && m.tab === PREF.tab && m.out) return m.out;
        let out;
        if (PREF.tab === "cloud") {
            out = base.filter((it) => it && it.type === "screenshot" && (it.remote || (it.local && it.bUploaded)));
        } else {
            if (!local || !local.rgOrder) return null;
            out = [];
            if (mt === "all" || mt === "screenshot") {
                for (let i = 0; i < local.rgOrder.length; i++) {
                    const it = local.screenshots[local.rgOrder[i]];
                    if (!it) continue;
                    if (game && String(it.strGameID) !== game) continue;
                    const up = !!it.bUploaded;
                    if (us === "uploaded" && !up) continue;
                    if (us === "notuploaded" && up) continue;
                    out.push(it);
                }
            }
            for (let i = 0; i < base.length; i++) {
                const it = base[i];
                if (it && it.type !== "screenshot") out.push(it);
            }
        }
        out.__sdMM = true;
        m.key = k; m.base = base; m.local = local; m.tab = PREF.tab; m.out = out;
        return out;
    }

    let pumpT = 0;
    function cloudPump(props, n) {
        if (pumpT || !props.bHasNextPage || typeof props.onRequestLoad !== "function") return;
        const fn = props.onRequestLoad;
        pumpT = setTimeout(() => { pumpT = 0; if (PREF.tab === "cloud") { try { fn(); } catch (e) {} } }, 150);
    }

    let gpT = 0, gpV = false;
    function gamepadUI() {
        const now = Date.now();
        if (now - gpT < 1000) return gpV;
        gpT = now;
        try {
            const su = O.SteamUIStore;
            let v = su.IsGamepadUIWindowActive;
            if (typeof v === "function") v = v.call(su);
            const ws = su.WindowStore;
            gpV = !!v || !!(ws && typeof ws.BHasGamepadUIMainWindow === "function" && ws.BHasGamepadUIMainWindow());
        } catch (e) { gpV = false; }
        return gpV;
    }

    let GRID_TYPE = null;
    let baseJsx = null;
    function isGridProps(p) {
        return p && Array.isArray(p.items) && typeof p.renderItem === "function" && "nInitialScroll" in p && "topPadding" in p && !p.sortedItems;
    }
    function part(type, props) {
        if (!props || typeof props !== "object") return undefined;
        if (typeof type === "string") {
            if (S.active && type === "div" && Array.isArray(props.children) && props.children.length === 3 && isDelTitle(props.children[0])) {
                const asked = askWhere(props);
                if (asked) return asked;
                const warn = baseJsx("div", { className: "sd-mm-delwarn", children: T("Buluta yüklenmiş olanların Steam Bulut'taki kopyası da silinir.", "Uploaded items are also deleted from Steam Cloud.") }, "sd-mm-delwarn");
                return Object.assign({}, props, { children: [props.children[0], props.children[1], warn, props.children[2]] });
            }
            if (S.active && S.grid && type === "img" && typeof props.className === "string") {
                const bgCls = ITEM_CLS && ITEM_CLS.BackgroundImageGlow;
                const thCls = ITEM_CLS && ITEM_CLS.ListItemThumbnailImg;
                if (props.className.indexOf("BackgroundImageGlow") >= 0 || (bgCls && props.className.indexOf(bgCls) >= 0)) {
                    return props.src !== undefined ? Object.assign({}, props, { src: undefined }) : undefined;
                }
                if ((props.className.indexOf("ListItemThumbnailImg") >= 0 || (thCls && props.className.indexOf(thCls) >= 0)) && !props.decoding) {
                    return Object.assign({}, props, { decoding: "async" });
                }
            }
            return undefined;
        }
        if (props.sortedItems) {
            if (typeof props.renderItem === "function" && props.filter && typeof props.onFilterChange === "function" && "selectModeActive" in props) {
                if (gamepadUI()) { S.active = false; return undefined; }
                S.active = true;
                freshOpen();
                S.filter = props.filter;
                S.onFilterChange = props.onFilterChange;
                S.setSelected = props.setSelected || S.setSelected;
                S.onSelectModeActiveChange = props.onSelectModeActiveChange || S.onSelectModeActiveChange;
                S.selectMode = !!props.selectModeActive;
                if (props.sortedItems.__sdMM) return undefined;
                S.steamList = props.sortedItems;
                let list = null;
                try { list = buildList(props); } catch (e) { list = null; }
                if (!list) return undefined;
                S.list = list;
                const np = Object.assign({}, props, { sortedItems: list, numTotal: list.length });
                if (PREF.tab !== "cloud") np.bHasNextPage = false;
                else {
                    cloudPump(props, list.length);
                    if (!list.length && props.bHasNextPage) np.bLoadingInitialData = true;
                }
                return np;
            }
            if (S.active && props.openedItem !== undefined && typeof props.setOpenedItem === "function" && Array.isArray(props.sortedItems)) {
                const ol = S.ordered;
                if (ol && ol.length && props.sortedItems !== ol) return Object.assign({}, props, { sortedItems: ol });
            }
            return undefined;
        }
        if (S.active && Array.isArray(props.rgSelected) && typeof props.fnDismiss === "function") { S.delSel = props; return undefined; }
        if (S.active && props.screenshot && "summoningElement" in props) { S.menuShot = props.screenshot; return undefined; }
        if (S.active && S.menuShot && typeof props.onDelete === "function" && Array.isArray(props.additionalOptions)) { DEL_OF.set(props.onDelete, S.menuShot); return undefined; }
        if (props.screenshot && "handle" in props) { S.viewShot = props.screenshot; return undefined; }
        if (props.count && props.count.total === 1) {
            if (S.viewShot && typeof props.onDelete === "function") { DEL_OF.set(props.onDelete, S.viewShot); return undefined; }
            if (typeof props.onConfirm === "function" && typeof props.onRequestClose === "function") { S.viewAsk = DEL_OF.get(props.onConfirm) || null; return undefined; }
        }
        if (S.viewAsk && props.strTitle && typeof props.onOK === "function" && typeof props.onCancel === "function") return askWhereView(props);
        if (S.active && props.bDestructiveWarning && typeof props.onOK === "function") return askWhereOne(props);
        if (!GRID_TYPE && typeof props.renderItem === "function" && isGridProps(props)) { GRID_TYPE = type; return undefined; }
        if (S.active) {
            if (props.options && props.searchFilter) return gameMenu(props) || undefined;
            if (Array.isArray(props.children)) return swapChildren(props);
        }
        return undefined;
    }
    const RECENT_N = 10;
    const gameMenuMemo = new WeakMap();
    function lastPlayed(gid) {
        try {
            const ov = O.appStore.GetAppOverviewByGameID ? O.appStore.GetAppOverviewByGameID(gid) : O.appStore.GetAppOverviewByAppID(Number(gid));
            return (ov && ov.rt_last_time_played) || 0;
        } catch (e) { return 0; }
    }
    function gameMenu(props) {
        const opts = props.options;
        if (!Array.isArray(opts) || opts.length < 4 || typeof props.searchFilter !== "function" || typeof props.renderLabel !== "function" || typeof props.onChange !== "function") return null;
        const o0 = opts[0];
        if (!o0 || !o0.data || o0.data.type !== "recents") return null;
        if (opts.__sdGames) return null;
        const hit = gameMenuMemo.get(opts);
        if (hit && hit.src === props) return hit.out;
        const ranked = [];
        for (let i = 1; i < opts.length; i++) {
            const d = opts[i] && opts[i].data;
            if (!d || d.type !== "app" || !d.gameid) continue;
            const t = lastPlayed(d.gameid);
            if (t > 0) ranked.push({ o: opts[i], t: t });
        }
        if (ranked.length < 2) return null;
        ranked.sort((a, b) => b.t - a.t);
        const top = ranked.slice(0, RECENT_N).map((r) => ({ data: r.o.data, label: r.o.label, __sdRecent: true }));
        const sep = () => ({ data: { type: "sd-sep" }, label: "", __sdSep: true });
        const list = [o0, sep()].concat(top, [sep()], opts.slice(1));
        list.__sdGames = true;
        const sf = props.searchFilter, rl = props.renderLabel, oc = props.onChange;
        const out = Object.assign({}, props, {
            options: list,
            searchFilter: (o, q) => (q && String(q).trim() ? sf(o.filter((x) => !x.__sdRecent && !x.__sdSep), q) : o),
            renderLabel: (o) => {
                if (o && o.__sdSep) return baseJsx("div", { className: "sd-mm-gsep", "aria-hidden": "true" });
                if (o === o0 && typeof o.label === "string") {
                    const i = o.label.lastIndexOf(" - ");
                    if (i > 0) return o.label.slice(i + 3);
                }
                return rl(o);
            },
            onChange: (o) => { if (o && o.__sdSep) return; oc(o); }
        });
        gameMenuMemo.set(opts, { src: props, out: out });
        return out;
    }

    function swapChildren(props) {
        const ch = props.children;
        let gi = -1, hi = -1, has = false;
        for (let i = 0; i < ch.length; i++) {
            const c = ch[i];
            if (!c || typeof c !== "object") continue;
            if (GRID_TYPE && c.type === GRID_TYPE && c.props && c.props.topPadding > 0) gi = i;
            else if (c.type === Toolbar || (c.key === "sd-mm-toolbar")) has = true;
            else if (c.props && "numFiltered" in c.props && "haveContent" in c.props && c.props.filter) hi = i;
        }
        if ((gi < 0 && hi < 0) || !baseJsx || !modules()) return undefined;
        const out = ch.slice();
        const B = boundary();
        if (gi >= 0) {
            const gp = Object.assign({}, ch[gi].props);
            out[gi] = B ? baseJsx(B, { fallback: () => baseJsx(GRID_TYPE, gp), children: baseJsx(Grid, gp) }, ch[gi].key != null ? ch[gi].key : "sd-mm-grid")
                : baseJsx(Grid, gp, ch[gi].key != null ? ch[gi].key : "sd-mm-grid");
        }
        if (hi >= 0 && !has) out.push(B ? baseJsx(B, { fallback: () => null, children: baseJsx(Toolbar, {}) }, "sd-mm-toolbar") : baseJsx(Toolbar, {}, "sd-mm-toolbar"));
        return Object.assign({}, props, { children: out });
    }

    /* An error here must not take Steam's window down */
    let Boundary = null;
    function boundary() {
        if (Boundary || !R || !R.Component) return Boundary;
        Boundary = class extends R.Component {
            constructor(p) { super(p); this.state = { failed: false }; }
            static getDerivedStateFromError() { return { failed: true }; }
            componentDidCatch(e) { try { console.warn("[BAHADEX] MediaManager:", e); } catch (x) {} }
            render() { return this.state.failed ? this.props.fallback() : this.props.children; }
        };
        return Boundary;
    }

    const THUMB_W = 640;
    const CDN = /^https:\/\/images\.steamusercontent\.com\//;
    const LOOPBACK = /^https:\/\/steamloopback\.host\/.+\/screenshots\/[^/]+$/;
    function thumbState(win) {
        if (win.__sdThumbs) return win.__sdThumbs;
        const st = { win: win, mem: new Map(), queue: [], queued: new Set(), busy: 0, db: null, dbTried: false, still: 0, viewY: 0, subs: new Set(), notifyT: 0, copies: new WeakMap() };
        win.__sdThumbs = st;
        try {
            win.addEventListener("pagehide", () => {
                try { st.mem.forEach((u) => { try { win.URL.revokeObjectURL(u); } catch (e) {} }); } catch (e) {}
                st.mem.clear(); st.queue.length = 0; st.queued.clear(); st.subs.clear();
                try { if (st.db) st.db.close(); } catch (e) {}
                st.db = null; st.dbTried = true;
                try { delete win.__sdThumbs; } catch (e) {}
                setTimeout(sweepNavTrees, 1500);
                setTimeout(sweepNavTrees, 6000);
            }, { once: true });
        } catch (e) {}
        setTimeout(() => pruneThumbs(st), 5000);
        setTimeout(() => pruneThumbs(st), 20000);
        return st;
    }
    function pruneThumbs(st) {
        let closed = true;
        try { closed = st.win.closed; } catch (e) { closed = true; }
        if (st.pruned || closed) return;
        const local = localData();
        if (!local || !local.rgOrder || !local.rgOrder.length || !local.screenshots) return;
        st.pruned = true;
        const keep = new Set();
        for (let i = 0; i < local.rgOrder.length; i++) {
            const it = local.screenshots[local.rgOrder[i]];
            if (it && it.strUrl) keep.add(it.strUrl);
        }
        thumbDb(st).then((db) => {
            if (!db) return;
            try {
                const os = db.transaction("thumbs", "readwrite").objectStore("thumbs");
                const rq = os.getAllKeys();
                rq.onsuccess = () => {
                    (rq.result || []).forEach((k) => { if (typeof k === "string" && LOOPBACK.test(k) && !keep.has(k)) os.delete(k); });
                };
            } catch (e) {}
        });
    }
    function thumbDb(st) {
        if (st.db || st.dbTried) return Promise.resolve(st.db);
        st.dbTried = true;
        return new Promise((res) => {
            let done = false;
            const fin = (db) => { if (!done) { done = true; st.db = db; res(db); } };
            setTimeout(() => fin(null), 3000);
            try {
                const rq = st.win.indexedDB.open("sd-media", 1);
                rq.onupgradeneeded = () => { try { rq.result.createObjectStore("thumbs"); } catch (e) {} };
                rq.onsuccess = () => fin(rq.result);
                rq.onerror = () => fin(null);
            } catch (e) { fin(null); }
        });
    }
    function dbGet(db, key) {
        return new Promise((res) => {
            try { const rq = db.transaction("thumbs", "readonly").objectStore("thumbs").get(key); rq.onsuccess = () => res(rq.result || null); rq.onerror = () => res(null); }
            catch (e) { res(null); }
        });
    }
    function dbPut(db, key, val) {
        try { db.transaction("thumbs", "readwrite").objectStore("thumbs").put(val, key); } catch (e) {}
    }
    function thumbNotify(st) {
        if (st.notifyT) return;
        const wait = Date.now() - st.still < 180 ? 140 : 50;
        st.notifyT = st.win.setTimeout(() => { st.notifyT = 0; st.subs.forEach((f) => { try { f(); } catch (e) {} }); }, wait);
    }
    async function thumbMake(st, job) {
        const url = job.url, it = job.it;
        const db = await thumbDb(st);
        let blob = job.miss ? null : (db ? await dbGet(db, url) : null);
        if (!blob) {
            if (Date.now() - st.still < 150) { job.miss = true; return "later"; }
            const ctl = new st.win.AbortController();
            const to = st.win.setTimeout(() => ctl.abort(), 8000);
            let r = null;
            try { r = await st.win.fetch(url, { signal: ctl.signal }); } catch (e) { r = null; }
            st.win.clearTimeout(to);
            if (!r || !r.ok) return null;
            const src = await r.blob();
            const w = THUMB_W, hgt = Math.max(1, Math.round(THUMB_W * ((it.nHeight || 9) / (it.nWidth || 16))));
            const bm = await st.win.createImageBitmap(src, { resizeWidth: w, resizeHeight: hgt, resizeQuality: "medium" });
            const c = new st.win.OffscreenCanvas(w, hgt);
            c.getContext("2d").drawImage(bm, 0, 0);
            bm.close();
            blob = await c.convertToBlob({ type: "image/webp", quality: 0.82 });
            if (db && blob) dbPut(db, url, blob);
        }
        return blob ? st.win.URL.createObjectURL(blob) : null;
    }
    function thumbPump(st) {
        const moving = Date.now() - st.still < 150;
        let waiting = false;
        while (st.busy < 3) {
            let bi = -1, bd = Infinity;
            for (let i = 0; i < st.queue.length; i++) {
                const q = st.queue[i];
                if (moving && q.miss) { waiting = true; continue; }
                const d = Math.abs(q.y - st.viewY);
                if (d < bd) { bd = d; bi = i; }
            }
            if (bi < 0) break;
            const job = st.queue.splice(bi, 1)[0];
            st.busy++;
            thumbMake(st, job).then((u) => {
                if (u === "later") { st.queue.push(job); return; }
                st.queued.delete(job.url);
                if (u) { st.mem.set(job.url, u); thumbNotify(st); }
            }, () => { st.queued.delete(job.url); }).then(() => { st.busy--; thumbPump(st); });
        }
        if (waiting && !st.retryT) st.retryT = st.win.setTimeout(() => { st.retryT = 0; thumbPump(st); }, 170);
    }
    function thumbFor(st, it, y) {
        const url = it && it.type === "screenshot" ? it.strUrl : null;
        if (!url) return null;
        if (CDN.test(url)) return url.indexOf("?") < 0 ? url + "?imw=" + THUMB_W + "&imh=" + Math.round(THUMB_W * 9 / 16) + "&ima=fit&impolicy=Letterbox&imcolor=%23000000&letterbox=false" : null;
        if (!LOOPBACK.test(url)) return null;
        const got = st.mem.get(url);
        if (got) return got;
        if (!st.queued.has(url)) {
            st.queued.add(url);
            st.queue.push({ url: url, it: it, y: y || 0 });
            if (st.queue.length > 240) { const old = st.queue.shift(); st.queued.delete(old.url); }
            st.win.setTimeout(() => thumbPump(st), 0);
        }
        return url.replace(/\/screenshots\/([^/]+)$/, "/screenshots/thumbnails/$1");
    }
    function cardItem(st, it, y) {
        if (!st) return it;
        const src = thumbFor(st, it, y);
        if (!src || src === it.strUrl) return it;
        const c = st.copies.get(it);
        if (c && c.strUrl === src) return c;
        const copy = Object.assign({}, it, { strUrl: src });
        st.copies.set(it, copy);
        return copy;
    }

    const SIZE = { l: 440, m: 330, s: 230 };
    const GAP_X = 10, GAP_Y = 12, HEAD_H = 46, HEAD_FIRST = 34;

    function groupItems(items) {
        const dir = PREF.dir === "asc" ? 1 : -1;
        const arr = items.slice().sort((a, b) => (timeOf(a) - timeOf(b)) * dir);
        const g = PREF.group;
        const groups = [];
        if (g === "none") {
            groups.push({ key: "all", label: "", items: arr });
        } else if (g === "session") {
            const byGame = new Map();
            items.forEach((it) => { const k = gameOf(it); if (!byGame.has(k)) byGame.set(k, []); byGame.get(k).push(it); });
            const sess = [];
            byGame.forEach((list, gid) => {
                list.sort((a, b) => timeOf(a) - timeOf(b));
                let cur = null;
                list.forEach((it) => {
                    const t = timeOf(it);
                    if (!cur || t - cur.end > SESSION_GAP) { cur = { gid: gid, start: t, end: t, items: [] }; sess.push(cur); }
                    cur.end = t; cur.items.push(it);
                });
            });
            sess.sort((a, b) => (a.start - b.start) * dir);
            sess.forEach((s) => {
                if (dir < 0) s.items.reverse();
                const d0 = new Date(s.start * 1000), d1 = new Date(s.end * 1000);
                const same = d0.toDateString() === d1.toDateString();
                const when = s.end - s.start < 60 ? fmtShortDay(d0) + " " + fmtTime(d0)
                    : fmtShortDay(d0) + " " + fmtTime(d0) + "–" + (same ? "" : fmtShortDay(d1) + " ") + fmtTime(d1);
                groups.push({ key: "s" + s.gid + "_" + s.start, label: gameName(s.gid, s.items[0]), sub: when, t: s.start, items: s.items });
            });
        } else {
            let cur = null;
            arr.forEach((it) => {
                const d = new Date(timeOf(it) * 1000);
                const k = g === "day" ? d.toDateString() : d.getFullYear() + "-" + d.getMonth();
                if (!cur || cur.key !== k) {
                    cur = { key: k, label: g === "day" ? fmtDay(d) : fmtMonth(d), t: timeOf(it), items: [] };
                    groups.push(cur);
                }
                cur.items.push(it);
            });
        }
        return groups;
    }

    function layout(groups, width, topPad) {
        const minW = SIZE[PREF.size] || SIZE.m;
        const per = Math.max(1, Math.floor((width + GAP_X) / (minW + GAP_X)));
        const cardW = (width - GAP_X * (per - 1)) / per;
        const rowH = Math.round(cardW * 9 / 16);
        const blocks = [];
        let y = topPad;
        const heads = PREF.group !== "none";
        groups.forEach((g, gi) => {
            if (heads) {
                const h = gi === 0 ? HEAD_FIRST : HEAD_H;
                blocks.push({ kind: "h", y: y, h: h, g: g, gi: gi });
                y += h;
            }
            for (let i = 0; i < g.items.length; i += per) {
                blocks.push({ kind: "r", y: y, h: rowH, items: g.items.slice(i, i + per), g: g, gi: gi });
                y += rowH + GAP_Y;
            }
        });
        return { blocks: blocks, total: y + 24, per: per, rowH: rowH };
    }
    function firstBlockAt(blocks, y) {
        let lo = 0, hi = blocks.length - 1, ans = blocks.length;
        while (lo <= hi) {
            const mid = (lo + hi) >> 1;
            if (blocks[mid].y + blocks[mid].h >= y) { ans = mid; hi = mid - 1; } else lo = mid + 1;
        }
        return ans;
    }

    const OVERSCAN_TOP = 0.35, OVERSCAN_BOT = 0.85;
    function visibleRange(blocks, top, height, width, topPad) {
        if (!width || !blocks.length) return { s: 0, e: 0, cur: null, curKey: "", curMonth: null };
        const from = top - height * OVERSCAN_TOP;
        const to = top + height * (1 + OVERSCAN_BOT);
        const s = firstBlockAt(blocks, from);
        let e = s;
        while (e < blocks.length && blocks[e].y <= to) e++;
        const hi = firstBlockAt(blocks, top + topPad + 4);
        const b = blocks[Math.min(hi, blocks.length - 1)];
        const it = b ? (b.kind === "r" ? b.items[0] : b.g.items[0]) : null;
        const cur = it ? new Date(timeOf(it) * 1000) : null;
        return { s: s, e: e, cur: cur, curKey: b ? b.g.key : "", curMonth: cur ? monthKey(cur.getTime() / 1000) : null };
    }

    let MemoRow = null, MemoHead = null;
    function ensureMemo() {
        if (MemoRow) return;
        const rawRow = function GridRow(p) {
            const h = R.createElement;
            const b = p.b;
            const cells = b.items.map((it, j) => {
                const k = keyOf(it);
                const edge = j === 0 ? " is-first" : (j === p.per - 1 ? " is-last" : "");
                return h("div", { key: it.id, className: "sd-mm-cell" + edge + (p.backKey === k ? " is-back" : ""), "data-sd-key": k },
                    p.renderItem(cardItem(p.thumbs, it, b.y), p.selected ? p.selected[it.id] : false, p.per !== 1),
                    h("span", { className: "sd-mm-ring", "aria-hidden": "true" }),
                    uploaded(it) && !it.remote ? h(CloudMark, { it: it }) : null);
            });
            return h("div", { className: "sd-mm-row", "data-y": b.y, style: { top: b.y + "px", height: b.h + "px", "--sd-mm-per": p.per } }, cells);
        };
        const eqRow = (a, b) => a.b === b.b && a.per === b.per && a.renderItem === b.renderItem
            && a.selSig === b.selSig && a.backKey === b.backKey && a.thumbSig === b.thumbSig && a.thumbs === b.thumbs;
        MemoRow = R.memo ? R.memo(rawRow, eqRow) : rawRow;
        MemoHead = R.memo ? R.memo(GroupHead, (a, b) => a.b === b.b && a.select === b.select) : GroupHead;
    }

    function Grid(props) {
        ensureMemo();
        const h = R.createElement;
        const ref = R.useRef(null);
        const [, force] = R.useState(0);
        const [size, setSize] = R.useState({ height: 900, width: 0 });
        const [, setRange] = R.useState({ s: 0, e: 0 });
        const [back, setBack] = R.useState("");
        const [thumbs, setThumbs] = R.useState(null);
        const topRef = R.useRef(0);
        const rangeRef = R.useRef({ s: -1, e: -1 });
        const curSigRef = R.useRef("");
        const liveRef = R.useRef(null);

        R.useEffect(() => {
            const f = () => force((n) => n + 1);
            subs.add(f);
            return () => { subs.delete(f); };
        }, []);

        const items = props.items || [];
        const groups = R.useMemo(() => groupItems(items), [items, PREF.dir, PREF.group]);
        const shownGroups = R.useMemo(() => {
            if (PREF.cloud === "all" || PREF.tab === "cloud") return groups;
            const want = PREF.cloud === "up";
            return groups.map((g) => Object.assign({}, g, { items: g.items.filter((it) => uploaded(it) === want) })).filter((g) => g.items.length);
        }, [groups, PREF.cloud, PREF.tab]);
        const shownOrder = R.useMemo(() => { const o = []; shownGroups.forEach((g) => g.items.forEach((it) => o.push(it))); return o; }, [shownGroups]);
        S.ordered = shownOrder;
        const monthCounts = R.useMemo(() => {
            const m = new Map();
            shownOrder.forEach((it) => { const k = monthKey(timeOf(it)); m.set(k, (m.get(k) || 0) + 1); });
            return m;
        }, [shownOrder]);

        const topPad = (props.topPadding || 0) + 13;
        const L = R.useMemo(() => layout(shownGroups, size.width, topPad), [shownGroups, size.width, topPad, PREF.size]);

        R.useLayoutEffect(() => {
            const el = ref.current;
            if (!el) return undefined;
            const win = el.ownerDocument.defaultView;
            S.win = win;
            findQC(el);
            keepCloud();
            if (!win.__sdGone) { win.__sdGone = true; win.addEventListener("focus", () => { findGone().catch(() => {}); }); }
            const tst = thumbState(win);
            const onThumb = () => force((n) => n + 1);
            tst.subs.add(onThumb);
            setThumbs(tst);
            if (!S.memo.out && QC) refresh();
            let raf = 0;
            let stuck = null;
            let padX = 0;
            const head = el.parentElement && el.parentElement.querySelector(".StickyHeader");
            const measure = () => {
                const cs = win.getComputedStyle(el);
                padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
                const w = el.clientWidth - padX;
                const hh = el.clientHeight;
                setSize((v) => (v.height === hh && Math.abs(v.width - w) < 1) ? v : { height: hh, width: w });
            };
            const syncScroll = () => {
                raf = 0;
                const top = el.scrollTop;
                topRef.current = top;
                const live = liveRef.current;
                if (live) tst.viewY = top + live.height / 2;
                const st = top > 2;
                if (head && st !== stuck) { stuck = st; if (st) head.setAttribute("data-sd-stuck", ""); else head.removeAttribute("data-sd-stuck"); }
                if (!live || !live.width) return;
                const vr = visibleRange(live.blocks, top, live.height, live.width, live.topPad);
                if (vr.s !== rangeRef.current.s || vr.e !== rangeRef.current.e) {
                    rangeRef.current = { s: vr.s, e: vr.e };
                    setRange({ s: vr.s, e: vr.e });
                } else if (S.grid) {
                    const ns = vr.curMonth + "|" + vr.curKey + "|" + live.countSig;
                    if (ns !== curSigRef.current) {
                        curSigRef.current = ns;
                        S.grid.cur = vr.cur;
                        S.grid.curMonth = vr.curMonth;
                        S.grid.curKey = vr.curKey;
                        gridChanged();
                    }
                }
            };
            const onScroll = () => { tst.still = Date.now(); if (!raf) raf = win.requestAnimationFrame(syncScroll); };
            el.addEventListener("scroll", onScroll, { passive: true });
            const ro = new win.ResizeObserver(measure);
            ro.observe(el);
            measure();
            return () => {
                el.removeEventListener("scroll", onScroll);
                ro.disconnect();
                tst.subs.delete(onThumb);
                if (raf) win.cancelAnimationFrame(raf);
            };
        }, []);

        const fk = filterKey(S.filter) + "|" + PREF.dir + "|" + PREF.group + "|" + PREF.size + "|" + PREF.cloud;
        const restored = R.useRef(false);
        R.useLayoutEffect(() => {
            const el = ref.current;
            if (!el || restored.current || !L.blocks.length || !size.width) return;
            restored.current = true;
            const m = S.mem[fk];
            if (!m) return;
            let top = m.top;
            if (m.anchor) {
                const b = L.blocks.find((bl) => bl.kind === "r" && bl.items.some((it) => keyOf(it) === m.anchor));
                if (b) top = b.y - m.off;
            }
            el.scrollTop = Math.max(0, top);
            topRef.current = el.scrollTop;
            const vr = visibleRange(L.blocks, el.scrollTop, size.height, size.width, topPad);
            rangeRef.current = { s: vr.s, e: vr.e };
            setRange({ s: vr.s, e: vr.e });
            if (m.anchor && S.lastOpenedKey === m.anchor) {
                setBack(m.anchor);
                el.ownerDocument.defaultView.setTimeout(() => setBack(""), 1600);
            }
        }, [L]);
        R.useEffect(() => () => {
            const el = ref.current;
            if (el) S.mem[fk] = Object.assign(S.mem[fk] || {}, { top: el.scrollTop });
        }, [fk]);
        const noteClick = (ev) => {
            const el = ref.current;
            const cell = ev.target && ev.target.closest ? ev.target.closest("[data-sd-key]") : null;
            if (!el || !cell) return;
            const k = cell.getAttribute("data-sd-key");
            const y = parseFloat(cell.parentElement.getAttribute("data-y")) || 0;
            S.mem[fk] = { top: el.scrollTop, anchor: k, off: y - el.scrollTop };
            S.lastOpenedKey = k;
        };

        R.useEffect(() => {
            if (PREF.tab !== "cloud" || !props.bHasNextPage || props.bFetchingNextPage) return undefined;
            const need = PREF.dir === "asc" || L.total < topRef.current + size.height * 3;
            if (!need) return undefined;
            const t = setTimeout(() => { try { props.onRequestLoad && props.onRequestLoad(); } catch (e) {} }, 60);
            return () => clearTimeout(t);
        });

        const scrollTo = (y) => {
            const el = ref.current;
            if (!el) return;
            el.scrollTop = Math.max(0, y - topPad + 2);
            topRef.current = el.scrollTop;
            const vr = visibleRange(L.blocks, el.scrollTop, size.height, size.width, topPad);
            rangeRef.current = { s: vr.s, e: vr.e };
            setRange({ s: vr.s, e: vr.e });
            force((n) => n + 1);
        };
        const jumpToGroup = (key) => {
            const b = L.blocks.find((bl) => bl.g.key === key);
            if (b) scrollTo(b.y);
            closeMenus();
        };
        const jumpTo = (y, m, keepOpen) => {
            const el = ref.current;
            if (!el) return;
            const b = L.blocks.find((bl) => bl.kind === "r" && bl.items.some((it) => monthKey(timeOf(it)) === m));
            if (!b) return;
            const idx = L.blocks.indexOf(b);
            const prev = L.blocks[idx - 1];
            const target = prev && prev.kind === "h" && prev.g === b.g ? prev.y : b.y;
            el.scrollTop = Math.max(0, target - topPad + 2);
            topRef.current = el.scrollTop;
            const vr = visibleRange(L.blocks, el.scrollTop, size.height, size.width, topPad);
            rangeRef.current = { s: vr.s, e: vr.e };
            setRange({ s: vr.s, e: vr.e });
            force((n) => n + 1);
            if (!keepOpen) closeMenus();
        };

        const vr = visibleRange(L.blocks, topRef.current, size.height, size.width, topPad);
        rangeRef.current = { s: vr.s, e: vr.e };
        const countSig = monthCounts.size + "|" + shownOrder.length + "|" + PREF.group;
        liveRef.current = { blocks: L.blocks, height: size.height, width: size.width, topPad: topPad, countSig: countSig };
        if (thumbs) thumbs.viewY = topRef.current + size.height / 2;

        S.grid = { cur: vr.cur, curMonth: vr.curMonth, curKey: vr.curKey, counts: monthCounts, groups: shownGroups, jumpTo: jumpTo, jumpToGroup: jumpToGroup };
        const sig = vr.curMonth + "|" + vr.curKey + "|" + countSig;
        R.useEffect(() => { if (curSigRef.current !== sig) { curSigRef.current = sig; gridChanged(); } });
        R.useEffect(() => () => { S.grid = null; gridChanged(); }, []);

        const kids = [];
        const sel = props.selected;
        for (let i = vr.s; i < vr.e; i++) {
            const b = L.blocks[i];
            if (b.kind === "h") {
                kids.push(h(MemoHead, { key: "h" + b.g.key, b: b, select: sel }));
            } else {
                let selSig = "", backKey = "", thumbSig = "";
                for (let j = 0; j < b.items.length; j++) {
                    const it = b.items[j];
                    if (sel && sel[it.id]) selSig += j + ",";
                    if (back && keyOf(it) === back) backKey = back;
                    thumbSig += (thumbs ? (thumbFor(thumbs, it, b.y) || "") : "") + "|";
                }
                kids.push(h(MemoRow, {
                    key: "r" + b.g.key + "_" + b.y, b: b, per: L.per, renderItem: props.renderItem,
                    selected: sel, selSig: selSig, backKey: backKey, thumbSig: thumbSig, thumbs: thumbs
                }));
            }
        }
        const empty = !shownGroups.length && !props.bLoadingInitialData;
        const stickyH = props.topPadding || 0;
        return h("div", {
            ref: ref,
            className: ((CLS && CLS.ScreenshotList) || "ScreenshotList") + " Panel sd-mm-list",
            style: { "--stickyHeaderHeight": stickyH + "px", "--sd-mm-zoom": String(ZOOM) },
            onMouseDownCapture: noteClick, onKeyDownCapture: (e) => { if (e.key === "Enter" || e.key === " ") noteClick(e); }
        },
            h("div", { className: "sd-mm-inner", style: { height: L.total + "px" } }, kids),
            empty ? h("div", { className: "sd-mm-empty", style: { top: topPad + "px" } },
                PREF.tab === "cloud" && props.bHasNextPage ? T("Buluttaki görüntüler getiriliyor…", "Loading your cloud screenshots…") : T("Burada gösterilecek bir şey yok.", "Nothing to show here.")) : null,
        );
    }

    const CLOUD_D = "M10 29.5A7.5 7.5 0 0 1 7.9 14.8A5.6 5.6 0 0 1 13.2 11.2A8.6 8.6 0 0 1 28.9 14.9A7.4 7.4 0 0 1 27 29.5ZM14 20.15L16.56 22.56L22.16 16.79A1.45 1.45 0 0 1 24.24 18.81L17.64 25.61A1.45 1.45 0 0 1 15.6 25.65L12 22.25A1.45 1.45 0 0 1 14 20.15Z";
    function CloudMark() {
        const h = R.createElement;
        return h("div", { className: "sd-mm-cloud", title: T("Steam Bulut'a yüklü", "Uploaded to Steam Cloud") },
            h("svg", { viewBox: "0 0 36 36", width: 20, height: 20, "aria-hidden": "true" },
                h("path", { fill: "currentColor", fillRule: "evenodd", clipRule: "evenodd", d: CLOUD_D })));
    }

    function GroupHead(p) {
        const h = R.createElement;
        const b = p.b;
        const ids = b.g.items.map((it) => it.id);
        const pick = () => {
            const apply = (base) => {
                try {
                    if (!S.setSelected) return;
                    const cur = Object.assign({}, base || {});
                    const all = ids.every((id) => cur[id]);
                    ids.forEach((id) => { if (all) delete cur[id]; else cur[id] = true; });
                    S.setSelected(cur);
                } catch (e) {}
            };
            if (S.selectMode) { apply(p.select); return; }
            try { S.onSelectModeActiveChange && S.onSelectModeActiveChange(true); } catch (e) {}
            setTimeout(() => apply({}), 80);
        };
        const n = b.g.items.length.toLocaleString(LOC);
        return h("div", { className: "sd-mm-head" + (b.gi === 0 ? " is-first" : ""), style: { top: b.y + "px", height: b.h + "px" } },
            h("span", { className: "sd-mm-head-t" }, b.g.label),
            b.g.sub ? h("span", { className: "sd-mm-head-s" }, b.g.sub) : null,
            h("span", { className: "sd-mm-head-n" }, n),
            h("span", { className: "sd-mm-head-line", "aria-hidden": "true" }),
            h("button", { type: "button", className: "sd-mm-head-sel", onClick: pick }, T("Seç", "Select")));
    }

    const cssUrl = () => {
        const s = Array.from(document.scripts).find((x) => /\/steam\/MediaManager\.js/.test(x.src));
        return s ? s.src.replace(/MediaManager\.js.*$/, "MediaManager.css") : "https://millennium.host/v1/themes/BAHADEX/steam/MediaManager.css";
    };
    function ensureCss(doc) {
        if (!doc || doc.getElementById("sd-mm-css")) return;
        const l = doc.createElement("link");
        l.id = "sd-mm-css";
        l.rel = "stylesheet";
        l.href = cssUrl();
        (doc.head || doc.documentElement).appendChild(l);
    }
    let closeMenus = () => {};
    let DEL_HOOK;
    function delHook() {
        if (DEL_HOOK !== undefined) return DEL_HOOK;
        DEL_HOOK = null;
        let req = null;
        try { O.webpackChunksteamui.push([[Symbol("sdMediaDel")], {}, (r) => { req = r; }]); } catch (e) { req = null; }
        if (!req || !req.m) {
            try {
                const api = O && O.MILLENNIUM_API;
                const mods = api && typeof api.findAllModules === "function" ? api.findAllModules(() => true) : [];
                for (let i = 0; i < mods.length && !DEL_HOOK; i++) {
                    const ex = mods[i];
                    if (!ex || typeof ex !== "object") continue;
                    for (const k in ex) {
                        let f; try { f = ex[k]; } catch (e) { continue; }
                        if (typeof f !== "function" || f.length !== 0) continue;
                        let fs = ""; try { fs = Function.prototype.toString.call(f); } catch (e) { continue; }
                        if (fs.indexOf("rgRemote") >= 0 && fs.indexOf("mutationFn") >= 0) { DEL_HOOK = f; break; }
                    }
                }
            } catch (e) {}
            return DEL_HOOK;
        }
        const ids = Object.keys(req.m);
        for (let i = 0; i < ids.length && !DEL_HOOK; i++) {
            let src = "";
            try { src = Function.prototype.toString.call(req.m[ids[i]]); } catch (e) { continue; }
            if (src.indexOf("DeleteLocalScreenshots") < 0 || src.indexOf("rgRemote") < 0) continue;
            try {
                const ex = req(ids[i]);
                for (const k in ex) {
                    const f = ex[k];
                    if (typeof f !== "function" || f.length !== 0) continue;
                    const fs = Function.prototype.toString.call(f);
                    if (fs.indexOf("rgRemote") >= 0 && fs.indexOf("mutationFn") >= 0) { DEL_HOOK = f; break; }
                }
            } catch (e) {}
        }
        return DEL_HOOK;
    }
    /* Steam still calls a screenshot uploaded when its cloud copy is gone; those are found by their number. */
    const gone = new Set();
    let goneSeen = null, goneT = 0;
    const onPC = (it) => !!(it && it.local && typeof it.local.hHandle === "number");
    const cloudNo = (it) => {
        const l = it && it.local;
        return l && l.bUploaded && Number(l.publishedFileID) ? String(l.publishedFileID) : "";
    };
    function dropGone() {
        const L = localData();
        if (!gone.size || !L || !L.rgOrder) return;
        const ids = new Map(), shotsNow = Object.assign({}, L.screenshots);
        L.rgOrder.forEach((id) => {
            const it = L.screenshots[id];
            if (!onPC(it) || !gone.has(cloudNo(it))) return;
            const nid = it.local.strGameID + "_" + it.local.hHandle;
            const plainIt = Object.assign({}, it, { id: nid, bUploaded: false, local: Object.assign({}, it.local, { bUploaded: false, publishedFileID: "0" }) });
            delete plainIt.remote;
            delete shotsNow[id];
            shotsNow[nid] = plainIt;
            ids.set(id, nid);
        });
        if (!ids.size) return;
        QC.setQueryData(["screenshots", "local"], Object.assign({}, L, { screenshots: shotsNow, rgOrder: L.rgOrder.map((id) => ids.get(id) || id) }));
        const A = QC.getQueryData(["screenshots", "all"]);
        if (A) {
            const local = Object.assign({}, A.local), remote = Object.assign({}, A.remote), moved = Object.assign({}, A.modifiedIDs);
            ids.forEach((nid, id) => { delete local[id]; delete remote[id]; local[nid] = shotsNow[nid]; });
            for (const k in moved) if (ids.has(moved[k])) delete moved[k];
            QC.setQueryData(["screenshots", "all"], Object.assign({}, A, { local: local, remote: remote, modifiedIDs: moved }));
        }
        dropPages(ids);
    }
    function dropPages(ids) {
        QC.setQueriesData({ queryKey: ["screenshots", "remote"] }, (d) => {
            if (!d || !Array.isArray(d.pages)) return d;
            let n = 0;
            const pages = d.pages.map((p) => {
                const order = (p.rgOrder || []).filter((id) => !ids.has(id));
                n += (p.rgOrder || []).length - order.length;
                return Object.assign({}, p, { rgOrder: order });
            });
            return n ? Object.assign({}, d, { pages: pages.map((p) => Object.assign({}, p, { cTotal: Math.max(0, p.cTotal - n) })) }) : d;
        });
    }
    /* What was deleted leaves Steam's lists at once, as after Steam's own Delete */
    function dropShots(rows, side) {
        /* By file, not by id: the id of a picture changes when its cloud copy goes */
        const fileOf = (it) => (onPC(it) ? it.local.strGameID + "_" + it.local.hHandle : "");
        const ids = new Set(rows.map((r) => r.it.id)), files = new Set(rows.map((r) => fileOf(r.own)).filter(Boolean));
        const A = QC.getQueryData(["screenshots", "all"]);
        if (A) {
            const kept = {};
            for (const id in A[side]) if (!ids.has(id) && !(side === "local" && files.has(fileOf(A.local[id])))) kept[id] = A[side][id];
            QC.setQueryData(["screenshots", "all"], Object.assign({}, A, { [side]: kept }));
        }
        if (side === "remote") return dropPages(ids);
        const L = localData();
        if (!L || !L.rgOrder) return;
        const left = Object.assign({}, L.screenshots);
        const order = L.rgOrder.filter((id) => { if (!files.has(fileOf(L.screenshots[id]))) return true; delete left[id]; return false; });
        QC.setQueryData(["screenshots", "local"], Object.assign({}, L, { screenshots: left, rgOrder: order }));
    }
    async function wipeCloud(rows) {
        const vp = window.sdViteProto, ok = [];
        for (const r of rows) {
            let er = 0;
            try { er = (await vp.sendRaw("PublishedFile.Delete#1", vp.encFixed64(1, r.no), "CPublishedFile_Delete_Request", { timeout: 15000, sendOpts: { ePrivilege: 3 } })).er; } catch (e) {}
            if (er === 1 || er === 9) ok.push(r);
        }
        if (ok.length) {
            dropShots(ok, "remote");
            ok.forEach((r) => gone.add(r.no));
            dropGone();
        }
        return ok;
    }
    async function wipePC(rows) {
        const by = new Map(), ok = [];
        rows.forEach((r) => { const g = r.own.local.strGameID; if (!by.has(g)) by.set(g, []); by.get(g).push(r); });
        for (const [game, list] of by) {
            let res = null;
            try { res = await (O.SteamClient || window.SteamClient).Screenshots.DeleteLocalScreenshots([{ gameID: game, rgHandles: list.map((r) => r.own.local.hHandle) }]); } catch (e) {}
            if (res && res.bSuccess) ok.push(...list);
        }
        if (ok.length) dropShots(ok, "local");
        return ok;
    }
    async function findGone() {
        const vp = window.sdViteProto, L = localData();
        if (!vp || !L || !L.rgOrder || Date.now() - goneT < 15000) return;
        goneT = Date.now();
        const nos = L.rgOrder.map((id) => cloudNo(L.screenshots[id])).filter(Boolean);
        for (let i = 0; i < nos.length; i += 100) {
            const bytes = [];
            nos.slice(i, i + 100).forEach((no) => { vp.encFixed64(1, no).forEach((b) => bytes.push(b)); });
            const res = await vp.sendRaw("PublishedFile.GetDetails#1", bytes, "CPublishedFile_GetDetails_Request", { timeout: 8000 });
            if (!res || res.er !== 1) return;
            vp.readFields(res.raw, (fn, v, wt) => {
                if (wt !== 2) return;
                let er = 0, no = "";
                vp.readFields(v, (f, x, w) => { if (f === 1 && w === 0) er = Number(x); else if (f === 2) no = String(x); });
                if (er === 9 && no) gone.add(no);
            });
        }
        dropGone();
    }
    function watchGone(local) {
        if (goneSeen === local) return;
        goneSeen = local;
        setTimeout(() => { dropGone(); findGone().catch(() => {}); }, 0);
    }

    const num = (n) => n.toLocaleString(LOC);
    const nShots = (n) => num(n) + " " + T("ekran görüntüsü", n === 1 ? "screenshot" : "screenshots");
    let delMemo = null;
    function delBox(items) {
        if (!Array.isArray(items) || !items.length || items.some((it) => !it || it.type !== "screenshot") || !modules() || !QC || !window.sdViteProto) return null;
        const L = localData();
        const rows = items.map((it) => {
            const own = onPC(it) ? it : (L && L.screenshots && onPC(L.screenshots[it.id]) ? L.screenshots[it.id] : null);
            return { it: it, own: own, no: (it.remote && it.remote.publishedfileid ? String(it.remote.publishedfileid) : "") || cloudNo(own) };
        });
        const key = rows.map((r) => r.it.id + ":" + r.no + ":" + (r.own ? r.own.local.hHandle : "")).join("|");
        if (delMemo && delMemo.key === key) return delMemo;
        const pc = rows.filter((r) => r.own), cloud = rows.filter((r) => r.no);
        if (!pc.length || !cloud.length) return null;
        const box = { key: key, rows: rows, pc: pc, cloud: cloud, where: PREF.tab === "cloud" ? "cloud" : "pc", busy: false, err: "", subs: new Set() };
        const tell = () => box.subs.forEach((f) => f());
        box.set = (w) => { if (!box.busy) { box.where = w; box.err = ""; tell(); } };
        box.run = async (close) => {
            if (box.busy) return;
            const w = box.where;
            box.busy = true;
            box.err = "";
            tell();
            let left = 0;
            if (w === "cloud") left = cloud.length - (await wipeCloud(cloud)).length;
            else if (w === "pc") left = pc.length - (await wipePC(pc)).length;
            else {
                /* A picture whose cloud copy could not be deleted keeps the one on this PC */
                const off = new Set(await wipeCloud(cloud)), mine = pc.filter((r) => !r.no || off.has(r));
                left = cloud.length - off.size + mine.length - (await wipePC(mine)).length;
            }
            box.busy = false;
            if (left) box.err = rows.length === 1 ? T("Silinemedi. Biraz sonra yeniden dene.", "It could not be deleted. Try again in a moment.") : T(num(left) + " görüntü silinemedi. Biraz sonra yeniden dene.", num(left) + " could not be deleted. Try again in a moment.");
            if (!left && close) close(); else tell();
        };
        delMemo = box;
        return box;
    }
    function delWords(box, w) {
        const a = box.pc.length, b = box.cloud.length, one = box.rows.length === 1;
        const lost = w === "pc" ? box.pc.filter((r) => !r.no).length : w === "cloud" ? box.cloud.filter((r) => !r.own).length : 0;
        let text;
        if (w === "pc") {
            text = one ? T("Bu bilgisayardan silinir, buluttaki kopyası kalır.", "Deletes it from this PC. The cloud copy stays.")
                : T(nShots(a) + " bu bilgisayardan silinir. Bulutta " + num(b) + " kopya kalır.", "Deletes " + num(a) + " from this PC. " + (b === 1 ? "The cloud copy of 1 stays." : num(b) + " cloud copies stay."));
        } else if (w === "cloud") {
            text = one ? T("Buluttan silinir. Bu bilgisayarda kalır, istersen yeniden yükleyebilirsin.", "Deletes the cloud copy. It stays on this PC and can be uploaded again.")
                : T(num(b) + " kopya buluttan silinir. Bu bilgisayardakiler kalır, istersen yeniden yükleyebilirsin.", "Deletes " + num(b) + " from Steam Cloud. What is on this PC stays and can be uploaded again.");
        } else {
            text = one ? T("Hem bu bilgisayardan hem buluttan silinir.", "Deletes it from this PC and from Steam Cloud.")
                : T("Bu bilgisayardan " + num(a) + ", buluttan " + num(b) + " görüntü silinir.", "Deletes " + num(a) + " from this PC and " + num(b) + " from Steam Cloud.");
        }
        const note = w === "both" ? T("Bu geri alınamaz.", "This can't be undone.")
            : lost ? T("Bunların " + num(lost) + " tanesinin başka kopyası yok, geri getirilemez.", num(lost) + " of them " + (lost === 1 ? "has" : "have") + " no other copy and can't be brought back.") : "";
        return { text: text, note: note };
    }
    const DEL_ON = { pc: () => T("Bu bilgisayardan sil", "Delete from this PC"), cloud: () => T("Buluttan sil", "Delete from Cloud"), both: () => T("İkisinden de sil", "Delete both") };
    function useBox(box) {
        const [, bump] = R.useState(0);
        R.useEffect(() => { const f = () => bump((x) => x + 1); box.subs.add(f); return () => { box.subs.delete(f); }; }, [box]);
        return box.where;
    }
    function DelLabel(p) { const w = useBox(p.box); return p.box.busy ? T("Siliniyor…", "Deleting…") : DEL_ON[w](); }
    function DelChoice(p) {
        const h = R.createElement, box = p.box, w = useBox(box);
        R.useEffect(() => () => { if (delMemo === box) delMemo = null; }, [box]);
        const words = delWords(box, w);
        const opt = (k, label) => h("button", { key: k, type: "button", className: w === k ? "is-on" : "", "aria-pressed": w === k ? "true" : "false",
            onClick: (e) => { e.preventDefault(); e.stopPropagation(); box.set(k); } }, label);
        return h("div", { className: "sd-mm-where", ref: (el) => { if (el) { box.doc = el.ownerDocument; ensureCss(box.doc); } } },
            h("div", { className: "sd-mm-seg", role: "group", "aria-label": T("Nereden silinsin", "Where to delete from") },
                opt("pc", T("Bu Bilgisayar", "This PC")), opt("cloud", T("Bulut", "Cloud")), opt("both", T("İkisi de", "Both"))),
            h("div", { className: "sd-mm-wheret", "aria-live": "polite" }, box.err || words.text, !box.err && words.note ? h("small", null, words.note) : null));
    }
    const locText = (k) => { try { return O.LocalizationManager.LocalizeString(k) || ""; } catch (e) { return ""; } };
    /* Steam's own question for the selected ones: title, text, buttons */
    function askWhere(props) {
        const sel = S.delSel, box = sel && delBox(sel.rgSelected), foot = props.children[2];
        const btns = box && foot && foot.props && foot.props.children;
        if (!Array.isArray(btns) || !btns[0] || !btns[0].props || typeof btns[0].props.onClick !== "function") return null;
        const close = () => { sel.fnDismiss(); if (typeof sel.onDeleteFinished === "function") sel.onDeleteFinished(); };
        const yes = R.cloneElement(btns[0], { onClick: () => box.run(close) }, baseJsx(DelLabel, { box: box }));
        const row = R.cloneElement(foot, {}, yes, ...btns.slice(1));
        return Object.assign({}, props, { children: [props.children[0], baseJsx(DelChoice, { box: box }, "sd-mm-where"), row] });
    }
    /* The same question from a picture's right-click menu; clips use the same window, so the command tells which. */
    const DEL_OF = new WeakMap();
    function askWhereOne(props) {
        const shot = DEL_OF.get(props.onOK);
        if (!shot || props.strTitle !== locText("#MediaManager_Delete") || props.strDescription !== locText("#MediaManager_DeleteDialog_Explainer")) return undefined;
        const box = delBox([shot]);
        if (!box) return undefined;
        return Object.assign({}, props, { strDescription: baseJsx(DelChoice, { box: box }), strOKButtonText: baseJsx(DelLabel, { box: box }), onOK: () => box.run() });
    }
    function viewHistory(doc) {
        for (const el of doc.querySelectorAll("button, [role=button]")) {
            let f = fiberOf(el);
            for (let d = 0; f && d < 400; d++, f = f.return) {
                const p = f.memoizedProps;
                if (p && p.history && Array.isArray(p.history.entries) && typeof p.history.goBack === "function") return p.history;
            }
        }
        return null;
    }
    /* And for the picture that is open: back to the pictures when it is done, as Steam does */
    function askWhereView(props) {
        const text = props.children && props.children.props && props.children.props.children;
        if (!S.viewAsk || !text || text !== locText("#ScreenshotUploader_DeleteAllData") || gamepadUI()) return undefined;
        const box = delBox([S.viewAsk]);
        if (!box) return undefined;
        const yes = () => {
            const h = box.doc && viewHistory(box.doc);
            box.run(() => {
                props.onCancel();
                if (!h || h.location.pathname.indexOf("/media/item/") !== 0) return;
                const was = h.entries[h.index - 1];
                if (was && was.pathname.indexOf("/media") === 0) h.goBack(); else h.replace("/media/grid");
            });
        };
        return Object.assign({}, props, { children: baseJsx(DelChoice, { box: box }), strOKButtonText: baseJsx(DelLabel, { box: box }), onOK: yes });
    }

    let DEL_TITLE;
    function isDelTitle(el) {
        if (DEL_TITLE === undefined) {
            DEL_TITLE = null;
            try {
                const L = O.LocalizationManager;
                const pats = ["#MediaManager_DeleteDialog_Title", "#MediaManager_DeleteDialog_Title_Plural"]
                    .map((t) => { try { return L.LocalizeString(t); } catch (e) { return ""; } })
                    .filter((x) => typeof x === "string" && x && x.charAt(0) !== "#");
                if (pats.length) DEL_TITLE = new RegExp("^\\s*(?:" + pats.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%1\\\$s/g, "[\\d.,\\s]+")).join("|") + ")\\s*$");
            } catch (e) { DEL_TITLE = null; }
        }
        if (!DEL_TITLE || !el || !el.props) return false;
        const c = el.props.children;
        const t = Array.isArray(c) ? c.filter((x) => typeof x === "string").join("") : (typeof c === "string" ? c : "");
        return !!t && DEL_TITLE.test(t);
    }
    const AGES = [["all", 0], ["w", 7], ["m", 30], ["m3", 90], ["m6", 180]];
    function CleanPanel(p) {
        const h = R.createElement;
        const hook = delHook();
        const del = hook ? hook() : null;
        const [scope, setScope] = R.useState(p.game ? "game" : "all");
        const [age, setAge] = R.useState("all");
        const [step, setStep] = R.useState("pick");
        const [msg, setMsg] = R.useState("");
        const local = localData();
        const cands = R.useMemo(() => {
            const out = [];
            if (!local || !local.rgOrder || !local.screenshots) return out;
            for (let i = 0; i < local.rgOrder.length; i++) {
                const it = local.screenshots[local.rgOrder[i]];
                if (!it || (it.type && it.type !== "screenshot") || uploaded(it)) continue;
                if (!it.local || typeof it.local.hHandle !== "number") continue;
                out.push(it);
            }
            return out;
        }, [local]);
        const nowS = Date.now() / 1000;
        const AL = { all: T("Yüklenmemişlerin hepsi", "All not uploaded"), w: T("1 haftadan eski", "Older than 1 week"), m: T("1 aydan eski", "Older than 1 month"),
            m3: T("3 aydan eski", "Older than 3 months"), m6: T("6 aydan eski", "Older than 6 months") };
        const fmt = (n) => n.toLocaleString(LOC);
        const shots = (n) => fmt(n) + " " + T("ekran görüntüsü", n === 1 ? "screenshot" : "screenshots");
        const gname = p.game ? String(gameName(p.game)) : "";
        const useGame = scope === "game" && !!p.game;
        const nGame = p.game ? cands.filter((it) => String(it.strGameID) === p.game).length : 0;
        const inScope = useGame ? cands.filter((it) => String(it.strGameID) === p.game) : cands;
        const older = (d) => (d ? inScope.filter((it) => nowS - (Number(it.rtCreated) || nowS) > d * 86400) : inScope);
        const counts = {};
        AGES.forEach((a) => { counts[a[0]] = older(a[1]).length; });
        const chosen = older((AGES.find((a) => a[0] === age) || AGES[0])[1]);
        const title = h("div", { key: "t", className: "sd-mm-cap" }, T("YEREL GÖRÜNTÜLERİ TEMİZLE", "CLEAN UP LOCAL SCREENSHOTS"));
        const sep = (k) => h("div", { key: k, className: "sd-mm-sep" });
        const btn2 = (k, label, fn, danger, off) => h("button", { key: k, type: "button", className: "sd-mm-btn2" + (danger ? " is-danger" : ""), disabled: !!off, onClick: fn }, label);
        if (!local || !local.rgOrder) {
            return [title, h("div", { key: "n", className: "sd-mm-note" }, T("Bu bilgisayardaki liste henüz yüklenmedi.", "The list on this PC isn't loaded yet."))];
        }
        const run = () => {
            const list = chosen.slice();
            if (!list.length) return;
            setStep("busy");
            const done = (ok, total) => {
                setMsg(ok === total ? T(shots(ok) + " silindi.", shots(ok) + " deleted.")
                    : T(shots(ok) + " silindi, " + fmt(total - ok) + " silinemedi.", shots(ok) + " deleted, " + fmt(total - ok) + " could not be deleted."));
                setStep("done");
            };
            if (del && typeof del.mutateAsync === "function") {
                del.mutateAsync({ screenshots: list, location: "local" }).then((r) => {
                    let ok = 0;
                    list.forEach((it) => { if (r && r.local && r.local[it.id]) ok++; });
                    done(ok, list.length);
                }, () => done(0, list.length));
                return;
            }
            const by = {};
            list.forEach((it) => { (by[it.strGameID] = by[it.strGameID] || []).push(it.local.hHandle); });
            const reqs = Object.keys(by).map((g) => ({ gameID: g, rgHandles: by[g] }));
            const SC = (O.SteamClient || window.SteamClient).Screenshots;
            Promise.resolve(SC.DeleteLocalScreenshots(reqs)).then((r) => {
                let failed = 0;
                if (r && !r.bSuccess && Array.isArray(r.rgFailedRequestIndices)) r.rgFailedRequestIndices.forEach((i) => { failed += reqs[i] ? reqs[i].rgHandles.length : 0; });
                try { if (QC) QC.invalidateQueries({ queryKey: ["screenshots", "local"] }); } catch (e) {}
                done(list.length - failed, list.length);
            }, () => done(0, list.length));
        };
        if (step === "busy") return [title, h("div", { key: "b", className: "sd-mm-warn" }, T("Siliniyor…", "Deleting…"))];
        if (step === "done") {
            return [title, h("div", { key: "m", className: "sd-mm-warn" }, msg),
                h("div", { key: "f", className: "sd-mm-foot" }, h("span", { className: "sd-mm-sum" }), btn2("c", T("Kapat", "Close"), p.close))];
        }
        if (step === "confirm") {
            const n = chosen.length;
            const q = useGame ? T(gname + " oyununun " + shots(n) + " bu bilgisayardan silinsin mi?", "Delete " + shots(n) + " of " + gname + " from this PC?")
                : T(shots(n) + " bu bilgisayardan silinsin mi?", "Delete " + shots(n) + " from this PC?");
            const sub = (age === "all" ? T("Hiç yüklenmemiş.", "Never uploaded.") : AL[age] + T(", hiç yüklenmemiş.", ", never uploaded.")) + " " + T("Bu geri alınamaz.", "This can't be undone.");
            return [title, h("div", { key: "q", className: "sd-mm-warn" }, q, h("small", null, sub)),
                h("div", { key: "f", className: "sd-mm-foot" }, h("span", { className: "sd-mm-sum" }),
                    btn2("c", T("Vazgeç", "Cancel"), () => setStep("pick")),
                    btn2("d", T(fmt(n) + " görüntüyü sil", "Delete " + fmt(n)), run, true, !n))];
        }
        return [title,
            h("div", { key: "n", className: "sd-mm-note" }, T("Yalnız bu bilgisayardaki, buluta hiç yüklenmemiş ekran görüntüleri silinir. Yüklenenlere ve Steam Bulut'a dokunulmaz.",
                "Deletes only screenshots on this PC that were never uploaded. Uploaded ones and Steam Cloud are not touched.")),
            h("div", { key: "gc", className: "sd-mm-cap" }, T("OYUN", "GAME")),
            h("div", { key: "gs", className: "sd-mm-seg" },
                p.game ? h("button", { key: "g", type: "button", className: useGame ? "is-on" : "", title: gname, onClick: () => setScope("game") },
                    h("span", { className: "sd-mm-segt" }, gname), " ", h("span", { className: "sd-mm-n" }, fmt(nGame))) : null,
                h("button", { key: "a", type: "button", className: useGame ? "" : "is-on", onClick: () => setScope("all") },
                    T("Tüm oyunlar", "All games"), " ", h("span", { className: "sd-mm-n" }, fmt(cands.length)))),
            sep("s1"),
            h("div", { key: "wc", className: "sd-mm-cap" }, T("HANGİLERİ", "WHICH")),
            AGES.map((a) => {
                const k = a[0], n = counts[k], off = !n;
                return h("button", { key: k, type: "button", "aria-disabled": off ? "true" : undefined,
                    className: "sd-mm-item" + (age === k ? " is-on" : "") + (off ? " is-off" : ""), onClick: () => { if (!off) setAge(k); } },
                h("span", null, AL[k]), h("span", { className: "sd-mm-n" }, fmt(n)));
            }),
            sep("s2"),
            h("div", { key: "f", className: "sd-mm-foot" }, h("span", { className: "sd-mm-sum" }, shots(chosen.length)),
                btn2("c", T("Vazgeç", "Cancel"), p.close), btn2("d", T("Sil…", "Delete…"), () => setStep("confirm"), true, !chosen.length))];
    }

    function Toolbar() {
        const h = R.createElement;
        const [hosts, setHosts] = R.useState(null);
        const [open, setOpen] = R.useState("");
        const [, force] = R.useState(0);
        R.useEffect(() => {
            const f = () => force((n) => n + 1);
            subs.add(f); gridSubs.add(f);
            closeMenus = () => setOpen("");
            return () => { subs.delete(f); gridSubs.delete(f); S.active = false; };
        }, []);
        const G = S.grid;
        const p = { open: open, setOpen: setOpen, cur: G ? G.cur : null, counts: G ? G.counts : new Map(), jumpTo: G ? G.jumpTo : () => {},
            groups: G ? G.groups : [], curKey: G ? G.curKey : "", jumpToGroup: G ? G.jumpToGroup : () => {} };
        const posRef = R.useRef(null);
        const markRef = R.useRef(null);
        R.useLayoutEffect(() => {
            const mark = markRef.current;
            const tl = mark && mark.closest(".TopList");
            if (!tl) return undefined;
            const doc = tl.ownerDocument;
            ensureCss(doc);
            const top = tl.querySelector(".StickyHeader");
            const row = top && top.querySelector(".TopListButtonRow");
            const groups = row ? row.querySelectorAll(":scope > .TopListButtonGroup") : [];
            if (!row || groups.length < 2) return undefined;
            const left = doc.createElement("div"); left.className = "sd-mm-bar sd-mm-bar-l";
            const right = doc.createElement("div"); right.className = "sd-mm-bar sd-mm-bar-r";
            const pop = doc.createElement("div"); pop.className = "sd-mm-pophost";
            groups[0].insertBefore(left, groups[0].firstChild);
            groups[1].insertBefore(right, groups[1].firstChild);
            doc.body.appendChild(pop);
            row.classList.add("sd-mm-row-host");
            const boxes = groups[0].querySelectorAll(":scope > .Combobox");
            if (boxes.length >= 2) boxes[1].setAttribute("data-sd-mm-steambox", "media");
            const H = { left: left, right: right, pop: pop, doc: doc };
            const tidy = () => {
                const ls = S.filter && S.filter.listSource;
                const box = groups[0].querySelector(":scope > .Combobox:not([data-sd-mm-steambox]) .Text");
                if (box && ls && ls.type === "recents") {
                    const t = box.textContent, i = t.lastIndexOf(" - ");
                    if (i > 0) box.textContent = t.slice(0, i);
                }
                groups[1].querySelectorAll(":scope > .ButtonBox").forEach((b) => {
                    if (b.children.length) return;
                    const t = b.textContent, m = /^(.*?)\s*(\.\.\.|…)$/.exec(t);
                    if (m && m[1]) b.textContent = m[1];
                });
            };
            tidy();
            const mo = new doc.defaultView.MutationObserver(tidy);
            mo.observe(row, { childList: true, subtree: true, characterData: true });
            H.mo = mo;
            const views = Array.prototype.filter.call(groups[0].children, (c) => c.querySelector && c.querySelector(".IconButton"));
            views.slice(0, 2).forEach((v, i) => v.setAttribute("data-sd-mm-steambox", i ? "session" : "grid"));
            H.views = views.slice(0, 2);
            setHosts(H);
            return () => {
                if (H.mo) H.mo.disconnect();
                left.remove(); right.remove(); pop.remove();
                if (H.period) H.period.remove();
                row.classList.remove("sd-mm-row-host");
                if (boxes.length >= 2) boxes[1].removeAttribute("data-sd-mm-steambox");
                H.views.forEach((v) => v.removeAttribute("data-sd-mm-steambox"));
            };
        }, []);
        R.useEffect(() => {
            if (!hosts || !p.open) return undefined;
            const onDown = (e) => { if (!e.target.closest(".sd-mm-pop") && !e.target.closest("[data-sd-mm-btn]")) p.setOpen(""); };
            const onKey = (e) => { if (e.key === "Escape") { e.stopPropagation(); p.setOpen(""); } };
            hosts.doc.addEventListener("mousedown", onDown, true);
            hosts.doc.addEventListener("keydown", onKey, true);
            return () => { hosts.doc.removeEventListener("mousedown", onDown, true); hosts.doc.removeEventListener("keydown", onKey, true); };
        }, [hosts, p.open]);
        const marker = R.createElement("span", { ref: markRef, className: "sd-mm-mark", hidden: true });
        if (!hosts) return marker;

        const f = S.filter || {};
        const btn = (id, cls, kids, title) => h("button", {
            type: "button", "data-sd-mm-btn": id, title: title || undefined,
            className: "sd-mm-btn " + cls + (p.open === id ? " is-open" : ""),
            onClick: (e) => { const r = e.currentTarget.getBoundingClientRect(); p.setOpen(p.open === id ? "" : id); posRef.current = r; }
        }, kids);

        const curMonth = p.cur ? monthKey(p.cur.getTime() / 1000) : null;
        const curCount = curMonth != null ? (p.counts.get(curMonth) || 0) : 0;
        const tab = (id, label, n) => h("button", {
            type: "button", className: "sd-mm-tab" + (PREF.tab === id ? " is-on" : ""),
            onClick: () => { if (PREF.tab !== id) { setPref({ tab: id }); refresh(); } }
        }, label, n != null ? h("span", { className: "sd-mm-tab-n" }, n) : null);
        const loc = localData();
        const nLocal = loc && loc.rgOrder ? loc.rgOrder.length.toLocaleString(LOC) : null;
        const leftEl = h(R.Fragment, null,
            h("div", { className: "sd-mm-tabs" }, tab("local", T("Bu Bilgisayar", "This PC"), nLocal), tab("cloud", T("Bulut", "Cloud"), null)));
        const periodEl = p.cur ? btn("period", "sd-mm-period", [
            h("b", { key: "a" }, fmtMonth(p.cur)),
            h("span", { key: "b", className: "sd-mm-period-n" }, " · " + curCount.toLocaleString(LOC)),
            h(Chevron, { key: "c", up: p.open === "period" })
        ]) : null;

        const GL = { month: T("Aylık", "Monthly"), day: T("Günlük", "Daily"), session: T("Oyun Oturumu", "Game Session"), none: T("Grupsuz", "No groups") };
        const DL = { desc: T("En Yeni", "Newest"), asc: T("En Eski", "Oldest") };
        const sortEl = btn("sort", "sd-mm-sort", [h(SortIcon, { key: "i", asc: PREF.dir === "asc" }), h("span", { key: "t" }, PREF.group === "none" ? DL[PREF.dir] : GL[PREF.group]), h(Chevron, { key: "c", up: p.open === "sort" })]);
        const filtOn = (PREF.cloud !== "all" && PREF.tab !== "cloud") || (f.mediaType && f.mediaType !== "all");
        const filtEl = btn("filter", "sd-mm-filter" + (filtOn ? " is-active" : ""), [h(FilterIcon, { key: "i" }), h("span", { key: "t" }, T("Filtre", "Filter"))]);
        const layEl = btn("layout", "sd-mm-layout sd-mm-icon", [h(GridIcon, { key: "i" })], T("Düzen", "Layout"));

        let pop = null;
        const r = posRef.current;
        if (p.open && r) {
            const W = hosts.doc.defaultView.innerWidth;
            const style = p.open === "period" ? { left: Math.max(8, r.left) + "px", top: (r.bottom + 6) + "px" } : { right: Math.max(8, W - r.right) + "px", top: (r.bottom + 6) + "px" };
            const item = (on, label, fn, key) => h("button", { key: key || label, type: "button", className: "sd-mm-item" + (on ? " is-on" : ""), onClick: fn }, h("span", null, label), on ? h(Check, null) : null);
            const seg = (opts, cur, fn) => h("div", { className: "sd-mm-seg" }, opts.map((o) => h("button", { key: o[0], type: "button", className: cur === o[0] ? "is-on" : "", onClick: () => fn(o[0]) }, o[1])));
            let body = null;
            if (p.open === "sort") {
                body = [
                    h("div", { key: "a", className: "sd-mm-poprow" }, h("span", { className: "sd-mm-cap" }, T("SIRALA", "SORT")),
                        seg([["desc", "↓ " + DL.desc], ["asc", "↑ " + DL.asc]], PREF.dir, (v) => setPref({ dir: v }))),
                    h("div", { key: "b", className: "sd-mm-sep" }),
                    h("div", { key: "c", className: "sd-mm-cap" }, T("GRUPLAMA", "GROUPING")),
                    ["month", "day", "session", "none"].map((g) => item(PREF.group === g, GL[g], () => { setPref({ group: g }); p.setOpen(""); }, g))
                ];
            } else if (p.open === "filter") {
                const mt = f.mediaType || "all";
                const setMt = (v) => { if (S.onFilterChange && S.filter) S.onFilterChange(Object.assign({}, S.filter, { mediaType: v })); };
                body = [
                    h("div", { key: "a", className: "sd-mm-cap" }, T("MEDYA TÜRÜ", "MEDIA TYPE")),
                    h("div", { key: "b" }, seg([["all", T("Tümü", "All")], ["screenshot", T("Görüntü", "Screenshots")], ["clip", T("Klip", "Clips")], ["recording", T("Kayıt", "Recordings")]], mt, setMt))
                ];
                if (PREF.tab !== "cloud") body.push(
                    h("div", { key: "c", className: "sd-mm-sep" }),
                    h("div", { key: "d", className: "sd-mm-cap" }, T("BULUT DURUMU", "CLOUD STATUS")),
                    h("div", { key: "e" }, seg([["all", T("Tümü", "All")], ["not", T("Yüklenmemiş", "Not uploaded")], ["up", T("Yüklü", "Uploaded")]], PREF.cloud, (v) => setPref({ cloud: v }))));
            } else if (p.open === "layout") {
                body = [
                    h("div", { key: "a", className: "sd-mm-cap" }, T("KART BOYUTU", "CARD SIZE")),
                    h("div", { key: "b" }, seg([["l", T("Büyük", "Large")], ["m", T("Orta", "Medium")], ["s", T("Küçük", "Small")]], PREF.size, (v) => setPref({ size: v }))),
                    h("div", { key: "f", className: "sd-mm-sep" }),
                    item(false, T("Steam'in Oturum Görünümü", "Steam's Session View"), () => {
                        setOpen("");
                        const v = hosts.views && hosts.views[1];
                        const b = v && v.querySelector(".IconButton");
                        if (b) b.click();
                    }, "steamSession"),
                    h("div", { key: "g", className: "sd-mm-sep" }),
                    item(false, T("Yerel görüntüleri temizle…", "Clean up local screenshots…"), () => p.setOpen("clean"), "clean")
                ];
            } else if (p.open === "clean") {
                const ls = (S.filter && S.filter.listSource) || {};
                body = h(CleanPanel, { game: ls.type === "app" && ls.gameid ? String(ls.gameid) : "", close: () => p.setOpen("") });
            } else if (p.open === "period") {
                body = h(PeriodPicker, { counts: p.counts, cur: curMonth, jumpTo: p.jumpTo, groups: p.groups, curKey: p.curKey, jumpToGroup: p.jumpToGroup });
            }
            pop = h("div", { className: "sd-mm-pop sd-mm-pop-" + p.open, style: style }, body);
        }
        return h(R.Fragment, null,
            marker,
            RD.createPortal(h(R.Fragment, null, leftEl), hosts.left),
            RD.createPortal(h(R.Fragment, null, sortEl, filtEl, layEl), hosts.right),
            periodEl ? RD.createPortal(periodEl, hosts.left.parentElement ? periodHost(hosts) : hosts.left) : null,
            pop ? RD.createPortal(pop, hosts.pop) : null);
    }
    function periodHost(hosts) {
        if (hosts.period && hosts.period.isConnected) return hosts.period;
        const d = hosts.doc.createElement("div");
        d.className = "sd-mm-bar sd-mm-bar-p";
        hosts.left.parentElement.appendChild(d);
        hosts.period = d;
        return d;
    }

    function PeriodPicker(p) {
        const h = R.createElement;
        const counts = p.counts;
        const years = Array.from(new Set(Array.from(counts.keys()).map((k) => Math.floor(k / 100)))).sort();
        const [year, setYear] = R.useState(p.cur != null ? Math.floor(p.cur / 100) : (years[years.length - 1] || new Date().getFullYear()));
        const detail = PREF.group === "day" || PREF.group === "session";
        const [sel, setSel] = R.useState(p.cur);
        const pickMonth = (k) => { setSel(k); p.jumpTo(year, k, detail); };
        const months = [];
        for (let m = 0; m < 12; m++) {
            const k = year * 100 + m;
            const n = counts.get(k) || 0;
            const name = new Date(year, m, 1).toLocaleDateString(LOC, { month: "short" });
            months.push(h("button", {
                key: m, type: "button", disabled: !n, title: n ? n.toLocaleString(LOC) : undefined,
                className: "sd-mm-mon" + (k === (detail ? sel : p.cur) ? " is-cur" : "") + (n ? " has" : ""),
                onClick: () => pickMonth(k)
            }, name));
        }
        const nowY = new Date().getFullYear();
        const firstY = years.length ? Math.min(years[0], nowY) : nowY;
        const ys = [];
        for (let y = firstY; y <= nowY; y++) {
            const has = years.indexOf(y) >= 0;
            ys.push(h("button", { key: y, type: "button", disabled: !has, title: has ? String(y) : undefined, className: "sd-mm-yr" + (y === year ? " is-cur" : "") + (has ? " has" : ""), onClick: () => setYear(y) }, "'" + String(y).slice(2)));
        }
        const oneYear = years.length <= 1;
        let more = null;
        if (detail && sel != null) {
            const sy = Math.floor(sel / 100), sm = sel % 100;
            const inMonth = (p.groups || []).filter((g) => g.items.length && monthKey(g.t || timeOf(g.items[0])) === sel);
            if (PREF.group === "day") {
                const byDay = new Map();
                inMonth.forEach((g) => { byDay.set(new Date((g.t || timeOf(g.items[0])) * 1000).getDate(), g); });
                const first = new Date(sy, sm, 1).getDay();
                const lead = TR ? (first + 6) % 7 : first;
                const nDays = new Date(sy, sm + 1, 0).getDate();
                const cells = [];
                for (let w = 0; w < 7; w++) {
                    const d = new Date(2024, 0, (TR ? 1 : 7) + w);
                    cells.push(h("div", { key: "w" + w, className: "sd-mm-wd" }, d.toLocaleDateString(LOC, { weekday: "narrow" })));
                }
                for (let i = 0; i < lead; i++) cells.push(h("div", { key: "e" + i }));
                for (let d = 1; d <= nDays; d++) {
                    const g = byDay.get(d);
                    cells.push(h("button", {
                        key: d, type: "button", disabled: !g,
                        title: g ? g.items.length.toLocaleString(LOC) : undefined,
                        className: "sd-mm-day" + (g ? " has" : "") + (g && g.key === p.curKey ? " is-cur" : ""),
                        onClick: g ? () => p.jumpToGroup(g.key) : undefined
                    }, d));
                }
                more = h("div", { className: "sd-mm-cal" }, h("div", { className: "sd-mm-cal-y" }, new Date(sy, sm, 1).toLocaleDateString(LOC, { month: "short" })),
                    h("div", { className: "sd-mm-days" }, cells));
            } else {
                const rows = inMonth.map((g) => h("button", {
                    key: g.key, type: "button",
                    className: "sd-mm-ses" + (g.key === p.curKey ? " is-cur" : ""),
                    onClick: () => p.jumpToGroup(g.key)
                },
                    h("span", { className: "sd-mm-ses-w" }, g.sub || ""),
                    h("span", { className: "sd-mm-ses-g" }, g.label),
                    h("span", { className: "sd-mm-ses-n" }, g.items.length.toLocaleString(LOC))));
                more = h("div", { className: "sd-mm-sess" }, rows.length ? rows : h("div", { className: "sd-mm-ses-none" }, T("Bu ayda oturum yok", "No sessions this month")));
            }
        }
        return h(R.Fragment, null,
            h("div", { className: "sd-mm-cap" }, T("DÖNEME ATLA", "JUMP TO")),
            h("div", { className: "sd-mm-cal" }, h("div", { className: "sd-mm-cal-y" }, String(year)), h("div", { className: "sd-mm-mons" }, months)),
            oneYear ? null : h("div", { className: "sd-mm-sep" }),
            oneYear ? null : h("div", { className: "sd-mm-cal" }, h("div", { className: "sd-mm-cal-y" }, T("Yıl", "Year")),
                h("div", { className: "sd-mm-yrs" }, ys)),
            more ? h("div", { className: "sd-mm-sep" }) : null,
            more ? h("div", { className: "sd-mm-cap" }, PREF.group === "day" ? T("GÜNE ATLA", "JUMP TO DAY") : T("OTURUMA ATLA", "JUMP TO SESSION")) : null,
            more);
    }

    function Chevron(p) { return R.createElement("svg", { className: "sd-mm-chev" + (p.up ? " is-up" : ""), viewBox: "0 0 16 16", width: 12, height: 12, "aria-hidden": "true" }, R.createElement("path", { d: "M4 6l4 4 4-4", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" })); }
    function Check() { return R.createElement("svg", { className: "sd-mm-check", viewBox: "0 0 16 16", width: 14, height: 14, "aria-hidden": "true" }, R.createElement("path", { d: "M3 8.5l3.2 3L13 4.5", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" })); }
    function SortIcon(p) {
        const h = R.createElement;
        return h("svg", { className: "sd-mm-ico" + (p.asc ? " is-asc" : ""), viewBox: "0 0 16 16", width: 15, height: 15, "aria-hidden": "true" },
            h("path", { d: "M4 3v10M1.5 10.5L4 13l2.5-2.5", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" }),
            h("path", { d: "M8.5 4h6M8.5 8h4.5M8.5 12h3", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" }));
    }
    function FilterIcon() { return R.createElement("svg", { className: "sd-mm-ico", viewBox: "0 0 16 16", width: 14, height: 14, "aria-hidden": "true" }, R.createElement("path", { d: "M2.7 3.3h10.6l-4 5V12.700l-2.600-1.400V8.300z", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinejoin: "round" })); }
    function GridIcon() {
        const h = R.createElement;
        return h("svg", { className: "sd-mm-ico", viewBox: "0 0 16 16", width: 15, height: 15, "aria-hidden": "true" },
            h("rect", { x: 2, y: 2, width: 5, height: 5, rx: 1.2, fill: "currentColor" }), h("rect", { x: 9, y: 2, width: 5, height: 5, rx: 1.2, fill: "currentColor" }),
            h("rect", { x: 2, y: 9, width: 5, height: 5, rx: 1.2, fill: "currentColor" }), h("rect", { x: 9, y: 9, width: 5, height: 5, rx: 1.2, fill: "currentColor" }));
    }

    function hookOn(rt, name) {
        const list = rt && rt["__sdJsxParts_" + name];
        if (!list) return false;
        for (let i = 0; i < list.length; i++) if (list[i].key === "mediaMgr") { list[i].part = part; return true; }
        list.push({ key: "mediaMgr", part: part });
        return true;
    }
    let tries = 0;
    (function start() {
        let ok = false;
        try {
            const rt = O.__sdJsxRT;
            if (rt && modules()) {
                baseJsx = (rt.jsx && rt.jsx.__sdJsxBase) || rt.jsx;
                ok = hookOn(rt, "jsx") & hookOn(rt, "jsxs");
                try { findQC(document.querySelector("#root > div") || document.body.firstElementChild); } catch (e) {}
            }
        } catch (e) { ok = false; }
        if (!ok && tries++ < 30) setTimeout(start, 1000);
    })();
    setInterval(() => {
        if (document.hidden) return;
        try {
            const rt = O.__sdJsxRT;
            const l = rt && rt.__sdJsxParts_jsx;
            if (l && !l.some((x) => x.key === "mediaMgr") && modules()) {
                baseJsx = (rt.jsx && rt.jsx.__sdJsxBase) || rt.jsx;
                hookOn(rt, "jsx");
                hookOn(rt, "jsxs");
            }
        } catch (e) {}
    }, 5000);
})();
