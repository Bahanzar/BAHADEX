/* Keeps the IsThereAnyDeal key the same in the library and the store. */
(function () {
    "use strict";
    if (location.hostname !== "store.steampowered.com" || window.__sdItadKey) return;
    window.__sdItadKey = true;
    const KEY = "sd-wl-itad-key", SYNC = "sd-itad-sync";
    const get = (k) => { try { return (localStorage.getItem(k) || "").trim(); } catch (e) { return ""; } };
    const put = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} };

    function sdBus() {
        if (window.__sdBV) return window.__sdBV;
        const bv = window.SteamClient && window.SteamClient.BrowserView;
        if (!bv || typeof bv.PostMessageToParent !== "function" || typeof bv.RegisterForMessageFromParent !== "function") return null;
        const subs = new Set();
        try {
            bv.RegisterForMessageFromParent((msg, raw) => subs.forEach((f) => { try { f(msg, raw); } catch (e) {} }));
        } catch (e) { return null; }
        return (window.__sdBV = { on(f) { subs.add(f); return () => subs.delete(f); }, post(m, d) { bv.PostMessageToParent(m, d); } });
    }

    let seq = 0, left = 100, heard = false;
    function sync() {
        const bus = sdBus();
        if (!bus) { if (left-- > 0) setTimeout(sync, 100); return; }
        if (!heard) { heard = true; bus.on((msg) => { if (msg === "sd-itad-changed") sync(); }); }
        const reqId = "ik" + (++seq) + "-" + Date.now();
        const mine = get(KEY), state = get(SYNC);
        const q = { reqId, op: "itad" };
        if (state === "0") q.set = mine;
        else if (state !== "1" && mine) q.first = mine;
        const off = bus.on((msg, raw) => {
            if (msg !== "sd-sf-res") return;
            let p = null;
            try { p = JSON.parse(raw); } catch (e) { return; }
            if (!p || p.reqId !== reqId) return;
            clearTimeout(t);
            off();
            if (!p.ok || typeof p.key !== "string" || get(KEY) !== mine) return;
            put(SYNC, "1");
            if (p.key === mine) return;
            put(KEY, p.key);
            document.dispatchEvent(new CustomEvent("sd-itad-key"));
        });
        const t = setTimeout(off, 12000);
        try { bus.post("sd-sf-req", JSON.stringify(q)); } catch (e) { clearTimeout(t); off(); }
    }

    document.addEventListener("sd-itad-save", () => { put(SYNC, "0"); sync(); });
    if (document.readyState === "complete") sync();
    else window.addEventListener("load", sync, { once: true });
})();
