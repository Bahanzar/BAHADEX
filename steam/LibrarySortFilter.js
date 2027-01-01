/* The filters that belong to one sort order: its groups or score range, and the games it knows nothing about. */
(function () {
    "use strict";
    if (window.__sdSortFilter) return;
    window.__sdSortFilter = true;

    const lang = (function () {
        try {
            const w = window.opener || window;
            const q = new URLSearchParams(w.location.search).get("LANGUAGE");
            if (q) return q;
            const l = w.LocalizationManager && w.LocalizationManager.m_rgLocalesToUse;
            if (Array.isArray(l) && l[0]) return l[0];
        } catch (e) {}
        return document.documentElement.lang || navigator.language || "";
    })();
    const TR = /^(turkish|tr)/i.test(lang);
    const SORT_ACH = 2, SORT_HOURS = 4, SORT_LAST = 5, SORT_RELEASE = 6, SORT_ADDED = 7, SORT_SIZE = 8, SORT_METACRITIC = 9, SORT_FRIENDS = 10, SORT_REVIEW = 11;
    const H = TR ? " sa" : " h";
    const say = (en, tr) => (TR ? tr : en);
    const yearOf = (t) => new Date(t * 1000).getFullYear();
    const releaseOf = (app) => Number(app.rt_original_release_date) || Number(app.rt_steam_release_date) || 0;
    const decade = (d) => (TR ? d + (/[2578]0$|00$/.test(String(d)) ? "'ler" : "'lar") : d + "s");
    const byYear = (a, b) => b.y - a.y;

    /* key: the group of a game, "none" without a value. groups can be a function of the counted keys. */
    const MODES = {};
    MODES[SORT_FRIENDS] = {
        groups: [
            { key: "now", label: say("Playing now", "Şimdi oynuyor") },
            { key: "recent", label: say("Last 2 weeks", "Son 2 hafta") },
            { key: "before", label: say("Played before", "Daha önce") },
        ],
        ver: () => { const F = window.__sdFriendsPlay; return F ? F.ver() : 0; },
        ctx: () => window.__sdFriendsPlay || null,
        key: (app, F) => (F ? F.group(Number(app.appid)) : "none"),
    };
    MODES[SORT_ACH] = {
        groups: [
            { key: "gold", label: say("Gold", "Altın") },
            { key: "silver", label: say("Silver", "Gümüş") },
            { key: "bronze", label: say("Bronze", "Bronz") },
            { key: "going", label: say("In progress", "Devam ediyor"), tip: say("Started, below the Bronze threshold", "Başlanmış, Bronz eşiğinin altında") },
            { key: "zero", label: say("Not started", "Başlanmadı"), tip: say("No achievement yet", "Henüz hiç başarım yok") },
        ],
        ver: () => { const R = rule(), L = R.limits(), m = R.progressMap(); return L.silver + "/" + L.bronze + "/" + (m ? m.size : 0); },
        ctx: () => { const R = rule(); return { R: R, L: R.limits(), map: R.progressMap() }; },
        key: (app, c) => {
            const id = Number(app.appid), pct = c.R.pctFromCache(c.map, id);
            if (pct == null) return "none";
            const t = c.R.tierOf(pct, c.L);
            if (t) return t;
            return pct > 0 || Number(c.map.get(id).unlocked) > 0 ? "going" : "zero";
        },
    };
    const HOURS = [
        { key: "h100", min: 6000, label: "100+" + H },
        { key: "h60", min: 3600, label: "60–100" + H },
        { key: "h40", min: 2400, label: "40–60" + H },
        { key: "h20", min: 1200, label: "20–40" + H },
        { key: "h10", min: 600, label: "10–20" + H },
        { key: "h1", min: 60, label: "1–10" + H },
        { key: "h0", min: 1, label: say("Under 1 h", "1 saatten az") },
    ];
    const atLeast = (list, v) => { for (let i = 0; i < list.length; i++) if (v >= list[i].min) return list[i].key; return "none"; };
    MODES[SORT_HOURS] = { groups: HOURS, key: (app) => atLeast(HOURS, Number(app.minutes_playtime_forever) || 0) };
    MODES[SORT_LAST] = {
        groups: [
            { key: "w2", label: say("Last 2 weeks", "Son 2 hafta") },
            { key: "m1", label: say("Last month", "Son bir ay"), tip: say("Two weeks to 30 days ago", "İki hafta ile 30 gün arası") },
            { key: "y0", label: say("This year", "Bu yıl") },
            { key: "y1", label: say("Last year", "Geçen yıl") },
            { key: "old", label: say("Older", "Daha eski") },
        ],
        ctx: () => ({ now: Date.now() / 1000, y: new Date().getFullYear() }),
        key: (app, c) => {
            const t = Number(app.rt_last_time_played) || 0;
            if (!t) return "none";
            const d = (c.now - t) / 86400;
            if (d < 14) return "w2";
            if (d < 30) return "m1";
            const y = yearOf(t);
            return y >= c.y ? "y0" : y === c.y - 1 ? "y1" : "old";
        },
    };
    MODES[SORT_RELEASE] = {
        groups: (c) => Object.keys(c).filter((k) => /^d\d/.test(k)).map((k) => ({ key: k, y: Number(k.slice(1)), label: decade(Number(k.slice(1))) })).sort(byYear),
        key: (app) => { const t = releaseOf(app); return t > 0 ? "d" + Math.floor(yearOf(t) / 10) * 10 : "none"; },
    };
    /* The last three years one by one, the ones before five at a time. */
    MODES[SORT_ADDED] = {
        groups: (c) => {
            const now = new Date().getFullYear();
            return Object.keys(c).filter((k) => /^[ab]\d/.test(k)).map((k) => {
                const y = Number(k.slice(1));
                if (k[0] === "a") return { key: k, y: y, label: String(y) };
                const end = Math.min(y + 4, now - 3);
                return { key: k, y: y, label: end > y ? y + "–" + String(end).slice(2) : String(y) };
            }).sort(byYear);
        },
        ctx: () => new Date().getFullYear(),
        key: (app, now) => {
            const t = Number(app.rt_purchased_time) || 0;
            if (!(t > 0)) return "none";
            const y = yearOf(t);
            return y > now - 3 ? "a" + y : "b" + Math.floor(y / 5) * 5;
        },
    };
    const GB = 1073741824;
    const SIZES = [
        { key: "g100", min: 100 * GB, label: "100 GB+" },
        { key: "g50", min: 50 * GB, label: "50–100 GB" },
        { key: "g20", min: 20 * GB, label: "20–50 GB" },
        { key: "g5", min: 5 * GB, label: "5–20 GB" },
        { key: "g1", min: GB, label: "1–5 GB" },
        { key: "g0", min: 1, label: say("Under 1 GB", "1 GB'tan az") },
    ];
    MODES[SORT_SIZE] = {
        groups: SIZES,
        ver: () => { const S = window.__sdSizes; return S ? S.ver() : 0; },
        ctx: () => window.__sdSizes || null,
        key: (app, S) => atLeast(SIZES, S ? S.of(app) : Number(app.size_on_disk) || 0),
    };
    function pctOf(v) { v = Number(v); return v > 0 && v <= 100 ? Math.round(v) : null; }
    MODES[SORT_METACRITIC] = { range: true, value: (app) => pctOf(app.metacritic_score) };
    MODES[SORT_REVIEW] = {
        range: true,
        ten: true,
        value: (app) => { const r = window.sdSteamScore && window.sdSteamScore.of(app); return r ? Math.round(r.v) : null; },
    };
    function fmtScore(mode, v) { return !mode.ten ? String(v) : v >= 100 ? "10" : v <= 0 ? "0" : window.sdRating ? window.sdRating.num(v) : (v / 10).toFixed(1); }

    /* The pick for the sort order on screen; "Hide" and "Only" for games without a value are kept per order. */
    const NONE_KEY = "sd-sort-none";
    let policy = {};
    try { const j = JSON.parse(localStorage.getItem(NONE_KEY) || "null"); if (j && typeof j === "object") Object.keys(j).forEach((k) => { if (j[k] === "hide" || j[k] === "only") policy[k] = j[k]; }); } catch (e) {}
    function savePolicy() { try { if (Object.keys(policy).length) localStorage.setItem(NONE_KEY, JSON.stringify(policy)); else localStorage.removeItem(NONE_KEY); } catch (e) {} }
    const pick = { sort: -1, set: new Set(), lo: 0, hi: 100, withNone: false };
    function clearPick(sort) { pick.sort = sort; pick.set.clear(); pick.lo = 0; pick.hi = 100; pick.withNone = false; }
    const narrowed = () => pick.sort === lastSort && (pick.set.size > 0 || pick.lo > 0 || pick.hi < 100);
    /* A picked group or range leaves the games without a value out, unless they are asked for. */
    function noneNow() { return policy[lastSort] || (narrowed() && !pick.withNone ? "hide" : "show"); }
    function path() { try { return (window.opener || window).SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || ""; } catch (e) { return ""; } }
    const onCollection = () => /^\/library\/collection\//.test(path());
    const filtering = () => !!MODES[lastSort] && (narrowed() || !!policy[lastSort]) && onCollection();

    const HOME = "._3Sb2o_mQ30IDRh0C72QUUu";

    function ctxs() {
        const c = [];
        try { if (window.opener) c.push(window.opener); } catch (e) {}
        c.push(window);
        return c;
    }

    function own() {
        function num(name, def) {
            const v = parseInt(window.sdCssVar ? window.sdCssVar(name) : getComputedStyle(document.documentElement).getPropertyValue(name), 10);
            return isFinite(v) ? v : def;
        }
        return {
            limits: function () {
                const silver = Math.min(99, Math.max(1, num("--sd-ach-silver", 70)));
                let bronze = num("--sd-ach-bronze", 40);
                if (bronze >= silver) bronze = silver - 5;
                return { silver: silver, bronze: Math.max(0, bronze) };
            },
            tierOf: function (pct, L) {
                if (pct == null || pct < 0) return "";
                if (pct >= 100) return "gold";
                if (pct >= L.silver) return "silver";
                if (pct >= L.bronze) return "bronze";
                return "";
            },
            progressMap: function () {
                const c = ctxs();
                for (let i = 0; i < c.length; i++) {
                    try {
                        const p = c[i].appAchievementProgressCache;
                        const m = p && p.m_achievementProgress && p.m_achievementProgress.mapCache;
                        if (m && typeof m.get === "function") return m;
                    } catch (e) {}
                }
                return null;
            },
            pctFromCache: function (map, appid) {
                if (!map || !appid) return null;
                let e = null;
                try { e = map.get(appid); } catch (x) { e = null; }
                if (!e || !(e.total > 0)) return null;
                if (e.unlocked >= e.total) return 100;
                return Math.floor(Number(e.percentage) || 0);
            },
        };
    }
    const fallback = own();
    function rule() { return window.__sdTiers || fallback; }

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

    const ours = new WeakSet();
    let apps = null;
    let lastSort = -1;
    let built = 0;

    function isGridProps(p) {
        return Array.isArray(p.childElements) && typeof p.gridRowGap === "number" && "childWidth" in p;
    }
    function keep(mode, app, c, none) {
        const k = mode.range ? mode.value(app) : mode.key(app, c);
        if (k == null || k === "none") return none !== "hide";
        if (none === "only") return false;
        if (pick.sort !== lastSort) return true;
        return mode.range ? k >= pick.lo && k <= pick.hi : !pick.set.size || pick.set.has(k);
    }
    function gridProps(props) {
        const list = props.childElements;
        if (ours.has(list)) return props;
        built++;
        if (!filtering() || !list.length) return props;
        const h = holder(list[0]);
        if (!h || Number(h.sortByType) !== lastSort) return props;
        const mode = MODES[lastSort], c = mode.ctx ? mode.ctx() : null, none = noneNow();
        const out = list.filter(function (el) {
            const p = holder(el);
            return !!p && keep(mode, p.app, c, none);
        });
        ours.add(out);
        return Object.assign({}, props, { childElements: out });
    }
    function adjust(props) {
        if ("eSortBy" in props && Array.isArray(props.appOverviews)) {
            const sort = Number(props.eSortBy);
            if (sort !== lastSort || props.appOverviews !== apps) counts = null;
            lastSort = sort;
            apps = props.appOverviews;
            return props;
        }
        if (isGridProps(props)) return gridProps(props);
        return props;
    }

    function sdJsxInstall(rt, name, list) {
        const cur = rt[name];
        if (typeof cur !== "function") return false;
        const desc = Object.getOwnPropertyDescriptor(rt, name);
        if (desc && !desc.writable && !desc.set) return false;
        const orig = cur;
        const fn = function (type, props) {
            if (props && typeof props === "object") {
                if (props === list.ping) { list.seen = true; return orig.apply(this, arguments); }
                let p = props;
                for (let i = 0; i < list.length; i++) {
                    let r;
                    try { r = list[i].part(type, p); } catch (e) { r = undefined; }
                    if (r && r !== p) p = r;
                }
                if (p !== props) {
                    const args = Array.prototype.slice.call(arguments);
                    args[1] = p;
                    return orig.apply(this, args);
                }
            }
            return orig.apply(this, arguments);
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
    function sdJsxHook(rt, name, key, part) {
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
        list.push({ key: key, part: part });
        return true;
    }

    function sortPart(type, props) {
        if (props.childElements !== undefined || props.eSortBy !== undefined) return adjust(props);
        return undefined;
    }
    function wrap(rt, name) {
        return sdJsxHook(rt, name, "sortFilter", sortPart);
    }

    function isRuntime(ex) {
        return ex && typeof ex === "object" && typeof ex.jsx === "function" &&
            typeof ex.jsxs === "function" && "Fragment" in ex;
    }
    function hook() {
        const c = ctxs();
        for (let i = 0; i < c.length; i++) {
            let rt = null;
            try { rt = c[i].__sdJsxRT; } catch (e) { rt = null; }
            if (isRuntime(rt)) {
                const a = wrap(rt, "jsx"), b = wrap(rt, "jsxs");
                if (a || b) return true;
            }
        }
        for (let i = 0; i < c.length; i++) {
            let chunk = null;
            try { chunk = c[i].webpackChunksteamui; } catch (e) { chunk = null; }
            if (!chunk || typeof chunk.push !== "function") continue;
            let req = null;
            try { chunk.push([[Symbol("sdSortFilter")], {}, function (r) { req = r; }]); } catch (e) { req = null; }
            if (typeof req !== "function" || !req.m) continue;
            const ids = Object.keys(req.m);
            for (let k = 0; k < ids.length; k++) {
                let src = "";
                try { src = Function.prototype.toString.call(req.m[ids[k]]); } catch (e) { continue; }
                if (src.length > 4000 || src.indexOf(".jsxs=") < 0 || src.indexOf(".Fragment=") < 0) continue;
                let ex = null;
                try { ex = req(ids[k]); } catch (e) { ex = null; }
                if (isRuntime(ex)) {
                    try { c[i].__sdJsxRT = ex; } catch (e) {}
                    const a = wrap(ex, "jsx"), b = wrap(ex, "jsxs");
                    if (a || b) return true;
                }
            }
        }
        return false;
    }

    function fiberOf(el) {
        for (const k in el) if (k.indexOf("__reactFiber$") === 0) return el[k];
        return null;
    }
    function scrollerOf(start) {
        let el = start;
        while (el && el !== document.body) {
            const o = getComputedStyle(el).overflowY;
            if ((o === "auto" || o === "scroll") && el.scrollHeight > el.clientHeight) return el;
            el = el.parentElement;
        }
        return null;
    }

    function outsideHome(sel) {
        const all = document.querySelectorAll(sel);
        for (let i = 0; i < all.length; i++) if (!all[i].closest(HOME)) return all[i];
        return null;
    }
    function redraw(onTop) {
        const start = outsideHome(".CSSGrid_Measure") || outsideHome(".SortingDropDown");
        if (!start) return;
        const classes = [];
        let target = null;
        for (let f = fiberOf(start), d = 0; f && d < 90; d++, f = f.return) {
            const s = f.stateNode, p = f.memoizedProps;
            if (!s || typeof s.forceUpdate !== "function" || s.nodeType) continue;
            if (p && "collectionId" in p && "labelId" in p) { target = s; break; }
            classes.push(s);
        }
        const after = function () {
            if (!onTop) return;
            const sc = scrollerOf(outsideHome(".SortingDropDown"));
            const opts = outsideHome(".CollectionOptions");
            if (sc && opts) {
                const top = opts.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
                if (sc.scrollTop > top) sc.scrollTop = Math.max(0, top - 12);
            }
        };
        if (target) {
            try { target.forceUpdate(); } catch (e) {}
            setTimeout(after, 60);
            return;
        }
        let i = 0;
        (function next() {
            if (i >= classes.length) return;
            const before = built;
            try { classes[i++].forceUpdate(); } catch (e) {}
            setTimeout(function () { if (built === before) next(); else after(); }, 50);
        })();
    }

    const EMPTY = "data-sd-sortf-empty";
    function gridBelow(f, d) {
        for (let c = f.child; c; c = c.sibling) {
            const s = c.stateNode;
            if (s && s.m_elGrid && typeof s.ComputeLayout === "function") return s;
            if (d < 25) { const r = gridBelow(c, d + 1); if (r) return r; }
        }
        return null;
    }
    function markEmpty() {
        const hide = filtering();
        document.querySelectorAll(".CSSGrid_Measure").forEach(function (m) {
            const box = m.parentElement;
            if (!box) return;
            let empty = false;
            if (hide) {
                let sec = null;
                for (let f = fiberOf(m), d = 0; f && d < 30; d++, f = f.return) {
                    const p = f.memoizedProps;
                    if (p && "subSectionName" in p) { sec = f; break; }
                }
                const g = sec && gridBelow(sec, 0);
                empty = !!g && Array.isArray(g.props.childElements) && g.props.childElements.length === 0;
            }
            if (empty !== box.hasAttribute(EMPTY)) {
                if (empty) box.setAttribute(EMPTY, "");
                else box.removeAttribute(EMPTY);
            }
        });
    }

    ["sd-steam-score", "sd-rating-face"].forEach(function (n) {
        document.addEventListener(n, function () {
            if (lastSort !== SORT_REVIEW) return;
            counts = null;
            if (filtering()) { try { redraw(false); } catch (e) {} }
        });
    });

    document.addEventListener("sd-friends-play", function () { if (lastSort === SORT_FRIENDS) counts = null; });

    let counts = null, countsKey = "";
    function stateKey() { const m = MODES[lastSort]; return lastSort + ":" + (m && m.ver ? m.ver() : ""); }
    function count() {
        const mode = MODES[lastSort];
        if (!mode || !apps) return null;
        const key = stateKey();
        if (counts && countsKey === key) return counts;
        const c = { none: 0 }, ctx = mode.ctx ? mode.ctx() : null;
        for (let i = 0; i < apps.length; i++) {
            const a = apps[i];
            if (!a || !a.appid) continue;
            const k = mode.range ? (mode.value(a) == null ? "none" : "") : mode.key(a, ctx);
            c[k] = (c[k] || 0) + 1;
        }
        counts = c;
        countsKey = key;
        return c;
    }

    /* Another sort order starts with nothing picked. */
    function settle() {
        const here = !!outsideHome(".SortingDropDown");
        if (pick.sort !== -1 && (!here || pick.sort !== lastSort)) clearPick(-1);
        markEmpty();
    }
    const touch = () => { if (pick.sort !== lastSort) clearPick(lastSort); };
    function changed() { if (!narrowed()) pick.withNone = false; redraw(true); }

    window.__sdSortFilterAPI = {
        sort: function () { return lastSort; },
        mode: function () {
            const m = MODES[lastSort];
            if (!m || !apps) return null;
            const c = count() || {}, on = pick.sort === lastSort;
            const base = { none: noneNow(), noneSet: !!policy[lastSort], noneCount: c.none || 0, on: filtering() };
            if (m.range) return Object.assign(base, { kind: "range", say: (v) => fmtScore(m, v), lo: on ? pick.lo : 0, hi: on ? pick.hi : 100 });
            const list = typeof m.groups === "function" ? m.groups(c) : m.groups;
            return Object.assign(base, {
                kind: "groups",
                groups: list.map((g) => ({ key: g.key, label: g.label, tip: g.tip || "", n: c[g.key] || 0, on: on && pick.set.has(g.key) })),
                any: on && pick.set.size > 0
            });
        },
        /* One group on or off; no key: all of them. */
        toggle: function (k) {
            touch();
            if (!k) pick.set.clear();
            else {
                if (pick.set.has(k)) pick.set.delete(k); else pick.set.add(k);
                if (pick.set.size && policy[lastSort] === "only") { delete policy[lastSort]; savePolicy(); }
            }
            changed();
        },
        setRange: function (lo, hi) {
            touch();
            pick.lo = Math.max(0, Math.min(100, Math.round(lo)));
            pick.hi = Math.max(pick.lo, Math.min(100, Math.round(hi)));
            if (narrowed() && policy[lastSort] === "only") { delete policy[lastSort]; savePolicy(); }
            changed();
        },
        setNone: function (v) {
            touch();
            if (v === "only") clearPick(lastSort);
            pick.withNone = v === "show";
            if (v === "show" || (v === "hide" && narrowed() && !policy[lastSort])) delete policy[lastSort]; else policy[lastSort] = v;
            savePolicy();
            changed();
        },
        reset: function () {
            const was = filtering();
            clearPick(lastSort);
            if (policy[lastSort]) { delete policy[lastSort]; savePolicy(); }
            if (was) redraw(true);
        },
        /* The same groups as sections of the page, for LibraryJump.js. */
        parts: function (sort) {
            const m = MODES[sort];
            if (!m || m.range || typeof m.groups === "function") return null;
            const c = m.ctx ? m.ctx() : null;
            return { groups: m.groups, ver: m.ver ? m.ver() : "", key: (app) => m.key(app, c) };
        }
    };

    let frame = 0, timer = 0;
    function queue() {
        if (frame) return;
        frame = requestAnimationFrame(function () {
            frame = 0;
            clearTimeout(timer);
            try { settle(); } catch (e) {}
        });
        clearTimeout(timer);
        timer = setTimeout(function () { if (frame) { cancelAnimationFrame(frame); frame = 0; try { settle(); } catch (e) {} } }, 300);
    }

    /* What was picked belongs to this page. */
    let was = path();
    try {
        (window.opener || window).SteamUIStore.WindowStore.MainWindowInstance.m_history.listen(function () {
            const p = path();
            if (p !== was) { was = p; clearPick(-1); }
        });
    } catch (e) {}
    let lastKey = "", lastAppLen = -1, countedAt = 0;
    function tick() {
        if (document.hidden || !onCollection()) return;
        try {
            const key = stateKey(), appLen = apps ? apps.length : 0;
            const other = !!lastKey && key !== lastKey && key.split(":")[0] === lastKey.split(":")[0];
            if (other || appLen !== lastAppLen) counts = null;
            if (other && filtering()) redraw(false);
            lastKey = key;
            lastAppLen = appLen;
        } catch (e) {}
        if (!filtering() && Date.now() - countedAt > 15000) { counts = null; countedAt = Date.now(); }
        queue();
    }

    const OWN_SEL = '#sd-vx, #sd-vx-search, [class^="sd-"]:not(html):not(body), .HoverPositionOuter, ._2_lmTz0tA4NOSle5WaO1PZ';
    function isIgnoredNode(n) {
        return !!(n && n.nodeType === 1 && ((typeof n.className === "string" && /(^| )sd-/.test(n.className)) || (n.closest && n.closest(OWN_SEL))));
    }
    let tries = 0;
    (function start() {
        if (!document.body || !hook()) {
            if (tries++ < 40) setTimeout(start, 500);
            return;
        }
        new MutationObserver(function (muts) {
            if (!onCollection()) return;
            for (let i = 0; i < muts.length; i++) {
                const m = muts[i];
                if (m.target && m.target.nodeType === 1 && m.target.closest && m.target.closest(".ReactVirtualized__Grid")) continue;
                if (isIgnoredNode(m.target)) continue;
                let real = false;
                for (let j = 0; j < m.addedNodes.length; j++) if (m.addedNodes[j].nodeType === 1 && !isIgnoredNode(m.addedNodes[j])) { real = true; break; }
                if (!real) for (let j = 0; j < m.removedNodes.length; j++) if (m.removedNodes[j].nodeType === 1 && !isIgnoredNode(m.removedNodes[j])) { real = true; break; }
                if (real) { queue(); return; }
            }
        }).observe(document.documentElement, { childList: true, subtree: true });
        setInterval(tick, 3000);
        if (outsideHome(".SortingDropDown")) redraw(false);
        queue();
    })();
})();
