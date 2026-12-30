/* Friend Activity: purchases with today's prices. */
(function () {
    "use strict";
    if (window.__sdActivityPurchases) return;
    window.__sdActivityPurchases = true;
    if (!/^\/(id|profiles)\/[^/]+\/home\/?$/.test(location.pathname)) return;

    const root = document.documentElement;
    const TR = /^tr/i.test(root.lang || navigator.language || "");
    const T = TR ? {
        own: "Kütüphanende", wish: "İstek listende", free: "Ücretsiz",
        more: (n) => n + " tane daha", dlc: "DLC", dlcOf: (g, n) => g + " · " + n + " DLC",
        pkg: "Paket", game: "Steam oyunu",
    } : {
        own: "In library", wish: "Wishlist", free: "Free",
        more: (n) => "Show " + n + " more", dlc: "DLC", dlcOf: (g, n) => g + " · " + n + " DLC",
        pkg: "Package", game: "Steam game",
    };
    const STEP = 24;
    const country = (() => {
        try { return JSON.parse(document.getElementById("application_config").dataset.userinfo).country_code || ""; } catch (e) { return ""; }
    })();
    const KEY = "sd-ap-v1-" + (TR ? "tr" : "en") + (country ? "-" + country : ""), TTL = 3 * 3600 * 1000;
    const CDN = "https://shared.fastly.steamstatic.com/store_item_assets/";
    const SVG = {
        own: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
        wish: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
        chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    };

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    function pressable(cls, text) {
        const e = el("div", cls, text);
        e.setAttribute("role", "button");
        e.tabIndex = 0;
        e.addEventListener("keydown", (ev) => {
            if (ev.key !== "Enter" && ev.key !== " ") return;
            ev.preventDefault();
            e.click();
        });
        return e;
    }

    const uid = (() => {
        try { return String(JSON.parse(document.getElementById("application_config").dataset.userinfo).steamid || ""); } catch (e) { return ""; }
    })();
    let ds = { apps: new Set(), subs: new Set(), wish: new Set() };
    function readDs() {
        try {
            const e = JSON.parse(localStorage.getItem("sd-ds-v1") || "null");
            if (e && e.d && typeof e.d === "object" && (!uid || (e.u && e.u === uid))) {
                ds = { apps: new Set(e.d.a || []), subs: new Set(e.d.s || []), wish: new Set(e.d.w || []) };
                return;
            }
        } catch (e) {}
        ds = { apps: new Set(), subs: new Set(), wish: new Set() };
    }
    const markOf = (k) => {
        const id = Number(k.slice(1));
        if (k[0] === "s") return ds.subs.has(id) ? "own" : "";
        return ds.apps.has(id) ? "own" : ds.wish.has(id) ? "wish" : "";
    };

    let cache = {};
    try {
        const parsed = JSON.parse(localStorage.getItem(KEY) || "{}");
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) cache = parsed;
    } catch (e) { cache = {}; }
    const now = Date.now();
    Object.keys(cache).forEach((k) => { if (!cache[k] || now - cache[k].t > TTL) delete cache[k]; });
    let saveT = 0;
    function save() {
        clearTimeout(saveT);
        saveT = setTimeout(() => {
            try {
                const keys = Object.keys(cache);
                if (keys.length > 400) {
                    keys.sort((a, b) => (cache[a]?.t || 0) - (cache[b]?.t || 0)).slice(0, keys.length - 400).forEach((k) => delete cache[k]);
                }
                localStorage.setItem(KEY, JSON.stringify(cache));
            } catch (e) {}
        }, 500);
    }
    const info = (k) => (cache[k] && Date.now() - cache[k].t < TTL ? cache[k].i : null);

    function pic(a, f) { return a && a.asset_url_format && a[f] ? CDN + a.asset_url_format.replace("${FILENAME}", a[f]) : ""; }
    function fromStore(s) {
        const b = s.best_purchase_option;
        const bi = s.basic_info || {};
        return {
            n: s.name || "",
            d: s.type === 4,
            p: (s.related_items && s.related_items.parent_appid) || 0,
            c: pic(s.assets, "small_capsule"),
            h: pic(s.assets, "header") || pic(s.assets, "package_header"),
            f: !!s.is_free,
            desc: bi.short_description || "",
            dev: (bi.developers && bi.developers[0] && bi.developers[0].name) || (bi.publishers && bi.publishers[0] && bi.publishers[0].name) || "",
            pr: b ? {
                f: b.formatted_final_price || "",
                o: b.formatted_original_price || "",
                d: b.hide_discount_pct_for_compliance ? 0 : (b.discount_pct || 0),
            } : null,
        };
    }

    const want = new Set();
    let flushT = 0;
    const waiting = new Set();
    function ask(keys) {
        keys.forEach((k) => { if (!info(k)) want.add(k); });
        clearTimeout(flushT);
        flushT = setTimeout(flush, 40);
    }
    function flush() {
        const keys = Array.from(want);
        want.clear();
        for (let i = 0; i < keys.length; i += 50) fetchSome(keys.slice(i, i + 50));
        if (!keys.length) waiting.forEach(tryDraw);
    }
    function fetchSome(keys) {
        const ids = keys.map((k) => (k[0] === "s" ? { packageid: Number(k.slice(1)) } : { appid: Number(k.slice(1)) }));
        const input = {
            ids: ids,
            context: Object.assign({ language: TR ? "turkish" : "english" }, country ? { country_code: country } : {}),
            data_request: { include_basic_info: true, include_assets: true },
        };
        fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(JSON.stringify(input)), {
            credentials: "omit",
            signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined,
        })
            .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
            .then((j) => {
                const t = Date.now();
                ((j.response && j.response.store_items) || []).forEach((s) => {
                    const k = (s.item_type === 1 ? "s" : "a") + s.id;
                    cache[k] = { t: t, i: s.success === 1 ? fromStore(s) : { n: "", d: false, p: 0, c: "", h: "", f: false, pr: null } };
                });
                keys.forEach((k) => { if (!cache[k] || cache[k].t !== t) cache[k] = { t: t, i: { n: "", d: false, p: 0, c: "", h: "", f: false, pr: null } }; });
                save();
            })
            .catch(() => {
                const t = Date.now() - TTL + 5 * 60 * 1000;
                keys.forEach((k) => { if (!cache[k]) cache[k] = { t: t, i: { n: "", d: false, p: 0, c: "", h: "", f: false, pr: null } }; });
            })
            .then(() => waiting.forEach(tryDraw));
    }

    const RE = /store\.steampowered\.com\/(app|sub)\/(\d+)/;
    const keyOf = (href) => { const m = RE.exec(href || ""); return m ? (m[1] === "sub" ? "s" : "a") + m[2] : ""; };
    const posts = new Map();

    function itemsOf(b) {
        const seen = new Set();
        const out = [];
        b.querySelectorAll(".blotter_gamepurchase_details a[href]").forEach((a) => {
            const k = keyOf(a.href);
            if (!k || seen.has(k)) return;
            seen.add(k);
            out.push({ k: k, href: a.href, name: a.textContent.trim() });
        });
        if (!out.length) b.querySelectorAll(".blotter_gamepurchase_logo[href]").forEach((a) => {
            const k = keyOf(a.href);
            if (k && !seen.has(k)) {
                seen.add(k);
                let nm = "";
                const ha = b.querySelector('.blotter_author_block a[href*="store.steampowered.com/"]');
                if (ha && keyOf(ha.href) === k) nm = ha.textContent.trim();
                out.push({ k: k, href: a.href, name: nm });
            }
        });
        return out;
    }

    function prepare(b) {
        if (posts.has(b)) return;
        if (b.classList.contains("sd-act-gline")) {
            const items = [], had = new Set();
            b.querySelectorAll(":scope > span a[href]").forEach((a) => {
                const k = keyOf(a.href);
                if (k && !had.has(k)) { had.add(k); items.push({ k: k, href: a.href, name: a.textContent.trim() }); }
            });
            if (!items.length) return;
            const box = el("div", "sd-act-gbox");
            b.append(box);
            posts.set(b, { content: box, items: items, logos: new Map(), single: false, shown: STEP, open: new Set(), drawn: false, free: b.dataset.sdKind === "first", line: b });
            waiting.add(b);
            ask(items.map((x) => x.k));
            return;
        }
        const content = b.querySelector(".blotter_gamepurchase_content");
        if (!content) return;
        const items = itemsOf(b);
        if (!items.length) return;
        const logos = new Map();
        content.querySelectorAll(":scope > .blotter_gamepurchase_logo[href]").forEach((a) => { const k = keyOf(a.href); if (k && !logos.has(k)) logos.set(k, a); });
        const single = !!content.querySelector(":scope > .blotter_gamepurchase_logo.single_item");
        posts.set(b, { content: content, items: items, logos: logos, single: single, shown: STEP, open: new Set(), drawn: false });
        waiting.add(b);
        ask(items.map((x) => x.k));
    }

    function groupsOf(st) {
        const byKey = new Map(st.items.map((x) => [x.k, x]));
        const groups = [];
        const byParent = new Map();
        st.items.forEach((x) => {
            const i = info(x.k) || {};
            if (i.d && i.p && byKey.has("a" + i.p)) return;
            if (i.d && i.p) {
                const g = byParent.get(i.p);
                if (g) { g.dlc.push(x); return; }
                const ng = { cover: x, dlc: [], isDlc: true, parent: i.p };
                byParent.set(i.p, ng);
                groups.push(ng);
                return;
            }
            const g = { cover: x, dlc: [], isDlc: false, parent: 0 };
            if (x.k[0] === "a") byParent.set(Number(x.k.slice(1)), g);
            groups.push(g);
        });
        st.items.forEach((x) => {
            const i = info(x.k) || {};
            if (i.d && i.p && byKey.has("a" + i.p)) { const g = byParent.get(i.p); if (g) g.dlc.push(x); }
        });
        return groups;
    }

    function makePrice(i) {
        if (i.f) {
            const p = el("span", "sd-ap-price");
            p.append(el("span", "sd-ap-now", T.free));
            return p;
        }
        if (i.pr && i.pr.f) {
            const p = el("span", "sd-ap-price");
            p.append(el("span", "sd-ap-now", i.pr.f));
            if (i.pr.d > 0) {
                if (i.pr.o && i.pr.o !== i.pr.f) p.append(el("s", "", i.pr.o));
                p.append(el("span", "sd-ap-pct", "-" + i.pr.d + "%"));
            }
            return p;
        }
        return null;
    }

    function badges(item, x) {
        const m = markOf(x.k);
        if (!m) return;
        item.classList.add("is-" + m);
        const s = el("span", "sd-ap-mark is-" + m);
        s.innerHTML = SVG[m];
        s.setAttribute("role", "img");
        s.setAttribute("aria-label", m === "own" ? T.own : T.wish);
        s.title = m === "own" ? T.own : T.wish;
        item.append(s);
    }

    function cover(st, g) {
        const x = g.cover;
        const i = info(x.k) || {};
        const name = x.name || i.n || "";
        const item = el("div", "sd-ap-item");
        const box = el("div", "sd-ap-cov");
        item.append(box);
        let a = st.logos.get(x.k);
        if (!a) {
            a = el("a", "blotter_gamepurchase_logo sd-ap-new");
            a.href = x.href;
            const srcs = [
                i.h,
                i.c,
                g.isDlc || i.d ? (i.p ? CDN + "steam/apps/" + i.p + "/header.jpg" : "") : "",
                g.isDlc || i.d ? (i.p ? CDN + "steam/apps/" + i.p + "/capsule_231x87.jpg" : "") : "",
            ].filter(Boolean);
            const tile = () => { a.textContent = ""; a.append(el("span", "sd-ap-txt", name)); };
            if (!srcs.length) tile();
            else {
                const img = el("img");
                img.alt = name;
                img.loading = "lazy";
                img.decoding = "async";
                img.dataset.sdHq = "1";
                let n = 0;
                img.addEventListener("error", () => { n++; if (n < srcs.length) img.src = srcs[n]; else tile(); });
                img.src = srcs[0];
                a.append(img);
            }
            st.logos.set(x.k, a);
        } else if (i.h) {
            const origImg = a.querySelector("img");
            if (origImg && !origImg.dataset.sdHq && origImg.src !== i.h) {
                const fallbackSrc = origImg.src;
                origImg.dataset.sdHq = "1";
                origImg.addEventListener("error", () => {
                    if (fallbackSrc && origImg.src !== fallbackSrc) origImg.src = fallbackSrc;
                }, { once: true });
                origImg.src = i.h;
            }
        }
        if (!a.getAttribute("aria-label")) a.setAttribute("aria-label", name);
        box.append(a);

        const meta = el("div", "sd-ap-meta");
        const titleLink = el("a", "sd-ap-name", name || (x.k[0] === "s" ? T.pkg : T.game));
        titleLink.href = x.href;
        meta.append(titleLink);
        const pr = st.free ? null : makePrice(i);
        const isDlc = g.isDlc || i.d;
        if (pr && isDlc) pr.prepend(el("span", "sd-ap-tag", T.dlc + " \u00B7"));
        if (pr) meta.append(pr); else if (isDlc) meta.append(el("span", "sd-ap-price", T.dlc));
        item.append(meta);
        badges(item, x);

        if (g.dlc.length) {
            const on = st.open.has(x.k);
            const btn = pressable("sd-ap-dlcbar" + (on ? " is-on" : ""));
            btn.setAttribute("aria-expanded", on ? "true" : "false");
            btn.innerHTML = SVG.chev;
            btn.prepend(el("span", "", "+" + g.dlc.length + " DLC"));
            btn.addEventListener("click", (e) => {
                e.preventDefault();
                if (st.open.has(x.k)) st.open.delete(x.k); else st.open.add(x.k);
                draw(st);
            });
            item.classList.add("has-dlc");
            item.append(btn);
        }
        return item;
    }

    function dlcList(st, g) {
        const x = g.cover;
        const i = info(x.k) || {};
        const wrap = el("div", "sd-ap-dlcs");
        wrap.append(el("div", "sd-ap-dh", g.isDlc ? (g.dlc.length + 1) + " DLC" : T.dlcOf(x.name || i.n, g.dlc.length)));
        const list = el("div", "sd-ap-dl");
        (g.isDlc ? [x].concat(g.dlc) : g.dlc).forEach((d) => {
            const di = info(d.k) || {};
            const a = el("a", "sd-ap-chip");
            a.href = d.href;
            const nm = el("span", "sd-ap-cn", d.name || di.n);
            const m = markOf(d.k);
            if (m) nm.classList.add(m === "own" ? "sd-ds-owned" : "sd-ds-wish");
            a.append(nm);
            if (di.f) a.append(el("span", "sd-ap-cp", T.free));
            else if (di.pr && di.pr.f) {
                if (di.pr.d > 0) a.append(el("span", "sd-ap-cd", "-" + di.pr.d + "%"));
                a.append(el("span", "sd-ap-cp", di.pr.f));
            }
            list.append(a);
        });
        wrap.append(list);
        return wrap;
    }

    function draw(st) {
        const groups = groupsOf(st);
        const c = st.content;
        c.classList.add("sd-ap-on");
        if (st.single) {
            const old = c.querySelector(":scope > .sd-ap-item");
            const oldInfo = c.querySelector(":scope > .sd-ap-single-info");
            if (oldInfo) oldInfo.remove();
            const a = old || c.querySelector(":scope > .blotter_gamepurchase_logo.single_item");
            if (!a) return;
            const ph = document.createComment("");
            a.before(ph);
            const g0 = groups[0] || { cover: st.items[0], dlc: [], isDlc: false };
            const box = cover(st, g0);
            if (old) old.remove();
            ph.replaceWith(box);
            c.classList.add("is-single");
            let hasText = false;
            c.childNodes.forEach((n) => {
                if (n === box) return;
                if (n.nodeType === 3 && n.nodeValue.trim().length > 4) hasText = true;
                else if (n.nodeType === 1 && !n.classList.contains("sd-ap-item") && (n.textContent || "").trim().length > 4) hasText = true;
            });
            if (!hasText) {
                const x = g0.cover;
                const i = info(x.k) || {};
                if (i.desc) {
                    const sInfo = el("div", "sd-ap-single-info", i.desc);
                    box.after(sInfo);
                }
            }
            st.drawn = true;
            return;
        }
        let grid = c.querySelector(":scope > .sd-ap-grid");
        if (!grid) { grid = el("div", "sd-ap-grid"); c.prepend(grid); }
        let foot = c.querySelector(":scope > .sd-ap-more");
        if (!foot) { foot = el("div", "sd-ap-more"); grid.after(foot); }
        let lists = c.querySelector(":scope > .sd-ap-lists");
        if (!lists) { lists = el("div", "sd-ap-lists"); foot.after(lists); }
        grid.textContent = "";
        foot.textContent = "";
        lists.textContent = "";
        const shown = Math.min(st.shown, groups.length), rest = groups.length - shown;
        groups.slice(0, shown).forEach((g) => grid.append(cover(st, g)));
        if (rest > 0) {
            const m = pressable("sd-ap-btn", T.more(Math.min(STEP, rest)));
            m.addEventListener("click", () => { st.shown += STEP; draw(st); });
            foot.append(m);
        }
        if (st.line) st.line.classList.add("is-games");
        groups.slice(0, shown).forEach((g) => { if (g.dlc.length && st.open.has(g.cover.k)) lists.append(dlcList(st, g)); });
        st.drawn = true;
    }

    function tryDraw(b) {
        const st = posts.get(b);
        if (!st) { waiting.delete(b); return; }
        if (!b.isConnected) { waiting.delete(b); posts.delete(b); return; }
        if (st.items.some((x) => !info(x.k))) return;
        waiting.delete(b);
        draw(st);
    }

    const io = "IntersectionObserver" in window ? new IntersectionObserver((ents) => {
        ents.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); prepare(e.target); } });
    }, { rootMargin: "800px 0px" }) : null;
    const seen = new WeakSet();
    function scan(scope) {
        (scope || document).querySelectorAll(".blotter_gamepurchase, .sd-act-gline").forEach((b) => {
            if (seen.has(b)) return;
            seen.add(b);
            if (io) io.observe(b); else prepare(b);
        });
    }

    function start() {
        readDs();
        scan(document);
        const feed = document.getElementById("blotter_content") || document.body;
        new MutationObserver((muts) => {
            for (const m of muts) for (const n of m.addedNodes) {
                if (n.nodeType !== 1) continue;
                if (n.matches && n.matches(".blotter_gamepurchase, .sd-act-gline")) scan(n.parentNode);
                else if (n.querySelector && n.querySelector(".blotter_gamepurchase, .sd-act-gline")) scan(n);
            }
        }).observe(feed, { childList: true, subtree: true });
        document.addEventListener("sd-ds", () => { readDs(); posts.forEach((st) => { if (st.drawn) draw(st); }); });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
    else start();
})();
