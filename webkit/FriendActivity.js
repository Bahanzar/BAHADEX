/* Friend Activity: marks games you own or wish for. */
(function () {
    if (window.__sdFriendActivity) return;
    window.__sdFriendActivity = true;
    if (!/^\/(id|profiles)\/[^/]+\/home\/?$/.test(location.pathname)) return;

    const KEY = "sd-ds-v1", TTL = 15 * 60 * 1000;
    const RE = /store\.steampowered\.com\/(app|sub)\/(\d+)|^(?:https?:)?\/\/steamcommunity\.com\/app\/(\d+)\/?(?:[?#]|$)/;

    const uid = (() => {
        try { return String(JSON.parse(document.getElementById("application_config").dataset.userinfo).steamid || ""); } catch (e) { return ""; }
    })();
    let ds = null;
    function make(j) {
        return {
            apps: new Set(j.a || []),
            subs: new Set(j.s || []),
            wish: new Set(j.w || []),
        };
    }
    function load() {
        try {
            const e = JSON.parse(localStorage.getItem(KEY) || "null");
            if (e && e.d && (!uid || !e.u || e.u === uid)) { ds = make(e.d); return Date.now() - e.t < TTL; }
        } catch (e) {}
        return false;
    }
    function fetchFresh() {
        return fetch("https://store.steampowered.com/dynamicstore/userdata/?t=" + Date.now(), {
            credentials: "include",
            signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined,
        })
            .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
            .then((j) => {
                const d = { a: j.rgOwnedApps || [], s: j.rgOwnedPackages || [], w: j.rgWishlist || [] };
                if (!d.a.length && !d.w.length) return;
                try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), u: uid, d })); } catch (e) {}
                ds = make(d);
                paint(document);
                try { document.dispatchEvent(new Event("sd-ds")); } catch (e) {}
            })
            .catch(() => {});
    }

    function kind(a) {
        const m = RE.exec(a.getAttribute("href") || "");
        if (!m) return "";
        const id = Number(m[2] || m[3]);
        if (m[1] === "sub") return ds.subs.has(id) ? "owned" : "";
        if (ds.apps.has(id)) return "owned";
        if (ds.wish.has(id)) return "wish";
        return "";
    }
    function paint(root) {
        if (!ds) return;
        const scope = root.querySelectorAll ? root : document;
        scope.querySelectorAll('.blotter_block a[href*="/app/"], .blotter_block a[href*="/sub/"]').forEach((a) => {
            if (a.querySelector("img")) return;
            const k = kind(a);
            a.classList.toggle("sd-ds-owned", k === "owned");
            a.classList.toggle("sd-ds-wish", k === "wish");
        });
    }

    const fresh = load();
    function start() {
        paint(document);
        if (!fresh) fetchFresh();
        new MutationObserver((muts) => {
            for (const m of muts) for (const n of m.addedNodes) if (n.nodeType === 1 && (n.closest(".blotter_block") || n.querySelector(".blotter_block"))) { paint(n); }
        }).observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
    else start();
})();
