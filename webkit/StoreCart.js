/* Adds to the Steam cart from the theme's store pages. */
(function () {
    "use strict";
    if (location.hostname !== "store.steampowered.com" || window.sdCart) return;
    const TR = /^tr/i.test(document.documentElement.lang || navigator.language || "");
    const HOST = "https://store.steampowered.com";
    const cookie = (n) => { const m = document.cookie.match("(?:^|; )" + n + "=([^;]*)"); return m ? decodeURIComponent(m[1]) : ""; };
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    async function inCart() {
        try {
            const r = await fetch(HOST + "/dynamicstore/userdata/?t=" + Date.now(), { credentials: "same-origin", cache: "no-store", signal: AbortSignal.timeout(12000) });
            if (!r.ok) return null;
            const j = await r.json();
            if (!Array.isArray(j.rgPackagesInCart)) return null;
            return { subs: new Set(j.rgPackagesInCart.map(Number)), apps: new Set((j.rgAppsInCart || []).map(Number)), n: Number(j.nCartLineItemCount) || 0 };
        } catch (e) { return null; }
    }
    async function add(it) {
        const sid = cookie("sessionid"), sub = Number(it.packageid) || 0, bundle = sub ? 0 : Number(it.bundleid) || 0;
        if (!sid || (!sub && !bundle)) return false;
        const before = bundle ? await inCart() : null;
        const has = (c) => !!c && (sub ? c.subs.has(sub) || c.apps.has(Number(it.id)) : !!before && c.n > before.n);
        const body = new URLSearchParams({ action: "add_to_cart", sessionid: sid, navdata_appid: String(it.id || "") });
        body.set(sub ? "subid" : "bundleid", String(sub || bundle));
        try {
            await fetch(HOST + "/cart/addtocart?redirect=1", {
                method: "POST", credentials: "same-origin", signal: AbortSignal.timeout(20000),
                headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" }, body: body.toString(),
            });
        } catch (e) {}
        for (let i = 0; i < 2; i++) {
            if (i) await wait(1200);
            if (has(await inCart())) {
                try { if (window.GDynamicStore && typeof window.GDynamicStore.InvalidateCache === "function") window.GDynamicStore.InvalidateCache(); } catch (e) {}
                document.dispatchEvent(new CustomEvent("sd-cart-added"));
                return true;
            }
        }
        return false;
    }
    function failed(names, ok) {
        const n = names.slice(0, 2).join(", ") + (names.length > 2 ? " +" + (names.length - 2) : "");
        if (!ok) return TR ? "Sepete eklenemedi: " + n : "Couldn't add to your cart: " + n;
        return TR ? ok + " oyun eklendi, " + names.length + " eklenemedi: " + n : ok + " added, " + names.length + " couldn't be added: " + n;
    }
    window.sdCart = { add, failed, open: TR ? "Sayfasını aç" : "Open page" };
})();
