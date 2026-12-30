/* Motion shared by the theme's pages (window.__sdMotion). */
(function () {
    "use strict";
    if (window.__sdMotion) return;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
    const REDUCE_MQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    const MAIN_PANEL = "._3BFcmjAaMyP6GTPwc0VyWi";
    const leavingSet = new Set();

    function cssVar(name) {
        if (typeof window.sdCssVar === "function") return String(window.sdCssVar(name) || "").trim();
        try { return getComputedStyle(root).getPropertyValue(name).trim(); } catch (e) { return ""; }
    }

    function getMode() {
        if (REDUCE_MQ && REDUCE_MQ.matches) return "off";
        const v = cssVar("--sd-motion").toLowerCase();
        if (v === "off" || v === "subtle" || v === "fluid") return v;
        return "fluid";
    }

    function syncAttr() {
        const m = getMode();
        if (root.getAttribute("data-sd-motion") !== m) root.setAttribute("data-sd-motion", m);
        return m;
    }

    function leave(el, opts) {
        if (!el || !el.isConnected) return;
        const mode = syncAttr();
        if (mode === "off" || typeof el.animate !== "function") {
            el.remove();
            return;
        }
        leavingSet.forEach((old) => {
            if (old !== el && old.isConnected) {
                try { if (old.__sdLeaveAnim) old.__sdLeaveAnim.cancel(); } catch (e) {}
                old.remove();
            }
        });
        leavingSet.clear();

        el.classList.add("sd-mo-leaving");
        el.setAttribute("aria-hidden", "true");
        leavingSet.add(el);

        const isSubtle = mode === "subtle";
        const dur = (opts && opts.duration) || (isSubtle ? 130 : 180);
        const frames = isSubtle
            ? [{ opacity: 1, transform: "translate3d(0, 0, 0)" }, { opacity: 0, transform: "translate3d(0, 5px, 0)" }]
            : [{ opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" }, { opacity: 0, transform: "translate3d(0, 12px, 0) scale(0.985)" }];

        let cleaned = false;
        const done = () => {
            if (cleaned) return;
            cleaned = true;
            leavingSet.delete(el);
            el.__sdLeaveAnim = null;
            if (el.isConnected) el.remove();
        };

        try {
            const anim = el.animate(frames, {
                duration: dur,
                easing: "cubic-bezier(0.32, 0.72, 0, 1)",
                fill: "forwards",
            });
            el.__sdLeaveAnim = anim;
            anim.onfinish = done;
            anim.oncancel = done;
        } catch (e) {
            done();
            return;
        }
        setTimeout(done, dur + 80);
    }

    let activeAnim = null;
    let navToken = 0;
    let lastNavAt = 0;
    let lastIntentPath = "";
    let lastIntentAt = 0;
    let lastPath = "";
    let pendingDir = "cross";
    let pendingAt = 0;

    function isLibRoute(p) {
        return typeof p === "string" && /^\/library(\/|$)/.test(p);
    }

    function isAppRoute(p) {
        return typeof p === "string" && /^\/library\/app\//.test(p);
    }

    function isCollectionsRoot(p) {
        return typeof p === "string" && /^\/library\/collections(\/|$)/.test(p);
    }

    function isSingleCollection(p) {
        return typeof p === "string" && /^\/library\/collection\//.test(p);
    }

    function routeDepth(p) {
        if (!p || p === "/library/home" || p === "/library") return 0;
        if (/^\/library\/(collections|downloads)(\/|$)/.test(p)) return 1;
        if (/^\/library\/collection\//.test(p)) return 2;
        if (/^\/library\/app\//.test(p)) return 3;
        return 1;
    }

    function targetPath(arg) {
        if (typeof arg === "string") return arg.split(/[?#]/)[0];
        if (arg && typeof arg.pathname === "string") return arg.pathname;
        return "";
    }

    function overlayOpen() {
        const cl = root.classList;
        return cl.contains("sd-yr-open") || cl.contains("sd-cal-open") || cl.contains("sd-ap-open") ||
            (cl.contains("sd-fd-open") && !cl.contains("sd-fd-away"));
    }

    function cancelNavAnim() {
        navToken++;
        if (activeAnim) {
            try { activeAnim.cancel(); } catch (e) {}
            activeAnim = null;
        }
        root.classList.remove("sd-nav-anim");
    }

    function playMainSlide(dir, mode, opacityOnly) {
        cancelNavAnim();
        const main = document.querySelector(MAIN_PANEL);
        if (!main || main.getBoundingClientRect().width < 200 || typeof main.animate !== "function") return;

        const target = Array.from(main.children).find((c) => c.getBoundingClientRect().width > 200) || main;
        const isSubtle = mode === "subtle";
        const dur = opacityOnly ? (isSubtle ? 200 : 340) : (isSubtle ? 200 : 320);
        const frames = opacityOnly
            ? [{ opacity: 0 }, { opacity: 1 }]
            : [
                {
                    opacity: 0,
                    transform: "translate3d(" + (isSubtle ? 0 : (dir === "push" ? 26 : dir === "pop" ? -26 : 0)) + "px, " + (isSubtle ? 8 : (dir === "cross" ? 12 : 0)) + "px, 0)",
                },
                { opacity: 1, transform: "translate3d(0, 0, 0)" },
            ];

        if (!opacityOnly) root.classList.add("sd-nav-anim");
        try {
            const anim = target.animate(frames, {
                duration: dur,
                easing: "cubic-bezier(0.25, 0.9, 0.35, 1)",
                fill: "none",
            });
            activeAnim = anim;
            const fin = () => {
                if (activeAnim === anim) {
                    activeAnim = null;
                    root.classList.remove("sd-nav-anim");
                }
            };
            anim.onfinish = fin;
            anim.oncancel = fin;
        } catch (e) {
            root.classList.remove("sd-nav-anim");
        }
    }

    function onRouteIntent(fromPath, toPath, dir) {
        if (!toPath || fromPath === toPath) return;

        const now = performance.now();
        if (toPath === lastIntentPath && (now - lastIntentAt) < 120) return;
        lastIntentPath = toPath;
        lastIntentAt = now;

        const rapid = (now - lastNavAt) < 90;
        lastNavAt = now;

        cancelNavAnim();
        const mode = syncAttr();
        if (rapid || mode === "off" || document.hidden || !isLibRoute(toPath) || overlayOpen()) {
            return;
        }

        pendingDir = dir;
        pendingAt = now;

        if (isAppRoute(toPath)) return;

        if (isCollectionsRoot(toPath)) return;

        const opacityOnly = isSingleCollection(toPath);
        const tok = ++navToken;
        Promise.resolve().then(() => {
            if (tok !== navToken || document.hidden || overlayOpen()) return;
            playMainSlide(dir, mode, opacityOnly);
        });
    }

    document.addEventListener("animationstart", (e) => {
        if (e.animationName !== "sd-page-hold") return;
        const el = e.target;
        if (!el || el.hasAttribute("data-sd-dir")) return;
        const fresh = (performance.now() - pendingAt) < 1200;
        el.setAttribute("data-sd-dir", fresh ? pendingDir : "cross");
    }, true);

    function hookHistory() {
        let h = null;
        try { h = O.SteamUIStore && O.SteamUIStore.WindowStore && O.SteamUIStore.WindowStore.MainWindowInstance && O.SteamUIStore.WindowStore.MainWindowInstance.m_history; } catch (e) { h = null; }
        if (!h || h.__sdMotionHooked) return !!h;
        h.__sdMotionHooked = true;

        const origPush = typeof h.push === "function" ? h.push.bind(h) : null;
        const origGo = typeof h.go === "function" ? h.go.bind(h) : null;
        const origBack = typeof h.goBack === "function" ? h.goBack.bind(h) : null;
        const origFwd = typeof h.goForward === "function" ? h.goForward.bind(h) : null;

        if (origPush) {
            h.push = function () {
                const from = (h.location && h.location.pathname) || "";
                const to = targetPath(arguments[0]);
                const fd = routeDepth(from), td = routeDepth(to);
                const dir = td > fd ? "push" : td < fd ? "pop" : "cross";
                onRouteIntent(from, to, dir);
                return origPush.apply(h, arguments);
            };
        }
        const wrapDelta = (fn, getDelta) => function () {
            const delta = getDelta(arguments);
            const from = (h.location && h.location.pathname) || "";
            const entries = Array.isArray(h.entries) ? h.entries : null;
            const idx = typeof h.index === "number" ? h.index + delta : -1;
            const to = entries && entries[idx] ? entries[idx].pathname : "";
            const dir = delta < 0 ? "pop" : "push";
            onRouteIntent(from, to, dir);
            return fn.apply(h, arguments);
        };
        if (origGo) h.go = wrapDelta(origGo, (a) => Number(a[0]) || 0);
        if (origBack) h.goBack = wrapDelta(origBack, () => -1);
        if (origFwd) h.goForward = wrapDelta(origFwd, () => 1);

        lastPath = (h.location && h.location.pathname) || "";
        if (typeof h.listen === "function") {
            h.listen((loc, act) => {
                const to = (loc && loc.pathname) || "";
                const from = lastPath;
                lastPath = to;
                if (!to || to === from) return;
                const fd = routeDepth(from), td = routeDepth(to);
                const dir = act === "POP" ? "pop" : (td > fd ? "push" : td < fd ? "pop" : "cross");
                onRouteIntent(from, to, dir);
            });
        }
        return true;
    }

    if (!hookHistory()) {
        let tries = 0;
        const t = setInterval(() => {
            if (hookHistory() || ++tries >= 40) clearInterval(t);
        }, 250);
    }

    syncAttr();
    if (REDUCE_MQ && typeof REDUCE_MQ.addEventListener === "function") {
        REDUCE_MQ.addEventListener("change", syncAttr);
    }
    try {
        const mo = new MutationObserver(syncAttr);
        mo.observe(document.head || root, { childList: true });
    } catch (e) {}

    window.__sdMotion = {
        mode: getMode,
        sync: syncAttr,
        leave: leave,
    };
})();
