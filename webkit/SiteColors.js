/* Steam's web pages in the theme's colours, by the value of each colour in Steam's own styles. */
(function () {
    "use strict";
    if (window.__sdSiteColors) return;
    window.__sdSiteColors = true;

    const path = location.pathname;
    const OWN = location.hostname === "store.steampowered.com"
        ? /^\/(?:$|app\/|cart\b|wishlist\b|specials\b|checkout\b)/i
        : /^\/(?:id|profiles)\/[^/]+\/home\b/i;
    if (OWN.test(path)) return;

    const COLOR = /rgba?\([^()]*\)|#[0-9a-f]{3,8}\b/gi;

    function parse(s) {
        if (s[0] === "#") {
            let h = s.slice(1);
            if (h.length < 5) h = h.replace(/./g, "$&$&");
            if (h.length !== 6 && h.length !== 8) return null;
            const n = [0, 2, 4, 6].map((i) => parseInt(h.slice(i, i + 2), 16));
            return { r: n[0], g: n[1], b: n[2], a: h.length === 8 ? n[3] / 255 : 1 };
        }
        const p = s.slice(s.indexOf("(") + 1, -1).split(/[\s,/]+/).filter(Boolean);
        if (p.length < 3 || p.some((x) => !/^[\d.]+%?$/.test(x))) return null;
        const v = (x, full) => (x.endsWith("%") ? parseFloat(x) / 100 * full : parseFloat(x));
        return { r: v(p[0], 255), g: v(p[1], 255), b: v(p[2], 255), a: p[3] == null ? 1 : v(p[3], 1) };
    }
    const fade = (v, a) => (a > 0.98 ? "var(" + v + ")" : "color-mix(in srgb, var(" + v + ") " + Math.round(a * 1000) / 10 + "%, transparent)");

    const DEPTH = [[0.06, "--bx-sunk"], [0.105, "--bx-page"], [0.15, "--bx-panel"], [0.2, "--bx-raised"], [0.27, "--bx-card"], [0.42, "--bx-line"]];
    function swap(s, kind) {
        const c = parse(s);
        if (!c || c.a < 0.01) return s;
        const hi = Math.max(c.r, c.g, c.b), lo = Math.min(c.r, c.g, c.b);
        const L = (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255, sat = hi ? (hi - lo) / hi : 0;
        if (c.b !== hi || hi - lo < 4) return s;
        const hue = 60 * ((c.r - c.g) / (hi - lo) + 4);
        if (hue < 195 || hue > 252) return s;
        if (sat > 0.55 && L > 0.2) {
            if (kind === "text") return fade("--sd-web-link", c.a);
            if (L < 0.3) {
                const deep = "color-mix(in srgb, var(--accent) 32%, var(--bx-panel))";
                return c.a > 0.98 ? deep : "color-mix(in srgb, " + deep + " " + Math.round(c.a * 1000) / 10 + "%, transparent)";
            }
            return fade(L > 0.62 ? "--accent-light" : "--accent", c.a);
        }
        if (L < (kind === "text" ? 0.36 : 0.42)) return kind === "text" ? s : fade(DEPTH.find((d) => L < d[0])[1], c.a);
        if (kind === "text") return fade(L > 0.9 ? "--bx-text" : L > 0.62 ? "--bx-text-2" : "--bx-text-3", c.a);
        /* A light box keeps its dark text, so it stays light on Light too */
        if (kind === "back" && c.a > 0.6) return fade(L > 0.62 ? "--sd-lit" : "--sd-lit-2", c.a);
        return fade(L > 0.62 ? "--bx-text-2" : "--bx-text-3", c.a);
    }
    const TEXT = /^(?:color|fill|stroke|caret-color|text-decoration-color|-webkit-text-fill-color)$/;
    const BOX = /^(?:background-color|background-image|border(?:-[a-z]+){0,2}-color|outline-color|column-rule-color|box-shadow)$/;

    const LOOSE = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)\s*[,/]\s*(var\([^()]*\))\s*\)/gi;
    const FROM = window.CSS && CSS.supports("color", "rgb(from red r g b / 0.5)");
    function swapAll(v, kind) {
        if (FROM) v = v.replace(LOOSE, (all, a, b, c, k) => {
            const w = swap("rgb(" + a + "," + b + "," + c + ")", kind);
            return w.startsWith("var(") ? "rgb(from " + w + " r g b / " + k + ")" : all;
        });
        return v.replace(COLOR, (x) => swap(x, kind));
    }
    const onMarket = location.hostname === "steamcommunity.com" && /^\/market\b/i.test(path);
    const marketGreen = (v) => v.replace(COLOR, (x) => {
        const c = parse(x);
        if (!c || c.g <= c.r || c.g <= c.b || c.g - Math.min(c.r, c.b) < 12) return x;
        return c.g > 150 ? fade("--accent", c.a) : fade(c.g > 90 ? "--bx-card" : "--bx-panel", c.a);
    });
    const STEP = ["", "var(--bx-page)", "var(--bx-panel)", 18, 26, 34, 44, 56, "var(--accent)", "var(--accent)", "var(--accent-light)", "var(--sd-web-link)", "var(--bx-text)"];
    function variable(p, v) {
        const m = p.match(/^--color-(?:blue|sky|indigo|iris)-(\d+)$/);
        if (m && STEP[m[1]]) {
            const x = STEP[m[1]];
            return typeof x === "number" ? "color-mix(in srgb, var(--accent) " + x + "%, var(--bx-panel))" : x;
        }
        const words = /text|link|label/i.test(p);
        return v.replace(COLOR, (x) => {
            const c = parse(x);
            if (!c) return x;
            const hi = Math.max(c.r, c.g, c.b), lo = Math.min(c.r, c.g, c.b);
            const L = (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
            return swap(x, words || (L >= 0.42 && hi - lo < 0.55 * hi) ? "text" : "box");
        });
    }
    const SHORT = ["background", "border", "border-top", "border-right", "border-bottom", "border-left", "outline"];

    function changes(st, sel) {
        const todo = [];
        for (let i = 0; i < st.length; i++) {
            const p = st[i], own = p.startsWith("--");
            const kind = own ? "" : TEXT.test(p) ? "text" : /^background/.test(p) && BOX.test(p) ? "back" : BOX.test(p) ? "box" : null;
            if (kind === null || (own && /^--(?:bx|sd|accent|on-accent|fg|surface|SystemAccent)/.test(p))) continue;
            const v = st.getPropertyValue(p);
            if (p === "color" && /^var\(--color-(?:accent|blue)-(?:8|9|10)\)$/.test(v)) todo.push([p, "var(--sd-web-link)", st.getPropertyPriority(p)]);
            if (!v || v.length > 4000 || !/rgb|#/.test(v) || /url\(/.test(v)) continue;
            let w = own ? variable(p, v) : swapAll(v, kind);
            if (onMarket && (/^radial-gradient/.test(v) || (p === "background-color" && /::?(?:before|after)/.test(sel)))) w = marketGreen(w);
            if (w !== v) todo.push([p, w, st.getPropertyPriority(p)]);
        }
        for (const p of SHORT) {
            const v = st.getPropertyValue(p);
            if (!v || v.indexOf("var(") < 0 || !/rgb|#/.test(v) || /url\(/.test(v)) continue;
            const w = swapAll(v, p === "background" ? "back" : "box");
            if (w !== v) todo.push([p, w, st.getPropertyPriority(p)]);
        }
        return todo;
    }
    let changed = 0;
    function inPlace(rules) {
        for (const r of rules) {
            if (r.style) {
                const todo = changes(r.style, r.selectorText || "");
                for (const t of todo) r.style.setProperty(t[0], t[1], t[2]);
                changed += todo.length;
            }
            if (r.cssRules && r.cssRules.length) inPlace(r.cssRules);
        }
    }
    function written(rules) {
        let out = "";
        for (const r of rules) {
            if (r.selectorText && r.style) {
                const todo = changes(r.style, r.selectorText);
                if (todo.length) out += r.selectorText + "{" + todo.map((t) => t[0] + ":" + t[1] + (t[2] ? "!important" : "")).join(";") + "}\n";
                changed += todo.length;
            } else if (r.cssRules && r.conditionText && (r instanceof CSSMediaRule || r instanceof CSSSupportsRule)) {
                const inner = written(r.cssRules);
                if (inner) out += (r instanceof CSSMediaRule ? "@media " : "@supports ") + r.conditionText + "{" + inner + "}\n";
            }
        }
        return out;
    }
    function fromHere(s) {
        let u;
        try { u = new URL(s.href); } catch (e) { return; }
        const node = s.ownerNode;
        if (!node || !node.after || !/\.steamstatic\.com$/.test(u.hostname) || !u.pathname.startsWith("/public/") || /motiva_sans/.test(u.pathname)) return;
        fetch(location.origin + u.pathname + u.search, { credentials: "omit", signal: AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined })
            .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
            .then((text) => {
                const sheet = new CSSStyleSheet();
                sheet.replaceSync(text);
                const css = written(sheet.cssRules);
                if (!css || !node.isConnected) return;
                const st = document.createElement("style");
                st.className = "sd-site-colors";
                if (node.media) st.media = node.media;
                st.textContent = css;
                node.after(st);
            })
            .catch(() => {});
    }
    const seen = new WeakSet();
    function sweep() {
        for (const s of document.styleSheets) {
            if (seen.has(s) || (s.ownerNode && s.ownerNode.className === "sd-site-colors") || /\/themes\/BAHADEX\//.test(s.href || "")) continue;
            let rules;
            try { rules = s.cssRules; } catch (e) { seen.add(s); fromHere(s); continue; }
            if (!rules || (!rules.length && s.ownerNode && s.ownerNode.localName === "style")) continue;
            seen.add(s);
            inPlace(rules);
        }
    }
    let due = false;
    function soon() { if (!due) { due = true; queueMicrotask(() => { due = false; sweep(); }); } }

    sweep();
    window.__sdSiteColorsInfo = () => changed;
    new MutationObserver((list) => {
        for (const m of list) for (const n of m.addedNodes) {
            if (n.localName === "style") soon();
            else if (n.localName === "link" && /stylesheet/i.test(n.rel)) { n.addEventListener("load", soon, { once: true }); soon(); }
        }
    }).observe(document, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", soon, { once: true });
    window.addEventListener("load", soon, { once: true });
})();
