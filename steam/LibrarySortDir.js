/* Sort direction button and the look of the "Sort By" menu. */
(function () {
    "use strict";
    if (window.__sdSortDir) return;
    window.__sdSortDir = true;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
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
    const T = TR
        ? { rev: "Sırayı ters çevir", revOn: "Ters sıra açık · Steam'in sırasına dönmek için tıkla" }
        : { rev: "Reverse the order", revOn: "Reversed · click for Steam's order" };
    const KEY = "sd-sort-rev";
    const ROUTE = /^\/library\/collection\/[^/]+\/?$/;
    const HOME = "._3Sb2o_mQ30IDRh0C72QUUu";

    let rev = new Set();
    try { const j = JSON.parse(localStorage.getItem(KEY) || "[]"); if (Array.isArray(j)) rev = new Set(j.map(Number)); } catch (e) {}
    function saveRev() { try { localStorage.setItem(KEY, JSON.stringify([...rev])); } catch (e) {} }

    function path() {
        try { return O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || ""; } catch (e) { return ""; }
    }
    function fiberOf(el) {
        if (!el) return null;
        const k = Object.keys(el).find((x) => x.startsWith("__reactFiber"));
        return k ? el[k] : null;
    }

    let lastSort = -1;
    const made = new WeakSet();
    function reversed(sort) { return sort >= 0 && rev.has(sort) && ROUTE.test(path()); }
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
    function part(type, props) {
        if ("eSortBy" in props && Array.isArray(props.childSections)) {
            const sort = Number(props.eSortBy);
            lastSort = sort;
            const s = props.childSections;
            if (s.length < 2 || made.has(s) || !reversed(sort)) return undefined;
            const out = s.slice().reverse();
            made.add(out);
            return Object.assign({}, props, { childSections: out });
        }
        if (Array.isArray(props.childElements) && typeof props.gridRowGap === "number" && "childWidth" in props) {
            const list = props.childElements;
            if (list.length < 2 || made.has(list)) return undefined;
            const h = holder(list[0]);
            if (!h || !reversed(Number(h.sortByType))) return undefined;
            const out = list.slice().reverse();
            made.add(out);
            return Object.assign({}, props, { childElements: out });
        }
        return undefined;
    }
    function shownSort() {
        const boxes = document.querySelectorAll(".LibraryItemBox, .WYgDg9NyCcMIVuMyZ_NBC");
        for (let i = 0; i < boxes.length && i < 30; i++) {
            if (boxes[i].closest(HOME)) continue;
            for (let f = fiberOf(boxes[i]), d = 0; f && d < 12; d++, f = f.return) {
                const p = f.memoizedProps;
                if (p && p.app && p.app.appid && p.sortByType != null) return Number(p.sortByType);
            }
        }
        return -1;
    }
    function curSort() {
        if (lastSort < 0) lastSort = shownSort();
        return lastSort;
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
    let hooked = false;
    function hook() {
        const rt = runtime();
        if (!rt) return false;
        if (!hooked) {
            hooked = true;
            setTimeout(() => { if (reversed(curSort())) redraw(); }, 0);
        }
        ["jsx", "jsxs"].forEach((n) => {
            const list = rt["__sdJsxParts_" + n];
            if (!Array.isArray(list)) return;
            const i = list.findIndex((x) => x.key === "sortDir");
            if (i >= 0 && i === list.length - 1) return;
            if (i >= 0) list.splice(i, 1);
            list.push({ key: "sortDir", part: part });
        });
        return true;
    }
    function redraw() {
        let start = null;
        document.querySelectorAll(".CSSGrid_Measure, .CollectionOptions .SortingDropDown").forEach((x) => { if (!start && !x.closest(HOME)) start = x; });
        for (let f = fiberOf(start), d = 0; f && d < 90; d++, f = f.return) {
            const s = f.stateNode, p = f.memoizedProps;
            if (s && typeof s.forceUpdate === "function" && !s.nodeType && p && "collectionId" in p && "labelId" in p) {
                try { s.forceUpdate(); } catch (e) {}
                return;
            }
        }
    }

    const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M7 4v16m0 0l-3.5-3.5M7 20l3.5-3.5"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M14 6h7M14 11h5M14 16h3"/></svg>';
    let btn = null;
    function makeBtn() {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "sd-sortdir";
        b.innerHTML = ICON;
        b.addEventListener("pointerdown", (e) => e.stopPropagation());
        b.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const sort = curSort();
            if (sort < 0) return;
            if (rev.has(sort)) rev.delete(sort); else rev.add(sort);
            saveRev();
            paint();
            redraw();
        });
        return b;
    }
    function paint() {
        if (!btn) return;
        const on = reversed(curSort());
        if (btn.classList.contains("is-on") !== on) btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        const tip = on ? T.revOn : T.rev;
        if (btn.title !== tip) { btn.title = tip; btn.setAttribute("aria-label", tip); }
    }
    function place() {
        if (!ROUTE.test(path())) { if (btn) { btn.remove(); btn = null; } return; }
        let dd = null;
        document.querySelectorAll(".CollectionOptions > .SortingDropDown").forEach((x) => { if (!dd && !x.closest(HOME)) dd = x; });
        if (!dd) return;
        if (!btn) btn = makeBtn();
        if (btn.parentElement !== dd || dd.lastElementChild !== btn) dd.append(btn);
        paint();
    }

    window.__sdSortDirAPI = {
        reversed: (sort) => rev.has(Number(sort)),
        set(sort, on) {
            sort = Number(sort);
            if (!(sort >= 0) || rev.has(sort) === !!on) return;
            if (on) rev.add(sort); else rev.delete(sort);
            saveRev();
            paint();
            redraw();
        }
    };

    function optionData(it) {
        for (let f = fiberOf(it), d = 0; f && d < 5; d++, f = f.return) {
            const p = f.memoizedProps;
            if (p && p.option) return p.option.data;
        }
        return null;
    }
    function dressMenu(menu, current) {
        if (menu.hasAttribute("data-sd-sortmenu")) return;
        menu.setAttribute("data-sd-sortmenu", "");
        menu.parentElement.setAttribute("data-sd-sortbox", "");
        /* Steam dropped the class of the rows; their role stays. */
        menu.querySelectorAll(':scope > :is(.DialogDropDownMenu_Item, [role="option"])').forEach((it) => {
            const d = optionData(it);
            if (d != null) it.setAttribute("data-sd-sort", String(d));
            if (current && (it.textContent || "").trim() === current) it.setAttribute("data-sd-sort-cur", "");
        });
    }
    let mF = 0;
    function onPress(e) {
        const t = e.target;
        const box = t && t.closest ? t.closest(".SortingDropDown") : null;
        if (!box || mF || (t.closest && t.closest(".sd-sortdir"))) return;
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        const cur = (box.querySelector(".DialogDropDown_CurrentDisplay") || {}).textContent || "";
        let n = 0;
        const look = () => {
            const menu = document.querySelector(".SortingDropDownContainer .DialogDropDownMenu");
            if (menu) { mF = 0; dressMenu(menu, cur.trim()); return; }
            mF = ++n < 40 ? requestAnimationFrame(look) : 0;
        };
        mF = requestAnimationFrame(look);
    }
    document.addEventListener("pointerdown", onPress, true);
    document.addEventListener("keydown", onPress, true);

    let queued = 0, unlisten = null;
    function queue() {
        if (queued) return;
        queued = setTimeout(() => { queued = 0; try { hook(); place(); } catch (e) {} }, 80);
    }
    (function listen() {
        let h = null;
        try { h = O.SteamUIStore.WindowStore.MainWindowInstance.m_history; } catch (e) { h = null; }
        if (!h || typeof h.listen !== "function") { setTimeout(listen, 1000); return; }
        unlisten = h.listen(() => { queue(); setTimeout(queue, 400); });
    })();
    window.addEventListener("unload", () => {
        if (unlisten) { try { unlisten(); } catch (e) {} unlisten = null; }
        document.removeEventListener("pointerdown", onPress, true);
        document.removeEventListener("keydown", onPress, true);
    });
    setInterval(() => { if (!document.hidden && (btn || ROUTE.test(path()))) queue(); }, 1000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) queue(); });
    queue();
})();
