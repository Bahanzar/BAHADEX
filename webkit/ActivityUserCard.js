/* The card on a person on web pages; asks the Steam window for it. */
(function main(n) {
    "use strict";
    if (window.__sdActivityUserCard) return;
    const inStore = location.hostname === "store.steampowered.com";
    if (!(inStore ? /^\/app\/\d+/ : /^\/(id|profiles)\/[^/]+\/home\/?$/).test(location.pathname)) return;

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
    const bus = sdBus();
    if (!bus) { if (!(n > 100)) setTimeout(() => main((n || 0) + 1), 100); return; }
    window.__sdActivityUserCard = true;

    const root = document.documentElement, wait = new Map();
    let seq = 0;
    bus.on((msg, raw) => {
        if (msg !== "sd-sf-res") return;
        const p = JSON.parse(raw), f = wait.get(p.reqId);
        if (f) f(p);
    });
    const app = inStore ? Number(location.pathname.split("/")[2]) || 0 : 0;
    function ask(acc, hint, ms, full) {
        return new Promise((res) => {
            const id = "uc" + (++seq) + "-" + Date.now();
            const done = (v) => { clearTimeout(t); wait.delete(id); res(v); };
            const t = setTimeout(() => done(null), ms);
            wait.set(id, done);
            try { bus.post("sd-sf-req", JSON.stringify({ reqId: id, op: "user", acc: acc, hint: hint, app: app, full: !!full })); } catch (e) { done(null); }
        });
    }
    let on = false;
    const ready = (v) => { on = v; if (!inStore) root.classList.toggle("sd-uc-on", v); };
    (async () => {
        for (let i = 0; i < 6 && !on; i++) {
            const v = await ask(0, "", 1500);
            if (v && v.ok) ready(true);
            else await new Promise((r) => setTimeout(r, 1000));
        }
    })();

    let host = null, cur = null, token = 0, tAsk = 0, tShow = 0, tGone = 0;
    function hide() {
        clearTimeout(tAsk);
        clearTimeout(tShow);
        clearInterval(tGone);
        token++;
        cur = null;
        if (host && host.firstChild) host.textContent = "";
    }
    function place(a, c) {
        const r = (a.closest(".sd-sm-fdrow, .sd-rv-friend") || a).getBoundingClientRect(), w = c.offsetWidth, h = c.offsetHeight, gap = 12, pad = 12;
        const maxX = root.clientWidth - pad - w, maxY = window.innerHeight - pad - h;
        let x = r.right + gap;
        if (x > maxX) x = r.left - gap - w >= pad ? r.left - gap - w : Math.max(pad, Math.min(r.left + (r.width - w) / 2, maxX));
        c.style.left = Math.round(x) + "px";
        c.style.top = Math.round(Math.max(pad, Math.min(r.top - 10, maxY))) + "px";
    }
    function make(html) {
        const d = document.createElement("div");
        d.innerHTML = html;
        return d.firstElementChild;
    }
    function show(a, card) {
        if (!host) {
            host = document.createElement("div");
            host.className = "sd-fd sd-uc";
            host.addEventListener("error", (e) => { if (e.target.tagName === "IMG") e.target.remove(); }, true);
            document.body.append(host);
        }
        host.replaceChildren(card);
        place(a, card);
        clearInterval(tGone);
        tGone = setInterval(() => { if (!a.isConnected) hide(); }, 400);
    }
    function fill(a, html) {
        const c = host.firstElementChild, n = make(html);
        if (!c || !n) return;
        [".sd-fd-hvu-id", ".sd-fd-hvu-ban"].forEach((q) => {
            const was = c.querySelector(q), now = n.querySelector(q);
            if (was && now && was.outerHTML !== now.outerHTML) was.replaceWith(now);
        });
        place(a, c);
    }
    document.addEventListener("mouseover", (e) => {
        if (!on || !e.target || !e.target.closest) return;
        const a = e.target.closest(inStore ? "[data-sd-user]" : "[data-miniprofile]");
        if (!a || !(inStore || a.closest("#blotter_page"))) return;
        if (a === cur) return;
        hide();
        const acc = Number(inStore ? a.dataset.sdUser : a.dataset.miniprofile);
        if (!acc) return;
        cur = a;
        const my = token;
        const hint = a.closest(".sd-act-ch, .sd-act-cav") || (inStore && !a.closest('a[href*="/profiles/"], a[href*="/id/"]')) ? "none" : "";
        let answer = null;
        tAsk = setTimeout(() => { answer = ask(acc, hint, 3500).then((v) => { if (v && v.ok && v.html) v.card = make(v.html); return v; }); }, 120);
        tShow = setTimeout(() => {
            answer.then((v) => {
                if (!v && !inStore) ready(false);
                if (my !== token || !a.isConnected || !v || !v.card) return;
                show(a, v.card);
                if (v.more) ask(acc, hint, 14000, true).then((w) => { if (my === token && a.isConnected && w && w.ok && w.html) fill(a, w.html); });
            });
        }, 520);
    });
    document.addEventListener("mouseout", (e) => {
        if (cur && !(e.relatedTarget && cur.contains(e.relatedTarget))) hide();
    });
    document.addEventListener("mousedown", hide, true);
    window.addEventListener("scroll", hide, { passive: true, capture: true });
    window.addEventListener("blur", hide);
})();
