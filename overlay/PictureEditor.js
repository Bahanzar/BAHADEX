/* The Notes window's picture editor: crop, turn and mark screenshots, or set them side by side. */
(function () {
    "use strict";
    if (window.__sdPictureEditor) return;

    const root = document.documentElement;
    const TR = /^tr/i.test(root.lang || navigator.language || "");
    const T = TR
        ? { name: "Ekran görüntülerini düzenle", crop: "Kırp", turn: "Çevir", circle: "Daire", arrow: "Ok", pen: "Çiz", undo: "Geri al", colors: "Renk", yellow: "Sarı", red: "Kırmızı", white: "Beyaz", del: "Sil", each: "Alt alta", row: "Yan yana", cancel: "Vazgeç", add: "Nota ekle", again: "Resmi düzenle", save: "Kaydet", saving: "Kaydediliyor…", pic: (n) => n + ". resim", one: "Yan yana dizmek için iki ya da daha çok resim seç.", back: "Düzenlemek için bir resme tıkla.", busy: (i, n) => i + " / " + n + " ekleniyor…", fail: "Eklenemedi. Biraz sonra yeniden dene.", load: "Resim açılamadı." }
        : { name: "Edit screenshots", crop: "Crop", turn: "Rotate", circle: "Circle", arrow: "Arrow", pen: "Draw", undo: "Undo", colors: "Color", yellow: "Yellow", red: "Red", white: "White", del: "Remove", each: "One by one", row: "Side by side", cancel: "Cancel", add: "Add to note", again: "Edit picture", save: "Save", saving: "Saving…", pic: (n) => "Picture " + n, one: "Pick two or more to set them side by side.", back: "Click a picture to edit it.", busy: (i, n) => "Adding " + i + " of " + n + "…", fail: "Could not be added. Try again in a moment.", load: "The picture could not be opened." };
    const ICON = {
        crop: "M7 3v14h14M3 7h14v14", turn: "M19 12a7 7 0 1 1-2.3-5.2M19.5 4v4h-4", circle: "M20.5 12c0 3.6-3.8 6.5-8.5 6.5S3.5 15.600 3.500 12 7.300 5.500 12 5.500s8.500 2.900 8.500 6.500Z", arrow: "M5 19 18 6M9.500 6H18v8.500", pen: "M5 19l1-4L16 5l3 3L9 18Z",
        undo: "M8 6 4 10l4 4M4 10h10a5 5 0 0 1 0 10h-3", bin: "M5 7h14M9.5 7V5h5v2M7 7l1 12h8l1-12", each: "M6 4h12v6.500H6ZM6 13.500h12V20H6Z", row: "M4 7h4.500v10H4ZM9.800 7h4.500v10H9.800ZM15.500 7H20v10h-4.500Z"
    };
    const COLORS = { yellow: "#ffd23e", red: "#ff4b3e", white: "#ffffff" };
    /* Longest side of a picture that goes into a note, and of the side-by-side one. */
    const SIDE = 1600, GAP = 8;

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    function svg(d) {
        const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
        s.setAttribute("viewBox", "0 0 24 24");
        s.setAttribute("aria-hidden", "true");
        p.setAttribute("d", d);
        s.append(p);
        return s;
    }
    function button(cls, icon, label, act, bare) {
        const b = el("button", cls);
        b.type = "button";
        if (icon) b.append(svg(ICON[icon]));
        if (label && !bare) b.append(el("span", "", label));
        if (label && icon) { b.title = label; b.setAttribute("aria-label", label); }
        b.addEventListener("click", (e) => { e.stopPropagation(); act(e); });
        return b;
    }
    async function bitmapOf(url) {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 10000);
        try {
            const r = await fetch(url, { signal: ctl.signal });
            if (!r.ok) throw new Error("screenshot " + r.status);
            return await createImageBitmap(await r.blob());
        } finally { clearTimeout(t); }
    }
    const jpeg = (c) => new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/jpeg", 0.88));

    /* p: { url, thumb, w, h, turn, crop, marks }; w, h, crop and marks in pixels of the turned screenshot. */
    const whole = (p) => ({ x: 0, y: 0, w: p.w, h: p.h });
    const isWhole = (p) => p.crop.w >= p.w - 1 && p.crop.h >= p.h - 1;
    const thick = (p) => Math.max(1.5, Math.max(p.crop.w, p.crop.h) * 0.012);
    const boxOf = (m) => {
        const xs = m.pts.map((a) => a[0]), ys = m.pts.map((a) => a[1]);
        return { x: Math.min(...xs), y: Math.min(...ys), r: Math.max(...xs), b: Math.max(...ys) };
    };
    function turned(p) {
        const H = p.h, f = (a) => [H - a[1], a[0]], c = p.crop;
        p.crop = { x: H - c.y - c.h, y: c.x, w: c.h, h: c.w };
        p.marks.forEach((m) => { m.pts = m.pts.map(f); });
        p.h = p.w;
        p.w = H;
        p.turn = (p.turn + 1) % 4;
    }
    function trace(x, m, lw) {
        const a = m.pts[0], b = m.pts[m.pts.length - 1];
        x.beginPath();
        if (m.kind === "circle") x.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(a[0] - b[0]) / 2, Math.abs(a[1] - b[1]) / 2, 0, 0, Math.PI * 2);
        else if (m.kind === "arrow") {
            const at = Math.atan2(b[1] - a[1], b[0] - a[0]), len = Math.min(lw * 5.5, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.6);
            x.moveTo(a[0], a[1]);
            x.lineTo(b[0], b[1]);
            x.moveTo(b[0] - len * Math.cos(at - 0.52), b[1] - len * Math.sin(at - 0.52));
            x.lineTo(b[0], b[1]);
            x.lineTo(b[0] - len * Math.cos(at + 0.52), b[1] - len * Math.sin(at + 0.52));
        } else {
            x.moveTo(a[0], a[1]);
            for (let i = 1; i < m.pts.length - 1; i++) x.quadraticCurveTo(m.pts[i][0], m.pts[i][1], (m.pts[i][0] + m.pts[i + 1][0]) / 2, (m.pts[i][1] + m.pts[i + 1][1]) / 2);
            x.lineTo(b[0], b[1]);
        }
    }
    /* Draws the part r of the picture, k times as large, with its corner at ox, oy. */
    function paint(x, bmp, p, r, k, ox, oy) {
        x.save();
        x.beginPath();
        x.rect(ox, oy, r.w * k, r.h * k);
        x.clip();
        x.translate(ox, oy);
        x.scale(k, k);
        x.translate(-r.x, -r.y);
        x.save();
        if (p.turn === 1) x.translate(p.w, 0); else if (p.turn === 2) x.translate(p.w, p.h); else if (p.turn === 3) x.translate(0, p.h);
        x.rotate((p.turn * Math.PI) / 2);
        x.imageSmoothingQuality = "high";
        x.drawImage(bmp, 0, 0);
        x.restore();
        const lw = thick(p);
        x.lineCap = x.lineJoin = "round";
        for (const m of p.marks) {
            trace(x, m, lw);
            x.strokeStyle = "rgba(0, 0, 0, 0.4)";
            x.lineWidth = lw * 1.6;
            x.stroke();
            x.strokeStyle = COLORS[m.color];
            x.lineWidth = lw;
            x.stroke();
        }
        x.restore();
    }
    function measure(p, bmp) {
        if (p.w) return;
        p.w = bmp.width;
        p.h = bmp.height;
        p.crop = whole(p);
    }
    const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

    async function single(p) {
        const bmp = await bitmapOf(p.url);
        try {
            measure(p, bmp);
            const k = Math.min(1, SIDE / Math.max(p.crop.w, p.crop.h)), c = canvas(p.crop.w * k, p.crop.h * k);
            paint(c.getContext("2d"), bmp, p, p.crop, k, 0, 0);
            return await jpeg(c);
        } finally { bmp.close(); }
    }
    /* Rows of pictures of the same height, nothing cut off. The split whose rows come closest to a wide strip wins. */
    function rowsOf(ratio) {
        const n = ratio.length, best = [0], from = [0], cost = (i, j) => { let s = 0; for (let a = i; a < j; a++) s += ratio[a]; return Math.log(s / 3.2) ** 2; };
        for (let j = 1; j <= n; j++) {
            best[j] = Infinity;
            for (let i = 0; i < j; i++) { const c = best[i] + cost(i, j); if (c < best[j]) { best[j] = c; from[j] = i; } }
        }
        const rows = [];
        for (let j = n; j > 0; j = from[j]) rows.unshift([from[j], j]);
        return rows;
    }
    function shade(name, fallback) {
        const e = el("i");
        e.style.color = "var(" + name + ", " + fallback + ")";
        document.body.append(e);
        const c = getComputedStyle(e).color;
        e.remove();
        return c;
    }
    /* parts: where each picture stands on the sheet, from 0 to 1. */
    async function together(pics, parts) {
        /* The sizes first: a picture nobody has opened yet has none. */
        for (const p of pics) if (!p.w) { const b = await bitmapOf(p.url); measure(p, b); b.close(); }
        const ratio = pics.map((p) => p.crop.w / p.crop.h), rows = rowsOf(ratio), sum = (i, j) => ratio.slice(i, j).reduce((a, b) => a + b, 0);
        /* No wider than the sharpest picture can fill. */
        let W = 800;
        for (const [i, j] of rows) for (let a = i; a < j; a++) W = Math.max(W, (pics[a].crop.w * sum(i, j)) / ratio[a]);
        W = Math.min(SIDE, Math.round(W));
        const high = rows.map(([i, j]) => (W - GAP * (j - i - 1)) / sum(i, j)), c = canvas(W, high.reduce((a, b) => a + b, 0) + GAP * (rows.length - 1)), x = c.getContext("2d"), R = W * 0.021;
        x.fillStyle = "#111111";
        x.fillRect(0, 0, c.width, c.height);
        const disc = shade("--accent", "#785589"), ink = shade("--on-accent", "#fff");
        let y = 0;
        for (let q = 0; q < rows.length; q++) {
            let at = 0;
            for (let a = rows[q][0]; a < rows[q][1]; a++) {
                const p = pics[a], bmp = await bitmapOf(p.url);
                paint(x, bmp, p, p.crop, high[q] / p.crop.h, at, y);
                bmp.close();
                if (parts) parts.push([at / c.width, y / c.height, (at + high[q] * ratio[a]) / c.width, (y + high[q]) / c.height]);
                x.beginPath();
                x.arc(at + R * 1.5, y + R * 1.5, R, 0, Math.PI * 2);
                x.fillStyle = disc;
                x.fill();
                x.fillStyle = ink;
                x.font = "700 " + Math.round(R * 1.15) + "px Outfit, sans-serif";
                x.textAlign = "center";
                x.textBaseline = "middle";
                x.fillText(String(a + 1), at + R * 1.5, y + R * 1.56);
                at += high[q] * ratio[a] + GAP;
            }
            y += high[q] + GAP;
        }
        return c;
    }

    /* shots: [{ url, thumb }]; done(jobs, captions, tell) puts them into the note; again: already in the note. */
    function open(shots, done, closed, again) {
        const pics = shots.map((s) => ({ url: s.url, thumb: s.thumb, w: 0, h: 0, turn: 0, crop: null, marks: [] })), past = [];
        const host = document.querySelector(".PopupFullWindow") || document.body;
        let now = -1, bmp = null, tool = "crop", color = "red", sel = -1, side = false, sheet = null, busy = false, alive = true;
        /* What the stage shows: part r of the picture, k times as large, at x, y. */
        let view = null;

        const box = el("div", "sd-pe"), bar = el("div", "sd-pe-tools"), stage = el("div", "sd-pe-stage"), foot = el("div", "sd-pe-foot"), strip = el("div", "sd-pe-strip"), say = el("p");
        box.setAttribute("role", "dialog");
        box.setAttribute("aria-label", again ? T.again : T.name);
        box.tabIndex = -1;
        say.setAttribute("role", "status");
        const cv = el("canvas"), bin = button("sd-pe-bin", "bin", T.del, () => remove(), true);
        cv.setAttribute("role", "img");
        bin.hidden = true;
        const hold = el("div", "sd-pe-sheet");
        hold.hidden = true;
        stage.append(cv, bin, hold);

        const tools = {};
        for (const k of ["crop", "turn", "circle", "arrow", "pen"]) {
            tools[k] = button("sd-pe-tool", k, T[k], () => { if (k === "turn") turn(); else pick(k); });
            bar.append(tools[k]);
            if (k === "turn") bar.append(el("i"));
        }
        const inks = el("span", "sd-pe-inks");
        inks.setAttribute("role", "group");
        inks.setAttribute("aria-label", T.colors);
        for (const k of Object.keys(COLORS)) {
            const b = button("", "", "", () => {
                color = k;
                const p = pics[now], m = p && p.marks[sel];
                if (m && m.color !== k) { keep(); m.color = k; }
                show();
            });
            b.dataset.ink = k;
            b.title = T[k];
            b.setAttribute("aria-label", T[k]);
            b.style.background = COLORS[k];
            inks.append(b);
        }
        const undoB = button("sd-pe-tool sd-pe-undo", "undo", T.undo, () => undo(), true);
        bar.append(inks, undoB);

        const faces = pics.map((p, i) => {
            const b = button("sd-pe-pic", "", "", () => go(i)), c = canvas(168, 112), img = el("img");
            b.setAttribute("aria-label", T.pic(i + 1));
            img.alt = "";
            img.draggable = false;
            img.addEventListener("error", () => { if (img.src !== p.url) img.src = p.url; }, { once: true });
            img.src = p.thumb;
            b.append(img, el("i", "", i + 1));
            strip.append(b);
            return { b, c, img };
        });
        const layout = el("span", "sd-pe-layout"), ways = [["each", false], ["row", true]].map(([k, v]) => { const b = button("", k, T[k], () => { side = v; if (v) lay(); else { sheet = null; show(); } }); layout.append(b); return [b, v]; });
        const no = button("sd-pe-no", "", T.cancel, () => close(true)), yes = button("sd-pe-yes", "", again ? T.save : T.add, () => save());
        if (pics.length > 1) foot.append(strip);
        foot.append(say);
        if (pics.length > 1) foot.append(layout);
        foot.append(no, yes);
        box.append(bar, stage, foot);

        const state = (p) => JSON.stringify([p.w, p.h, p.turn, p.crop, p.marks]);
        const keep = (s) => { past.push([now, s || state(pics[now])]); if (past.length > 200) past.shift(); };
        async function undo() {
            if (busy || drag || !past.length) return;
            sheet = null;
            const [i, s] = past.pop(), p = pics[i];
            [p.w, p.h, p.turn, p.crop, p.marks] = JSON.parse(s);
            sel = -1;
            if (i !== now) await go(i); else show();
        }
        function pick(k) { tool = k; sel = -1; sheet = null; show(); }
        /* Shows all pictures side by side, the way they will go into the note. */
        async function lay() {
            const mine = sheet = { parts: [], c: null };
            sel = -1;
            show();
            try {
                const c = await together(pics, mine.parts);
                if (!alive || sheet !== mine) return;
                c.setAttribute("role", "img");
                c.setAttribute("aria-label", T.row);
                c.addEventListener("click", (e) => {
                    const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height, i = mine.parts.findIndex((a) => x >= a[0] && x <= a[2] && y >= a[1] && y <= a[3]);
                    if (i >= 0) go(i);
                });
                mine.c = c;
            } catch (e) {
                console.error("[BAHADEX PictureEditor]", e);
                if (alive && sheet === mine) { sheet = null; trouble = T.load; }
            }
            show();
        }
        function turn() {
            const p = pics[now];
            if (!bmp || busy) return;
            sheet = null;
            keep();
            turned(p);
            show();
        }
        function remove() {
            const p = pics[now];
            if (!p || !p.marks[sel]) return;
            keep();
            p.marks.splice(sel, 1);
            sel = -1;
            show();
        }

        async function go(i) {
            if (busy) return;
            sheet = null;
            trouble = "";
            if (i === now) { show(); return; }
            const last = bmp;
            now = i;
            sel = -1;
            bmp = null;
            if (last) last.close();
            show();
            try {
                const b = await bitmapOf(pics[i].url);
                if (!alive || now !== i || bmp) { b.close(); return; }
                bmp = b;
                measure(pics[i], b);
            } catch (e) {
                console.error("[BAHADEX PictureEditor]", e);
                if (alive && now === i) trouble = T.load;
            }
            show();
        }

        let trouble = "";
        const hint = () => { const s = trouble || (sheet ? T.back : pics.length < 2 && !again ? T.one : ""); if (say.textContent !== s) say.textContent = s; say.toggleAttribute("data-tip", !trouble); };
        let raf = 0;
        const show = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (alive) draw(); }); };
        function face(p) {
            const f = faces[now], c = f.c, k = Math.max(c.width / p.crop.w, c.height / p.crop.h);
            if (pics.length < 2) return;
            const x = c.getContext("2d");
            paint(x, bmp, p, p.crop, k, (c.width - p.crop.w * k) / 2, (c.height - p.crop.h * k) / 2);
            if (f.img.isConnected) f.img.replaceWith(c);
        }
        function draw() {
            const p = pics[now], ready = !!(bmp && p && p.w), w = stage.clientWidth, h = stage.clientHeight, d = window.devicePixelRatio || 1;
            for (const k of Object.keys(tools)) if (k !== "turn") tools[k].setAttribute("aria-pressed", String(!sheet && tool === k));
            inks.hidden = !!sheet || tool === "crop";
            hold.hidden = !sheet;
            cv.hidden = !!sheet;
            if (sheet && sheet.c && hold.firstChild !== sheet.c) hold.replaceChildren(sheet.c);
            if (!sheet) hold.replaceChildren();
            if (!busy) hint();
            for (const b of inks.children) b.setAttribute("aria-pressed", String(b.dataset.ink === ((p && p.marks[sel]) || { color }).color));
            undoB.disabled = busy || !past.length;
            yes.disabled = busy;
            faces.forEach((f, i) => f.b.setAttribute("aria-pressed", String(!sheet && i === now)));
            ways.forEach(([b, v]) => b.setAttribute("aria-pressed", String(side === v)));
            if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
            const x = cv.getContext("2d");
            x.setTransform(d, 0, 0, d, 0, 0);
            x.clearRect(0, 0, w, h);
            cv.setAttribute("aria-label", T.pic(now + 1));
            bin.hidden = true;
            view = null;
            if (sheet || !ready || !w || !h) return;
            const r = tool === "crop" ? whole(p) : p.crop, pad = 18, k = Math.min((w - pad * 2) / r.w, (h - pad * 2) / r.h, 4);
            view = { r, k, x: (w - r.w * k) / 2, y: (h - r.h * k) / 2 };
            paint(x, bmp, p, r, k, view.x, view.y);
            if (tool === "crop") {
                const c = p.crop, a = scr([c.x, c.y]), b = scr([c.x + c.w, c.y + c.h]);
                x.fillStyle = "rgba(0, 0, 0, 0.6)";
                x.beginPath();
                x.rect(view.x, view.y, r.w * k, r.h * k);
                x.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
                x.fill("evenodd");
                x.strokeStyle = "#fff";
                x.lineWidth = 2;
                x.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
                for (const px of [a[0], b[0]]) for (const py of [a[1], b[1]]) knob(x, px, py, 7);
            } else if (p.marks[sel]) {
                const m = p.marks[sel], q = boxOf(m), e = scr([q.r, q.y]);
                for (const g of grips(m)) knob(x, ...scr(g), 6);
                bin.hidden = !!drag;
                bin.style.left = Math.min(w - 36, Math.max(4, e[0] + 12)) + "px";
                bin.style.top = Math.min(h - 36, Math.max(4, e[1] - 34)) + "px";
            }
            if (!drag) face(p);
        }
        function knob(x, a, b, s) {
            x.beginPath();
            x.arc(a, b, s, 0, Math.PI * 2);
            x.fillStyle = "#fff";
            x.fill();
            x.strokeStyle = "rgba(0, 0, 0, 0.45)";
            x.lineWidth = 1;
            x.stroke();
        }
        const scr = (a) => [view.x + (a[0] - view.r.x) * view.k, view.y + (a[1] - view.r.y) * view.k];
        const pic = (a) => [Math.min(view.r.x + view.r.w, Math.max(view.r.x, view.r.x + (a[0] - view.x) / view.k)), Math.min(view.r.y + view.r.h, Math.max(view.r.y, view.r.y + (a[1] - view.y) / view.k))];
        const near = (a, b, d) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= d;
        /* Where a mark can be taken hold of: the ends of an arrow, the four corners around a circle. */
        function grips(m) {
            if (m.kind === "pen") return [];
            const [a, b] = m.pts;
            return m.kind === "arrow" ? [a, b] : [a, b, [a[0], b[1]], [b[0], a[1]]];
        }
        function lineOf(m) {
            if (m.kind !== "circle") return m.pts;
            const [a, b] = m.pts, out = [];
            for (let i = 0; i <= 40; i++) out.push([(a[0] + b[0]) / 2 + ((a[0] - b[0]) / 2) * Math.cos((i * Math.PI) / 20), (a[1] + b[1]) / 2 + ((a[1] - b[1]) / 2) * Math.sin((i * Math.PI) / 20)]);
            return out;
        }
        function touched(p, at) {
            const reach = Math.max(9, (thick(p) * view.k) / 2 + 6);
            for (let i = p.marks.length - 1; i >= 0; i--) {
                const l = lineOf(p.marks[i]).map(scr);
                for (let j = 1; j < l.length; j++) {
                    const [a, b] = [l[j - 1], l[j]], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((at[0] - a[0]) * dx + (at[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
                    if (near(at, [a[0] + t * dx, a[1] + t * dy], reach)) return i;
                }
            }
            return -1;
        }
        /* The side or corner of the frame under the pointer, "in" or "" for outside. */
        function edge(p, at) {
            const c = p.crop, a = scr([c.x, c.y]), b = scr([c.x + c.w, c.y + c.h]), d = 12;
            if (at[0] < a[0] - d || at[0] > b[0] + d || at[1] < a[1] - d || at[1] > b[1] + d) return "";
            const s = (Math.abs(at[1] - a[1]) <= d ? "n" : Math.abs(at[1] - b[1]) <= d ? "s" : "") + (Math.abs(at[0] - a[0]) <= d ? "w" : Math.abs(at[0] - b[0]) <= d ? "e" : "");
            return s || "in";
        }

        let drag = null;
        const spot = (e) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
        cv.addEventListener("pointerdown", (e) => {
            const p = pics[now];
            if (e.button || busy || !view || !p || drag) return;
            e.preventDefault();
            box.focus({ preventScroll: true });
            cv.setPointerCapture(e.pointerId);
            const at = spot(e), from = pic(at), was = state(p);
            drag = { at, from, was, moved: false };
            if (tool === "crop") {
                const how = edge(p, at);
                drag.how = !how || (how === "in" && isWhole(p)) ? "new" : how;
                drag.crop = Object.assign({}, p.crop);
                return;
            }
            const m = p.marks[sel], g = m ? grips(m).findIndex((x) => near(scr(x), at, 13)) : -1;
            if (g >= 0) { drag.how = "grip"; drag.grip = g; return; }
            const hit = tool === "pen" ? -1 : touched(p, at);
            if (hit >= 0) {
                sel = hit;
                drag.how = "move";
                drag.pts = p.marks[hit].pts;
                show();
                return;
            }
            drag.how = "draw";
            p.marks.push({ kind: tool, color, pts: [from, from.slice()] });
            sel = -1;
        });
        cv.addEventListener("pointermove", (e) => {
            const p = pics[now], at = spot(e);
            if (!view || !p) return;
            if (!drag) { cv.style.cursor = tool === "crop" ? { in: isWhole(p) ? "crosshair" : "move", "": "crosshair" }[edge(p, at)] || edge(p, at) + "-resize" : tool !== "pen" && touched(p, at) >= 0 ? "move" : "crosshair"; return; }
            if (!drag.moved && near(at, drag.at, 3)) return;
            drag.moved = true;
            const to = pic(at), f = drag.from, dx = to[0] - f[0], dy = to[1] - f[1];
            if (tool === "crop") {
                const c = drag.crop, least = Math.min(p.w, p.h, Math.max(16, 28 / view.k));
                let x = c.x, y = c.y, r = c.x + c.w, b = c.y + c.h;
                if (drag.how === "new") { x = Math.min(f[0], to[0]); r = Math.max(f[0], to[0]); y = Math.min(f[1], to[1]); b = Math.max(f[1], to[1]); }
                else if (drag.how === "in") { x = Math.max(0, Math.min(p.w - c.w, c.x + dx)); y = Math.max(0, Math.min(p.h - c.h, c.y + dy)); r = x + c.w; b = y + c.h; }
                else {
                    if (drag.how.includes("w")) x = Math.min(r - least, Math.max(0, x + dx));
                    if (drag.how.includes("e")) r = Math.max(x + least, Math.min(p.w, r + dx));
                    if (drag.how.includes("n")) y = Math.min(b - least, Math.max(0, y + dy));
                    if (drag.how.includes("s")) b = Math.max(y + least, Math.min(p.h, b + dy));
                }
                p.crop = { x, y, w: r - x, h: b - y };
            } else if (drag.how === "grip") {
                const m = p.marks[sel], [a, b] = m.pts;
                if (drag.grip === 0) m.pts = [to, b]; else if (drag.grip === 1) m.pts = [a, to]; else if (drag.grip === 2) m.pts = [[to[0], a[1]], [b[0], to[1]]]; else m.pts = [[a[0], to[1]], [to[0], b[1]]];
            } else if (drag.how === "move") p.marks[sel].pts = drag.pts.map((a) => [a[0] + dx, a[1] + dy]);
            else {
                const m = p.marks[p.marks.length - 1];
                if (m.kind !== "pen") m.pts = [f, to];
                else for (const c of e.getCoalescedEvents ? e.getCoalescedEvents() : [e]) { const q = pic(spot(c)); if (!near(q, m.pts[m.pts.length - 1], 2 / view.k)) m.pts.push(q); }
            }
            show();
        });
        function drop(gone) {
            const p = pics[now], d = drag;
            if (!d) return;
            drag = null;
            if (gone || !d.moved) {
                /* A click on an empty place only lets go of the mark that was chosen. */
                if (d.how === "draw" || d.moved) [p.w, p.h, p.turn, p.crop, p.marks] = JSON.parse(d.was);
            } else if (tool === "crop" && d.how === "new" && Math.min(p.crop.w, p.crop.h) * view.k < 28) p.crop = d.crop;
            else {
                keep(d.was);
                if (d.how === "draw" && tool !== "pen") sel = p.marks.length - 1;
            }
            show();
        }
        cv.addEventListener("pointerup", () => drop(false));
        cv.addEventListener("pointercancel", () => drop(true));
        cv.addEventListener("dragstart", (e) => e.preventDefault());

        box.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Escape") {
                e.preventDefault();
                if (drag) drop(true); else if (sel >= 0) { sel = -1; show(); } else if (!past.length) close(true);
            } else if ((e.key === "Delete" || e.key === "Backspace") && sel >= 0) { e.preventDefault(); remove(); }
            else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
        });

        async function save() {
            if (busy || drag) return;
            if (again && !past.length) { close(true); return; }
            busy = true;
            trouble = "";
            sel = -1;
            box.classList.add("is-busy");
            show();
            try {
                const many = pics.length > 1;
                say.removeAttribute("data-tip");
                await done(side && many ? [async () => jpeg(await together(pics))] : pics.map((p) => () => single(p)), side && many ? pics.length : 0, (i, n) => { say.textContent = again ? T.saving : T.busy(i, n); });
                close(false);
            } catch (e) {
                console.error("[BAHADEX PictureEditor]", e);
                busy = false;
                box.classList.remove("is-busy");
                trouble = T.fail;
                show();
            }
        }
        const ro = new ResizeObserver(() => show());
        function close(back) {
            if (!alive || (busy && back)) return;
            alive = false;
            ro.disconnect();
            if (bmp) bmp.close();
            bmp = null;
            box.remove();
            root.classList.remove("sd-editing");
            closed(back);
        }

        root.classList.add("sd-editing");
        host.append(box);
        ro.observe(stage);
        box.focus({ preventScroll: true });
        go(0);
        return { close: () => close(true) };
    }

    window.__sdPictureEditor = { open };
})();
