/* 3D hover for library covers. */
(function () {
    if (window.__sdCapsuleTilt) return;
    window.__sdCapsuleTilt = true;
    const CAPSULE = ".WYgDg9NyCcMIVuMyZ_NBC";
    const SKIP =
        "._3J3TT6n8aRkFb-N931OMLl, ._6vZ6meNc3IOx5f_OdA1Ey, ._3VOR2AeYATx3qSE0I-Pm-5, .sd-gpm-cover";
    const ACTIVE = "sd-lib-tilt-active";
    const ZOOMING = "sd-lib-tilt-zooming";
    const EXITING = "sd-lib-tilt-exiting";
    const STYLES = {
        box: { scale: 1.18, maxX: 25, maxY: 10, box: true, persp: 900 },
        zoom: { scale: 1.14, maxX: 0, maxY: 0, box: false, persp: 900 },
    };
    const SMALL = {};
    function small(st) {
        const k = st === STYLES.zoom ? "zoom" : "box";
        return SMALL[k] || (SMALL[k] = Object.assign({}, st, { scale: 1.1 }));
    }
    const sdVars = new Map(), sdVarsT0 = Date.now();
    function sdVar(name) {
        if (typeof window.sdCssVar === "function") return String(window.sdCssVar(name) || "").trim();
        const now = Date.now(), e = sdVars.get(name);
        if (e && now - e.t < (now - sdVarsT0 < 15000 ? 1500 : 5000)) return e.v;
        let v = e ? e.v : "";
        try { v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); } catch (x) {}
        sdVars.set(name, { v: v, t: now });
        return v;
    }
    function styleNow(card) {
        const v = sdVar("--sd-cover-hover");
        if (v === "off") return null;
        const own = card && card.getAttribute && card.getAttribute("data-sd-cover-hover");
        if (own && STYLES[own]) return STYLES[own];
        const st = STYLES[v] || STYLES.box;
        return card && card.closest && card.closest(".sd-cs") ? small(st) : st;
    }
    let ST = STYLES.box;
    const ZOOM_MS = 340;
    const EXIT_MS = 320;
    const TURN_MS = 140;
    const DEPTH = 0.12;

    let activeCard = null;
    let zoomTimer = null;
    const tracked = new Set();
    const MAX_TRACKED = 4;

    function clamp(v, lo, hi) {
        return Math.max(lo, Math.min(hi, v));
    }

    function remap(v, a0, a1, b0, b1) {
        return b0 + ((clamp(v, a0, a1) - a0) * (b1 - b0)) / (a1 - a0);
    }

    function cardFromEvent(e) {
        const t = e.target;
        if (!t || !t.closest) return null;
        const card = t.closest(CAPSULE);
        if (!card) return null;
        if (card.matches(SKIP) || card.closest(SKIP)) return null;
        return card;
    }

    let layoutGen = 0;
    let rectCard = null;
    let rectGen = -1;
    let rectCache = null;
    let lastScrollAt = 0;
    window.addEventListener("scroll", function () { layoutGen++; lastScrollAt = performance.now(); }, { capture: true, passive: true });
    window.addEventListener("resize", function () { layoutGen++; }, { passive: true });

    function cellRect(card) {
        if (card !== rectCard || rectGen !== layoutGen || !rectCache) {
            const parent = card.parentElement;
            rectCache = parent ? parent.getBoundingClientRect() : card.getBoundingClientRect();
            rectCard = card;
            rectGen = layoutGen;
        }
        return rectCache;
    }

    function pointerOverCard(card, clientX, clientY) {
        if (!card || !card.isConnected) return false;
        const under = document.elementFromPoint(clientX, clientY);
        if (under && (card === under || card.contains(under))) return true;
        const r = cellRect(card);
        return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
    }

    function boxOf(card) { return card.querySelector(":scope > .sd-box"); }
    function shown(card) { return card.classList.contains("sd-box-on"); }
    function boxScale(st) { return "scale(" + (1 / ((st || ST).scale || 1)).toFixed(4) + ")"; }
    function srcOf(card) {
        const img = card.querySelector("img");
        return img && (img.currentSrc || img.src);
    }
    const CW = 16, CH = 24;
    let sampleCv = null, sampleCtx = null;
    const colorCache = new Map();
    function rgbHex(c) {
        return "#" + ((1 << 24) |
            (Math.max(0, Math.min(255, Math.round(c[0]))) << 16) |
            (Math.max(0, Math.min(255, Math.round(c[1]))) << 8) |
            Math.max(0, Math.min(255, Math.round(c[2])))).toString(16).slice(1);
    }
    function rgbSat(c) {
        const mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]);
        return mx > 0 ? (mx - mn) / mx : 0;
    }
    function rgbLum(c) { return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; }
    function floorDark(c) {
        if (rgbLum(c) >= 0.085) return c;
        const boost = 20 - Math.min(20, Math.max(c[0], c[1], c[2]));
        return [c[0] + boost * 0.9, c[1] + boost * 0.9, c[2] + boost];
    }
    function pickSolidCss(d) {
        const buckets = new Map();
        let bLight = 0, bDark = 0, bTot = 0;
        let lSum0 = 0, lSum1 = 0, lSum2 = 0, dSum0 = 0, dSum1 = 0, dSum2 = 0;
        for (let y = 0; y < CH; y++) {
            const yB = (y < 2 || y >= CH - 2);
            for (let x = 0; x < CW; x++) {
                const idx = (y * CW + x) * 4;
                const r = d[idx], g = d[idx + 1], b = d[idx + 2];
                const isB = yB || x < 2 || x >= CW - 2;
                const w = isB ? 3 : 1;
                const mx = r > g ? (r > b ? r : b) : (g > b ? g : b);
                const mn = r < g ? (r < b ? r : b) : (g < b ? g : b);
                const s = mx > 0 ? (mx - mn) / mx : 0;
                const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
                if (isB) {
                    bTot++;
                    if (l > 0.78 && s < 0.16) { bLight++; lSum0 += r; lSum1 += g; lSum2 += b; }
                    else if (l < 0.16 && s < 0.25) { bDark++; dSum0 += r; dSum1 += g; dSum2 += b; }
                }
                const key = (Math.min(5, (r / 43) | 0) << 6) | (Math.min(5, (g / 43) | 0) << 3) | Math.min(5, (b / 43) | 0);
                let e = buckets.get(key);
                if (!e) { e = { w: 0, r: 0, g: 0, b: 0, sw: 0 }; buckets.set(key, e); }
                e.w += w; e.r += r * w; e.g += g * w; e.b += b * w;
                const boost = (s > 0.35 && l > 0.15 && l < 0.88) ? (1 + s * (isB ? 2.6 : 1.3)) : 0.75;
                e.sw += w * boost;
            }
        }
        let picked;
        if (bTot && bLight / bTot >= 0.42) {
            picked = [lSum0 / bLight, lSum1 / bLight, lSum2 / bLight];
        } else {
            let best = null;
            buckets.forEach(function (e) { if (!best || e.sw > best.sw) best = e; });
            const brgb = best ? [best.r / best.w, best.g / best.w, best.b / best.w] : [30, 30, 36];
            if (bTot && bDark / bTot >= 0.62 && rgbSat(brgb) < 0.42) {
                picked = [dSum0 / bDark, dSum1 / bDark, dSum2 / bDark];
            } else {
                picked = brgb;
            }
        }
        const hex = rgbHex(floorDark(picked));
        return "linear-gradient(" + hex + "," + hex + ")";
    }
    const samplingPending = new Map();
    function ensureSampleCtx() {
        if (!sampleCv) {
            sampleCv = document.createElement("canvas");
            sampleCv.width = CW;
            sampleCv.height = CH;
            sampleCtx = sampleCv.getContext("2d", { willReadFrequently: true });
        }
        return sampleCtx;
    }
    function storeColor(src, css) {
        if (colorCache.size >= 250) colorCache.delete(colorCache.keys().next().value);
        colorCache.set(src, css);
        return css;
    }
    function setBoxColor(box, src, css) {
        if (!box || !box.isConnected || box.dataset.src !== src) return;
        box.style.setProperty("--sd-box-c", css);
        box.dataset.edgeSrc = src;
    }
    function applySides(card, box) {
        if (!box || box.dataset.flat) return;
        const src = box.dataset.src || srcOf(card);
        if (!src || box.dataset.edgeSrc === src) return;
        const hit = colorCache.get(src);
        if (hit) { setBoxColor(box, src, hit); return; }
        const img = card.querySelector("img");
        if (!img || !img.complete || !img.naturalWidth) return;
        if (typeof window.createImageBitmap === "function") {
            let waiters = samplingPending.get(src);
            if (waiters) { waiters.push(box); return; }
            waiters = [box];
            samplingPending.set(src, waiters);
            window.createImageBitmap(img, { resizeWidth: CW, resizeHeight: CH, resizeQuality: "low" }).then(function (bm) {
                try {
                    const ctx = ensureSampleCtx();
                    if (ctx) {
                        ctx.clearRect(0, 0, CW, CH);
                        ctx.drawImage(bm, 0, 0);
                        const css = storeColor(src, pickSolidCss(ctx.getImageData(0, 0, CW, CH).data));
                        waiters.forEach(function (b) { setBoxColor(b, src, css); });
                    }
                } catch (e) {}
                try { bm.close(); } catch (e) {}
                samplingPending.delete(src);
            }).catch(function () { samplingPending.delete(src); });
            return;
        }
        try {
            const ctx = ensureSampleCtx();
            if (!ctx) return;
            ctx.clearRect(0, 0, CW, CH);
            ctx.drawImage(img, 0, 0, CW, CH);
            setBoxColor(box, src, storeColor(src, pickSolidCss(ctx.getImageData(0, 0, CW, CH).data)));
        } catch (e) {}
    }
    function buildBox(card, flat) {
        const src = srcOf(card);
        if (!src) return null;
        let box = boxOf(card);
        if (box && !!box.dataset.flat !== !!flat) { box.remove(); box = null; }
        if (box && !flat && box.querySelector(".sd-box-art")) { box.remove(); box = null; }
        if (!box) {
            box = document.createElement("div");
            box.className = "sd-box";
            if (flat) box.dataset.flat = "1";
            const front = document.createElement("div");
            front.className = "sd-box-face sd-box-front";
            box.append(front);
            if (!flat) ["left", "right", "top", "bottom"].forEach(function (side) {
                const f = document.createElement("div");
                f.className = "sd-box-face sd-box-" + side;
                box.append(f);
            });
            card.prepend(box);
        }
        if (box.dataset.src !== src) {
            box.dataset.src = src;
            box.dataset.edgeSrc = "";
            const url = 'url("' + src.replace(/"/g, '\\"') + '")';
            const front = box.querySelector(".sd-box-front");
            if (front) front.style.backgroundImage = url;
        }
        return box;
    }
    function dlPctOf(card) {
        if (!card) return -1;
        const kids = card.children;
        for (let i = 0; i < kids.length; i++) {
            const ch = kids[i];
            if (ch.classList.contains("sd-box") || ch.classList.contains("sd-cplay") || ch.classList.contains("sd-ea-mark") || ch.querySelector("img")) continue;
            const fill = ch.querySelector('[style*="width"]');
            if (!fill) continue;
            const m = /width\s*:\s*([\d.]+)%/.exec(fill.getAttribute("style") || "");
            if (m) return Math.max(0, Math.min(100, parseFloat(m[1]) || 0));
        }
        return -1;
    }
    function syncDlBar(card, box) {
        const front = box && box.querySelector(".sd-box-front");
        if (!front) return;
        const pct = dlPctOf(card);
        let bar = front.querySelector(":scope > .sd-box-dl");
        if (pct < 0) {
            if (bar) bar.remove();
            return;
        }
        if (!bar) {
            bar = document.createElement("div");
            bar.className = "sd-box-dl";
            bar.appendChild(document.createElement("i"));
            front.appendChild(bar);
        }
        bar.style.setProperty("--sd-dl-p", (pct / 100).toFixed(4));
    }
    function addBox(card, flat, st, knownW) {
        const w = knownW || card.offsetWidth;
        if (!w) return;
        const box = buildBox(card, flat);
        if (!box) return;
        if (!flat) applySides(card, box);
        const mark = card.querySelector(":scope > .sd-ea-mark"), front = box.querySelector(".sd-box-front"), copy = front && front.querySelector(".sd-ea-mark");
        if (front && !!mark !== !!copy) { if (copy) copy.remove(); else front.append(mark.cloneNode(true)); }
        syncDlBar(card, box);
        const k = (st || card._sdStyle || ST).scale || 1;
        const size = k + " " + w;
        if (box._sdSize !== size) {
            box._sdSize = size;
            box.style.setProperty("--sd-box-k", String(k));
            box.style.setProperty("--sd-box-d", Math.max(6, Math.round(w * DEPTH)) * k + "px");
            box.style.transform = boxScale(st || card._sdStyle || ST);
        }
        card.classList.add("sd-box-on");
    }
    function removeBox(card, destroy) {
        card.classList.remove("sd-box-on");
        const box = boxOf(card);
        if (!box) return;
        const turn = box._sdTurn;
        if (turn) {
            box._sdTurn = null;
            try { turn.anim.cancel(); } catch (e) {}
        }
        if (destroy) {
            try { box.remove(); } catch (e) {}
        }
    }
    function syncBox(card) {
        const box = card && shown(card) && boxOf(card);
        if (!box) return;
        if (box.dataset.src !== srcOf(card)) buildBox(card, !!box.dataset.flat);
        if (!box.dataset.flat) applySides(card, box);
        syncDlBar(card, box);
    }
    document.addEventListener("load", function (e) {
        const t = e.target;
        if (activeCard && t && t.tagName === "IMG" && activeCard.contains(t)) syncBox(activeCard);
    }, true);
    const STICKY_BARS = ".sd-tb-homerow, [data-sd-solo-wrap], ._2rqTSCLSSEycEiuCS_OkpX[data-sd-tb]";
    let ceilGen = -1, ceilAt = 0, ceilVal = 0, ceilScope = null;
    function stickyCeiling(card, r) {
        const now = performance.now();
        if (ceilGen === layoutGen && ceilScope && ceilScope.isConnected && ceilScope.contains(card) && now - ceilAt < 1000) {
            return ceilVal;
        }
        let ceiling = 0, sc = null;
        for (let p = card.parentElement; p && p !== document.documentElement; p = p.parentElement) {
            const ov = getComputedStyle(p).overflowY;
            if ((ov === "auto" || ov === "scroll" || ov === "hidden") && p.scrollHeight > p.clientHeight + 20) {
                sc = p;
                ceiling = Math.max(ceiling, p.getBoundingClientRect().top);
                break;
            }
        }
        const scope = sc || document.body;
        scope.querySelectorAll(STICKY_BARS).forEach(function (bar) {
            const br = bar.getBoundingClientRect();
            if (br.height > 10 && br.bottom > 0 && br.left < r.right && br.right > r.left) {
                if (br.bottom > ceiling) ceiling = br.bottom;
            }
        });
        ceilGen = layoutGen;
        ceilAt = now;
        ceilScope = scope;
        ceilVal = ceiling;
        return ceiling;
    }
    function calcTopShift(card, st, r) {
        if (!card || (card.getAttribute && card.getAttribute("data-sd-cover-hover"))) return 0;
        if (!r || !r.height) return 0;
        let ceiling = stickyCeiling(card, r);
        if (!ceiling) return 0;
        ceiling += 6;
        if (r.top < ceiling - 28) return 0;
        const growUp = (r.height * ((st.scale || 1) - 1)) / 2;
        const tiltPad = st.box ? Math.round(r.height * 0.025) + 4 : 4;
        const need = Math.ceil(ceiling - (r.top - growUp - tiltPad));
        return need > 0 ? Math.min(need, Math.round(growUp + tiltPad + 20)) : 0;
    }
    function rotation(st, rx, ry) {
        return "perspective(" + (st.persp || 900) + "px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
    }
    function turnBox(card, rx, ry) {
        const st = (card && card._sdStyle) || ST;
        const box = shown(card) && boxOf(card);
        if (box) spin(box, st, rx, ry);
        else if (rx || ry) {
            const dy = card && card._sdShiftY ? "translateY(" + card._sdShiftY + "px) " : "";
            setTransform(card, dy + rotation(st, rx, ry) + " scale(" + st.scale + ")");
        }
    }

    /* An animation turns the box, not its style attribute: each write to that costs the whole window a style pass. */
    function spin(box, st, rx, ry) {
        if (!box || !box.isConnected) return;
        const was = box._sdTurn;
        if (was && was.rx === rx && was.ry === ry && was.st === st) return;
        let x = rx, y = ry;
        if (was) {
            let done = 1;
            try {
                const p = was.anim.effect && was.anim.effect.getComputedTiming().progress;
                done = p === null || p === undefined ? 1 : p;
            } catch (e) {}
            x = was.x + (was.rx - was.x) * done;
            y = was.y + (was.ry - was.y) * done;
        }
        const tail = " " + boxScale(st);
        try {
            const anim = box.animate(
                [{ transform: rotation(st, x, y) + tail }, { transform: rotation(st, rx, ry) + tail }],
                { duration: TURN_MS, easing: "ease-out", fill: "forwards" }
            );
            box._sdTurn = { anim: anim, st: st, x: x, y: y, rx: rx, ry: ry };
        } catch (e) {
            box._sdTurn = null;
        }
        if (was) {
            try { was.anim.cancel(); } catch (e) {}
        }
    }

    /* Not "important": the browser cannot hand an important transform to the graphics card. */
    function setTransform(card, value) {
        card.style.transform = value;
    }

    function clearExitTimer(card) {
        if (card && card._sdExitTimer) {
            clearTimeout(card._sdExitTimer);
            card._sdExitTimer = null;
        }
    }

    function finishReset(card) {
        if (!card) return;
        clearExitTimer(card);
        tracked.delete(card);
        card._sdZoomGen = (card._sdZoomGen || 0) + 1;
        card._sdShiftY = 0;
        card.style.removeProperty("transform");
        card.style.removeProperty("box-shadow");
        removeBox(card, true);
        card._sdZoomUntil = 0;
        card.classList.remove(ACTIVE, ZOOMING, EXITING);
        if (card.parentElement) {
            card.parentElement.style.removeProperty("z-index");
            card.parentElement.style.removeProperty("perspective");
        }
    }

    function pruneTracked(exceptCard) {
        if (tracked.size <= MAX_TRACKED) return;
        for (const c of Array.from(tracked)) {
            if (tracked.size <= MAX_TRACKED) break;
            if (c === activeCard || c === exceptCard) continue;
            finishReset(c);
        }
    }

    function resetAll() {
        if (frame) { cancelAnimationFrame(frame); frame = 0; }
        pending = null;
        if (zoomTimer) { clearTimeout(zoomTimer); zoomTimer = null; }
        activeCard = null;
        for (const c of Array.from(tracked)) finishReset(c);
        tracked.clear();
    }

    function softOut(card) {
        if (!card) return;
        if (card.classList.contains(EXITING)) return;

        if (card === activeCard) {
            activeCard = null;
            if (zoomTimer) {
                clearTimeout(zoomTimer);
                zoomTimer = null;
            }
        }

        card._sdZoomGen = (card._sdZoomGen || 0) + 1;
        clearExitTimer(card);
        card.classList.add(ACTIVE, EXITING);
        card.classList.remove(ZOOMING);
        if (card.parentElement) card.parentElement.style.zIndex = "1";
        card._sdShiftY = 0;
        if (!shown(card)) card.style.boxShadow = "none";
        /* "none", which is also the value at rest: clearing it later starts no second transition. */
        setTransform(card, "none");
        turnBox(card, 0, 0);

        card._sdExitTimer = setTimeout(function () {
            card._sdExitTimer = null;
            finishReset(card);
        }, EXIT_MS);
    }

    function beginZoom(card) {
        if (card.classList.contains(EXITING)) {
            clearExitTimer(card);
            card.classList.remove(EXITING);
        }

        const zoomGen = (card._sdZoomGen || 0) + 1;
        card._sdZoomGen = zoomGen;

        const st = styleNow(card);
        if (!st) return false;
        const r0 = cellRect(card);
        const dy = calcTopShift(card, st, r0);

        card.classList.add(ACTIVE, ZOOMING);
        tracked.add(card);
        pruneTracked(card);
        card._sdStyle = st;
        ST = st;
        addBox(card, !st.box, st, r0 && r0.width ? Math.round(r0.width) : 0);
        if (!shown(card)) card.style.boxShadow = "0 16px 36px rgba(0, 0, 0, 0.6)";
        if (card.parentElement) {
            card.parentElement.style.zIndex = "100";
            card.parentElement.style.setProperty("perspective", "none", "important");
        }
        card._sdShiftY = dy;
        const move = dy ? "translateY(" + dy + "px) " : "";
        setTransform(card, move + (shown(card) ? "" : "perspective(900px) ") + "scale(" + st.scale + ")");

        card._sdZoomUntil = performance.now() + ZOOM_MS;

        if (zoomTimer) clearTimeout(zoomTimer);
        zoomTimer = setTimeout(function () {
            zoomTimer = null;
            if (card === activeCard && card._sdZoomGen === zoomGen) {
                card.classList.remove(ZOOMING);
            }
        }, ZOOM_MS);
        return true;
    }

    function applyTilt(card, e) {
        if (!styleNow(card)) {
            if (activeCard) softOut(activeCard);
            return;
        }
        if (card !== activeCard) {
            if (!beginZoom(card)) return;
            activeCard = card;
        }

        syncBox(card);
        if (card.classList.contains(ZOOMING) && performance.now() >= (card._sdZoomUntil || 0)) {
            card.classList.remove(ZOOMING);
        }

        const prect = cellRect(card);
        if (!prect.width || !prect.height) return;

        const st = card._sdStyle || ST;
        if (!st.maxX) return;
        const nx = (e.clientX - prect.left) / prect.width;
        const ny = (e.clientY - prect.top) / prect.height;
        /* Near its Play button (CoverPlay.js) the cover comes to rest, or the button would turn away from the pointer. */
        const cp = window.__sdCoverPlay;
        const calm = cp ? cp.calm(card, prect, st.scale || 1, card._sdShiftY || 0, e.clientX, e.clientY) : 1;
        const rotY = remap(nx, 0, 1, -st.maxX, st.maxX) * calm;
        const rotX = remap(ny, 0, 1, st.maxY, -st.maxY) * calm;

        turnBox(card, rotX, rotY);
    }

    let pending = null;
    let frame = 0;

    function processMove() {
        frame = 0;
        const e = pending;
        pending = null;
        if (!e) return;
        if (activeCard && !activeCard.isConnected) {
            finishReset(activeCard);
            activeCard = null;
        }
        const card = cardFromEvent(e);
        if (activeCard && activeCard !== card) {
            if (!card && pointerOverCard(activeCard, e.clientX, e.clientY)) return;
            softOut(activeCard);
        }
        if (!card) return;
        applyTilt(card, e);
    }

    document.addEventListener(
        "mousemove",
        function (e) {
            pending = { target: e.target, clientX: e.clientX, clientY: e.clientY };
            if (!frame) frame = requestAnimationFrame(processMove);
        },
        true
    );

    document.addEventListener(
        "mouseleave",
        function (e) {
            /* This hears of every element that is left. Going from one part of the cover to another does not count. */
            if (activeCard && e.target !== activeCard && e.target.contains && !e.target.contains(activeCard)) return;
            if (frame) {
                cancelAnimationFrame(frame);
                frame = 0;
            }
            pending = null;
            if (activeCard) softOut(activeCard);
        },
        true
    );

    window.addEventListener("blur", resetAll);
    document.addEventListener("visibilitychange", function () { if (document.hidden) resetAll(); });

    document.addEventListener("sd-setting", function (e) {
        layoutGen++;
        rectCache = null;
        if (e && e.detail && e.detail.name && e.detail.name !== "Cover Hover") return;
        sdVars.clear();
        resetAll();
    });
})();
