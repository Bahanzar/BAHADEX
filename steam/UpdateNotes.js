/* After an update: a small card in the corner and a window with what changed (UpdateNotesList.js). */
(function () {
    "use strict";
    if (window.__sdUpdates) return;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const KEY = "sd-upd-seen", TOP = 5;
    const TR = /^tr/i.test(document.documentElement.lang || navigator.language || ""), L = TR ? 1 : 0, LANG = TR ? "tr" : "en";
    const T = TR
        ? { news: "Neler değişti", updated: "BAHADEX güncellendi", see: "Neler değişti?", close: "Kapat", ok: "Tamam", less: "Öne çıkanlar", list: "Bütün değişiklikler",
            all: (n) => n + " değişikliğin hepsi", fresh: "Yeni", better: "Daha iyi", fixed: "Düzelen",
            count: (f, b, x) => [f && f + " yenilik", b && b + " iyileştirme", x && x + " düzeltme"].filter(Boolean).join(", ") }
        : { news: "What's new", updated: "BAHADEX was updated", see: "See what's new", close: "Close", ok: "Got it", less: "Show the highlights", list: "All changes",
            all: (n) => "Show all " + n + " changes", fresh: "New", better: "Better", fixed: "Fixed",
            count: (f, b, x) => [f && f + (f === 1 ? " new thing" : " new things"), b && b + (b === 1 ? " improvement" : " improvements"), x && x + (x === 1 ? " fix" : " fixes")].filter(Boolean).join(", ") };
    const PARTS = ["fresh", "better", "fixed"];

    const version = () => { try { return String(O.PLUGIN_LIST.core.activeTheme.data.version || ""); } catch (e) { return ""; } };
    const pretty = (v) => v.replace("-", " ");
    const notes = () => (Array.isArray(window.__sdUpdateList) ? window.__sdUpdateList : []);
    const size = (list, part) => list.reduce((n, e) => n + (e[part] || []).length, 0);
    const read = () => { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } };
    const save = (v) => { try { localStorage.setItem(KEY, v); } catch (e) {} };
    /* 0.7.0-beta comes before 0.7.0. */
    function compare(a, b) {
        const x = a.split("-"), y = b.split("-"), p = x[0].split("."), q = y[0].split(".");
        for (let i = 0; i < 3; i++) {
            const d = (parseInt(p[i], 10) || 0) - (parseInt(q[i], 10) || 0);
            if (d) return d;
        }
        if (!x[1] || !y[1]) return (x[1] ? 0 : 1) - (y[1] ? 0 : 1);
        return x[1].localeCompare(y[1], "en", { numeric: true });
    }

    function make(d) {
        const el = (tag, cls, text) => {
            const e = d.createElement(tag);
            if (cls) e.className = cls;
            if (text != null) e.textContent = text;
            return e;
        };
        const button = (cls, text, fn) => {
            const b = el("button", cls, text);
            b.type = "button";
            b.addEventListener("click", fn);
            return b;
        };
        return { el, button };
    }

    function open(list, doc) {
        const d = doc || document, { el, button } = make(d);
        if (!list || !list.length || d.querySelector(".sd-upd")) return;
        const before = d.activeElement, total = PARTS.reduce((n, p) => n + size(list, p), 0);
        const back = el("div", "sd-upd"), box = el("section", "sd-upd-box"), body = el("div", "sd-upd-body");
        box.setAttribute("role", "dialog");
        box.setAttribute("aria-modal", "true");
        box.setAttribute("aria-label", T.news);
        body.tabIndex = 0;

        const shut = () => {
            back.remove();
            if (before && before.isConnected && before.focus) before.focus({ preventScroll: true });
        };
        const highlights = () => {
            const ul = el("ul", "sd-upd-top");
            list.reduce((all, e) => all.concat(e.top || []), []).slice(0, TOP).forEach((x) => {
                const li = el("li");
                li.append(el("b", "", x[LANG][0]), el("span", "", x[LANG][1]));
                ul.append(li);
            });
            return [ul];
        };
        const everything = () => {
            const out = [];
            list.forEach((e) => {
                if (list.length > 1) out.push(el("h2", "sd-upd-v", pretty(e.v)));
                PARTS.forEach((p) => {
                    if (!(e[p] || []).length) return;
                    const part = el("div", "sd-upd-part"), ul = el("ul");
                    e[p].forEach((line) => ul.append(el("li", "", line[L])));
                    part.append(el("h3", "", T[p]), ul);
                    out.push(part);
                });
            });
            return out;
        };
        let full = !size(list, "top");
        const more = button("sd-upd-more", "", () => { full = !full; draw(); });
        const draw = () => {
            body.replaceChildren(...(full ? everything() : highlights()));
            body.setAttribute("aria-label", full ? T.list : T.news);
            body.scrollTop = 0;
            more.textContent = full ? T.less : T.all(total);
            box.classList.toggle("is-full", full);
        };
        more.hidden = full || !total;

        const head = el("header"), foot = el("footer"), ok = button("sd-upd-ok", T.ok, shut);
        head.append(el("h1", "", T.news), el("span", "", "BAHADEX " + pretty(list[0].v)));
        foot.append(more, ok);
        box.append(head, body, foot);
        back.append(box);
        back.addEventListener("mousedown", (e) => { if (e.target === back) shut(); });
        back.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Escape") { e.preventDefault(); shut(); return; }
            if (e.key !== "Tab") return;
            const stops = [body, more, ok].filter((x) => !x.hidden), at = stops.indexOf(d.activeElement);
            e.preventDefault();
            stops[(at + (e.shiftKey ? stops.length - 1 : 1)) % stops.length].focus();
        });
        draw();
        d.body.append(back);
        ok.focus({ preventScroll: true });
    }

    let card = null;
    function closeCard() {
        if (card) card.remove();
        card = null;
    }
    function showCard(list, now) {
        const { el, button } = make(document);
        card = el("aside", "sd-upd-card");
        card.setAttribute("aria-label", T.updated);
        const x = button("sd-upd-x", "", closeCard), words = el("div");
        x.setAttribute("aria-label", T.close);
        x.innerHTML = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
        const count = T.count(size(list, "top") + size(list, "fresh"), size(list, "better"), size(list, "fixed"));
        words.append(el("b", "", T.updated), el("span", "", pretty(now) + (count ? ": " + count : "")));
        card.append(words, x, button("sd-upd-ok", T.see, () => { closeCard(); open(list); }));
        document.body.append(card);
    }

    /* Store and community pages lie over this window, so the card waits for a library page. */
    function ready() {
        if (document.hidden || document.querySelector(".sd-upd, .sd-ea-news")) return false;
        try { return /^\/library/.test(O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname); } catch (e) { return false; }
    }
    function check() {
        const now = version(), seen = read();
        if (!now || now === seen) return;
        const list = seen ? notes().filter((e) => compare(e.v, seen) > 0 && compare(e.v, now) <= 0) : [];
        /* A first install, an older version or one without notes: nothing to tell. */
        if (!list.length) { save(now); return; }
        const wait = () => {
            if (!ready()) { setTimeout(wait, 3000); return; }
            showCard(list, now);
            save(now);
        };
        wait();
    }

    window.__sdUpdates = {
        open: (doc) => open(notes().filter((e) => compare(e.v, version()) <= 0), doc),
        has: () => notes().length > 0,
    };
    setTimeout(check, 8000);
})();
