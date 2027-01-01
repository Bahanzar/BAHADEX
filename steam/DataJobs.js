/* The long readings of the library's data: a ring beside the search box, and a word when one fails. */
(function () {
    "use strict";
    if (window.sdJobs) return;
    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const TR = /^(turkish|tr)/i.test((() => { try { return new URLSearchParams(O.location.search).get("LANGUAGE") || (O.LocalizationManager.m_rgLocalesToUse || [])[0]; } catch (e) { return ""; } })() || document.documentElement.lang || navigator.language || "");
    const NUM = TR ? "tr-TR" : "en-US";
    const NAMES = TR
        ? { early: "Erken erişim", scores: "Steam puanları", makers: "Yapımcı ve seriler", ach: "Başarımlar", achhist: "Başarım geçmişi", delisted: "Mağazada olmayanlar", sizes: "Diskteki boyut", friends: "Arkadaşların oynadıkları", fx: "Döviz kurları", cal: "Çıkış takvimi" }
        : { early: "Early Access", scores: "Steam scores", makers: "Developers and series", ach: "Achievements", achhist: "Achievement history", delisted: "Not in Store", sizes: "Size on disk", friends: "Friends' playtime", fx: "Exchange rates", cal: "Release calendar" };
    /* A moment's work, asked for in BAHADEX Settings only: never in the ring. */
    const SHORT = { fx: 1, cal: 1 };
    const T = TR ? {
        title: "Kütüphane verileri", ok: "Kütüphane verileri güncel", done: "Bitti", queue: "Sırada", wait: "Yeniden denenecek", again: "Yeniden dene",
        bad: (n) => n + " güncellenemedi", many: (n) => n + " liste güncellenemedi", why: "Steam yanıt vermedi.",
        kept: (d) => d + " tarihli bilgi kullanılmaya devam ediyor.", later: "Bir süre sonra kendiliğinden yeniden denenecek."
    } : {
        title: "Library data", ok: "Library data is up to date", done: "Done", queue: "Waiting", wait: "Trying again soon", again: "Try again",
        bad: (n) => n + " could not be updated", many: (n) => n + " lists could not be updated", why: "Steam did not answer.",
        kept: (d) => "The data from " + d + " is still in use.", later: "It will be tried again in a while."
    };
    /* LONG: a shorter reading is never shown. TRIES: only then is it worth a word. */
    const LONG = 5000, SOON = 1500, TRIES = 3, AGAIN = 60000, LATER = 30 * 60000, BYE = 3500;

    /* state: queue, run, wait (failed, tried again by itself), ok, bad */
    const jobs = new Map(), retries = {};
    let shown = false, open = false, bye = 0, ticking = 0;
    const job = (id) => { let j = jobs.get(id); if (!j) jobs.set(id, j = { id: id, state: "ok", done: 0, total: 0, from: 0, fails: 0, at: 0, timer: 0, seen: true, round: false }); return j; };
    const active = (j) => j.state === "run" || j.state === "queue";
    const list = () => [...jobs.values()].filter((j) => j.round);
    const online = () => navigator.onLine !== false;

    function retry(j, ms) {
        clearTimeout(j.timer);
        j.timer = setTimeout(() => {
            j.timer = 0;
            if (!online()) { retry(j, AGAIN); return; }
            if (!active(j) && retries[j.id]) retries[j.id]();
        }, ms);
    }
    /* at: time of the data in use. final: it has tried often enough itself. */
    function set(id, state, a, b) {
        if (!NAMES[id]) return;
        const j = job(id);
        if (SHORT[id]) { j.state = state; told(); return; }
        /* The daily look that found nothing to read is not the reading waiting here. */
        if (state === "ok" && waits.has(id)) return;
        if (active(j) === false && (state === "run" || state === "queue")) {
            clearTimeout(j.timer);
            j.timer = 0;
            j.from = 0;
            j.done = 0;
            if (![...jobs.values()].some(active) && !shown) jobs.forEach((x) => { x.round = x.state === "bad" && !x.seen; });
            j.round = true;
        }
        if (state === "run") {
            if (!j.from) j.from = Date.now();
            j.done = Number(a) || 0;
            j.total = Number(b) || 0;
        }
        if (state === "ok") { j.fails = 0; j.seen = true; }
        if (state === "bad") {
            const o = a || {};
            j.at = Number(o.at) || 0;
            if (online()) j.fails = o.final ? Math.max(TRIES, j.fails + 1) : j.fails + 1;
            if (j.fails < TRIES) { state = "wait"; retry(j, AGAIN * Math.max(1, j.fails)); }
            else { if (j.state !== "bad" && j.fails === TRIES) j.seen = false; retry(j, LATER); }
        }
        j.state = state;
        told();
        tick();
    }
    const told = () => document.dispatchEvent(new CustomEvent("sd-jobs"));

    /* One reading at a time asks the store. */
    let line = Promise.resolve();
    function turn(id) {
        set(id, "queue");
        let free;
        const mine = new Promise((r) => { free = r; }), before = line;
        line = before.then(() => mine);
        return before.then(() => free);
    }

    /* The store's entries of these games. The lists ask about the same games one after another: each game is asked once,
       with what all of them need. Asked too much, Steam says 429 for a few minutes: wait, then ask the same games again. */
    const PAUSES = [5000, 10000, 20000, 40000, 60000, 60000, 60000, 60000], KEEP = 10 * 60000;
    const WANT = { include_release: true, include_reviews: true, include_basic_info: true };
    const kept = new Map();
    let calm = 0, keeping = 0;
    async function ask(ids) {
        const url = "https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=" + encodeURIComponent(JSON.stringify({
            ids: ids.map((id) => ({ appid: id })), context: { language: "english", country_code: "US" }, data_request: WANT,
        }));
        for (let n = 0; ; n++) {
            while (Date.now() < calm) await new Promise((r) => setTimeout(r, calm - Date.now()));
            const r = await fetch(url, { credentials: "omit", signal: AbortSignal.timeout(20000) });
            if (r.status === 429 && n < PAUSES.length) { calm = Math.max(calm, Date.now() + PAUSES[n]); continue; }
            if (!r.ok) throw new Error("HTTP " + r.status);
            const j = await r.json(), list = j && j.response && j.response.store_items;
            if (!Array.isArray(list)) throw new Error("no items");
            return list;
        }
    }
    async function items(ids) {
        const need = ids.filter((id) => !kept.has(id)), got = new Map();
        ids.forEach((id) => { if (kept.has(id)) got.set(id, kept.get(id)); });
        if (need.length) {
            const list = await ask(need);
            need.forEach((id) => kept.set(id, null));
            list.forEach((x) => {
                const id = x && Number(x.appid || x.id);
                if (!id) return;
                if (x.basic_info) delete x.basic_info.short_description;
                kept.set(id, x);
                got.set(id, x);
            });
            clearTimeout(keeping);
            keeping = setTimeout(() => kept.clear(), KEEP);
        }
        return ids.map((id) => got.get(id)).filter(Boolean);
    }

    /* source(id, { when, all }): when gives { day } or { at }, all reads everything again. */
    const sources = {}, waits = new Set();
    function info(id) {
        const s = sources[id], j = jobs.get(id);
        if (!s) return null;
        let w = null;
        try { w = s.when(); } catch (e) {}
        return { name: NAMES[id], state: !j ? "ok" : j.state === "wait" ? "bad" : j.state, done: j ? j.done : 0, total: j ? j.total : 0, at: (w && w.at) || 0, day: (w && w.day) || 0 };
    }
    /* One after another. all() gives false when no answer came and nobody said so. */
    let asked = Promise.resolve();
    function refresh(id) {
        const s = sources[id], j = job(id);
        if (!s || active(j)) return;
        set(id, "queue");
        waits.add(id);
        const run = async () => {
            let ok = true;
            try {
                if (SHORT[id]) set(id, "run"); else while (document.hidden) await new Promise((r) => setTimeout(r, 1000));
                waits.delete(id);
                ok = (await s.all()) !== false;
            } catch (e) { ok = false; }
            waits.delete(id);
            if (active(j)) set(id, ok ? "ok" : "bad", { at: (info(id) || {}).at });
        };
        if (SHORT[id]) run(); else asked = asked.then(run);
    }

    function long(j) {
        const t = j.state === "run" && j.from ? Date.now() - j.from : 0;
        return t >= LONG || (t >= SOON && j.done > 0 && (t / j.done) * j.total >= LONG);
    }
    const inLibrary = () => { try { return /^\/library/.test(O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname); } catch (e) { return false; } };

    const RING = 2 * Math.PI * 8;
    const svg = (inner) => '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">' + inner + "</svg>";
    const CIRCLE = '<circle class="sd-jb-track" cx="10" cy="10" r="8"/>';
    const ICON = {
        ok: svg('<path class="sd-jb-ok" d="M4.5 10.5l3.6 3.6 7.4-8"/>'),
        bad: svg('<path class="sd-jb-bad" d="M10 3.2l7.4 13H2.6zM10 8.2v3.6M10 14.1v.1"/>'),
        run: svg(CIRCLE + '<circle class="sd-jb-arc" cx="10" cy="10" r="8"/>'),
        queue: svg(CIRCLE)
    };
    const part = (j) => (j.total > 0 ? Math.min(1, j.done / j.total) : 0);
    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    function put(host, kind, p) {
        if (host.dataset.kind !== kind) { host.dataset.kind = kind; host.innerHTML = ICON[kind]; }
        if (kind === "run") host.querySelector(".sd-jb-arc").setAttribute("stroke-dasharray", (RING * p).toFixed(1) + " " + RING.toFixed(1));
    }
    const say = (e, t) => { if (e.textContent !== t) e.textContent = t; };

    let box = null, pill = null, ico = null, word = null, num = null, panel = null, voice = null;
    function build() {
        box = el("div", "sd-jb");
        pill = el("button", "sd-jb-pill");
        pill.type = "button";
        pill.setAttribute("aria-haspopup", "true");
        ico = el("i");
        word = el("span");
        num = el("b");
        voice = el("div", "sd-jb-voice");
        voice.setAttribute("role", "status");
        pill.append(ico, word, num);
        pill.addEventListener("click", () => { open = !open; if (!open) closed(); draw(); });
        box.append(pill, voice);
        document.body.append(box);
    }
    /* A failure that was looked at has said its word. */
    function closed() { list().forEach((j) => { if (j.state === "bad") j.seen = true; }); }
    function hide() {
        clearTimeout(bye);
        bye = 0;
        shown = open = false;
        if (box) box.remove();
        box = panel = null;
        jobs.forEach((j) => { j.round = false; });
    }
    function row(j) {
        const r = el("div", "sd-jb-row");
        r.append(el("i"), el("span", "sd-jb-name", NAMES[j.id]), el("span", "sd-jb-val"));
        return r;
    }
    function fill(r, j) {
        const kind = j.state === "wait" ? "queue" : j.state, val = r.children[2];
        put(r.children[0], kind, part(j));
        const bad = j.state === "bad", why = r.querySelector(".sd-jb-why");
        if (bad) {
            if (!val.querySelector("button")) {
                const b = el("button", "sd-jb-again", T.again);
                b.type = "button";
                b.addEventListener("click", (e) => { e.stopPropagation(); if (retries[j.id]) retries[j.id](); });
                val.replaceChildren(b);
            }
            const t = T.why + " " + (j.at ? T.kept(new Date(j.at).toLocaleDateString(NUM, { day: "numeric", month: "long" })) : T.later);
            if (why) say(why, t); else r.append(el("span", "sd-jb-why", t));
            return;
        }
        if (why) why.remove();
        say(val, j.state === "ok" ? T.done : j.state === "run" ? (j.total ? j.done.toLocaleString(NUM) + " / " + j.total.toLocaleString(NUM) : "") : T[j.state]);
    }
    function drawPanel() {
        if (!open) { if (panel) panel.remove(); panel = null; pill.setAttribute("aria-expanded", "false"); return; }
        pill.setAttribute("aria-expanded", "true");
        if (!panel) { panel = el("div", "sd-jb-list"); panel.append(el("div", "sd-jb-title", T.title)); box.append(panel); }
        list().forEach((j) => {
            let r = panel.querySelector('[data-job="' + j.id + '"]');
            if (!r) { r = row(j); r.dataset.job = j.id; panel.append(r); }
            fill(r, j);
        });
    }
    function draw() {
        const all = list(), run = all.find((j) => j.state === "run") || all.find((j) => j.state === "queue"), bad = all.filter((j) => j.state === "bad" && !j.seen);
        if (!shown) {
            if (!bad.length && !all.some(long)) return;
            if (!inLibrary()) return;
            shown = true;
            build();
        }
        const away = !inLibrary();
        if (box.hidden !== away) box.hidden = away;
        const kind = run ? "run" : bad.length ? "bad" : "ok";
        if (kind !== "ok") { clearTimeout(bye); bye = 0; }
        /* What is left will be tried again by itself: nothing to say until then. */
        if (kind === "ok" && !open && (all.some((j) => j.state === "wait") || all.some((j) => j.state === "bad"))) { hide(); return; }
        put(ico, kind, run ? part(run) : 0);
        pill.dataset.kind = kind;
        const text = run ? NAMES[run.id] : kind === "bad" ? (bad.length > 1 ? T.many(bad.length) : T.bad(NAMES[bad[0].id])) : all.some((j) => j.state !== "ok") ? T.title : T.ok;
        const pct = run && run.total ? Math.floor(part(run) * 100) + "%" : "";
        say(word, text);
        say(num, pct);
        pill.setAttribute("aria-label", text + (pct ? " " + pct : ""));
        if (!run) say(voice, text);
        drawPanel();
        if (kind === "ok" && !open && !bye) bye = setTimeout(hide, BYE);
        if (open) { clearTimeout(bye); bye = 0; }
    }
    /* Runs only while there is something to follow. */
    function tick() {
        if (ticking) return;
        ticking = setTimeout(() => {
            ticking = 0;
            try { draw(); } catch (e) {}
            if (shown || list().some((j) => active(j) || (j.state === "bad" && !j.seen))) tick();
        }, 250);
    }

    document.addEventListener("pointerdown", (e) => { if (open && box && !box.contains(e.target)) { open = false; closed(); draw(); } }, true);
    document.addEventListener("keydown", (e) => { if (open && e.key === "Escape") { open = false; closed(); draw(); } }, true);
    window.addEventListener("online", () => { jobs.forEach((j) => { if (j.state === "wait") retry(j, 5000); }); });

    const allInfo = () => Object.keys(sources).map((id) => Object.assign({ id: id }, info(id))).filter(Boolean);
    window.sdJobs = { set: set, turn: turn, items: items, retry: (id, fn) => { retries[id] = fn; }, source: (id, s) => { sources[id] = s; }, info: info, all: allInfo, refresh: refresh };
    /* The readings are written in other files, and Steam loads those in any order. */
    const early = window.sdJobsWith || [];
    window.sdJobsWith = { push: (fn) => { try { fn(window.sdJobs); } catch (e) {} } };
    early.forEach((fn) => window.sdJobsWith.push(fn));
})();
