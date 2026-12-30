/* Friend Activity: game links go to the store; a card on a game's name. */
(function () {
    "use strict";
    if (window.__sdActivityGameCard) return;
    window.__sdActivityGameCard = true;
    if (!/^\/(id|profiles)\/[^/]+\/home\/?$/.test(location.pathname)) return;

    const root = document.documentElement;
    const TR = /^tr/i.test(root.lang || navigator.language || "");
    const LANG = TR ? "turkish" : "english";
    const T = TR
        ? { dlc: "DLC", of: "Ana oyun: ", own: "Kütüphanende", wish: "İstek listende", free: "Ücretsiz", na: "Satışta değil", reviews: (n) => n.toLocaleString("tr-TR") + " inceleme" }
        : { dlc: "DLC", of: "For ", own: "In your library", wish: "On your wishlist", free: "Free", na: "Not on sale", reviews: (n) => n.toLocaleString("en-US") + (n === 1 ? " review" : " reviews") };
    const DELAY = 1000;
    const CDN = "https://shared.fastly.steamstatic.com/store_item_assets/";
    const country = (() => {
        try { return JSON.parse(document.getElementById("application_config").dataset.userinfo).country_code || ""; } catch (e) { return ""; }
    })();

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }

    const HUB = /^https?:\/\/steamcommunity\.com\/app\/(\d+)\/?(?:[?#].*)?$/;
    function retarget(scope) {
        const list = Array.from((scope || document).querySelectorAll('a[href*="steamcommunity.com/app/"]'));
        if (scope && scope.matches && scope.matches('a[href*="steamcommunity.com/app/"]')) list.push(scope);
        list.forEach((a) => {
            if (!a.closest("#blotter_content")) return;
            const m = HUB.exec(a.href);
            if (!m) return;
            a.dataset.sdHub = a.href;
            a.href = "https://store.steampowered.com/app/" + m[1] + "/";
        });
    }

    const uid = (() => {
        try { return String(JSON.parse(document.getElementById("application_config").dataset.userinfo).steamid || ""); } catch (e) { return ""; }
    })();
    function store(key, ttl, maxEntries = 300) {
        let m = {};
        try {
            const parsed = JSON.parse(localStorage.getItem(key) || "{}");
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) m = parsed;
        } catch (e) { m = {}; }
        const now = Date.now();
        Object.keys(m).forEach((k) => { if (!m[k] || now - m[k].t > ttl) delete m[k]; });
        let tm = 0;
        return {
            get: (k) => (m[k] && Date.now() - m[k].t < ttl ? m[k].v : undefined),
            set: (k, v) => {
                m[k] = { t: Date.now(), v: v };
                clearTimeout(tm);
                tm = setTimeout(() => {
                    try {
                        const keys = Object.keys(m);
                        if (keys.length > maxEntries) {
                            keys.sort((a, b) => (m[a]?.t || 0) - (m[b]?.t || 0)).slice(0, keys.length - maxEntries).forEach((x) => delete m[x]);
                        }
                        localStorage.setItem(key, JSON.stringify(m));
                    } catch (e) {}
                }, 400);
            },
        };
    }
    const items = store("sd-agc-v1-" + LANG + (country ? "-" + country : ""), 3 * 3600 * 1000, 300);
    const details = store("sd-agc-g-v1", 30 * 864e5, 300);
    const pend = new Map();
    const pendDetails = new Map();

    function pic(a, f) { return a && a.asset_url_format && a[f] ? CDN + a.asset_url_format.replace("${FILENAME}", a[f]) : ""; }
    function getItem(k) {
        const have = items.get(k);
        if (have !== undefined) return Promise.resolve(have);
        if (pend.has(k)) return pend.get(k);
        const id = Number(k.slice(1));
        const input = {
            ids: [k[0] === "s" ? { packageid: id } : { appid: id }],
            context: Object.assign({ language: LANG }, country ? { country_code: country } : {}),
            data_request: { include_assets: true, include_reviews: true, include_release: true, include_basic_info: true },
        };
        const p = fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(JSON.stringify(input)), {
            credentials: "omit",
            signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined,
        })
            .then((r) => {
                if (!r.ok) throw new Error("HTTP " + r.status);
                return r.json();
            })
            .then((j) => {
                const s = ((j.response && j.response.store_items) || [])[0];
                if (!s || s.success !== 1) { items.set(k, null); return null; }
                const b = s.best_purchase_option;
                const rv = s.reviews && (s.reviews.summary_filtered || s.reviews.summary_language_specific);
                const v = {
                    n: s.name || "",
                    d: s.type === 4,
                    p: (s.related_items && s.related_items.parent_appid) || 0,
                    img: pic(s.assets, "header") || pic(s.assets, "package_header") || pic(s.assets, "small_capsule"),
                    y: s.release && (s.release.steam_release_date || s.release.original_release_date) ? new Date(1000 * (s.release.original_release_date || s.release.steam_release_date)).getFullYear() : 0,
                    f: !!s.is_free,
                    pr: b ? { f: b.formatted_final_price || "", o: b.formatted_original_price || "", d: b.hide_discount_pct_for_compliance ? 0 : (b.discount_pct || 0) } : null,
                    r: rv && rv.review_count ? { s: rv.review_score, l: rv.review_score_label || "", pc: rv.percent_positive, c: rv.review_count } : null,
                };
                items.set(k, v);
                return v;
            })
            .catch(() => null)
            .finally(() => pend.delete(k));
        pend.set(k, p);
        return p;
    }
    function getDetails(appid) {
        const k = LANG + ":" + appid;
        const have = details.get(k);
        if (have !== undefined) return Promise.resolve(have);
        if (pendDetails.has(k)) return pendDetails.get(k);
        const p = fetch("https://store.steampowered.com/api/appdetails?appids=" + appid + "&filters=genres&l=" + LANG, {
            credentials: "omit",
            signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined,
        })
            .then((r) => {
                if (!r.ok) throw new Error("HTTP " + r.status);
                return r.json();
            })
            .then((j) => {
                if (!j || !j[appid] || !j[appid].success) return { g: [] };
                const d = j[appid].data || {};
                const v = { g: (d.genres || []).map((x) => x.description).slice(0, 4) };
                details.set(k, v);
                return v;
            })
            .catch(() => ({ g: [] }))
            .finally(() => pendDetails.delete(k));
        pendDetails.set(k, p);
        return p;
    }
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
    readDs();
    document.addEventListener("sd-ds", readDs);
    function markOf(k) {
        const id = Number(k.slice(1));
        if (k[0] === "s") return ds.subs.has(id) ? "own" : "";
        if (ds.apps.has(id)) return "own";
        return ds.wish.has(id) ? "wish" : "";
    }

    const RE = /store\.steampowered\.com\/(app|sub)\/(\d+)/;
    let card = null;
    function cardEl() {
        if (!card) { card = el("div", "sd-agc"); card.setAttribute("role", "tooltip"); document.body.append(card); }
        return card;
    }
    function fill(k, v, dt, game) {
        const c = cardEl();
        c.textContent = "";
        const top = el("div", "sd-agc-top");
        if (v.img) {
            const img = el("img", "sd-agc-art");
            img.alt = "";
            img.src = v.img;
            img.addEventListener("error", () => top.classList.add("no-art"));
            top.append(img);
        } else top.classList.add("no-art");
        const body = el("div", "sd-agc-body");
        body.append(el("div", "sd-agc-name", v.n));
        const sub = [];
        if (v.d) sub.push(T.dlc);
        if (v.y) sub.push(String(v.y));
        if (sub.length) body.append(el("div", "sd-agc-year", sub.join(" · ")));
        if (game) body.append(el("div", "sd-agc-of", T.of + game));
        const gs = el("div", "sd-agc-genres");
        ((dt && dt.g) || []).forEach((g) => gs.append(el("span", "", g)));
        body.append(gs);
        if (v.r) {
            const R = window.sdRating, s = R && v.r.pc > 0 ? R.steam(v.r.pc, v.r.c) : 0;
            const r = el("div", "sd-agc-rev");
            if (s) r.innerHTML = R.face(R.level(s), R.few(v.r.c), true);
            const b = el("b", "", s ? R.num(s) : v.r.l);
            if (s) R.paint(b, s, R.few(v.r.c));
            r.append(b, el("span", "", (s && v.r.l ? v.r.l + " · " : "") + T.reviews(v.r.c)));
            if (s) r.title = TR ? "Steam puanı · incelemelerin %" + v.r.pc + " kadarı olumlu" : "Steam score · " + v.r.pc + "% of the reviews are positive";
            body.append(r);
        }
        const foot = el("div", "sd-agc-foot");
        const m = markOf(k);
        if (m) foot.append(el("span", "sd-agc-mark is-" + m, m === "own" ? T.own : T.wish));
        else foot.append(el("span", "sd-agc-grow"));
        const pr = el("span", "sd-agc-price");
        if (v.f) pr.append(el("span", "sd-agc-now", T.free));
        else if (v.pr && v.pr.f) {
            if (v.pr.d > 0) {
                pr.append(el("span", "sd-agc-pct", "-" + v.pr.d + "%"));
                if (v.pr.o && v.pr.o !== v.pr.f) pr.append(el("s", "", v.pr.o));
            }
            pr.append(el("span", "sd-agc-now", v.pr.f));
        } else pr.append(el("span", "sd-agc-na", T.na));
        foot.append(pr);
        body.append(foot);
        c.append(top, body);
    }
    function place(a) {
        const c = cardEl();
        const r = a.getBoundingClientRect();
        const vw = document.documentElement.clientWidth, vh = window.innerHeight;
        const w = c.offsetWidth, h = c.offsetHeight;
        let x = Math.max(8, Math.min(r.left, vw - w - 8));
        let y = r.bottom + 8;
        if (y + h > vh - 8 && r.top - 8 - h >= 8) y = r.top - 8 - h;
        y = Math.max(8, Math.min(y, vh - h - 8));
        c.style.left = Math.round(x) + "px";
        c.style.top = Math.round(y) + "px";
    }

    let timer = 0, warmTimer = 0, cur = null, token = 0;
    function hide() {
        clearTimeout(timer);
        clearTimeout(warmTimer);
        token++;
        cur = null;
        if (card) card.classList.remove("is-on");
    }
    function show(a, k) {
        const my = ++token;
        getItem(k).then((v) => {
            if (my !== token || !v) return;
            const appid = k[0] === "a" ? Number(k.slice(1)) : 0;
            const game = v.d && v.p ? getItem("a" + v.p).then((g) => (g && g.n) || "") : Promise.resolve("");
            return Promise.all([appid ? getDetails(appid) : Promise.resolve(null), game]).then(([dt, gn]) => {
                if (my !== token || cur !== a || !a.isConnected) return;
                fill(k, v, dt, gn);
                place(a);
                requestAnimationFrame(() => { if (my === token) card.classList.add("is-on"); });
            });
        });
    }
    function target(e) {
        const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
        if (!a || !a.closest("#blotter_content")) return null;
        if (a.closest(".sd-agc")) return null;
        const m = RE.exec(a.href);
        return m ? { a: a, k: (m[1] === "sub" ? "s" : "a") + m[2] } : null;
    }
    document.addEventListener("mouseover", (e) => {
        const t = target(e);
        if (!t) return;
        if (t.a === cur) return;
        hide();
        cur = t.a;
        warmTimer = setTimeout(() => getItem(t.k), 250);
        timer = setTimeout(() => show(t.a, t.k), DELAY);
    });
    document.addEventListener("mouseout", (e) => {
        if (!cur) return;
        const to = e.relatedTarget;
        if (to && cur.contains(to)) return;
        if (e.target === cur || cur.contains(e.target)) hide();
    });
    document.addEventListener("mousedown", hide, true);
    window.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("blur", hide);

    function start() {
        retarget(document);
        const feed = document.getElementById("blotter_content") || document.body;
        new MutationObserver((muts) => {
            for (const m of muts) for (const n of m.addedNodes) if (n.nodeType === 1 && n.querySelector && !(typeof n.className === "string" && /(^| )sd-/.test(n.className))) retarget(n);
        }).observe(feed, { childList: true, subtree: true });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
    else start();
})();
