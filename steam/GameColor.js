/* Setting "Game Colors": finds the main colour of a game's cover for its library page. */
(function () {
    "use strict";
    if (window.__sdGameColor) return;

    const KEY = "sd-game-color-v1", MAX = 600, W = 48, H = 64, ENOUGH = 90;
    let map = null, saveT = 0;
    const busy = new Set();

    function all() {
        if (map) return map;
        map = new Map();
        try { JSON.parse(localStorage.getItem(KEY) || "[]").forEach((x) => map.set(x[0], x[1])); } catch (e) { map = new Map(); }
        return map;
    }
    function keep(id, v) {
        const m = all();
        m.delete(id);
        m.set(id, v);
        while (m.size > MAX) m.delete(m.keys().next().value);
        clearTimeout(saveT);
        saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(Array.from(m))); } catch (e) {} }, 1500);
    }

    const LIN = Float64Array.from({ length: 256 }, (_, i) => { const x = i / 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    /* The strongest hue in the picture, or null when it is black, white and grey. Works in OKLab. */
    function find(d) {
        const bins = Array.from({ length: 36 }, () => [0, 0, 0, 0]);
        let n = 0;
        for (let i = 0; i < d.length; i += 4) {
            const r = LIN[d[i]], g = LIN[d[i + 1]], b = LIN[d[i + 2]];
            const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
            const L = 0.2105 * l + 0.7936 * m - 0.0041 * s, A = 1.978 * l - 2.4286 * m + 0.4506 * s, B = 0.0259 * l + 0.7828 * m - 0.8087 * s;
            const C = Math.hypot(A, B);
            if (L < 0.25 || L > 0.95 || C < 0.035) continue;
            const w = C * C * (1 - Math.abs(L - 0.65)), x = bins[Math.floor(((Math.atan2(B, A) * 180 / Math.PI + 360) % 360) / 10) % 36];
            x[0] += w; x[1] += w * A; x[2] += w * B; x[3] += w * L;
            n++;
        }
        if (n < ENOUGH) return null;
        let top = -1, at = 0;
        bins.forEach((x, i) => { const v = x[0] + 0.6 * (bins[(i + 1) % 36][0] + bins[(i + 35) % 36][0]); if (v > top) { top = v; at = i; } });
        const x = bins[at];
        if (!x[0]) return null;
        const C = Math.min(0.16, Math.max(0.09, Math.hypot(x[1], x[2]) / x[0] * 1.15));
        return [+Math.min(0.76, Math.max(0.55, x[3] / x[0])).toFixed(3), +C.toFixed(3), Math.round((Math.atan2(x[2], x[1]) * 180 / Math.PI + 360) % 360)];
    }
    /* White text where it reads well (4.5:1), dark text on lighter colours. */
    function ink(c) {
        const h = c[2] * Math.PI / 180, A = c[1] * Math.cos(h), B = c[1] * Math.sin(h);
        const l = (c[0] + 0.3963 * A + 0.2158 * B) ** 3, m = (c[0] - 0.1056 * A - 0.0639 * B) ** 3, s = (c[0] - 0.0894 * A - 1.2915 * B) ** 3;
        const lit = (x) => Math.min(1, Math.max(0, x));
        const Y = 0.2126 * lit(4.0767 * l - 3.3077 * m + 0.231 * s) + 0.7152 * lit(-1.2685 * l + 2.6098 * m - 0.3413 * s) + 0.0722 * lit(-0.0042 * l - 0.7034 * m + 1.7076 * s);
        return 1.05 / (Y + 0.05) >= 4.5 ? "#ffffff" : "#101014";
    }
    async function read(img) {
        const px = (bm) => { const c = new OffscreenCanvas(W, H).getContext("2d", { willReadFrequently: true }); c.drawImage(bm, 0, 0); return c.getImageData(0, 0, W, H).data; };
        const size = { resizeWidth: W, resizeHeight: H };
        try { return px(await createImageBitmap(img, size)); } catch (e) {}
        const r = await fetch(img.src, { signal: AbortSignal.timeout(8000) });
        if (!r.ok) throw new Error("cover " + r.status);
        return px(await createImageBitmap(await r.blob(), size));
    }

    function on() { return !!window.sdCssVar && window.sdCssVar("--sd-game-color") === "on" && window.sdCssVar("--sd-own-colors") !== "1"; }
    /* The bar that stays at the top while the page scrolls stands outside the page. */
    function paintBar(page) {
        const at = page.closest(".xOfwJtO8ewM-"), box = at && at.parentElement && at.parentElement.parentElement;
        const bar = box && box.querySelector(":scope > ._6Skb7ujdQCY-");
        if (!bar) return;
        const sig = page.getAttribute("data-sd-gc") || "";
        if ((bar.getAttribute("data-sd-gc-bar") || "") === sig) return;
        if (!sig) { bar.removeAttribute("data-sd-gc-bar"); return; }
        ["l", "c", "h", "on"].forEach((k) => bar.style.setProperty("--sd-gc-" + k, page.style.getPropertyValue("--sd-gc-" + k)));
        bar.setAttribute("data-sd-gc-bar", sig);
    }
    function paint(page, c) {
        tint(page, c);
        paintBar(page);
    }
    function tint(page, c) {
        const sig = c ? c.join(" ") : "";
        if ((page.getAttribute("data-sd-gc") || "") === sig) return;
        if (!c) { page.removeAttribute("data-sd-gc"); page.removeAttribute("data-sd-gc-gold"); return; }
        page.style.setProperty("--sd-gc-l", c[0]);
        page.style.setProperty("--sd-gc-c", c[1]);
        page.style.setProperty("--sd-gc-h", c[2]);
        page.style.setProperty("--sd-gc-on", ink(c));
        page.toggleAttribute("data-sd-gc-gold", c[2] >= 65 && c[2] <= 105);
        page.setAttribute("data-sd-gc", sig);
    }
    /* Called by the game page whenever it is drawn; does nothing when the colour is already there. */
    function sync(page, id, img, loaded) {
        if (!page) return;
        if (!on()) { paint(page, null); return; }
        const had = all().get(id);
        paint(page, had ? had[1] : null);
        page.setAttribute("data-sd-gc-app", id);
        if (!img || !loaded || (had && had[0] === img.src)) return;
        const src = img.src, k = id + "|" + src;
        if (busy.has(k)) return;
        busy.add(k);
        read(img).then((d) => {
            const c = find(d);
            keep(id, [src, c]);
            if (page.getAttribute("data-sd-gc-app") === String(id) && on()) paint(page, c);
            busy.delete(k);
        }, () => { setTimeout(() => busy.delete(k), 60000); });
    }
    window.__sdGameColor = { sync: sync, find: find };
})();
