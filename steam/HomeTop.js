/* Library home: the order of the theme's sections above Steam's shelves, and the first one's picture behind the search bar. */
(function () {
    "use strict";
    if (window.__sdHomeTop) return;
    const HOME = "._3Sb2o_mQ30IDRh0C72QUUu", BAR = "._39oUCO1OuizVPwcnnv88no";
    const kid = (area, cls) => area.querySelector(":scope > ." + cls);

    /* "Last 2 Weeks" comes first; only a full width "Continue Playing" goes above its smaller sizes. */
    function plan(area) {
        const weeks = kid(area, "sd-lw"), play = kid(area, "sd-cp"), next = kid(area, "sd-nx");
        const full = !!weeks && weeks.classList.contains("is-full"), stage = !!play && play.classList.contains("is-stage");
        return { list: (stage && !full ? [play, weeks, next] : [weeks, play, next]).filter(Boolean), play, card: stage && full, first: full ? weeks : stage ? play : null };
    }
    function place() {
        const home = document.querySelector(HOME), area = home && home.parentElement;
        if (!area) { watch(null); return; }
        const p = plan(area);
        let next = home, moved = false;
        if (p.play && p.play.classList.contains("is-card") !== p.card) p.play.classList.toggle("is-card", p.card);
        for (const x of p.list.reverse()) {
            if (x.nextElementSibling !== next) { next.before(x); moved = true; }
            next = x;
        }
        watch(p.first);
        if (moved) area.dispatchEvent(new Event("scroll"));
    }
    function right() {
        const home = document.querySelector(HOME), area = home && home.parentElement;
        if (!area) return true;
        let next = home;
        return plan(area).list.reverse().every((x) => { const ok = x.nextElementSibling === next; next = x; return ok; });
    }

    /* The same picture is drawn behind the search bar, and a scroll timeline moves both as one. */
    let box = null, sky = null;
    /* Position without the page transition's own movement. */
    function placeOf(e) {
        let x = 0, y = 0;
        for (; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
        return { x, y };
    }
    /* The page fades and slides in; the part behind the search bar does the same, at the same moment. */
    function follow() {
        for (let e = box.parentElement; e; e = e.parentElement) e.getAnimations().forEach((a) => {
            const m = sky.animate(a.effect.getKeyframes(), a.effect.getTiming());
            if (a.startTime != null) m.startTime = a.startTime;
        });
    }
    function lift() {
        const bar = document.querySelector(BAR), own = box && box.querySelector(".sd-ht-art img"), on = !!own && box.isConnected && box.clientHeight > 0;
        if (!on || !bar) {
            if (sky) { sky.remove(); sky = null; }
            document.querySelectorAll("[data-sd-ht]").forEach((x) => x.removeAttribute("data-sd-ht"));
            return;
        }
        if (!sky || sky.parentElement !== bar || sky.__of !== box) {
            if (sky) sky.remove();
            sky = document.createElement("div");
            sky.className = "sd-ht-sky";
            /* Hidden by itself and shown by the stylesheet. */
            sky.style.display = "none";
            sky.__of = box;
            sky.setAttribute("aria-hidden", "true");
            const art = document.createElement("span"), i = own.cloneNode();
            art.className = own.parentElement.className;
            own.addEventListener("load", () => { if (i.src !== own.src) i.src = own.src; });
            art.append(i);
            sky.append(art);
            bar.append(sky);
            bar.setAttribute("data-sd-ht", "");
            box.parentElement.style.setProperty("scroll-timeline", "--sd-ht block");
            follow();
        }
        const b = placeOf(bar), s = placeOf(box.parentElement), rise = s.y - b.y + "px";
        const put = (e, k, v) => { if (e.style.getPropertyValue(k) !== v) e.style.setProperty(k, v); };
        put(box, "--sd-ht-rise", rise);
        put(sky, "--sd-ht-rise", rise);
        put(sky, "--sd-ht-tall", box.clientHeight + "px");
        put(sky, "--sd-ht-bright", box.style.getPropertyValue("--sd-ht-bright"));
        put(sky, "left", s.x - b.x + "px");
        put(sky, "width", box.clientWidth + "px");
    }
    const sizes = new ResizeObserver(lift);
    /* How bright the picture is on average, 0 to 1: a white one needs more of the veil. */
    const known = new Map();
    async function bright(src) {
        const r = await fetch(src, { signal: AbortSignal.timeout(8000) });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const b = await createImageBitmap(await r.blob(), { resizeWidth: 32, resizeHeight: 12 }), c = document.createElement("canvas");
        c.width = 32;
        c.height = 12;
        const g = c.getContext("2d");
        g.drawImage(b, 0, 0);
        b.close();
        const d = g.getImageData(0, 0, 32, 12).data;
        let sum = 0;
        for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        return Math.round(sum / (d.length / 4) / 2.55) / 100;
    }
    function weigh(x) {
        const own = x.querySelector(".sd-ht-art.is-veiled img");
        if (!own || own.__weighed) return;
        own.__weighed = true;
        const look = () => {
            const src = own.src, put = (v) => { known.set(src, v); x.style.setProperty("--sd-ht-bright", v); if (x === box) lift(); };
            if (known.has(src)) put(known.get(src)); else bright(src).then(put, () => {});
        };
        own.addEventListener("load", look);
        if (own.complete && own.naturalWidth) look();
    }
    function watch(x) {
        if (x !== box) {
            if (box) { sizes.disconnect(); box.style.removeProperty("--sd-ht-rise"); }
            box = x;
            if (box) { sizes.observe(box); weigh(box); }
        }
        lift();
    }
    window.__sdHomeTop = { place, right };
})();
