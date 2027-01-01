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
        theme: "Tema", accent: "Vurgu rengi", top: "Kütüphanenin üstü",
        topMulti: "Birden fazla üst bölüm açık. Birini seçersen yalnızca o kalır.",
        style: "Görünüm", show: "Gösterim",
        on: "İstediklerini aç", tips: "Bilmende fayda var", all: "Bütün ayarlar", start: "Başla", currency: "Para birimi",
        hue: "Ton", sat: "Doygunluk", val: "Parlaklık", hex: "Renk kodu",
        tip: [["Oyunlarını, mağazayı ve ayarları ", "Ctrl", " + ", "Boşluk", " ile ararsın."], ["Yan menünün kenarını sürükle, yalnız simgeler kalsın."],
            ["Oyunun Özellikler penceresinden adını ve tarihini değiştirebilirsin."]],
    } : {
        title: "Welcome to BAHADEX", sub: "Choose what you like. Steam changes behind it right away.",
        theme: "Theme", accent: "Accent color", top: "Top of the library",
        topMulti: "More than one top section is on. Pick one to switch to it alone.",
        style: "Style", show: "Display",
        on: "Turn on what you want", tips: "Good to know", all: "All settings", start: "Start", currency: "Currency",
        hue: "Hue", sat: "Saturation", val: "Brightness", hex: "Colour code",
        tip: [["Ctrl", " + ", "Space", " searches your games, the store and settings."], ["Drag the edge of the side menu to shrink it to icons."],
            ["In a game's Properties you can change its name and date."]],
    };
    /* [id, setting, onValue, label, sentence, variants] */
    const TOPS = [
        ["off", null, null, TR ? "Kapalı" : "Off", TR ? "Raflar doğrudan en üstte başlar." : "Your library shelves start right at the top.", null],
        ["cont", "Continue Playing", "Band", TR ? "Devam et" : "Continue", TR ? "Son oynadığın oyun kütüphanenin en üstünde." : "Your last played game at the top of the library.",
            [["One Line", TR ? "Tek satır" : "One line"], ["Band", TR ? "Şerit" : "Band"], ["Stage", TR ? "Sahne" : "Stage"]]],
        ["next", "Next Up", "Own Shelf", TR ? "Sıradakiler" : "Next Up", TR ? "Sırada oynayacağın oyunların kendi listesi." : "Your own ordered list of games to play next.", null],
        ["weeks", "Last 2 Weeks", "Band", TR ? "Son 2 hafta" : "Last 2 weeks", TR ? "Son iki haftadaki süren, başarımların ve yeni oyunların." : "Playtime, achievements and new games from the last two weeks.",
            [["One Line", TR ? "Tek satır" : "One line"], ["Band", TR ? "Şerit" : "Band"], ["Detailed", TR ? "Ayrıntılı" : "Detailed"]]],
    ];
    const PRICE_MODES = [["Hover Only", TR ? "Üzerine gelince" : "On hover"], ["Replace Price", TR ? "Fiyatın yerine" : "Replace"]];
    /* [setting, off, on, name, sentence] */
    const FEATURES = [
        ["Game Colors", "Off", "On", TR ? "Rengi kapaktan al" : "Colors from the cover", TR ? "Oyun sayfası kapağına uyar, Açık ve Koyu temada." : "Game pages match their cover, in Light and Dark."],
        ["Price Conversion", "Off", "Hover Only", TR ? "Fiyatlar kendi para biriminde" : "Prices in your currency", TR ? "Üzerine gelince ya da doğrudan fiyatın yerinde çevrilir." : "Converted on hover or instead of Steam's price."],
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
    function customPicker(sw) {
        const box = el("div", "sd-wl-pick"), code = el("div", "sd-wl-code"), prev = el("i", "sd-wl-prev"), hex = el("input", "sd-wl-hex");
        let cur = sw.now(), hsv = sw.hsv(cur) || [0, 0, 0];
        const labels = [T.hue, T.sat, T.val];
        const bars = [[0, 359.9, 360], [1, 1, 100], [2, 1, 100]].map((b, idx) => {
            const r = el("input");
            r.type = "range";
            r.min = 0;
            r.max = b[2];
            r.dataset.k = "hsv-" + idx;
            r.setAttribute("aria-label", labels[idx]);
            r.addEventListener("input", () => { hsv[idx] = Math.min(b[1], idx ? r.value / 100 : +r.value); apply(sw.hex(hsv[0], hsv[1], hsv[2])); });
            r.addEventListener("change", () => sw.save(cur));
            return r;
        });
        function paint() {
            prev.style.background = cur;
            if (document.activeElement !== hex) hex.value = cur.toUpperCase();
            bars[0].value = hsv[0];
            bars[1].value = hsv[1] * 100;
            bars[2].value = hsv[2] * 100;
            bars[0].style.background = "linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)";
            bars[1].style.background = "linear-gradient(to right," + sw.hex(hsv[0], 0, hsv[2]) + "," + sw.hex(hsv[0], 1, hsv[2]) + ")";
            bars[2].style.background = "linear-gradient(to right,#000," + sw.hex(hsv[0], hsv[1], 1) + ")";
        }
        function apply(x) { cur = x; sw.show(cur); paint(); }
        hex.maxLength = 7;
        hex.spellcheck = false;
        hex.dataset.k = "hex";
        hex.setAttribute("aria-label", T.hex);
        hex.addEventListener("input", () => {
            const x = "#" + hex.value.replace(/[^0-9a-f]/gi, "").slice(0, 6).toLowerCase();
            if (x.length !== 7) return;
            hsv = sw.hsv(x);
            apply(x);
            sw.save(cur);
        });
        hex.addEventListener("blur", () => { hex.value = cur.toUpperCase(); });
        code.append(prev, hex);
        const sliders = el("div", "sd-wl-bars");
        sliders.append(...bars);
        box.append(code, sliders);
        paint();
        return box;
    }
    function accents(s) {
        const wrap = el("div", "sd-wl-acc"), g = el("div", "sd-wl-dots"), now = s.get("Accent Color"), name = (x) => (TR ? x[1] : x[0]);
        s.accents.forEach((x) => {
            const b = button(x[2] ? "" : "is-custom", null, () => s.set("Accent Color", x[0]), "Accent|" + x[0]);
            if (x[2]) b.style.background = x[2];
            b.title = name(x);
            b.setAttribute("aria-label", name(x));
            b.setAttribute("aria-pressed", String(x[0] === now));
            g.append(b);
        });
        wrap.append(g);
        if (now === "Custom" && window.__sdSw) wrap.append(customPicker(window.__sdSw));
        const mine = s.accents.find((x) => x[0] === now);
        return part(T.accent, mine ? name(mine) : "", wrap);
    }
    function libraryTop(s) {
        const active = TOPS.filter((x) => x[1] && s.get(x[1]) && s.get(x[1]) !== "Off");
        const pick = (x) => {
            TOPS.forEach((y) => {
                if (!y[1]) return;
                const cur = s.get(y[1]);
                if (cur && cur !== "Off" && y[0] !== x[0]) last[y[1]] = cur;
            });
            TOPS.forEach((y) => {
                if (!y[1]) return;
                const want = y[0] === x[0] ? (last[y[1]] || y[2]) : "Off";
                if (s.get(y[1]) !== want) s.set(y[1], want);
            });
        };
        const wrap = el("div", "sd-wl-top"), seg = el("div", "sd-wl-seg");
        TOPS.forEach((x) => {
            const on = x[0] === "off" ? active.length === 0 : active.some((a) => a[0] === x[0]);
            const b = button("", x[3], () => pick(x), "Top|" + x[0]);
            b.setAttribute("aria-pressed", String(on));
            seg.append(b);
        });
        const desc = active.length > 1 ? T.topMulti : (active.length === 1 ? active[0][4] : TOPS[0][4]);
        wrap.append(seg);
        if (active.length === 1 && active[0][5]) {
            const cur = active[0], nowVal = s.get(cur[1]);
            const sub = el("div", "sd-wl-sub"), pills = el("div", "sd-wl-pills");
            cur[5].forEach((v) => {
                const b = button("", v[1], () => { last[cur[1]] = v[0]; if (s.get(cur[1]) !== v[0]) s.set(cur[1], v[0]); }, "TopSub|" + v[0]);
                b.setAttribute("aria-pressed", String(v[0] === nowVal));
                pills.append(b);
            });
            sub.append(el("span", "", T.style), pills);
            wrap.append(sub);
        }
        wrap.append(el("p", "sd-wl-note", desc));
        return part(T.top, "", wrap);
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
            const modeRow = el("div", "sd-wl-coin"), pills = el("div", "sd-wl-pills");
            PRICE_MODES.forEach((m) => {
                const mb = button("", m[1], () => { last[f[0]] = m[0]; if (s.get(f[0]) !== m[0]) s.set(f[0], m[0]); }, "PriceMode|" + m[0]);
                mb.setAttribute("aria-pressed", String(m[0] === now));
                pills.append(mb);
            });
            modeRow.append(el("span", "", T.show), pills);
            const l = el("label", "sd-wl-coin", T.currency), pick = el("select");
            s.valuesOf("Target Currency").forEach((v) => { const o = el("option", "", s.coin(v)); o.value = v; pick.append(o); });
            pick.value = s.get("Target Currency");
            pick.dataset.k = "coin";
            pick.addEventListener("change", () => s.set("Target Currency", pick.value));
            l.append(pick);
            g.append(modeRow, l);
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
        body.replaceChildren(themes(s), accents(s), libraryTop(s), features(s), tips());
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
        const stops = [...root.querySelectorAll("button, select, input")], i = stops.indexOf(document.activeElement);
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
