/* Steam's loading spinner in the accent colour. */
(function () {
    "use strict";
    if (window.__sdAccentSpinner) return;
    window.__sdAccentSpinner = true;

    const BLUE = [26 / 255, 152 / 255, 245 / 255];
    const root = document.documentElement;
    let last = "";

    function rgb(s) {
        const p = document.createElement("span");
        p.style.color = s;
        p.style.display = "none";
        (document.body || root).appendChild(p);
        const c = getComputedStyle(p).color;
        p.remove();
        const m = c.match(/[\d.]+/g);
        if (!m || m.length < 3) return null;
        if (/^color\(srgb/.test(c)) return [+m[0], +m[1], +m[2]];
        return [m[0] / 255, m[1] / 255, m[2] / 255];
    }

    function matrix(accent, white) {
        const u = [1, 1, 1], b = BLUE;
        const dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
        const uu = dot(u, u), ub = dot(u, b), bb = dot(b, b), det = uu * bb - ub * ub;
        const rows = [];
        for (let i = 0; i < 3; i++) {
            const ru = white[i] - 1;
            const rb = accent[i] - b[i];
            const al = (ru * bb - rb * ub) / det, be = (rb * uu - ru * ub) / det;
            const row = [0, 1, 2].map((j) => (i === j ? 1 : 0) + al * u[j] + be * b[j]);
            rows.push(row.map((v) => v.toFixed(4)).join(" ") + " 0 0");
        }
        rows.push("0 0 0 1 0");
        return rows.join("  ");
    }

    function update() {
        const cs = getComputedStyle(root);
        const a = cs.getPropertyValue("--accent").trim() || "#785589";
        const w = cs.getPropertyValue("--bx-text").trim() || "#ffffff";
        const key = a + "|" + w;
        if (key === last || !document.body) return;
        const accent = rgb(a), white = rgb(w);
        if (!accent || !white) return;
        last = key;
        let svg = document.getElementById("sd-accent-spin-defs");
        if (!svg) {
            svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.id = "sd-accent-spin-defs";
            svg.setAttribute("width", "0");
            svg.setAttribute("height", "0");
            svg.setAttribute("aria-hidden", "true");
            svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
            svg.innerHTML = '<filter id="sd-accent-spin" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=""/></filter>';
            document.body.appendChild(svg);
        }
        svg.querySelector("feColorMatrix").setAttribute("values", matrix(accent, white));
        root.style.setProperty("--sd-spin-filter", "url(#sd-accent-spin)");
    }

    function start() {
        update();
        /* --accent can arrive after this script */
        let n = 0;
        const fast = setInterval(() => { update(); if (++n >= 10) clearInterval(fast); }, 500);
        if (document.head) {
            let mt = 0;
            const sheet = (n) => n.nodeName === "STYLE" || n.nodeName === "LINK";
            new MutationObserver((ms) => {
                if (!ms.some((m) => m.type === "attributes" || sheet(m.target) ||
                    Array.prototype.some.call(m.addedNodes, sheet) || Array.prototype.some.call(m.removedNodes, sheet))) return;
                if (mt) return;
                mt = setTimeout(() => { mt = 0; update(); }, 120);
            }).observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
        }
        document.addEventListener("visibilitychange", () => { if (!document.hidden) update(); });
    }
    if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
