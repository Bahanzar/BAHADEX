/* Scores out of 10, shared by the store, the library and Friend Activity. */
(function () {
    "use strict";
    if (window.sdRating) return;
    const TOP = (() => { try { return window.opener && window.opener.LocalizationManager ? window.opener : null; } catch (e) { return null; } })();
    const TR = /^tr/i.test((TOP && (TOP.LocalizationManager.m_rgLocalesToUse || [])[0]) || document.documentElement.lang || navigator.language || "");
    const mill = () => [window.Millennium, TOP && TOP.Millennium].find((m) => m && typeof m.callServerMethod === "function");
    const LS = "sd-rating-face";
    let kind = "plain";
    try { if (localStorage.getItem(LS) === "cat") kind = "cat"; } catch (e) {}

    const STEPS = [0, 30, 40, 50, 60, 70, 75, 80, 85, 90];
    const level = (v) => STEPS.filter((t) => Math.round(v) >= t).length || 1;
    const num = (v) => { const s = (v / 10).toFixed(1); return TR ? s.replace(".", ",") : s; };
    const SCALE = [
        ["r", "#7F858D #fd5a57 #fc694c #ff8c52 #feb353 #fecf16 #e2db30 #c3d83a #9ed44a #78cd58 #3cf26a"],
        ["i", "#9298a0 #ff6a65 #ff7658 #ff8c52 #feb353 #fecf16 #e2db30 #c3d83a #9ed44a #78cd58 #3cf26a"],
    ], LIGHT = [
        ["r", "#8b9098 #e23439 #e14c2f #e36a23 #d48807 #be9a11 #a39d09 #8a9a08 #6c9a0a #45961f #06a141"],
        ["i", "#565b63 #af011b #a82203 #963e01 #805005 #6d5700 #5d5a06 #535d04 #436200 #286703 #046928"],
    ];
    const vars = (set) => set.map(([k, c]) => c.split(" ").map((x, i) => "--sd-" + k + i + ":" + x).join(";")).join(";");
    const css = document.createElement("style");
    css.id = "sd-rating-scale";
    css.textContent = ":root{" + vars(SCALE) + "}@container style(--sd-light: 1){body{" + vars(LIGHT) + "}}";
    (document.head || document.documentElement).append(css);
    const color = (l) => "var(--sd-r" + l + ")";
    const ink = (l) => "var(--sd-i" + l + ")";
    const few = (n) => n > 0 && n < 10;
    const steam = (pct, n) => (pct > 0 && n > 0 ? pct - (pct - 50) * Math.pow(2, -Math.log10(n + 1)) : 0);

    const ln = (d, w) => '<path d="' + d + '"' + (w ? ' stroke-width="' + w + '"' : "") + "/>";
    const fill = (d) => '<path d="' + d + '" fill="currentColor" stroke="none"/>';
    const eyes = (y, r, dx) => [256 - (dx || 67), 256 + (dx || 67)].map((cx) => '<circle cx="' + cx + '" cy="' + y + '" r="' + r + '" fill="currentColor" stroke="none"/>').join("");
    const HEAD = "M256 184C280 184 297 186 312 189C334 168 363 148 382 139C391 135 399 140 401 151C407 180 409 220 409 259C412 286 413 313 403 337C383 374 329 397 256 397C183 397 129 374 109 337C99 313 100 286 103 259C104 220 105 180 111 151C113 140 121 135 130 139C149 148 178 168 200 189C215 186 232 184 256 184Z";
    const EARS = "M130 168L128 233L176 200ZM382 168L384 233L336 200Z";
    const NOSE = fill("M243 296Q256 293 269 296Q263 312 256 313Q249 312 243 296Z");
    const WHISKERS = ln("M123 301H62M129 325L69 336M389 301H450M383 325L443 336", 8.3);
    const star = (x, y, r) => "M" + x + " " + (y - r) + "l" + r / 5 + " " + r * 0.8 + "l" + r * 0.8 + " " + r / 5 + "l" + -r * 0.8 + " " + r / 5 + "l" + -r / 5 + " " + r * 0.8 + "l" + -r / 5 + " " + -r * 0.8 + "l" + -r * 0.8 + " " + -r / 5 + "l" + r * 0.8 + " " + -r / 5 + "Z";
    const GLAD = "M160 279Q189 247 217 279M295 279Q323 247 352 279", glad = ln("M150 280Q182 236 214 280M298 280Q330 236 362 280");
    const CAT = [
        [ln("M160 270Q189 296 217 270M295 270Q323 296 352 270M227 323Q256 347 285 323") + ln("M417 169H437L417 191H437", 6) + ln("M431 120H460L431 152H460", 7.1) + ln("M457 68H493L457 108H493", 8.3),
            ln("M150 268Q182 304 214 268M298 268Q330 304 362 268M236 336H276")],
        [ln("M172 233L220 257M340 233L292 257M230 345L256 327L282 345") + eyes(276, 18) + ln("M356 233Q366 233 366 223M375 223Q375 233 385 233M385 243Q375 243 375 253M366 253Q366 243 356 243", 5.6),
            ln("M148 226L214 258M364 226L298 258M214 352L256 322L298 352") + eyes(290, 25, 70), "M130 168L128 233L176 200ZM380 168L382 212L343 192Z"],
        [ln("M172 235L218 253M340 235L294 253M227 340Q256 318 285 340") + eyes(276, 18), ln("M150 232L212 254M362 232L300 254M212 350Q256 312 300 350") + eyes(288, 25, 70)],
        [ln("M164 246Q188 240 206 230M348 246Q324 240 306 230M228 339Q256 319 284 339") + eyes(276, 18), ln("M146 252L206 230M366 252L306 230M214 348Q256 316 298 348") + eyes(286, 25, 70)],
        [ln("M166 245Q189 239 206 230M346 245Q323 239 306 230M226 334Q241 343 256 334Q271 325 286 334") + eyes(276, 18) + ln("M374 253C374 253 361 273 361 282C361 291 367 297 374 297C382 297 388 291 388 282C388 273 374 253 374 253Z", 7.1),
            ln("M210 342Q233 358 256 342Q279 326 302 342") + eyes(272, 27, 70)],
        [ln("M231 333H281") + eyes(275, 18.2), ln("M212 340H300") + eyes(270, 27, 70)],
        [ln("M230 326Q256 341 282 326") + eyes(274, 18.2), ln("M214 330Q256 350 298 330") + eyes(266, 27, 70)],
        [ln("M227 324Q256 346 285 324") + eyes(274, 18.2), ln("M210 324Q256 362 302 324") + eyes(264, 27, 70)],
        [ln("M225 322Q256 350 287 322") + eyes(274, 18.2), ln("M204 318Q256 378 308 318") + eyes(262, 27, 70)],
        [ln(GLAD + "M226 322Q256 349 286 322"), glad + ln("M210 324Q256 366 302 324")],
        [ln(GLAD + "M225 322Q256 351 287 322") + ln("M148 315L156 300M163 315L171 300M179 315L187 300M325 315L333 300M341 315L349 300M356 315L364 300", 5.6) + fill(star(72, 236, 17.7) + star(440, 236, 17.7) + star(91, 368, 15.4) + star(421, 368, 15.4)),
            glad + '<path d="M204 314H308Q304 366 256 366T204 314Z" fill="currentColor" stroke-width="14"/>'],
    ];
    function cat(l, small) {
        const [look, tiny, ears] = CAT[l];
        return '<svg class="sd-face is-cat" viewBox="' + (small ? "82 94 348 348" : "52 62 408 344") + '" fill="none" stroke="currentColor" stroke-width="' + (small ? 28 : 9.4) +
            '" stroke-linecap="round" stroke-linejoin="round" style="overflow:visible;color:' + color(l) + '" aria-hidden="true">' + ln(HEAD) + (small ? tiny : ln(ears || EARS, 8) + WHISKERS + NOSE + look) + "</svg>";
    }
    function face(l, off, small) {
        return kind === "cat" ? cat(off ? 0 : l, small) : "";
    }
    const inkOf = (v, off) => ink(off || !(v > 0) ? 0 : level(v));
    function ring(v, off) {
        if (kind === "cat") return "";
        const R = 17, all = 2 * Math.PI * R, full = Math.max(0, Math.min(100, v)) / 100 * all;
        const c = (more) => '<circle cx="20" cy="20" r="' + R + '" fill="none" stroke-width="2.6" ' + more + "/>";
        return '<svg class="sd-face is-ring" viewBox="0 0 40 40" role="img" aria-label="' + num(v) + '">' + c('stroke="currentColor" stroke-opacity="0.13"') +
            c('stroke-linecap="round" transform="rotate(-90 20 20)" stroke-dasharray="' + full.toFixed(1) + " " + all.toFixed(1) + '" style="stroke:' + inkOf(v, off) + '"') +
            '<text x="20" y="24.6" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">' + num(v) + "</text></svg>";
    }
    const mark = (v, off) => (kind === "cat" ? cat(off ? 0 : level(v), true) + num(v) : '<span class="sd-ten" style="color:' + inkOf(v, off) + '">' + num(v) + "</span>");
    function paint(el, v, off) { if (kind !== "cat") el.style.color = inkOf(v, off); return el; }

    const tint = (l, off) => color(off ? 0 : l);

    const board = (rows) => {
        const root = document.createElement("div"), pane = document.createElement("div"), list = document.createElement("div");
        root.className = "sd-rb"; pane.className = "sd-rb-cat"; list.className = "sd-rb-rows";
        pane.setAttribute("aria-hidden", "true");
        const span = (cls, text) => { const e = document.createElement("span"); e.className = cls; e.textContent = text; return e; };
        const els = rows.map((x) => {
            const none = !(x.v > 0), off = none || !!x.off, l = none ? 1 : level(x.v);
            const r = document.createElement(x.url ? "a" : "div");
            r.className = "sd-rb-row is-" + x.kind + (none ? " is-none" : "") + (off ? " is-off" : "");
            r.style.setProperty("--fc", tint(l, off));
            r.style.setProperty("--fi", ink(off ? 0 : l));
            if (x.url) r.href = x.url;
            if (x.tip) r.title = x.tip;
            const logo = span("sd-rb-logo", ""), text = span("sd-rb-text", "");
            logo.innerHTML = x.logo;
            logo.setAttribute("aria-hidden", "true");
            text.append(span("sd-rb-name", x.name), span("sd-rb-sub", x.sub));
            r.append(logo, text, span("sd-rb-num", none ? "–" : num(x.v)));
            return r;
        });
        const first = Math.max(0, rows.findIndex((x) => x.v > 0));
        let on = -1;
        const pick = (i) => {
            if (i === on) return;
            on = i;
            const x = rows[i], none = !(x.v > 0), off = none || !!x.off, l = none ? 1 : level(x.v);
            els.forEach((r, k) => r.classList.toggle("is-on", k === i));
            pane.style.setProperty("--fc", tint(l, off));
            pane.innerHTML = cat(off ? 0 : l, false);
            pane.append(span("sd-rb-say", x.say || x.sub));
        };
        els.forEach((r, i) => {
            r.addEventListener("pointerenter", () => pick(i));
            r.addEventListener("focus", () => pick(i));
            r.addEventListener("blur", () => pick(first));
        });
        root.addEventListener("pointerleave", () => pick(first));
        list.append(...els);
        root.append(pane, list);
        pick(first);
        return root;
    };
    css.textContent += `
.sd-rb { --rb-t: var(--sm-text, var(--bx-text, #fff)); --rb-m: var(--sm-muted, var(--bx-text-2, #a5a5a5)); position: relative; display: grid; grid-template: minmax(0, 1fr) / minmax(92px, 38%) minmax(0, 1fr); box-sizing: border-box; width: 100%; height: 184px; overflow: hidden; border-radius: 10px; text-align: left; }
.sd-rb::after { content: ""; position: absolute; inset: 0; border: 1px solid color-mix(in srgb, var(--rb-t) 8%, transparent); border-radius: inherit; pointer-events: none; }
.sd-rb-cat { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; min-width: 0; padding: 0 8px; box-sizing: border-box; color: var(--rb-m); background: color-mix(in srgb, var(--fc) 7%, transparent); border-right: 1px solid color-mix(in srgb, var(--rb-t) 8%, transparent); transition: background-color 0.2s ease; }
.sd-rb-cat > .sd-face.sd-face { position: static; flex: none; width: min(124px, 86%); height: auto; aspect-ratio: 408 / 344; margin: -20px 0 0; animation: sd-rb-in 0.2s ease-out; }
.sd-rb-say { max-width: 100%; font-size: 12px; font-weight: 400; line-height: 1.3; text-align: center; text-wrap: balance; }
@keyframes sd-rb-in { from { opacity: 0; transform: scale(0.94); } }
.sd-rb-rows { display: grid; grid-auto-rows: minmax(0, 1fr); gap: 6px; min-width: 0; padding: 8px; box-sizing: border-box; }
.sd-rb .sd-rb-row { position: relative; display: flex; align-items: center; gap: 11px; min-width: 0; padding: 0 13px 0 14px; box-sizing: border-box; overflow: hidden; border-radius: 6px; color: var(--rb-t) !important; text-decoration: none !important; background: color-mix(in srgb, var(--rb-t) 3%, transparent); transition: background-color 0.16s ease; }
.sd-rb .sd-rb-row:is(a, [role="link"]) { cursor: pointer; }
.sd-rb .sd-rb-row.is-on { background: color-mix(in srgb, var(--rb-t) 9%, transparent); }
.sd-rb-row::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--fc); opacity: 0; transition: opacity 0.16s ease; }
.sd-rb-row.is-on::before { opacity: 1; }
.sd-rb .sd-rb-row:focus-visible { outline: 2px solid var(--sd-focus, var(--accent, var(--sm-ac, #785589))); outline-offset: -2px; }
.sd-rb-logo { flex: none; width: 24px; height: 24px; color: var(--rb-t); }
.sd-rb-logo > * { display: block; width: 100%; height: 100%; }
.is-opencritic > .sd-rb-logo { color: #fc430a; }
.is-metacritic > .sd-rb-logo { color: #ffcc34; }
.sd-rb-text { flex: 1 1 0; min-width: 0; }
.sd-rb-text > span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sd-rb-name { font-size: 14px; font-weight: 500; line-height: 1.3; }
.sd-rb-sub { font-size: 11.5px; line-height: 1.3; color: var(--rb-m); font-variant-numeric: tabular-nums; }
.sd-rb-num { flex: none; font-size: 25px; font-weight: 700; line-height: 1; letter-spacing: -0.01em; color: var(--fi); font-variant-numeric: tabular-nums; }
.is-none > .sd-rb-num { color: var(--rb-m); }
@container style(--sd-light: 1) { .is-metacritic > .sd-rb-logo { color: #b98900; } }`;

    /* On web pages WebTheme.js asks for all scripts of the page; the Steam window has no such page to share with */
    async function sync(e) {
        try {
            const web = /^http/.test(location.protocol) && !TOP;
            for (let i = 0; i < 80 && !(web ? window.sdConfig : mill()); i++) await new Promise((r) => setTimeout(r, 50));
            const raw = web ? await window.sdConfig(!!e) : await mill().callServerMethod("core", "Core_GetBackendConfig");
            const cfg = typeof raw === "string" ? JSON.parse(raw) : raw;
            const c = cfg && cfg.themes && cfg.themes.conditions && cfg.themes.conditions.BAHADEX;
            if (!c) return;
            use(c.Secret);
        } catch (e) {}
    }
    function use(value) {
        const k = value === "On" ? "cat" : "plain";
        if (k === kind) return;
        kind = k;
        try { localStorage.setItem(LS, k); } catch (e) {}
        document.dispatchEvent(new CustomEvent("sd-rating-face"));
    }
    window.sdRating = { steam, few, level, face, ring, mark, paint, tint, color, ink, num, board, kind: () => kind };
    document.dispatchEvent(new CustomEvent("sd-rating"));
    sync();
    window.addEventListener("focus", sync);
    document.addEventListener("sd-setting", (e) => { if (e.detail && e.detail.name === "Secret") use(e.detail.value); });
})();
