/* The first start of the theme: theme, color, what comes turned off, and a few tips, beside the page they change. */
(function () {
    "use strict";
    if (window.__sdWelcome) return;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const lang = (() => { try { return new URLSearchParams(O.location.search).get("LANGUAGE") || ""; } catch (e) { return ""; } })()
        || document.documentElement.lang || navigator.language || "";
    const TR = /^(turkish|tr)/i.test(lang);
    const KEY = "sd-welcome", SEEN = "sd-upd-seen";
    const T = TR ? {
        title: "BAHADEX'e hoş geldin", sub: "Beğendiğini seç. Steam arkada hemen değişir.",
        theme: "Tema", accent: "Vurgu rengi", on: "İstediklerini aç", tips: "Bilmende fayda var", all: "Bütün ayarlar", start: "Başla", currency: "Para birimi",
        tip: [["Oyunlarını, mağazayı ve ayarları ", "Ctrl", " + ", "Boşluk", " ile ararsın."], ["Yan menünün kenarını sürükle, yalnız simgeler kalsın."],
            ["Oyunun Özellikler penceresinden adını ve tarihini değiştirebilirsin."]],
    } : {
        title: "Welcome to BAHADEX", sub: "Choose what you like. Steam changes behind it right away.",
        theme: "Theme", accent: "Accent color", on: "Turn on what you want", tips: "Good to know", all: "All settings", start: "Start", currency: "Currency",
        tip: [["Ctrl", " + ", "Space", " searches your games, the store and settings."], ["Drag the edge of the side menu to shrink it to icons."],
            ["In a game's Properties you can change its name and date."]],
    };
    /* [setting, off, on, name, sentence] */
    const FEATURES = [
        ["Continue Playing", "Off", "Band", TR ? "Devam et" : "Continue playing", TR ? "Son oynadığın oyun, kütüphanenin en üstünde." : "Your last game, at the top of the library."],
        ["Next Up", "Off", "Own Shelf", TR ? "Sıradakiler" : "Next Up", TR ? "Sırada oynayacağın oyunların listesi." : "Your own list of games to play next."],
        ["Game Colors", "Off", "On", TR ? "Rengi kapaktan al" : "Colors from the cover", TR ? "Oyun sayfası kapağına uyar, Açık ve Koyu temada." : "Game pages match their cover, in Light and Dark."],
        ["Price Conversion", "Off", "Hover Only", TR ? "Fiyatlar kendi para biriminde" : "Prices in your currency", TR ? "Fiyatın üzerine gelince çevrilmiş hâlini gör." : "Point at a price to see it converted."],
        ["Friends Window", "Separate Window", "Inside Steam", TR ? "Arkadaşlar Steam'in içinde" : "Friends inside Steam", TR ? "Liste ve sohbetler buradaki bir panelde açılır." : "The list and chats open in a panel here."],
    ];

    const S = () => window.__sdSettings;
    const read = (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
    const save = (v) => { try { localStorage.setItem(KEY, v); } catch (e) {} };
    const go = () => O.SteamUIStore.WindowStore.MainWindowInstance.m_history;
    let root = null, before = null;
    /* What a feature was set to before it was turned off here. */
    const last = {};

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    function button(cls, text, fn, k) {
        const b = el("button", cls, text);
        b.type = "button";
        if (k) b.dataset.k = k;
        b.addEventListener("click", fn);
        return b;
    }
    function part(name, note, body) {
        const s = el("section"), h = el("h2", "", name);
        if (note) h.append(" ", el("span", "", note));
        s.append(h, body);
        return s;
    }
    function themes(s) {
        const g = el("div", "sd-wl-themes"), now = s.get("Theme");
        s.themes.forEach((x) => {
            const b = button("", null, () => s.set("Theme", x[0]), "Theme|" + x[0]), pic = el("span", "sd-wl-pic"), strip = el("i"), m = el("span");
            pic.style.background = x[2];
            strip.style.background = x[3];
            for (let i = 0; i < 3; i++) { const c = el("i"); if (i) c.style.background = x[4]; m.append(c); }
            pic.append(strip, m);
            b.append(pic, x[1]);
            b.setAttribute("aria-pressed", String(x[0] === now));
            g.append(b);
        });
        return part(T.theme, "", g);
    }
    function accents(s) {
        const g = el("div", "sd-wl-dots"), now = s.get("Accent Color"), name = (x) => (TR ? x[1] : x[0]);
        s.accents.filter((x) => /^#/.test(x[2])).forEach((x) => {
            const b = button("", null, () => s.set("Accent Color", x[0]), "Accent|" + x[0]);
            b.style.background = x[2];
            b.title = name(x);
            b.setAttribute("aria-label", name(x));
            b.setAttribute("aria-pressed", String(x[0] === now));
            g.append(b);
        });
        const mine = s.accents.find((x) => x[0] === now);
        return part(T.accent, mine ? name(mine) : "", g);
    }
    function features(s) {
        const g = el("div", "sd-wl-rows");
        FEATURES.forEach((f) => {
            const now = s.get(f[0]);
            if (!now) return;
            const on = now !== f[1], words = el("span"), sw = el("i", "sd-wl-sw");
            const b = button("sd-wl-row", null, () => { if (on) last[f[0]] = now; s.set(f[0], on ? f[1] : last[f[0]] || f[2]); }, f[0]);
            words.append(el("b", "", f[3]), el("span", "", f[4]));
            sw.append(el("i"));
            b.append(words, sw);
            b.setAttribute("role", "switch");
            b.setAttribute("aria-checked", String(on));
            g.append(b);
            if (f[0] !== "Price Conversion" || !on) return;
            const l = el("label", "sd-wl-coin", T.currency), pick = el("select");
            s.valuesOf("Target Currency").forEach((v) => { const o = el("option", "", s.coin(v)); o.value = v; pick.append(o); });
            pick.value = s.get("Target Currency");
            pick.dataset.k = "coin";
            pick.addEventListener("change", () => s.set("Target Currency", pick.value));
            l.append(pick);
            g.append(l);
        });
        return part(T.on, "", g);
    }
    function tips() {
        const ul = el("ul");
        T.tip.forEach((t) => {
            const li = el("li");
            t.forEach((x) => li.append(/^(Ctrl|Space|Boşluk)$/.test(x) ? el("kbd", "", x) : x));
            ul.append(li);
        });
        return part(T.tips, "", ul);
    }
    function draw() {
        const s = S();
        if (!root || !s) return;
        const body = root.querySelector(".sd-wl-body"), at = document.activeElement, k = root.contains(at) ? at.dataset.k : "", top = body.scrollTop;
        body.replaceChildren(themes(s), accents(s), features(s), tips());
        body.scrollTop = top;
        const e = k && [...body.querySelectorAll("[data-k]")].find((x) => x.dataset.k === k);
        if (e) e.focus({ preventScroll: true });
    }
    function changed(e) { if (e.detail && root) draw(); }
    function shut() {
        if (!root) return;
        document.removeEventListener("sd-setting", changed);
        root.remove();
        root = null;
        if (before && before.isConnected && before.focus) before.focus({ preventScroll: true });
    }
    function keys(e) {
        e.stopPropagation();
        if (e.key === "Escape") { e.preventDefault(); shut(); return; }
        if (e.key !== "Tab") return;
        const stops = [...root.querySelectorAll("button, select")], i = stops.indexOf(document.activeElement);
        e.preventDefault();
        stops[i < 0 ? (e.shiftKey ? stops.length - 1 : 0) : (i + (e.shiftKey ? stops.length - 1 : 1)) % stops.length].focus();
    }
    function open() {
        const s = S();
        if (root || !s || !s.get("Theme")) return false;
        before = document.activeElement;
        root = el("aside", "sd-wl");
        root.setAttribute("role", "dialog");
        root.setAttribute("aria-label", T.title);
        const head = el("header"), foot = el("footer"), start = button("sd-wl-go", T.start, shut);
        head.append(el("h1", "", T.title), el("p", "", T.sub));
        foot.append(button("sd-wl-all", T.all, () => { shut(); s.open(); }), start);
        root.append(head, el("div", "sd-wl-body"), foot);
        root.addEventListener("keydown", keys);
        document.addEventListener("sd-setting", changed);
        document.body.append(root);
        draw();
        start.focus({ preventScroll: true });
        return true;
    }

    /* Store and community pages lie over this window, so it waits for a library page. */
    const inLibrary = () => { try { return /^\/library/.test(go().location.pathname); } catch (e) { return false; } };
    function wait() {
        if (!document.hidden && inLibrary() && !document.querySelector(".sd-upd, .sd-ea-news") && open()) { save("1"); return; }
        setTimeout(wait, 2000);
    }
    /* From the settings window. */
    function show() {
        try { if (!inLibrary()) go().push("/library/home"); } catch (e) {}
        try { window.SteamClient.Window.BringToFront(); } catch (e) {}
        setTimeout(open, 250);
    }
    window.__sdWelcome = { open: show, close: shut };

    /* A theme that has run before has left the version it showed its news for. */
    const state = read(KEY) || (read(SEEN) ? "1" : "wait");
    if (state !== read(KEY)) save(state);
    if (state === "wait") setTimeout(wait, 4000);
})();
