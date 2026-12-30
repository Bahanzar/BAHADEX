/* Jump rail beside the covers: letters, years or sections. */
(function () {
    "use strict";
    if (window.__sdLibraryJump) return;
    window.__sdLibraryJump = true;

    const BOX = ".WYgDg9NyCcMIVuMyZ_NBC";
    const SORT_ALPHA = 1;
    const SORT_RELEASE = 6;
    const SORT_ADDED = 7;
    const SORT_ACH = 2;
    const SORT_FRIENDS = 10;
    const SORT_SECTIONS = -2;
    const TITLE_ROW = "._2rqTSCLSSEycEiuCS_OkpX";
    const HOME = "._3Sb2o_mQ30IDRh0C72QUUu";
    const LETTERS = ["#"].concat("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""));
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
    const NUM = TR ? "tr-TR" : "en-US";
    const T = TR
        ? { games: function (n) { return n.toLocaleString(NUM) + " oyun"; }, noDate: "Tarihsiz", soon: "Yakında",
            goLetter: "Harfe git", goYear: "Yıla git", goSection: "Bölüme git", decade: function (d) { return d + (/[2578]0$|00$/.test(String(d)) ? "'ler" : "'lar"); }, none: "oyun yok",
            noAch: "Başarımı olmayanlar", noFriend: "Arkadaşların oynamadıkları", reading: "Arkadaşlarının oyunları okunuyor…", others: "Diğer oyunlar" }
        : { games: function (n) { return n.toLocaleString(NUM) + (n === 1 ? " game" : " games"); }, noDate: "No date", soon: "Soon",
            goLetter: "Jump to letter", goYear: "Jump to year", goSection: "Jump to section", decade: function (d) { return d + "s"; }, none: "no games",
            noAch: "Without achievements", noFriend: "No friends played", reading: "Reading what your friends play…", others: "Other games" };
    const MONTHS = TR
        ? ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
        : ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const MONTHS_SHORT = TR
        ? ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"]
        : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    function monthLabel(m, y) { return MONTHS[m] + " " + y; }
    function parseMonthYear(name) {
        const m = /^(.+)\s+(\d{4})$/.exec(String(name || "").trim());
        if (!m) return null;
        const low = m[1].toLocaleLowerCase(NUM);
        for (let i = 0; i < MONTHS.length; i++) {
            if (MONTHS[i].toLocaleLowerCase(NUM) === low) return { year: Number(m[2]), month: i };
        }
        return null;
    }

    function fiberOf(el) {
        for (const k in el) if (k.indexOf("__reactFiber$") === 0) return el[k];
        return null;
    }

    function gridOf(box) {
        let f = fiberOf(box), sort = 0, grid = null;
        for (let d = 0; f && d < 40; d++, f = f.return) {
            const p = f.memoizedProps;
            if (!sort && p && p.app && p.sortByType != null) sort = Number(p.sortByType);
            const s = f.stateNode;
            if (s && s.m_elGrid && typeof s.ComputeLayout === "function" && s.props && Array.isArray(s.props.childElements)) {
                grid = s;
                break;
            }
        }
        return { sort: sort, grid: grid };
    }

    const COL_ROUTE = /^\/library\/collection\/[^/]+\/?$/;
    function colPath() {
        try { return (window.opener || window).SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || ""; } catch (e) { return ""; }
    }
    const madeSecs = new WeakSet();
    const splitCache = new WeakMap();
    const secRefs = new Map(), rowRefs = new Map();
    function refFor(map, k) {
        let r = map.get(k);
        if (!r) { r = { current: null }; map.set(k, r); }
        return r;
    }
    let lastSort = 0;
    /* Achievements and Friends Playing: one section for each group of the filter, the games without a value last. */
    function groupPart(props, secs, sort) {
        const api = window.__sdSortFilterAPI, P = api && api.parts(sort), s0 = secs[0];
        const F = sort === SORT_FRIENDS ? window.__sdFriendsPlay : null;
        if (F) F.want();
        if (!P || (sort === SORT_FRIENDS && !F) || secs.length !== 1 || !s0 || s0.subSectionName || !Array.isArray(s0.children) || s0.children.length < 2) return undefined;
        const sig = [sort, P.ver, F ? (F.ready() ? 2 : F.busy() ? 1 : 0) : "", s0.childWidth, s0.childHeight, s0.nGridRowGap, s0.nPaddingBottom, s0.stickyHeader ? 1 : 0, s0.hideHeaderIfEmpty ? 1 : 0].join("|");
        const hit = splitCache.get(secs);
        if (hit && hit.sig === sig) return hit.out ? Object.assign({}, props, { childSections: hit.out }) : undefined;
        const buckets = new Map(P.groups.map(function (g) { return [g.key, { name: g.label, list: [] }]; }));
        buckets.set("none", { name: !F ? T.noAch : F.ready() ? T.noFriend : F.busy() ? T.reading : T.others, list: [] });
        s0.children.forEach(function (ch) { buckets.get(P.key((ch && ch.m_overview) || ch)).list.push(ch); });
        const idOf = function (ch) { return Number(((ch && ch.m_overview) || ch).appid); };
        const out = [];
        buckets.forEach(function (b, key) {
            if (!b.list.length) return;
            if (F && key !== "none") b.list.sort(function (x, y) { return F.rank(idOf(x), idOf(y), key); });
            out.push(Object.assign({}, s0, { subSectionName: b.name, children: b.list, sectionIndex: out.length, refSection: refFor(secRefs, sort + ":" + key), refItemsPerRow: refFor(rowRefs, sort + ":" + key) }));
        });
        if (!out.length) { splitCache.set(secs, { sig: sig, out: null }); return undefined; }
        madeSecs.add(out);
        splitCache.set(secs, { sig: sig, out: out });
        return Object.assign({}, props, { childSections: out });
    }
    document.addEventListener("sd-friends-play", function () { if (lastSort === SORT_FRIENDS && COL_ROUTE.test(colPath())) redrawCollection(); });
    function sectionPart(type, props) {
        if (!("eSortBy" in props) || !Array.isArray(props.childSections)) return undefined;
        if (!COL_ROUTE.test(colPath())) return undefined;
        const sort = Number(props.eSortBy);
        const grouped = sort === SORT_ACH || sort === SORT_FRIENDS;
        lastSort = sort;
        if (sort !== SORT_ALPHA && sort !== SORT_ADDED && sort !== SORT_RELEASE && !grouped) return undefined;
        const secs = props.childSections;
        if (!secs.length || madeSecs.has(secs)) return undefined;
        if (grouped) return groupPart(props, secs, sort);

        if (sort === SORT_RELEASE) {
            const curYear = new Date().getFullYear();
            const curName = String(curYear);
            const ci = secs.findIndex(function (s) { return s && s.subSectionName === curName && Array.isArray(s.children) && s.children.length >= 2; });
            if (ci < 0) return undefined;
            const target = secs[ci];
            const sig = [sort, curYear, secs.length, target.children.length, target.childWidth, target.childHeight, target.nGridRowGap, target.nPaddingBottom, target.stickyHeader ? 1 : 0, target.hideHeaderIfEmpty ? 1 : 0].join("|");
            const hit = splitCache.get(secs);
            if (hit && hit.sig === sig) {
                return hit.out ? Object.assign({}, props, { childSections: hit.out }) : undefined;
            }
            const buckets = new Map();
            for (let i = 0; i < target.children.length; i++) {
                const ch = target.children[i];
                const ov = (ch && ch.m_overview) || ch;
                const ts = (ov && typeof ov.GetCanonicalReleaseDate === "function" ? Number(ov.GetCanonicalReleaseDate()) : 0)
                    || (ov ? (Number(ov.rt_original_release_date) || Number(ov.rt_steam_release_date) || 0) : 0);
                let key = curName;
                if (ts > 0) {
                    const dt = new Date(ts * 1000);
                    const dy = dt.getFullYear();
                    const mo = dy > curYear ? 11 : dy < curYear ? 0 : dt.getMonth();
                    key = monthLabel(mo, curYear);
                }
                let arr = buckets.get(key);
                if (!arr) { arr = []; buckets.set(key, arr); }
                arr.push(ch);
            }
            if (buckets.size < 2) { splitCache.set(secs, { sig: sig, out: null }); return undefined; }
            const expanded = [];
            buckets.forEach(function (arr, key) {
                expanded.push(Object.assign({}, target, {
                    subSectionName: key,
                    children: arr,
                    refSection: refFor(secRefs, "r:" + key),
                    refItemsPerRow: refFor(rowRefs, "r:" + key),
                }));
            });
            const out = secs.slice(0, ci).concat(expanded, secs.slice(ci + 1)).map(function (s, idx) {
                return s.sectionIndex === idx ? s : Object.assign({}, s, { sectionIndex: idx });
            });
            madeSecs.add(out);
            splitCache.set(secs, { sig: sig, out: out });
            return Object.assign({}, props, { childSections: out });
        }

        if (secs.length !== 1) return undefined;
        const s0 = secs[0];
        if (!s0 || s0.subSectionName || !Array.isArray(s0.children) || s0.children.length < 2) return undefined;
        const curYear = new Date().getFullYear();
        const sig = [sort, curYear, s0.childWidth, s0.childHeight, s0.nGridRowGap, s0.nPaddingBottom, s0.stickyHeader ? 1 : 0, s0.hideHeaderIfEmpty ? 1 : 0].join("|");
        const hit = splitCache.get(secs);
        if (hit && hit.sig === sig) {
            return hit.out ? Object.assign({}, props, { childSections: hit.out }) : undefined;
        }
        const buckets = new Map();
        if (sort === SORT_ALPHA) {
            for (let i = 0; i < s0.children.length; i++) {
                const ch = s0.children[i];
                const L = letterOf((ch && ch.m_overview) || ch);
                let arr = buckets.get(L);
                if (!arr) { arr = []; buckets.set(L, arr); }
                arr.push(ch);
            }
            const ordered = [];
            for (let i = 0; i < LETTERS.length; i++) {
                const arr = buckets.get(LETTERS[i]);
                if (arr && arr.length) ordered.push([LETTERS[i], arr]);
            }
            if (ordered.length < 2) { splitCache.set(secs, { sig: sig, out: null }); return undefined; }
            const out = ordered.map(function (pair, idx) {
                const key = pair[0];
                return Object.assign({}, s0, {
                    subSectionName: key,
                    children: pair[1],
                    sectionIndex: idx,
                    refSection: refFor(secRefs, "a:" + key),
                    refItemsPerRow: refFor(rowRefs, "a:" + key),
                });
            });
            madeSecs.add(out);
            splitCache.set(secs, { sig: sig, out: out });
            return Object.assign({}, props, { childSections: out });
        }
        const curMonths = new Set();
        for (let i = 0; i < s0.children.length; i++) {
            const ov = (s0.children[i] && s0.children[i].m_overview) || s0.children[i];
            const t = ov ? Number(ov.rt_purchased_time) || 0 : 0;
            if (t > 0) {
                const dt = new Date(t * 1000);
                if (dt.getFullYear() === curYear) {
                    curMonths.add(dt.getMonth());
                    if (curMonths.size >= 2) break;
                }
            }
        }
        const splitCur = curMonths.size >= 2;
        for (let i = 0; i < s0.children.length; i++) {
            const ch = s0.children[i];
            const ov = (ch && ch.m_overview) || ch;
            const t = ov ? Number(ov.rt_purchased_time) || 0 : 0;
            let key = T.noDate;
            if (t > 0) {
                const dt = new Date(t * 1000);
                const y = dt.getFullYear();
                key = (splitCur && y === curYear) ? monthLabel(dt.getMonth(), y) : String(y);
            }
            let arr = buckets.get(key);
            if (!arr) { arr = []; buckets.set(key, arr); }
            arr.push(ch);
        }
        if (buckets.size < 2) { splitCache.set(secs, { sig: sig, out: null }); return undefined; }
        const out = [];
        let idx = 0;
        buckets.forEach(function (arr, key) {
            out.push(Object.assign({}, s0, {
                subSectionName: key,
                children: arr,
                sectionIndex: idx++,
                refSection: refFor(secRefs, "d:" + key),
                refItemsPerRow: refFor(rowRefs, "d:" + key),
            }));
        });
        madeSecs.add(out);
        splitCache.set(secs, { sig: sig, out: out });
        return Object.assign({}, props, { childSections: out });
    }
    function jsxRuntime() {
        const c = [window];
        try { if (window.opener) c.push(window.opener); } catch (e) {}
        for (let i = 0; i < c.length; i++) {
            let rt = null;
            try { rt = c[i].__sdJsxRT; } catch (e) { rt = null; }
            if (rt && rt.__sdJsxParts_jsx) return rt;
        }
        return null;
    }
    function redrawCollection() {
        let start = null;
        document.querySelectorAll(".CSSGrid_Measure, .CollectionOptions .SortingDropDown").forEach(function (x) {
            if (!start && !x.closest(HOME)) start = x;
        });
        for (let f = fiberOf(start), d = 0; f && d < 90; d++, f = f.return) {
            const s = f.stateNode, p = f.memoizedProps;
            if (s && typeof s.forceUpdate === "function" && !s.nodeType && p && "collectionId" in p && "labelId" in p) {
                try { s.forceUpdate(); } catch (e) {}
                return;
            }
        }
    }
    let secsHooked = false;
    function hookSections() {
        const rt = jsxRuntime();
        if (!rt) return false;
        const first = !secsHooked;
        let added = false;
        ["jsx", "jsxs"].forEach(function (n) {
            const list = rt["__sdJsxParts_" + n];
            if (!Array.isArray(list)) return;
            const cur = list.findIndex(function (x) { return x.key === "jumpSections"; });
            const sd = list.findIndex(function (x) { return x.key === "sortDir"; });
            if (cur >= 0 && (sd < 0 || cur < sd)) return;
            if (cur >= 0) list.splice(cur, 1);
            const entry = { key: "jumpSections", part: sectionPart };
            const sd2 = list.findIndex(function (x) { return x.key === "sortDir"; });
            if (sd2 >= 0) list.splice(sd2, 0, entry);
            else list.push(entry);
            added = true;
        });
        secsHooked = true;
        if ((first || added) && COL_ROUTE.test(colPath())) setTimeout(redrawCollection, 0);
        return true;
    }

    function appOfElement(elm) {
        let e = elm;
        for (let d = 0; e && d < 6; d++) {
            const p = e.props;
            if (!p) return null;
            if (p.app && p.app.appid) return p.app;
            e = Array.isArray(p.children) ? p.children[0] : p.children;
        }
        return null;
    }
    function letterOf(app) {
        const s = String((app && (app.sort_as || app.display_name)) || "").trim();
        if (!s) return "#";
        const base = s.charAt(0).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[ıİ]/g, "i").toLowerCase();
        return base >= "a" && base <= "z" ? base.toUpperCase() : "#";
    }

    let cacheList = null, cacheIndex = null, cacheLetters = null;
    function indexFor(grid) {
        const list = grid.props.childElements;
        if (list === cacheList) return cacheIndex;
        const idx = {}, letters = new Array(list.length);
        for (let i = 0; i < list.length; i++) {
            const L = letterOf(appOfElement(list[i]));
            letters[i] = L;
            if (!(L in idx)) idx[L] = i;
        }
        cacheList = list; cacheIndex = idx; cacheLetters = letters;
        return idx;
    }

    let addList = null, addIndex = null, addIds = null, addYears = null;
    function addedFor(grid) {
        const list = grid.props.childElements;
        if (list === addList) return addYears;
        const idx = {}, ids = new Array(list.length), order = [], byId = {};
        for (let i = 0; i < list.length; i++) {
            const a = appOfElement(list[i]);
            const t = a ? Number(a.rt_purchased_time) || 0 : 0;
            const y = t > 0 ? new Date(t * 1000).getFullYear() : 0;
            const id = y ? String(y) : "?";
            ids[i] = id;
            if (!byId[id]) { idx[id] = i; byId[id] = { id: id, year: y, name: id, n: 0 }; order.push(byId[id]); }
            byId[id].n++;
        }
        addList = list; addIndex = idx; addIds = ids; addYears = order;
        return order;
    }

    function layout(grid) {
        const perRow = Math.max(1, Number(grid.props.iItemsPerRow) || 1);
        let rowH = Number(grid.fScaledPaddedChildHeight);
        if (!(rowH > 0)) {
            const p = grid.props;
            rowH = (Number(p.childHeight) || 0) * (Number(p.scaleGridItems) || 1) + (Number(p.gridRowGap) || 0);
        }
        return { perRow: perRow, rowH: rowH };
    }

    function scrollerOf(grid) {
        const s = grid.props.scrollElement;
        if (s && s.nodeType === 1) return s;
        let el = grid.m_elGrid.current && grid.m_elGrid.current.parentElement;
        while (el && el !== document.body) {
            const o = getComputedStyle(el).overflowY;
            if ((o === "auto" || o === "scroll") && el.scrollHeight > el.clientHeight) return el;
            el = el.parentElement;
        }
        return null;
    }

    function gridBelow(f, d) {
        for (let c = f.child; c; c = c.sibling) {
            const s = c.stateNode;
            if (s && s.m_elGrid && typeof s.ComputeLayout === "function") return s;
            if (d < 25) { const r = gridBelow(c, d + 1); if (r) return r; }
        }
        return null;
    }
    function sectionsOf(root) {
        const out = [];
        (root || document).querySelectorAll(".CSSGrid_Measure").forEach(function (m) {
            const box = m.parentElement;
            if (!box) return;
            let sec = null;
            for (let f = fiberOf(m), d = 0; f && d < 30; d++, f = f.return) {
                const p = f.memoizedProps;
                if (p && "subSectionName" in p) { sec = f; break; }
            }
            if (!sec) return;
            const name = String(sec.memoizedProps.subSectionName || "");
            const g = gridBelow(sec, 0);
            const n = g && Array.isArray(g.props.childElements) ? g.props.childElements.length : 0;
            if (n) {
                const my = parseMonthYear(name);
                out.push({
                    name: name,
                    box: box,
                    n: n,
                    year: /^\d{4}$/.test(name) ? Number(name) : (my ? my.year : 0),
                    month: my ? my.month : -1
                });
            }
        });
        let seen = false;
        out.forEach(function (s) {
            if (s.year) {
                seen = true;
                s.id = s.month >= 0 ? (s.year + "-" + String(s.month + 1).padStart(2, "0")) : String(s.year);
            }
            else if (/^(#|[A-Z])$/.test(s.name)) s.id = s.name;
            else if (s.name === T.noDate || /^unknown$/i.test(s.name) || seen) s.id = "?";
            else s.id = "s:" + s.name;
        });
        return out;
    }

    let secCache = null, secLater = 0;
    function cachedSections(sc) {
        const n = sc.querySelectorAll(".CSSGrid_Measure").length;
        const now = Date.now();
        if (secCache && secCache.sc === sc && secCache.n === n && now - secCache.at < 1000 &&
            secCache.list.every(function (x) { return x.box.isConnected; })) {
            /* A filter can change the games of a section without a new section: look once more when this list is old. */
            if (!secLater) secLater = setTimeout(function () { secLater = 0; schedule(); }, 1050 - (now - secCache.at));
            return secCache.list;
        }
        const list = sectionsOf(sc);
        /* Not cached while empty: React may still be mounting */
        secCache = list.length ? { sc: sc, n: n, at: now, list: list } : null;
        return list;
    }

    let rail = null, mode = 0;
    let current = null;
    let press = null;
    let noClick = false;

    function ensureRail() {
        if (rail && rail.isConnected) return;
        rail = document.createElement("nav");
        rail.className = "sd-alpha";
        rail.addEventListener("click", function (e) {
            if (noClick) {
                noClick = false;
                e.preventDefault();
                e.stopPropagation();
                return;
            }
            if (tl) {
                e.preventDefault();
                e.stopPropagation();
                tlClick(e.clientY);
            }
        });
        rail.addEventListener("mouseleave", function () { if (press) return; tlLeave(); });
        rail.addEventListener("pointermove", function (e) {
            if (press && e.pointerId === press.pid) {
                if (!press.drag && Math.abs(e.clientY - press.y0) > 4) dragStart();
                if (press.drag) { dragTo(e.clientY); return; }
            }
            if (tl) tlHover(e.clientY);
        });
        rail.addEventListener("pointerdown", function (e) {
            if (e.button !== 0 || !current) return;
            if (!tl) return;
            const onKnob = !!(e.target.closest && e.target.closest(".sd-tl-dot"));
            press = { pid: e.pointerId, y0: e.clientY, onKnob: onKnob, drag: false, last: -1 };
            e.preventDefault();
            try { rail.setPointerCapture(e.pointerId); } catch (x) {}
            if (onKnob) { dragStart(); dragTo(e.clientY); }
        });
        const release = function (e) {
            if (!press || e.pointerId !== press.pid) return;
            const was = press;
            press = null;
            try { rail.releasePointerCapture(e.pointerId); } catch (x) {}
            if (!was.drag) return;
            noClick = true;
            setTimeout(function () { noClick = false; }, 0);
            rail.classList.remove("is-drag");
            if (tl) tlPaintLit();
            const r = rail.getBoundingClientRect();
            if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) tlLeave();
        };
        rail.addEventListener("pointerup", release);
        rail.addEventListener("pointercancel", release);
        document.body.append(rail);
        tl = null;
    }

    let tl = null;
    const TL_TOP = 14, TL_BOT = 14;
    function tlBuild(sections, m) {
        const years = sections.filter(function (x) { return x.year; });
        if (!years.length) return false;
        const pre = sections.filter(function (x, i) { return !x.year && i < sections.indexOf(years[0]); });
        const hi = years.reduce(function (a, x) { return Math.max(a, x.year); }, 0);
        const lo = years.reduce(function (a, x) { return Math.min(a, x.year); }, 9999);
        const plainByYear = {};
        const monthsByYear = {};
        years.forEach(function (x) {
            if (x.month >= 0) {
                if (!monthsByYear[x.year]) monthsByYear[x.year] = {};
                monthsByYear[x.year][x.month] = x;
            } else {
                plainByYear[x.year] = x;
            }
        });
        const slots = [];
        if (m === SORT_RELEASE) pre.forEach(function (x) { slots.push({ id: x.id, year: 0, month: -1, label: T.soon, name: x.name, n: x.n }); });
        for (let y = hi; y >= lo; y--) {
            const moMap = monthsByYear[y];
            if (moMap) {
                for (let mo = 11; mo >= 0; mo--) {
                    const sec = moMap[mo];
                    if (sec) slots.push({ id: sec.id, year: y, month: mo, label: sec.name, short: MONTHS_SHORT[mo], name: sec.name, n: sec.n });
                }
                if (plainByYear[y]) slots.push({ id: String(y), year: y, month: -1, label: String(y), n: plainByYear[y].n });
            } else {
                slots.push({ id: String(y), year: y, month: -1, label: String(y), n: plainByYear[y] ? plainByYear[y].n : 0 });
            }
        }
        const unk = sections.find(function (x) { return x.id === "?"; });
        if (unk && unk.n) slots.push({ id: "?", year: 0, month: -1, label: "?", name: T.noDate, n: unk.n });
        return tlSlots(slots, m);
    }
    function tlLetters(grid) {
        const idx = indexFor(grid), total = grid.props.childElements.length;
        const present = LETTERS.filter(function (L) { return L in idx; }).sort(function (a, b) { return idx[a] - idx[b]; });
        const n = {};
        present.forEach(function (L, i) { n[L] = (i + 1 < present.length ? idx[present[i + 1]] : total) - idx[L]; });
        return tlSlots(LETTERS.map(function (L) { return { id: L, year: 0, label: L, n: n[L] || 0 }; }), SORT_ALPHA);
    }
    function tlLettersFromSections(sections) {
        const n = {};
        sections.forEach(function (s) { n[s.id] = (n[s.id] || 0) + s.n; });
        return tlSlots(LETTERS.map(function (L) { return { id: L, year: 0, label: L, n: n[L] || 0 }; }), SORT_ALPHA);
    }
    function tlSlots(slots, m) {
        const sig = m + "|" + slots.map(function (x) { return x.id + ":" + x.n; }).join(",");
        if (tl && tl.sig === sig && rail.classList.contains("is-timeline") && rail.firstChild) return true;
        rail.textContent = "";
        rail.classList.add("is-timeline");
        rail.setAttribute("aria-label", m === SORT_ALPHA ? (TR ? "Harfler" : "Letters") : m === SORT_ADDED ? (TR ? "Eklenme yılları" : "Years added") : (TR ? "Çıkış yılları" : "Release years"));
        rail.classList.toggle("is-letters", m === SORT_ALPHA);
        const line = document.createElement("i");
        line.className = "sd-tl-line";
        const dot = document.createElement("i");
        dot.className = "sd-tl-dot";
        const cur = document.createElement("span");
        cur.className = "sd-tl-cur";
        const loupe = document.createElement("span");
        loupe.className = "sd-tl-loupe";
        loupe.append(document.createElement("b"), document.createElement("small"));
        rail.append(line, dot, cur, loupe);
        slots.forEach(function (x, i) {
            const e = document.createElement("span");
            e.className = "sd-tl-y" + (x.n ? "" : " is-empty");
            e.setAttribute("data-i", String(i));
            const tick = document.createElement("i");
            const lab = document.createElement("b");
            lab.textContent = !x.year && x.id !== "?" && m !== SORT_ALPHA ? "✦" : x.label;
            e.append(tick, lab);
            if (x.n) e.title = (x.name || x.label) + " · " + T.games(x.n);
            x.el = e;
            rail.append(e);
        });
        tl = { sig: sig, mode: m, slots: slots, line: line, dot: dot, cur: cur, loupe: loupe, hoverI: -1, lit: -1, h: 0 };
        tlLayout();
        return true;
    }
    function tlStep() { return tl.slots.length > 1 ? (tl.h - TL_TOP - TL_BOT) / (tl.slots.length - 1) : 0; }
    function tlY(i) { return TL_TOP + i * tlStep(); }
    function tlLayout() {
        if (!tl) return;
        const h = rail.clientHeight;
        if (!h || h === tl.h) return;
        tl.h = h;
        tl.slots.forEach(function (x, i) { x.el.style.top = tlY(i).toFixed(1) + "px"; });
        tlAnchors();
        tlPaintLit();
    }
    function tlAnchors() {
        const n = tl.slots.length, st = tlStep(), MIN = 26;
        const alpha = tl.mode === SORT_ALPHA;
        const special = function (i) { return !alpha && !tl.slots[i].year; };
        const years = [];
        tl.slots.forEach(function (x, i) { if (alpha || x.year) years.push(i); });
        let keep = [0, n - 1];
        if (years.length) keep.push(years[0], years[years.length - 1]);
        keep = keep.filter(function (i, k) { return keep.indexOf(i) === k; }).sort(function (a, b) { return a - b; });
        keep = keep.filter(function (i) {
            if (special(i)) return true;
            return !keep.some(function (k) { return k !== i && special(k) && Math.abs(k - i) * st < MIN; });
        });
        const ends = keep.slice();
        tl.slots.forEach(function (x, i) {
            if (keep.indexOf(i) >= 0 || special(i)) return;
            if (!(alpha ? i % 5 === 1 : x.year % 10 === 0)) return;
            if (keep.every(function (k) { return Math.abs(k - i) * st >= MIN; })) keep.push(i);
        });
        keep.sort(function (a, b) { return a - b; });
        while (keep.length > 8) {
            const mids = keep.filter(function (i) { return ends.indexOf(i) < 0; });
            if (!mids.length) break;
            const drop = mids.length === 1 ? mids : mids.filter(function (i, k) { return k % 2 === 1; });
            keep = keep.filter(function (i) { return drop.indexOf(i) < 0; });
        }
        tl.slots.forEach(function (x, i) {
            const on = keep.indexOf(i) >= 0;
            if (x.el.classList.contains("is-anchor") !== on) x.el.classList.toggle("is-anchor", on);
        });
    }
    function tlIndexAt(clientY) {
        const r = rail.getBoundingClientRect();
        const st = tlStep();
        if (!st) return 0;
        return Math.max(0, Math.min(tl.slots.length - 1, Math.round((clientY - r.top - TL_TOP) / st)));
    }
    let tlFrame = 0, tlY0 = 0;
    function tlHover(clientY) {
        tlY0 = clientY;
        if (tlFrame) return;
        tlFrame = requestAnimationFrame(function () {
            tlFrame = 0;
            if (!tl) return;
            tlLayout();
            const i = tlIndexAt(tlY0);
            if (i === tl.hoverI) return;
            tl.hoverI = i;
            if (!rail.classList.contains("is-hover")) rail.classList.add("is-hover");
            const x = tl.slots[i];
            const lb = tl.loupe.firstChild, sm = tl.loupe.lastChild;
            const big = x.id === "?" ? (x.name || "?") : x.label;
            if (lb.textContent !== big) lb.textContent = big;
            const small = x.n ? T.games(x.n) : T.none;
            if (sm.textContent !== small) sm.textContent = small;
            tl.loupe.classList.toggle("is-empty", !x.n);
            tl.loupe.style.top = tlY(i).toFixed(1) + "px";
            tl.slots.forEach(function (y, j) { if (y.el.classList.contains("is-hot") !== (j === i)) y.el.classList.toggle("is-hot", j === i); });
        });
    }
    function tlLeave() {
        if (tlFrame) { cancelAnimationFrame(tlFrame); tlFrame = 0; }
        if (!tl) return;
        tl.hoverI = -1;
        rail.classList.remove("is-hover");
        tl.slots.forEach(function (x) { if (x.el.classList.contains("is-hot")) x.el.classList.remove("is-hot"); });
    }
    function tlNearest(i) {
        for (let k = 0; k < tl.slots.length; k++) {
            const a = tl.slots[i - k], b = tl.slots[i + k];
            if (a && a.n) return a.id;
            if (b && b.n) return b.id;
        }
        return "";
    }
    function tlClick(clientY) {
        if (!tl) return;
        const id = tlNearest(tlIndexAt(clientY));
        if (id) jump(id);
    }
    function dragStart() {
        if (!press || press.drag) return;
        press.drag = true;
        rail.classList.add("is-drag");
    }
    function dragTo(clientY) {
        if (!press) return;
        if (tl) tlDragTo(clientY);
    }
    function tlDragTo(clientY) {
        if (!tl || !press) return;
        tlLayout();
        const r = rail.getBoundingClientRect();
        const y = Math.max(TL_TOP, Math.min(tl.h - TL_BOT, clientY - r.top));
        tl.dot.style.display = "";
        tl.dot.style.top = y.toFixed(1) + "px";
        tlHover(r.top + y);
        const i = tlIndexAt(r.top + y);
        if (i === press.last) return;
        press.last = i;
        const id = tlNearest(i);
        if (id) jump(id, true);
    }
    function tlMark(id) {
        if (!tl) return;
        let i = -1;
        for (let k = 0; k < tl.slots.length; k++) if (tl.slots[k].id === id) { i = k; break; }
        if (i === tl.lit) return;
        tl.lit = i;
        tlPaintLit();
    }
    function tlPaintLit() {
        const i = tl.lit;
        tl.slots.forEach(function (x, k) { if (x.el.classList.contains("is-on") !== (k === i)) x.el.classList.toggle("is-on", k === i); });
        if (i < 0) { tl.dot.style.display = "none"; tl.cur.style.display = "none"; return; }
        const y = tlY(i);
        tl.dot.style.display = "";
        if (!(press && press.drag)) tl.dot.style.top = y.toFixed(1) + "px";
        tl.cur.style.display = "";
        tl.cur.style.top = y.toFixed(1) + "px";
        if (tl.cur.textContent !== tl.slots[i].label) tl.cur.textContent = tl.slots[i].label;
        tl.cur.classList.toggle("is-up", tlY(tl.slots.length - 1) - y < 18 && i > 0);
    }
    let glideN = 0;
    function glide(sc, top, how) {
        const my = ++glideN, near = sc.clientHeight * 0.6, d = top - sc.scrollTop;
        if (how === "instant" || Math.abs(d) <= sc.clientHeight * 2) { sc.scrollTo({ top: top, behavior: how }); return; }
        sc.scrollTo({ top: top - Math.sign(d) * near, behavior: "instant" });
        requestAnimationFrame(function () {
            requestAnimationFrame(function () { if (my === glideN && sc.isConnected) sc.scrollTo({ top: top, behavior: "smooth" }); });
        });
    }
    function jump(id, now) {
        const how = now ? "instant" : "smooth";
        const sc = current && current.scroller;
        if (!sc) return;
        if (mode === SORT_RELEASE || mode === SORT_SECTIONS || (current && current.sectioned)) {
            const s = (current.sections || []).find(function (x) { return x.id === id; });
            if (!s || !s.box.isConnected) return;
            const at = s.box.querySelector(".CSSGrid_Measure") || s.box;
            const top = at.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
            glide(sc, Math.max(0, top - 12 - stickH()), how);
            mark(id);
            return;
        }
        const g = current.grid;
        if (!g || !g.m_elGrid.current) return;
        let idx;
        if (mode === SORT_ADDED) { addedFor(g); idx = addIndex; }
        else idx = indexFor(g);
        if (!(id in idx)) return;
        const lay = layout(g);
        const row = Math.floor(idx[id] / lay.perRow);
        const gridTop = g.m_elGrid.current.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
        glide(sc, Math.max(0, gridTop + row * lay.rowH - 12 - stickH()), how);
        mark(id);
    }

    const CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M6 9l6 6 6-6"/></svg>';
    let mx = null, mxFrom = null, mxOpener = null;
    function mxOutside(e) {
        if (!mx || mx.contains(e.target)) return;
        if (e.target.closest && e.target.closest(".AppGridSectionHeader, .sd-jhead")) return;
        closeMatrix();
    }
    function mxKey(e) { if (e.key === "Escape") { e.stopPropagation(); closeMatrix(true); } }
    function closeMatrix(restore) {
        if (!mx || mx.hidden) return;
        const prev = mxOpener || mxFrom || head;
        mx.hidden = true;
        mxFrom = null;
        mxOpener = null;
        if (head) head.classList.remove("is-open");
        document.removeEventListener("pointerdown", mxOutside, true);
        document.removeEventListener("keydown", mxKey, true);
        if (restore) { try { if (prev && prev.isConnected && typeof prev.focus === "function") prev.focus(); } catch (e) {} }
    }
    function mxCell(x, cur) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "sd-jmx-c" + (x.id === cur ? " is-on" : "");
        b.setAttribute("data-id", x.id);
        b.textContent = x.short || x.label;
        b.title = (x.name || x.label) + " · " + (x.n ? T.games(x.n) : T.none);
        if (!x.n) b.disabled = true;
        return b;
    }
    function openMatrix(from) {
        if (!current || !from || (!tl && mode !== SORT_SECTIONS)) return;
        if (mx && !mx.hidden && mxFrom === from) { closeMatrix(); return; }
        mxOpener = document.activeElement || from;
        if (!mx || !mx.isConnected) {
            mx = document.createElement("div");
            mx.className = "sd-jmx";
            mx.hidden = true;
            mx.setAttribute("role", "dialog");
            mx.addEventListener("click", function (e) {
                const b = e.target.closest && e.target.closest("button[data-id]");
                if (!b || b.disabled) return;
                e.preventDefault();
                e.stopPropagation();
                const id = b.getAttribute("data-id");
                closeMatrix();
                jump(id);
            });
            document.body.append(mx);
        }
        mxFrom = from;
        mx.textContent = "";
        const cur = mode === SORT_SECTIONS ? current.litId : (tl.lit >= 0 ? tl.slots[tl.lit].id : "");
        const title = document.createElement("div");
        title.className = "sd-jmx-title";
        title.textContent = mode === SORT_SECTIONS ? T.goSection : tl.mode === SORT_ALPHA ? T.goLetter : T.goYear;
        mx.append(title);
        if (mode === SORT_SECTIONS) {
            const g = document.createElement("div");
            g.className = "sd-jmx-list";
            (current.sections || []).forEach(function (x) {
                const b = mxCell({ id: x.id, label: x.name, name: x.name, n: x.n }, current.litId);
                const c = document.createElement("small");
                c.textContent = x.n.toLocaleString(NUM);
                b.append(c);
                g.append(b);
            });
            mx.append(g);
        } else if (tl.mode === SORT_ALPHA) {
            const g = document.createElement("div");
            g.className = "sd-jmx-grid is-letters";
            tl.slots.forEach(function (x) { g.append(mxCell(x, cur)); });
            mx.append(g);
        } else {
            const byYear = {};
            const monthByYear = {};
            let hi = 0, lo = 9999;
            tl.slots.forEach(function (x) {
                if (!x.year) return;
                hi = Math.max(hi, x.year);
                lo = Math.min(lo, x.year);
                if (x.month >= 0) {
                    if (!monthByYear[x.year]) monthByYear[x.year] = {};
                    monthByYear[x.year][x.month] = x;
                } else {
                    byYear[x.year] = x;
                }
            });
            Object.keys(monthByYear).forEach(function (yk) {
                const y = Number(yk), map = monthByYear[y];
                let total = byYear[y] ? byYear[y].n : 0, firstId = "";
                for (let mo = 11; mo >= 0; mo--) {
                    if (map[mo]) { total += map[mo].n; if (!firstId && map[mo].n) firstId = map[mo].id; }
                }
                byYear[y] = { id: firstId || (byYear[y] && byYear[y].id) || String(y), year: y, label: String(y), n: total, hasMonths: true };
            });
            const special = function (list) {
                if (!list.length) return;
                const r = document.createElement("div");
                r.className = "sd-jmx-row is-special";
                list.forEach(function (x) { r.append(mxCell(x, cur)); });
                mx.append(r);
            };
            special(tl.slots.filter(function (x) { return !x.year && x.id !== "?"; }));
            const mYears = Object.keys(monthByYear).map(Number).sort(function (a, b) { return b - a; });
            mYears.forEach(function (y) {
                const map = monthByYear[y];
                for (let half = 0; half < 2; half++) {
                    const r = document.createElement("div");
                    r.className = "sd-jmx-row sd-jmx-months";
                    const lab = document.createElement("span");
                    lab.className = "sd-jmx-dec";
                    lab.textContent = half === 0 ? String(y) : "";
                    r.append(lab);
                    for (let mo = half * 6; mo < half * 6 + 6; mo++) {
                        const s = map[mo];
                        const id = s ? s.id : (y + "-" + String(mo + 1).padStart(2, "0"));
                        r.append(mxCell({ id: id, label: monthLabel(mo, y), short: MONTHS_SHORT[mo], name: monthLabel(mo, y), n: s ? s.n : 0 }, cur));
                    }
                    mx.append(r);
                }
                const sep = document.createElement("div");
                sep.className = "sd-jmx-sep";
                mx.append(sep);
            });
            for (let d = Math.floor(hi / 10) * 10; d >= Math.floor(lo / 10) * 10; d -= 10) {
                const r = document.createElement("div");
                r.className = "sd-jmx-row";
                const lab = document.createElement("span");
                lab.className = "sd-jmx-dec";
                lab.textContent = T.decade(d);
                r.append(lab);
                for (let y = d; y < d + 10; y++) {
                    const x = byYear[y];
                    if (x) r.append(mxCell({ id: x.id, label: x.label, short: "'" + String(y).slice(2), name: x.label, n: x.n }, x.hasMonths ? "" : cur));
                    else { const gap = document.createElement("i"); gap.className = "sd-jmx-gap"; r.append(gap); }
                }
                mx.append(r);
            }
            special(tl.slots.filter(function (x) { return x.id === "?"; }).map(function (x) { return { id: x.id, label: "?", short: x.name, name: x.name, n: x.n }; }));
        }
        mx.hidden = false;
        if (head && from === head) head.classList.add("is-open");
        const r = from.getBoundingClientRect();
        const w = mx.offsetWidth, h = mx.offsetHeight;
        let left = Math.round(r.left), top = Math.round(r.bottom + 8);
        if (left + w > innerWidth - 12) left = Math.max(12, innerWidth - 12 - w);
        if (top + h > innerHeight - 12) top = Math.max(12, Math.round(r.top - 8 - h));
        mx.style.left = left + "px";
        mx.style.top = top + "px";
        document.addEventListener("pointerdown", mxOutside, true);
        document.addEventListener("keydown", mxKey, true);
    }

    let head = null;
    const SEP = '<svg class="sd-jsep" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M9 6l6 6-6 6"/></svg>';
    let jrow = null;
    function ensureHead() {
        if (jrow) return;
        jrow = document.createElement("span");
        jrow.className = "sd-jrow";
        jrow.innerHTML = SEP;
        head = document.createElement("button");
        head.type = "button";
        head.className = "sd-jhead";
        head.innerHTML = "<b></b><span></span>" + CHEV;
        head.addEventListener("click", function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (head.classList.contains("is-plain")) return;
            openMatrix(head);
        });
        jrow.append(head);
    }
    function headInfo() {
        if (mode === SORT_SECTIONS) {
            const id = current && current.litId;
            const sec = id && (current.sections || []).find(function (x) { return x.id === id; });
            return sec ? { big: sec.name, n: sec.n, plain: (current.sections || []).length < 2 } : null;
        }
        if (!tl) return null;
        const x = tl.lit >= 0 ? tl.slots[tl.lit] : null;
        return x ? { big: x.id === "?" ? (x.name || "?") : x.label, n: x.n, plain: false } : null;
    }
    function headPaint() {
        if (!head) return;
        const i = headInfo();
        const big = i ? i.big : "", small = i && i.n ? T.games(i.n) : "";
        const b = head.firstChild, sm = head.children[1];
        if (b.textContent !== big) b.textContent = big;
        if (sm.textContent !== small) sm.textContent = small;
        const plain = !i || i.plain;
        if (head.classList.contains("is-plain") !== plain) head.classList.toggle("is-plain", plain);
        if (plain) head.tabIndex = -1; else head.removeAttribute("tabindex");
        if (jrow && jrow.isConnected) {
            const on = !!big;
            if (jrow.classList.contains("is-on") !== on) jrow.classList.toggle("is-on", on);
        }
    }
    function titleRow() {
        const sc = current && current.scroller;
        return sc ? sc.querySelector(TITLE_ROW) : null;
    }
    function headPlace() {
        if (!jrow) return;
        const row = current ? titleRow() : null;
        if (!row) {
            if (jrow.classList.contains("is-on")) jrow.classList.remove("is-on");
            return;
        }
        const count = row.querySelector(".SectionCount, ._3Xgxj6vaGiKSEal2iaSrYl");
        if (count && jrow.previousElementSibling !== count) count.after(jrow);
        else if (!count && jrow.parentElement !== row) row.append(jrow);
        headPaint();
        const on = !!head.firstChild.textContent;
        if (jrow.classList.contains("is-on") !== on) jrow.classList.toggle("is-on", on);
    }
    function stickH() {
        const row = titleRow();
        if (!row || !row.hasAttribute("data-sd-tb")) return 0;
        return row.getBoundingClientRect().height;
    }
    function stuckPaint() {
        const row = titleRow();
        if (!row) return;
        const on = current.scroller.scrollTop > 4;
        if (row.hasAttribute("data-sd-stuck") !== on) { if (on) row.setAttribute("data-sd-stuck", ""); else row.removeAttribute("data-sd-stuck"); }
    }

    function mark(id) {
        if (mode === SORT_SECTIONS) { if (current) current.litId = id; headPaint(); return; }
        if (rail && tl) tlMark(id);
        headPaint();
    }

    function markFromScroll() {
        const sc = current && current.scroller;
        if (!sc) return;
        const atEnd = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2 && sc.scrollTop > 0;
        if (mode === SORT_RELEASE || mode === SORT_SECTIONS || (current && current.sectioned)) {
            const top = sc.getBoundingClientRect().top + stickH() + 40;
            let id = null;
            const secs = current.sections || [];
            for (let k = 0; k < secs.length; k++) {
                const s = secs[k];
                if (!s.box.isConnected) continue;
                if (s.box.getBoundingClientRect().top > top) break;
                id = s.id;
            }
            if (!id && current.sections && current.sections.length) id = current.sections[0].id;
            if (sc.scrollTop < 4 && secs.length) id = secs[0].id;
            if (atEnd && current.sections && current.sections.length) id = current.sections[current.sections.length - 1].id;
            if (id) mark(id);
            return;
        }
        const g = current.grid;
        const ids = mode === SORT_ADDED ? addIds : cacheLetters;
        if (!g || !g.m_elGrid.current || !ids) return;
        const lay = layout(g);
        const top = sc.getBoundingClientRect().top + stickH() - g.m_elGrid.current.getBoundingClientRect().top;
        const row = Math.max(0, Math.floor((top + lay.rowH * 0.4) / lay.rowH));
        const i = sc.scrollTop < 4 ? 0 : atEnd ? ids.length - 1 : Math.min(ids.length - 1, row * lay.perRow + lay.perRow - 1);
        if (i >= 0) mark(ids[i]);
    }


    function hide() {
        closeMatrix();
        if (current && current.scroller && current.scroller.hasAttribute("data-sd-jump")) current.scroller.removeAttribute("data-sd-jump");
        current = null;
        mode = 0;
        if (rail) rail.classList.remove("is-on");
        if (jrow) jrow.classList.remove("is-on");
        tlLeave();
    }

    function run() {
        hookSections();
        const boxes = document.querySelectorAll(BOX);
        let found = null;
        for (let i = 0; i < boxes.length && i < 30; i++) {
            const g = gridOf(boxes[i]);
            if (g.grid) { found = g; break; }
        }
        if (!found || found.grid.props.maxRows !== undefined) return hide();
        const elGrid = found.grid.m_elGrid && found.grid.m_elGrid.current;
        if (!elGrid || elGrid.closest(HOME) || elGrid.closest(".sd-cs")) return hide();
        const sc = scrollerOf(found.grid);
        if (!sc) return hide();
        ensureRail();

        if (found.sort !== SORT_ALPHA && found.sort !== SORT_RELEASE && found.sort !== SORT_ADDED) {
            const sections = cachedSections(sc);
            if (!sections.length || !sections.some(function (x) { return x.name; })) return hide();
            const litId = current && current.scroller === sc && mode === SORT_SECTIONS ? current.litId : "";
            mode = SORT_SECTIONS;
            current = { scroller: sc, sections: sections, litId: litId };
        } else if (found.sort === SORT_RELEASE) {
            const sections = cachedSections(sc);
            if (sections.length < 2) return hide();
            mode = SORT_RELEASE;
            current = { scroller: sc, sections: sections };
            if (!tlBuild(sections, SORT_RELEASE)) return hide();
        } else if (found.sort === SORT_ADDED) {
            const sections = cachedSections(sc);
            if (sections.length >= 2 && sections.some(function (x) { return x.year; })) {
                mode = SORT_ADDED;
                current = { scroller: sc, sections: sections, sectioned: true };
                if (!tlBuild(sections, SORT_ADDED)) return hide();
            } else {
                if (found.grid.props.childElements.length < 2) return hide();
                mode = SORT_ADDED;
                current = { grid: found.grid, scroller: sc };
                if (!tlBuild(addedFor(found.grid), SORT_ADDED)) return hide();
            }
        } else {
            const sections = cachedSections(sc);
            if (sections.length >= 2 && sections.every(function (x) { return /^(#|[A-Z])$/.test(x.name); })) {
                mode = SORT_ALPHA;
                current = { scroller: sc, sections: sections, sectioned: true };
                if (!tlLettersFromSections(sections)) return hide();
            } else {
                if (found.grid.props.childElements.length < 2) return hide();
                mode = SORT_ALPHA;
                current = { grid: found.grid, scroller: sc };
                if (!tlLetters(found.grid)) return hide();
            }
        }
        if (sc.getAttribute("data-sd-jump") !== String(mode)) sc.setAttribute("data-sd-jump", String(mode));
        ensureHead();
        if (mx && !mx.hidden && mxFrom && !mxFrom.isConnected) closeMatrix();
        markFromScroll();
        headPlace();
        stuckPaint();
    }

    let pending = false;
    function schedule() {
        if (pending) return;
        pending = true;
        let done = false;
        const fire = function () {
            if (done) return;
            done = true;
            pending = false;
            try { run(); } catch (e) {}
        };
        requestAnimationFrame(fire);
        setTimeout(fire, 200);
    }

    function sdOwn(n) { return n.nodeType === 1 && typeof n.className === "string" && /(^| )sd-/.test(n.className); }
    const OWN_SEL = '#sd-vx, #sd-vx-search, [class^="sd-"]:not(html):not(body)';
    function inOwn(t) { return !!(t && t.closest && t.closest(OWN_SEL)); }
    function sdHover(n) {
        return n.nodeType === 1 && ((typeof n.className === "string" && /(^| )sd-box/.test(n.className)) ||
            (n.hasAttribute && n.hasAttribute("data-sd-store-tip")));
    }
    const STEAM_HOVER = ".HoverPositionOuter, ._2_lmTz0tA4NOSle5WaO1PZ";
    function inSteamHover(n) {
        return !!(n && n.nodeType === 1 && n.closest && n.closest(STEAM_HOVER));
    }
    function onLibCol() {
        try {
            const p = (window.opener || window).SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || "";
            return !p || /^\/library\/collection\//.test(p);
        } catch (e) { return true; }
    }
    new MutationObserver(function (muts) {
        if (!current && !onLibCol()) return;
        for (let i = 0; i < muts.length; i++) {
            const m = muts[i];
            if (inOwn(m.target) || inSteamHover(m.target)) continue;
            for (let j = 0; j < m.addedNodes.length; j++) {
                const n = m.addedNodes[j];
                if (n.nodeType === 1 && !sdOwn(n) && !inSteamHover(n) && !(rail && rail.contains(n))) return schedule();
            }
            for (let j = 0; j < m.removedNodes.length; j++) {
                const n = m.removedNodes[j];
                if (n.nodeType === 1 && n.matches && n.matches(STEAM_HOVER)) continue;
                if (n.nodeType === 1 && !sdHover(n)) return schedule();
            }
        }
    }).observe(document.documentElement, { childList: true, subtree: true });

    let sFrame = 0;
    document.addEventListener("scroll", function (e) {
        if (!current || sFrame || (rail && e.target === rail)) return;
        sFrame = requestAnimationFrame(function () { sFrame = 0; if (!current) return; markFromScroll(); stuckPaint(); if (mx && !mx.hidden) closeMatrix(); });
    }, { capture: true, passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    try {
        const hist = (window.opener || window).SteamUIStore.WindowStore.MainWindowInstance.m_history;
        if (hist && typeof hist.listen === "function") {
            hist.listen(function () { secCache = null; schedule(); setTimeout(schedule, 150); });
        }
    } catch (e) {}
    (function waitHook(tries) {
        if (hookSections() || tries <= 0) return;
        setTimeout(function () { waitHook(tries - 1); }, 150);
    })(40);
    schedule();
})();
