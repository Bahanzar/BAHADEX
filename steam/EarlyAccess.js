/* Early Access: the mark on covers, the game page and the game card, and a card when a game is released. */
(function () {
    "use strict";
    if (window.sdEarly) return;
    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
    const KEY = "sd-early-v1", BATCH = 250, GAME = 1, GONE = 30;
    const TR = /^(turkish|tr)/i.test((() => { try { return new URLSearchParams(O.location.search).get("LANGUAGE") || (O.LocalizationManager.m_rgLocalesToUse || [])[0]; } catch (e) { return ""; } })() || document.documentElement.lang || navigator.language || "");
    const LABEL = TR ? "Erken Erişim" : "Early Access";
    const TIP = TR ? "Oyun hâlâ geliştiriliyor" : "Still in development";
    const T = TR
        ? { out: "Erken erişimden çıktı", on: (d) => "Tam sürüm: " + d, now: "Tam sürüme geçti", many: (n) => n + " oyun tam sürüme geçti", more: "Tümü", close: "Kapat" }
        : { out: "Out of Early Access", on: (d) => "Full release on " + d, now: "Now fully released", many: (n) => n + " of your games are fully released", more: "Show all", close: "Close" };
    const FLASK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.8 3.5h6.4M10 3.5v5.7L5 17.9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-8.7V3.5M7.7 14.8h8.6"/></svg>';
    const today = () => Math.floor(Date.now() / 864e5);

    /* ea: in Early Access. out: released. next: day to ask again. news: just released. plan: [seconds, 1 day … 4 year]. */
    const plan = new Map(), ea = new Set(), out = new Set(), next = new Map(), news = new Map();
    /* again: asked for once more by hand. last: the day of the last full round. */
    const again = new Set();
    let ver = 0, loaded = false, full = false, last = 0;
    function read() {
        try {
            const j = JSON.parse(CS().getItem(KEY) || "null");
            if (!j || j.v !== 1) return;
            (j.ea || []).forEach((id) => ea.add(id));
            (j.out || []).forEach((id) => out.add(id));
            Object.keys(j.next || {}).forEach((id) => next.set(Number(id), Number(j.next[id]) || 0));
            Object.keys(j.news || {}).forEach((id) => news.set(Number(id), Number(j.news[id]) || 0));
            Object.keys(j.plan || {}).forEach((id) => plan.set(Number(id), j.plan[id]));
            full = !!j.full;
            last = Number(j.day) || Math.max(0, ...[...ea].map((id) => (next.get(id) || 0) - 1));
            /* Written before the plans were kept: ask for these games again. */
            if (!j.plan) ea.forEach((id) => next.set(id, 0));
        } catch (e) {}
    }
    function save() {
        const n = {}, w = {}, p = {};
        plan.forEach((x, id) => { p[id] = x; });
        next.forEach((d, id) => { n[id] = d; });
        news.forEach((t, id) => { w[id] = t; });
        try { CS().setItem(KEY, JSON.stringify({ v: 1, full: full, day: last, ea: [...ea], out: [...out], next: n, news: w, plan: p })); } catch (e) {}
    }
    function tell() { ver++; document.dispatchEvent(new CustomEvent("sd-early")); announce(); }

    async function ask(ids) {
        const r = await fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=" + encodeURIComponent(JSON.stringify({
            ids: ids.map((id) => ({ appid: id })),
            context: { language: "english", country_code: "US" },
            data_request: { include_release: true },
        })), { credentials: "omit", signal: AbortSignal.timeout(20000) });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const j = await r.json(), list = j && j.response && j.response.store_items;
        if (!Array.isArray(list)) throw new Error("no items");
        const got = new Map(), day = today();
        list.forEach((x) => { if (x && x.success === 1 && x.release) got.set(Number(x.appid || x.id), x); });
        let changed = false;
        ids.forEach((id) => {
            again.delete(id);
            const x = got.get(id);
            /* No answer for this game: what was known about it stays. */
            if (!x) { next.set(id, day + GONE); return; }
            const is = !!(x.is_early_access || x.release.is_early_access), soon = !!(x.is_coming_soon || x.release.is_coming_soon);
            if (is !== ea.has(id)) {
                changed = true;
                if (is) { ea.add(id); news.delete(id); }
                else { ea.delete(id); if (!soon) news.set(id, Number(x.release.release_from_early_access_date) || 0); }
            }
            const at = is ? Number(x.release.release_from_early_access_date) || 0 : 0;
            if (at) plan.set(id, [at, Number(x.release.release_from_early_access_style) || 1]); else plan.delete(id);
            if (is || soon) { next.set(id, day + 1); out.delete(id); }
            else { next.delete(id); out.add(id); }
        });
        return changed;
    }

    const valid = (id) => id > 0 && id < 0x80000000;
    const due = (id) => again.has(id) || (!out.has(id) && !(next.get(id) > today()));
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const report = (state, a, b) => { if (window.sdJobs) window.sdJobs.set("early", state, a, b); };
    let busy = false;
    async function sweep() {
        if (busy || !loaded || document.hidden) return;
        const todo = [];
        let seen = 0;
        try { O.appStore.m_mapApps.forEach((a) => { if (a && a.app_type === GAME && valid(a.appid)) { seen++; if (due(a.appid)) todo.push(a.appid); } }); } catch (e) { return; }
        if (!seen) return;
        if (!todo.length && full) { report("ok"); return; }
        busy = true;
        const free = window.sdJobs ? await window.sdJobs.turn("early") : () => {};
        let changed = false;
        try {
            for (let i = 0; i < todo.length; i += BATCH) {
                report("run", i, todo.length);
                changed = (await ask(todo.slice(i, i + BATCH))) || changed;
                if (i && i % (BATCH * 10) === 0) save();
                await wait(250);
            }
            if (!full) { full = true; changed = true; }
            last = today();
            report("ok");
        } catch (e) { report("bad"); }
        free();
        busy = false;
        save();
        if (changed) tell();
    }
    const one = new Set();
    function need(id) {
        id = Number(id);
        if (!loaded || !valid(id) || !due(id) || one.has(id)) return;
        one.add(id);
        ask([id]).then((c) => { save(); if (c) tell(); }, () => {}).finally(() => setTimeout(() => one.delete(id), 60000));
    }

    const COLLECTION = /^\/library\/collection\//;
    function onCollection() { try { return COLLECTION.test(O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || ""); } catch (e) { return false; } }
    /* The mark on a cover. The 3D box of LibraryCapsuleTilt.js carries a copy, so that it turns with the cover. */
    function mark(cover, id) {
        const on = ea.has(Number(id)) && onCollection(), have = cover.querySelector(":scope > .sd-ea-mark");
        if (on === !!have) return;
        if (have) { cover.querySelectorAll(".sd-ea-mark").forEach((x) => x.remove()); return; }
        const m = document.createElement("div");
        m.className = "sd-ea-mark";
        m.innerHTML = FLASK;
        cover.append(m);
    }
    function pill() {
        const p = document.createElement("span");
        p.className = "sd-ea-pill";
        p.title = TIP;
        p.innerHTML = FLASK + "<span></span>";
        p.lastChild.textContent = LABEL;
        return p;
    }

    /* The card in the corner: each game once, hidden games never. */
    const FEW = 4;
    const overview = (id) => { try { return O.appStore.GetAppOverviewByAppID(id) || null; } catch (e) { return null; } };
    const isHidden = (id) => { try { return !!O.collectionStore.BIsHidden(id); } catch (e) { return false; } };
    /* Steam fills in the library and the hidden games a moment after the start. */
    const born = Date.now(), SETTLE = 20000;
    const settled = () => { try { return Date.now() - born > SETTLE && O.appStore.m_mapApps.size > 0; } catch (e) { return false; } };
    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    function button(cls, fn) {
        const b = el("button", cls);
        b.type = "button";
        b.addEventListener("click", fn);
        return b;
    }
    function cover(a) {
        const urls = [], add = (f) => { try { [].concat(O.appStore[f](a) || []).forEach((u) => { if (u) urls.push(u[0] === "/" ? "https://steamloopback.host" + u : u); }); } catch (e) {} };
        ["GetCustomVerticalCapsuleURLs", "GetCachedVerticalCapsuleURL", "GetVerticalCapsuleURLForApp", "GetPregeneratedVerticalCapsuleForApp"].forEach(add);
        const i = el("img"), step = () => { const u = urls.shift(); if (u) i.src = u; };
        i.alt = "";
        i.addEventListener("error", step);
        step();
        return i;
    }
    function day(t) {
        const d = new Date(t * 1000), how = { day: "numeric", month: "long" };
        if (d.getFullYear() !== new Date().getFullYear()) how.year = "numeric";
        return d.toLocaleDateString(TR ? "tr-TR" : "en-US", how);
    }
    const since = (t) => (t > 0 ? T.on(day(t)) : T.now);
    function showCard(list) {
        const card = el("aside", "sd-ea-news"), close = () => { card.remove(); announce(); };
        card.setAttribute("aria-label", T.out);
        const go = (id) => { close(); try { O.SteamUIStore.WindowStore.MainWindowInstance.m_history.push("/library/app/" + id); } catch (e) {} };
        const eyebrow = el("span", "sd-ea-out");
        eyebrow.innerHTML = FLASK;
        eyebrow.append(T.out);
        if (list.length === 1) {
            const g = list[0], b = button("sd-ea-one", () => go(g.a.appid)), words = el("span", "sd-ea-words");
            words.append(eyebrow, el("b", "", g.a.display_name), el("span", "", since(g.t)));
            b.append(cover(g.a), words);
            card.append(b);
        } else {
            const head = el("div", "sd-ea-head"), grid = el("div", "sd-ea-grid");
            const fill = (all) => {
                const some = all || list.length <= FEW ? list : list.slice(0, FEW - 1);
                grid.replaceChildren(...some.map((g) => {
                    const b = button("", () => go(g.a.appid));
                    b.title = g.a.display_name + " · " + since(g.t);
                    b.append(cover(g.a), el("span", "", g.a.display_name));
                    return b;
                }));
                if (some.length === list.length) return;
                const m = button("sd-ea-more", () => { fill(true); grid.children[FEW - 1].focus({ preventScroll: true }); });
                m.append(el("b", "", "+" + (list.length - some.length)), el("span", "", T.more));
                grid.append(m);
            };
            fill(false);
            head.append(eyebrow, el("b", "", T.many(list.length)));
            card.append(head, grid);
        }
        const x = button("sd-ea-x", close);
        x.setAttribute("aria-label", T.close);
        x.innerHTML = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
        card.append(x);
        document.body.append(card);
    }
    /* Store and community pages lie over this window, so the card waits for a library page. */
    function calm() {
        if (document.hidden || document.querySelector(".sd-ea-news, .sd-upd, .sd-upd-card")) return false;
        try { return /^\/library/.test(O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname); } catch (e) { return false; }
    }
    let waiting = 0;
    function announce() {
        if (waiting || !news.size) return;
        waiting = setTimeout(() => {
            waiting = 0;
            if (busy || !settled() || !calm()) { announce(); return; }
            const list = [...news].map(([id, t]) => ({ a: overview(id), t: t })).filter((g) => g.a && !isHidden(g.a.appid)).sort((p, q) => q.t - p.t);
            news.clear();
            save();
            if (list.length) showCard(list);
        }, 3000);
    }

    window.sdEarly = { is: (id) => ea.has(Number(id)), ready: () => full, ver: () => ver, need: need, mark: mark, pill: pill, plans: () => [...plan.keys()] };
    CS().ready.then(() => {
        read();
        loaded = true;
        (window.sdJobsWith = window.sdJobsWith || []).push((J) => {
            J.retry("early", sweep);
            J.source("early", { when: () => ({ day: last }), all: async () => {
                while (busy) await wait(500);
                O.appStore.m_mapApps.forEach((a) => { if (a && a.app_type === GAME && valid(a.appid)) again.add(a.appid); });
                await sweep();
            } });
        });
        if (ea.size || news.size) tell();
        setTimeout(sweep, 8000);
        setInterval(sweep, 10 * 60000);
        document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(sweep, 3000); });
    });
})();
