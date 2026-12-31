/* Opens and closes the library's left panel. */
(function () {
    if (window.__sdSidebarToggle) return;
    window.__sdSidebarToggle = true;
    const LEFT_LIST = "._9sPoVBFyE_vE87mnZJ5aB";
    const LIBRARY_ROW = ".vkanknXlxnc-";
    const STORAGE_KEY = "sd-lib-sidebar-collapsed";
    const ATTR_BOUND = "data-sd-sidebar-bound";
    const WIDTH_KEY = "sd-lib-sidebar-right-width";
    const MIN_W = 200;
    const MAX_W = 800;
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
    const L_SHOW = TR ? "Kategorileri göster" : "Show categories";
    const L_HIDE = TR ? "Kategorileri gizle" : "Hide categories";

    let scheduled = false;

    function findLeftList() {
        const named = document.querySelector(LEFT_LIST);
        if (named) return named;
        const row = document.querySelector(LIBRARY_ROW);
        if (row && row.firstElementChild) return row.firstElementChild;
        return null;
    }

    let listStore = null, listReq = null;
    function steamReq() {
        if (listReq) return listReq;
        let O = window;
        try { O = window.opener || window; } catch (e) { O = window; }
        [O, window].forEach(function (w) {
            if (listReq) return;
            let chunk = null;
            try { chunk = w.webpackChunksteamui; } catch (e) { chunk = null; }
            if (!chunk || typeof chunk.push !== "function") return;
            try { chunk.push([[Symbol("sdLibList")], {}, function (r) { listReq = r; }]); } catch (e) { listReq = null; }
        });
        return listReq;
    }
    function isListStore(v) {
        return !!v && typeof v === "object" && typeof v.CollapseAll === "function" && "m_mapLibrarySectionCollapseState" in v;
    }
    function findListStore() {
        if (listStore) return listStore;
        try { const u = window.opener && window.opener.uiStore; if (isListStore(u)) return (listStore = u); } catch (e) {}
        const r = steamReq();
        if (!r) return null;
        try { const m = r(4257); if (m && isListStore(m.n6)) return (listStore = m.n6); } catch (e) {}
        const ids = r.m ? Object.keys(r.m) : [];
        for (let i = 0; i < ids.length; i++) {
            let src = "";
            try { src = Function.prototype.toString.call(r.m[ids[i]]); } catch (e) { continue; }
            if (src.indexOf("m_mapLibrarySectionCollapseState") < 0 || src.indexOf("CollapseAll") < 0) continue;
            let ex = null;
            try { ex = r(ids[i]); } catch (e) { ex = null; }
            if (!ex || typeof ex !== "object") continue;
            for (const k in ex) {
                let v; try { v = ex[k]; } catch (e) { continue; }
                if (isListStore(v)) return (listStore = v);
            }
        }
        return null;
    }
    function collapseLists() {
        const st = findListStore();
        if (!st) return false;
        try {
            if (typeof st.GetVisibleCollections === "function" && !(st.GetVisibleCollections() || []).length) return false;
            st.CollapseAll();
            return true;
        } catch (e) { return false; }
    }

    function setCollapsed(collapsed) {
        const root = document.documentElement;
        const wasClosed = root.getAttribute("data-sd-lib-sidebar-collapsed") === "1";
        if (!collapsed && wasClosed) collapseLists();
        if (collapsed) {
            root.setAttribute("data-sd-lib-sidebar-collapsed", "1");
            safeSet(STORAGE_KEY, "1");
        } else {
            root.removeAttribute("data-sd-lib-sidebar-collapsed");
            safeSet(STORAGE_KEY, "0");
        }
        try {
            window.dispatchEvent(new CustomEvent("sd-lib-sidebar-toggle"));
        } catch (e) {
        }
        if (!collapsed) {
            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    try { window.dispatchEvent(new Event("resize")); } catch (e) {}
                });
            });
        }
    }

    window.__sdLibList = {
        set: function (collapsed) { setCollapsed(!!collapsed); },
        collapsed: function () { return document.documentElement.getAttribute("data-sd-lib-sidebar-collapsed") === "1"; },
    };

    function ensureButtons(list) {
        let expand = list.querySelector(".sd-lib-sidebar-expand");
        let collapse = list.querySelector(".sd-lib-sidebar-collapse");

        if (!expand) {
            expand = document.createElement("button");
            expand.type = "button";
            expand.className = "sd-lib-sidebar-expand";
            expand.title = L_SHOW;
            expand.setAttribute("aria-label", L_SHOW);
            expand.textContent = "\u203A";
            expand.addEventListener("click", function (e) {
                e.preventDefault();
                e.stopPropagation();
                setCollapsed(false);
            });
            list.appendChild(expand);
        }

        if (!collapse) {
            collapse = document.createElement("button");
            collapse.type = "button";
            collapse.className = "sd-lib-sidebar-collapse";
            collapse.title = L_HIDE;
            collapse.setAttribute("aria-label", L_HIDE);
            collapse.textContent = "\u2039";
            collapse.addEventListener("click", function (e) {
                e.preventDefault();
                e.stopPropagation();
                setCollapsed(true);
            });
            list.appendChild(collapse);
        }

        if (list.getAttribute(ATTR_BOUND) !== "1") list.setAttribute(ATTR_BOUND, "1");
    }

    function safeGet(key) {
        try {
            return localStorage.getItem(key);
        } catch (e) {
            return null;
        }
    }

    function safeSet(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (e) {
        }
    }

    function clampWidth(w) {
        const max = Math.max(MIN_W, Math.min(MAX_W, Math.round(window.innerWidth * 0.6)));
        return Math.round(Math.max(MIN_W, Math.min(max, w)));
    }

    function setRightWidth(w) {
        const root = document.documentElement;
        root.style.setProperty("--sd-lib-sidebar-w", clampWidth(w) + "px");
        root.setAttribute("data-sd-lib-sidebar-resized", "1");
    }

    let lastRow = null;
    let stylesDirty = true;

    function syncSide() {
        const root = document.documentElement;
        const row = document.querySelector(LIBRARY_ROW);
        if (row === lastRow && !stylesDirty) return;
        lastRow = row;
        stylesDirty = false;
        const right = !!row && getComputedStyle(row).flexDirection === "row-reverse";
        const wasRight = root.getAttribute("data-sd-lib-sidebar-right") === "1";
        if (right !== wasRight) {
            setTimeout(function () {
                try {
                    window.dispatchEvent(new CustomEvent("sd-lib-sidebar-toggle"));
                } catch (e) {}
            }, 0);
        }
        if (right) {
            if (root.getAttribute("data-sd-lib-sidebar-right") !== "1") {
                root.setAttribute("data-sd-lib-sidebar-right", "1");
                const saved = parseFloat(safeGet(WIDTH_KEY) || "");
                if (saved) setRightWidth(saved);
            }
        } else if (root.hasAttribute("data-sd-lib-sidebar-right")) {
            root.removeAttribute("data-sd-lib-sidebar-right");
            root.removeAttribute("data-sd-lib-sidebar-resized");
            root.style.removeProperty("--sd-lib-sidebar-w");
        }
    }

    function ensureResizeHandle(list) {
        if (list.querySelector(".sd-lib-sidebar-resize")) return;
        const handle = document.createElement("div");
        handle.className = "sd-lib-sidebar-resize";
        handle.setAttribute("aria-hidden", "true");

        let startX = 0;
        let startW = 0;
        let dragging = false;

        function onMove(e) {
            if (!dragging) return;
            e.preventDefault();
            setRightWidth(startW + (startX - e.clientX));
        }

        function onUp(e) {
            if (!dragging) return;
            dragging = false;
            document.documentElement.removeAttribute("data-sd-lib-sidebar-resizing");
            try {
                handle.releasePointerCapture(e.pointerId);
            } catch (err) {}
            const w = parseFloat(
                document.documentElement.style.getPropertyValue("--sd-lib-sidebar-w") ||
                (window.sdCssVar ? window.sdCssVar("--sd-lib-sidebar-w") : getComputedStyle(document.documentElement).getPropertyValue("--sd-lib-sidebar-w"))
            );
            if (w) safeSet(WIDTH_KEY, String(Math.round(w)));
            try {
                window.dispatchEvent(new CustomEvent("sd-lib-sidebar-toggle"));
            } catch (err) {}
        }

        handle.addEventListener("pointerdown", function (e) {
            if (e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            dragging = true;
            startX = e.clientX;
            startW = list.getBoundingClientRect().width;
            document.documentElement.setAttribute("data-sd-lib-sidebar-resizing", "1");
            try {
                handle.setPointerCapture(e.pointerId);
            } catch (err) {}
        });
        handle.addEventListener("pointermove", onMove);
        handle.addEventListener("pointerup", onUp);
        handle.addEventListener("pointercancel", onUp);
        handle.addEventListener("dblclick", function (e) {
            e.preventDefault();
            e.stopPropagation();
            const root = document.documentElement;
            root.removeAttribute("data-sd-lib-sidebar-resized");
            root.style.removeProperty("--sd-lib-sidebar-w");
            try {
                localStorage.removeItem(WIDTH_KEY);
            } catch (err) {}
        });

        list.appendChild(handle);
    }

    let lastListW = "";
    function syncListWidth(list) {
        const w = list.style && list.style.width;
        if (!w || w === lastListW || !/px$/.test(w) || !(parseFloat(w) > 0)) return;
        lastListW = w;
        document.documentElement.style.setProperty("--sd-lib-list-w", w);
    }

    function apply() {
        syncSide();
        const list = findLeftList();
        if (!list) return;
        syncListWidth(list);
        if (!document.documentElement.classList.contains("sd-vx")) ensureButtons(list);
        ensureResizeHandle(list);
        observeListGeometry(list);
    }

    function schedule() {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(function () {
            scheduled = false;
            apply();
        });
    }

    if (safeGet(STORAGE_KEY) === "1") {
        setCollapsed(true);
    } else {
        (function first(n) {
            if (collapseLists() || n >= 60) return;
            setTimeout(function () { first(n + 1); }, 500);
        })(0);
    }

    const ADV_CONTAINER = ".vCCmYvn9yQ_V8CpKupllU";
    const PANE_GAP = 4;
    let advRO = null;
    let advObserved = null;
    let lastPaneRight = "";

    function isRightMode() {
        return document.documentElement.getAttribute("data-sd-lib-sidebar-right") === "1";
    }

    function syncAdvPane() {
        if (!isRightMode()) return;
        const list = findLeftList();
        if (!list) return;
        const c = list.querySelector(ADV_CONTAINER);
        if (!c) return;
        const lr = list.getBoundingClientRect();
        const cr = c.getBoundingClientRect();
        if (!lr.width || !cr.width) return;
        const right = Math.round(cr.right - (lr.left - PANE_GAP)) + "px";
        if (right !== lastPaneRight) {
            lastPaneRight = right;
            document.documentElement.style.setProperty("--sd-adv-pane-right", right);
        }
    }

    function observeListGeometry(list) {
        if (!list || list === advObserved || typeof ResizeObserver !== "function") return;
        if (!advRO) advRO = new ResizeObserver(syncAdvPane);
        if (advObserved) {
            try {
                advRO.unobserve(advObserved);
            } catch (e) {}
        }
        advObserved = list;
        advRO.observe(list);
    }

    document.addEventListener(
        "pointerdown",
        function (e) {
            if (!isRightMode()) return;
            const list = findLeftList();
            if (list && e.target && list.contains(e.target)) syncAdvPane();
        },
        true
    );
    window.addEventListener("resize", syncAdvPane);
    window.addEventListener("sd-lib-sidebar-toggle", syncAdvPane);

    apply();
    window.addEventListener("resize", schedule);

    function sdOwn(n) { return n.nodeType === 1 && typeof n.className === "string" && /(^| )sd-/.test(n.className); }
    const OWN_SEL = '#sd-vx, #sd-vx-search, [class^="sd-"]:not(html):not(body)';
    function inOwn(t) { return !!(t && t.closest && t.closest(OWN_SEL)); }
    function sdHover(n) {
        return n.nodeType === 1 && ((typeof n.className === "string" && /(^| )sd-box/.test(n.className)) ||
            (n.hasAttribute && n.hasAttribute("data-sd-store-tip")));
    }
    function sdHasElementChanges(mutations) {
        for (let i = 0; i < mutations.length; i++) {
            const m = mutations[i];
            if (inOwn(m.target)) continue;
            for (let j = 0; j < m.addedNodes.length; j++) if (m.addedNodes[j].nodeType === 1 && !sdOwn(m.addedNodes[j])) return true;
            for (let j = 0; j < m.removedNodes.length; j++) if (m.removedNodes[j].nodeType === 1 && !sdHover(m.removedNodes[j])) return true;
        }
        return false;
    }

    new MutationObserver(function (m) { if (sdHasElementChanges(m)) schedule(); }).observe(document.documentElement, {
        childList: true,
        subtree: true,
    });

    function onStylesChanged() {
        stylesDirty = true;
        schedule();
    }
    window.addEventListener("focus", onStylesChanged);
    if (document.head) {
        const sheet = (n) => n.nodeName === "STYLE" || n.nodeName === "LINK";
        new MutationObserver(function (ms) {
            for (const m of ms) {
                const t = m.target.nodeType === 3 ? m.target.parentNode : m.target;
                if ((t && t.nodeName === "STYLE") || Array.prototype.some.call(m.addedNodes, sheet) || Array.prototype.some.call(m.removedNodes, sheet)) { onStylesChanged(); return; }
            }
        }).observe(document.head, {
            childList: true,
            subtree: true,
            characterData: true,
        });
    }
})();
