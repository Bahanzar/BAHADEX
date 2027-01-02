/* The theme on Steam's web pages: live theme changes, readable text on Light, the cart button, hidden helper pages. */
(function () {
    "use strict";
    /* For FirstWebPage.js: the theme is on this page */
    try { window.SteamClient.BrowserView.PostMessageToParent("sd-alive", "1"); } catch (e) {}
    /* Asked once for all scripts, after the page has loaded: four open questions at closing hold up Steam for 30 s. */
    const mill = () => [window.Millennium, window.opener && window.opener.Millennium].find((m) => m && typeof m.callServerMethod === "function");
    let ask = null, askedAt = 0;
    window.sdConfig = window.sdConfig || ((fresh) => {
        if (ask && (!askedAt || (!fresh && Date.now() - askedAt < 10000))) return ask;
        askedAt = 0;
        ask = (async () => {
            try {
                for (let i = 0; i < 40 && !fresh && document.readyState !== "complete"; i++) await new Promise((r) => setTimeout(r, 100));
                if (!fresh) await new Promise((r) => setTimeout(r, 300));
                for (let i = 0; i < 100 && !mill(); i++) await new Promise((r) => setTimeout(r, 100));
                const raw = mill() ? await mill().callServerMethod("core", "Core_GetBackendConfig") : null;
                return typeof raw === "string" ? JSON.parse(raw) : raw;
            } catch (e) { return null; } finally { askedAt = Date.now(); }
        })();
        return ask;
    });
    if (location.hostname === "store.steampowered.com" && location.hash === "#sd-follow-bridge") {
        if (window.__sdFollowBridge) return;
        window.__sdFollowBridge = true;
        const bv = window.SteamClient && window.SteamClient.BrowserView;
        if (bv && typeof bv.RegisterForMessageFromParent === "function" && typeof bv.PostMessageToParent === "function") {
            const CUR_MON = {
                jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2, apr: 3, april: 3,
                may: 4, jun: 5, june: 5, jul: 6, july: 6, aug: 7, august: 7,
                sep: 8, sept: 8, september: 8, oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11,
            };
            const parseCurDate = (raw) => {
                const s = String(raw || "").replace(/,/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
                if (!s) return 0;
                let day = 0, mon = -1, yr = 0;
                let m = /^(\d{1,2})\s+([a-z]+)(?:\s+(\d{4}))?$/.exec(s);
                if (m) { day = Number(m[1]); mon = CUR_MON[m[2]] ?? -1; yr = m[3] ? Number(m[3]) : 0; }
                else {
                    m = /^([a-z]+)\s+(\d{1,2})(?:\s+(\d{4}))?$/.exec(s);
                    if (m) { mon = CUR_MON[m[1]] ?? -1; day = Number(m[2]); yr = m[3] ? Number(m[3]) : 0; }
                }
                if (mon < 0 || !day) return 0;
                const nowMs = Date.now();
                if (!yr) {
                    yr = new Date(nowMs).getUTCFullYear();
                    if (Date.UTC(yr, mon, day, 12, 0, 0) > nowMs + 86400000) yr--;
                }
                return Math.floor(Date.UTC(yr, mon, day, 12, 0, 0) / 1000);
            };
            bv.RegisterForMessageFromParent((msg, raw) => {
                /* Read only: the theme never changes the Steam account */
                if (msg !== "sd-curator-recs") return;
                let p = null;
                try { p = JSON.parse(raw); } catch (e) { return; }
                if (!p || !p.reqId) return;
                if (msg === "sd-curator-recs") {
                    const replyRec = (payload) => {
                        try { bv.PostMessageToParent("sd-curator-recs-res", JSON.stringify(Object.assign({ reqId: p.reqId }, payload))); } catch (e) {}
                    };
                    const cid = Number(p.clanid);
                    if (!cid) { replyRec({ ok: false, ts: [] }); return; }
                    const cnt = Math.min(60, Math.max(1, Number(p.count) || 40));
                    const parseHtml = (html, isRel) => {
                        const doc = new DOMParser().parseFromString(html || "", "text/html");
                        const nowS = Math.floor(Date.now() / 1000);
                        const ts = [];
                        const items = p.withItems ? [] : null;
                        let creator = !!isRel;
                        doc.querySelectorAll(".recommendation").forEach((el) => {
                            if (el.querySelector(".color_created")) creator = true;
                            const dt = el.querySelector(".curator_review_date");
                            const t = parseCurDate(dt ? dt.textContent : "");
                            if (t && t <= nowS + 86400) ts.push(t);
                            if (items && t && t <= nowS + 86400) {
                                const appEl = el.querySelector("[data-ds-appid]");
                                const app = appEl ? Number(String(appEl.getAttribute("data-ds-appid") || "").split(",")[0]) : 0;
                                const v = creator ? null : (el.querySelector(".color_not_recommended") ? 1 : el.querySelector(".color_informational") ? 2 : 0);
                                const dEl = el.querySelector(".recommendation_desc");
                                const desc = dEl ? String(dEl.textContent || "").trim().replace(/^["“]|["”]$/g, "").trim() : "";
                                if (app) items.push({ app, t, v, desc });
                            }
                        });
                        return { ts, items, creator };
                    };
                    const askSort = (sort) => fetch(
                        "https://store.steampowered.com/curator/" + cid + "/ajaxgetfilteredrecommendations/render/?query=&start=0&count=" + cnt + "&tagids=&sort=" + sort + "&app_types=&curations=&reset=false&l=english",
                        { credentials: "include", signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined }
                    ).then((r) => (r.ok ? r.json().catch(() => null) : null));
                    askSort("recent").then((j) => {
                        if (!j) { replyRec({ ok: false, ts: [] }); return; }
                        const r1 = parseHtml(j.results_html, false);
                        if (r1.ts.length > 0 || (Number(j.total_count) || 0) > 0) {
                            replyRec({ ok: true, total: Number(j.total_count) || 0, isCreator: r1.creator, ts: r1.ts, items: r1.items || undefined });
                            return;
                        }
                        return askSort("newreleases").then((j2) => {
                            if (!j2) { replyRec({ ok: true, total: 0, isCreator: false, ts: [], items: p.withItems ? [] : undefined }); return; }
                            const r2 = parseHtml(j2.results_html, true);
                            replyRec({ ok: true, total: Number(j2.total_count) || 0, isCreator: r2.ts.length > 0 || r2.creator, isRelease: r2.ts.length > 0, ts: r2.ts, items: r2.items || undefined });
                        });
                    }).catch((e) => replyRec({ ok: false, ts: [], err: String(e && e.message || e) }));
                    return;
                }
            });
            const ready = () => { try { bv.PostMessageToParent("sd-follow-ready", "1"); } catch (e) {} };
            if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready, { once: true });
            else ready();
        }
        return;
    }
    /* Hidden page for the card on a person: reads what a profile shows to everyone */
    if (location.hostname === "steamcommunity.com" && location.hash === "#sd-profile-bridge") {
        if (window.__sdProfileBridge) return;
        window.__sdProfileBridge = true;
        const bv = window.SteamClient && window.SteamClient.BrowserView;
        if (!bv || typeof bv.RegisterForMessageFromParent !== "function" || typeof bv.PostMessageToParent !== "function") return;
        const get = async (u) => {
            const r = await fetch(u, { credentials: "same-origin", signal: AbortSignal.timeout(7000) });
            if (r.status === 429) throw new Error("busy");
            if (!r.ok) throw new Error("no");
            return r.text();
        };
        const txt = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : "");
        const num = (s) => Number((/\d[\d.,]*/.exec(s) || ["0"])[0].replace(/[.,]/g, ""));
        async function read(sid) {
            const [x, h] = await Promise.all([get("/profiles/" + sid + "/?xml=1"), get("/profiles/" + sid + "/")]);
            const X = new DOMParser().parseFromString(x, "text/xml"), H = new DOMParser().parseFromString(h, "text/html");
            const f = (t) => txt(X.querySelector("profile > " + t));
            const flag = H.querySelector("img.profile_flag"), src = flag ? flag.getAttribute("src") || "" : "";
            const cc = (/\/countryflags\/([a-z]{2})\.\w+/i.exec(src) || [])[1] || "";
            const out = {
                ok: true, real: txt(H.querySelector(".header_real_name bdi")).slice(0, 60), cc: cc.toUpperCase(),
                flag: cc && /^https:\/\/[\w.-]+\.steamstatic\.com\//.test(src) ? src : "",
                vac: 0, game: 0, days: -1, other: [], trade: /^(None)?$/i.test(f("tradeBanState")) ? "" : f("tradeBanState"),
            };
            const box = H.querySelector(".profile_ban_status");
            if (box) {
                box.querySelectorAll(".profile_ban").forEach((b) => {
                    const a = b.querySelector("a[href]"), ref = a ? a.getAttribute("href") : "", info = b.querySelector(".profile_ban_info");
                    if (info) info.remove();
                    const line = txt(b), n = num(line) || -1;
                    if (/7849-Radz-6869/i.test(ref) || (!ref && /VAC/.test(line))) out.vac = n;
                    else if (/6899-IOSK-9514/i.test(ref)) out.game = n;
                    else if (line && !out.trade) out.other.push(line.slice(0, 80));
                    b.remove();
                });
                const left = txt(box);
                if (/\d/.test(left)) out.days = num(left);
            }
            if (!out.vac && f("vacBanned") === "1") out.oldVac = true;
            return out;
        }
        let line = Promise.resolve();
        bv.RegisterForMessageFromParent((msg, raw) => {
            if (msg !== "sd-profile") return;
            let p = null;
            try { p = JSON.parse(raw); } catch (e) { return; }
            if (!p || !p.reqId || !/^\d{17}$/.test(p.sid)) return;
            line = line.then(() => read(p.sid)).catch((e) => ({ ok: false, busy: !!e && e.message === "busy" })).then((v) => {
                bv.PostMessageToParent("sd-profile-res", JSON.stringify(Object.assign({ reqId: p.reqId }, v)));
            });
        });
        const ready = () => bv.PostMessageToParent("sd-profile-ready", "1");
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready, { once: true }); else ready();
        return;
    }
    if (location.hash === "#sd-reset-bridge") {
        if (window.__sdResetBridge) return;
        window.__sdResetBridge = true;
        const bv = window.SteamClient && window.SteamClient.BrowserView;
        if (!bv || typeof bv.RegisterForMessageFromParent !== "function" || typeof bv.PostMessageToParent !== "function") return;
        bv.RegisterForMessageFromParent((msg) => {
            if (msg !== "sd-reset") return;
            try {
                Object.keys(localStorage).forEach((k) => { if (/^sd-/.test(k)) localStorage.removeItem(k); });
                localStorage.setItem("sd-web-reset-pending", "1");
            } catch (e) {}
            const dbs = ["sd-store-hovermeta", "sd-critics-db", "sd-wl-itad", "sd-top100"];
            let blocked = false;
            const jobs = dbs.map((n) => new Promise((res) => {
                try {
                    const req = indexedDB.deleteDatabase(n);
                    req.onsuccess = () => res(true);
                    req.onerror = () => { blocked = true; res(false); };
                    req.onblocked = () => { blocked = true; };
                } catch (e) { blocked = true; res(false); }
            }));
            Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, 1200))]).then(() => {
                if (!blocked) { try { localStorage.removeItem("sd-web-reset-pending"); } catch (e) {} }
                bv.PostMessageToParent("sd-reset-done", "1");
            });
        });
        const ready = () => bv.PostMessageToParent("sd-reset-ready", "1");
        if (document.readyState === "complete") ready(); else window.addEventListener("load", ready, { once: true });
        return;
    }
    if (window.__sdLightWeb) return;
    window.__sdLightWeb = true;
    const fetchSig = () => (typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined);

    if (location.hostname === "store.steampowered.com") {
        try {
            if (localStorage.getItem("sd-web-reset-pending") === "1") {
                localStorage.removeItem("sd-web-reset-pending");
                ["sd-store-hovermeta", "sd-critics-db", "sd-wl-itad", "sd-top100"].forEach((n) => { try { indexedDB.deleteDatabase(n); } catch (e) {} });
            }
        } catch (e) {}
        try {
            const drop = [];
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && (k === "sd-cine-volume" || k.indexOf("sd-appart-v1-") === 0)) drop.push(k);
            }
            drop.forEach((k) => localStorage.removeItem(k));
        } catch (e) {}
    }

    const THEME_RE = /\/themes\/(DeepNight|Oled|Dark|Light|Custom)\.css/;
    const VALID_THEMES = { DeepNight: 1, Oled: 1, Dark: 1, Light: 1 };
    const ACCENT_RE = /\/config\/accent\/([A-Za-z]+)\.css/;
    const file = (v) => String(v || "").replace(/\s+/g, "");
    const safeTheme = (v) => { const f = file(v); return VALID_THEMES[f] ? f : "Dark"; };
    const themeLinks = () => [...document.querySelectorAll("link[href]")].filter((l) => THEME_RE.test(l.href));

    async function readSettings(fresh) {
        return Promise.race([window.sdConfig(fresh), new Promise((r) => setTimeout(r, 18000))]).then((o) => {
            const t = o && o.themes;
            const conds = t && t.conditions;
            if (!conds) return null;
            const c = conds[t.activeTheme] || conds.BAHADEX || Object.values(conds).find((x) => x && x.Theme);
            return c && c.Theme ? { theme: safeTheme(c.Theme), accent: c["Accent Color"] } : null;
        }).catch(() => null);
    }

    const BASE_RE = /^(https?:\/\/[^?#]+?\/themes\/[^/?#]+)\/(?:themes|webkit|config)\//i;
    function themeBase(all) {
        for (const l of all) {
            const m = l.href.match(BASE_RE);
            if (m) return m[1];
        }
        for (const s of document.querySelectorAll("script[src]")) {
            const m = s.src.match(BASE_RE);
            if (m) return m[1];
        }
        return "";
    }

    function swapLink(l, href) {
        if (l.href === href) return;
        if (l.__sdNext) {
            if (l.__sdNext.href === href) return;
            l.__sdNext.remove();
        }
        const n = l.cloneNode(false);
        n.removeAttribute("id");
        n.href = href;
        l.__sdNext = n;
        n.addEventListener("load", () => {
            if (l.__sdNext !== n) return;
            l.remove();
            requestAnimationFrame(() => document.dispatchEvent(new CustomEvent("sd-theme")));
        }, { once: true });
        n.addEventListener("error", () => {
            if (l.__sdNext !== n) return;
            n.remove();
            l.__sdNext = null;
            l.href = href;
        }, { once: true });
        l.after(n);
    }

    function fix(want) {
        const all = [...document.querySelectorAll("link[href]")];
        const tFile = safeTheme(want.theme);
        let foundTheme = false;
        for (const l of all) {
            const m = l.href.match(THEME_RE);
            if (!m) continue;
            foundTheme = true;
            if (m[1] !== tFile) swapLink(l, l.href.replace(THEME_RE, "/themes/" + tFile + ".css"));
        }
        if (!foundTheme) {
            const base = themeBase(all);
            if (base && document.head) {
                const l = document.createElement("link");
                l.rel = "stylesheet";
                l.href = base + "/themes/" + tFile + ".css";
                document.head.append(l);
            }
        }
        if (want.accent) for (const l of all) {
            const m = l.href.match(ACCENT_RE);
            if (m && m[1] !== file(want.accent)) swapLink(l, l.href.replace(ACCENT_RE, "/config/accent/" + file(want.accent) + ".css"));
        }
    }

    const CACHE = "sd-web-theme";
    let cached = null;
    try {
        const c = JSON.parse(localStorage.getItem(CACHE) || "null");
        if (c && VALID_THEMES[c.theme]) cached = { theme: c.theme, accent: c.accent || "" };
    } catch (e) { cached = null; }

    if (themeLinks().length) cached = null;
    let want = cached;
    const isLight = () => (want ? want.theme === "Light" : themeLinks().some((l) => /\/Light\.css/.test(l.href)));

    const SURF = [[0.11, "--bx-sunk"], [0.2, "--bx-window"], [0.32, "--bx-panel"], [0.44, "--bx-control"]];
    let done = new WeakSet();
    let queued = new WeakSet();

    function parse(s) {
        if (!s || s === "transparent") return null;
        let m = s.match(/^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)$/);
        if (m) {
            const r = m[1] * 255, g = m[2] * 255, b = m[3] * 255, a = m[4] != null ? +m[4] : 1;
            return (isFinite(r) && isFinite(g) && isFinite(b) && isFinite(a)) ? { r, g, b, a } : null;
        }
        m = s.match(/^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)$/);
        if (m) {
            const r = +m[1], g = +m[2], b = +m[3], a = m[4] != null ? +m[4] : 1;
            return (isFinite(r) && isFinite(g) && isFinite(b) && isFinite(a)) ? { r, g, b, a } : null;
        }
        return null;
    }
    const lum = (c) => (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
    const sat = (c) => { const mx = Math.max(c.r, c.g, c.b); return mx ? (mx - Math.min(c.r, c.g, c.b)) / mx : 0; };

    const hue = (c) => {
        const mx = Math.max(c.r, c.g, c.b), d = mx - Math.min(c.r, c.g, c.b);
        if (!d) return 0;
        const h = mx === c.r ? ((c.g - c.b) / d) % 6 : mx === c.g ? (c.b - c.r) / d + 2 : (c.r - c.g) / d + 4;
        return (h * 60 + 360) % 360;
    };
    let accent = null, accentAt = -1e9;
    function readAccent() {
        if (performance.now() - accentAt < 1000) return;
        accentAt = performance.now();
        const p = document.createElement("span");
        p.style.cssText = "display:none;color:var(--accent)";
        document.documentElement.appendChild(p);
        accent = parse(getComputedStyle(p).color);
        p.remove();
    }
    const isAccent = (c) => !!accent && c.a > 0.9 && Math.abs(c.r - accent.r) < 3 && Math.abs(c.g - accent.g) < 3 && Math.abs(c.b - accent.b) < 3;
    function surface(c) {
        if (!c || c.a < 0.3 || isAccent(c)) return null;
        const L = lum(c);
        if (!isFinite(L) || L >= 0.44 || (sat(c) > 0.7 && L > 0.15)) return null;
        if (sat(c) > 0.5 && L > 0.15 && hue(c) >= 70 && hue(c) <= 130) return null;
        const hit = SURF.find(([max]) => L < max);
        if (!hit) return null;
        const v = "var(" + hit[1] + ")";
        return c.a > 0.97 ? v : "color-mix(in srgb, " + v + " " + Math.round(c.a * 100) + "%, transparent)";
    }

    const onWorkshop = location.hostname === "steamcommunity.com" && /^\/(?:app\/\d+\/)?workshop\b/i.test(location.pathname);
    /* A saturated colour darkened until it reads on the theme's darkest light surface (--bx-sunk) */
    const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    function darkShare(c) {
        for (const p of [55, 48, 42, 36, 30]) {
            const k = p / 100, y = 0.2126 * lin(c.r * k) + 0.7152 * lin(c.g * k) + 0.0722 * lin(c.b * k);
            if (0.7753 / (y + 0.05) >= 4.6) return p;
        }
        return 25;
    }
    /* Half see-through bars of sale pages, over the event's dark pattern */
    const SOLID = ".T7waTVmQ-5w-, .fD3uO-2SB9A-";
    const stopsOf = (bi) => (bi.match(/rgba?\([^)]*\)|color\(srgb[^)]*\)/g) || []).map(parse).filter(Boolean);
    function banner(e) {
        const b = e.closest && e.closest("[data-sd-banner]");
        if (b) return b;
        const img = e.firstElementChild, over = img && img.nextElementSibling;
        if (!over || e.childElementCount !== 2 || img.tagName !== "IMG" || !over.textContent.trim()) return null;
        if (getComputedStyle(over).position !== "absolute") return null;
        const w = e.getBoundingClientRect().width;
        if (w && w < 500) return null;
        e.setAttribute("data-sd-banner", "");
        return e;
    }
    const onCartHost = location.hostname === "store.steampowered.com" && /^\/cart\b/i.test(location.pathname);
    function readElem(e, csCache, bgLightCache) {
        if (e.closest && e.closest(".sd-cartbtn, .sd-cp-primary, .sd-cp-line, .sysreq_tab.active, .sd-sm-buy .btn_green_steamui, .sd-sm-cta, .sd-sm-segbtn[aria-pressed=\"true\"], .sd-sm-drow .dlc_highlight_reason, .sd-act-sb.is-on:not(.is-both), .carousel_thumbs > div")) return null;
        if (e.closest && e.closest(".sd-sh-spot-main, .sd-face, .sd-sh-dlogo, .sd-sp-dlogo, .sd-wl-dlogo, .home_seasonal_banner, .home_gift_card_link, .imgWallHover, .RSXs4rVtOK8-, .discovery_queue_overlay")) return null;
        if (onCartHost && e.closest && e.closest("#StoreTemplate") && !e.closest("footer")) return null;
        const top = onWorkshop ? banner(e) : null;
        if (top) {
            const link = e.tagName === "A";
            const own = link || top === e ? null : parse(getComputedStyle(e).color);
            if (own && lum(own) < 0.35) return { e, clearBi: false, bgCol: null, textCol: "#fff", fillCol: null, strokeCol: null };
            return top === e || link ? { e, clearBi: false, bgCol: link ? null : "#16171a", textCol: link ? "#fff" : null, fillCol: null, strokeCol: null } : null;
        }
        const getCs = (n) => {
            let cs = csCache.get(n);
            if (!cs) { cs = getComputedStyle(n); csCache.set(n, cs); }
            return cs;
        };
        const gradientGround = (bi) => {
            if (!/gradient/.test(bi) || /url\(/.test(bi)) return null;
            const all = stopsOf(bi).filter((x) => x.a > 0.3), st = all.filter((x) => x.a > 0.5);
            if (all.length && all.every((x) => surface(x))) return true;
            if (st.length < 2) return null;
            const mean = st.reduce((t, x) => t + lum(x), 0) / st.length;
            return mean < 0.4 ? (st.some(isAccent) ? false : "dark") : mean > 0.6 ? true : null;
        };
        /* true: a light surface, false: a picture or the accent, "dark": a dark colour of Steam's own that stays dark */
        const groundOf = (start) => {
            if (bgLightCache.has(start)) return bgLightCache.get(start);
            let res = true;
            for (let n = start; n && n.nodeType === 1; n = n.parentElement) {
                if (bgLightCache.has(n)) { res = bgLightCache.get(n); break; }
                const cs = getCs(n);
                if (/url\(/.test(cs.backgroundImage)) { res = false; break; }
                const grad = cs.webkitBackgroundClip === "text" ? null : gradientGround(cs.backgroundImage);
                if (grad !== null) { res = grad; break; }
                const under = n.querySelector(":scope > ._1KwVY7BX6rU-");
                if (under) {
                    const u = getCs(under), g = gradientGround(u.backgroundImage), k = parse(u.backgroundColor);
                    if (/url\(/.test(u.backgroundImage)) { res = false; break; }
                    if (g !== null) { res = g; break; }
                    if (k && k.a > 0.5) { res = !!surface(k) || lum(k) > 0.6 ? true : "dark"; break; }
                }
                const c = parse(cs.backgroundColor);
                if (c && c.a > 0.5) {
                    if (surface(c)) { res = true; break; }
                    res = lum(c) > 0.6 && sat(c) < 0.5;
                    if (!res && lum(c) < 0.3 && !isAccent(c)) res = "dark";
                    break;
                }
            }
            bgLightCache.set(start, res);
            return res;
        };
        const isBgLight = (start) => groundOf(start) === true;
        /* Text laid over a picture that is a neighbour in the page, not a background */
        const onPicture = (n) => {
            if (n.closest('[class^="sd-"]:not(html, body)')) return false;
            const own = parse(getCs(n).backgroundColor), r = n.getBoundingClientRect();
            if (!r.width || (own && own.a >= 0.3)) return false;
            const x = r.left + r.width / 2, y = r.top + r.height / 2;
            for (let p = n.parentElement, i = 0; p && i < 4; p = p.parentElement, i++) {
                for (const m of p.querySelectorAll(":scope > img, :scope > * > img, :scope > video, :scope > * > video")) {
                    if (m.width < 90) continue;
                    const q = m.getBoundingClientRect();
                    if (q.left <= x && q.right >= x && q.top <= y && q.bottom >= y) return true;
                }
                const c = parse(getCs(p).backgroundColor);
                if (c && c.a >= 0.3) return false;
            }
            return false;
        };

        const cs = getCs(e);
        const bi = cs.backgroundImage;
        let clearBi = false, bgCol = null, textCol = null, fillCol = null, strokeCol = null;

        /* Text drawn as a light grey gradient */
        if (cs.webkitBackgroundClip === "text") {
            const stops = (bi.match(/rgba?\([^)]*\)|color\(srgb[^)]*\)/g) || []).map(parse).filter((c) => c && c.a > 0.3);
            if (!stops.length || !stops.every((c) => sat(c) <= 0.35 && lum(c) >= 0.55) || !isBgLight(e)) return null;
            return { e, clearBi: true, bgCol, textCol: "var(--bx-text)", fillCol, strokeCol, textFill: true };
        }
        if (bi && bi !== "none" && !/url\(/.test(bi)) {
            const stops = stopsOf(bi);
            const solid = stops.filter((c) => c.a > 0.3);
            if (solid.length && solid.every((c) => surface(c))) {
                clearBi = true;
                bgCol = surface(solid[0]);
            }
        }
        if (!/url\(/.test(bi || "")) {
            const bc = parse(cs.backgroundColor);
            const s = surface(bc);
            if (s && e.matches(SOLID)) bgCol = "var(--bx-panel)";
            else if (s) bgCol = bc.a < 0.9 && e.parentElement && !isBgLight(e.parentElement) ? "color-mix(in srgb, var(--bx-panel) 90%, transparent)" : s;
            else if (bc && bc.a >= 0.08 && bc.a < 0.3 && lum(bc) < 0.11 && (cs.position === "static" || cs.position === "relative")) bgCol = "var(--bx-panel)";
        }
        if (bgCol) bgLightCache.set(e, true);

        const tag = (e.tagName || "").toLowerCase();
        const mapLightNeutral = (c) => {
            const L = lum(c) * (c.a < 0.99 ? c.a : 1);
            return "var(" + (L >= 0.85 ? "--bx-text" : L >= 0.68 ? "--bx-text-2" : "--bx-text-3") + ")";
        };

        if (e.namespaceURI === "http://www.w3.org/2000/svg" && /^(svg|path|circle|ellipse|rect|polygon|polyline|line)$/.test(tag)) {
            const svg = tag === "svg" ? e : (e.ownerSVGElement || (e.closest && e.closest("svg")));
            if (svg && !svg.querySelector("linearGradient, radialGradient, image")) {
                const r = svg.getBoundingClientRect();
                if (r.width <= 80 && r.height <= 80 && isBgLight(svg)) {
                    if (tag === "svg") {
                        const c = parse(cs.color);
                        if (c && sat(c) <= 0.35 && lum(c) >= 0.55) textCol = mapLightNeutral(c);
                    }
                    const fc = parse(cs.fill);
                    if (fc && fc.a > 0.1 && sat(fc) <= 0.35 && lum(fc) >= 0.55) fillCol = mapLightNeutral(fc);
                    const sc = parse(cs.stroke);
                    if (sc && sc.a > 0.1 && sat(sc) <= 0.35 && lum(sc) >= 0.55) strokeCol = mapLightNeutral(sc);
                }
            }
        } else if (tag !== "img" && tag !== "video") {
            let hasText = /^(input|textarea|select)$/.test(tag);
            for (let n = e.firstChild; n; n = n.nextSibling) {
                if (n.nodeType === 3 && n.textContent.trim()) { hasText = true; break; }
            }
            if (hasText) {
                const c = parse(cs.color);
                if (c && sat(c) <= 0.35 && lum(c) >= 0.42 && isBgLight(e)) {
                    if (!onPicture(e)) textCol = mapLightNeutral(c);
                } else if (c && sat(c) > 0.35 && lum(c) >= 0.45 && isBgLight(e)) {
                    if (!onPicture(e)) textCol = "color-mix(in srgb, " + cs.color + " " + darkShare(c) + "%, #000)";
                } else if (c && c.a > 0.5 && sat(c) <= 0.35 && lum(c) < 0.36 && groundOf(e) === "dark") textCol = "#fff";
            }
        }
        return (clearBi || bgCol || textCol || fillCol || strokeCol) ? { e, clearBi, bgCol, textCol, fillCol, strokeCol } : null;
    }

    let queue = [], at = 0;
    let running = false;
    function pushEl(el) {
        if (!done.has(el) && !queued.has(el)) {
            queued.add(el);
            queue.push(el);
        }
    }
    function kick() {
        if (!running && queue.length > at) { running = true; requestAnimationFrame(step); }
    }
    function add(root) {
        if (root.nodeType !== 1) return;
        pushEl(root);
        for (const e of root.querySelectorAll("*")) pushEl(e);
        kick();
    }
    function addOne(e) { pushEl(e); kick(); }
    function step() {
        if (!isLight()) { queue = []; at = 0; running = false; return; }
        readAccent();
        const end = performance.now() + 8;
        const least = at + 60;
        const csCache = new Map();
        const bgLightCache = new Map();
        const writes = [];
        while (at < queue.length && (at < least || performance.now() < end)) {
            const e = queue[at++];
            queued.delete(e);
            if (!e.isConnected || done.has(e)) continue;
            done.add(e);
            const w = readElem(e, csCache, bgLightCache);
            if (w) writes.push(w);
        }
        for (let i = 0; i < writes.length; i++) {
            const w = writes[i];
            if (w.clearBi) w.e.style.setProperty("background-image", "none", "important");
            if (w.bgCol) w.e.style.setProperty("background-color", w.bgCol, "important");
            if (w.textCol) w.e.style.setProperty("color", w.textCol, "important");
            if (w.textFill) w.e.style.setProperty("-webkit-text-fill-color", "currentcolor", "important");
            if (w.fillCol) w.e.style.setProperty("fill", w.fillCol, "important");
            if (w.strokeCol) w.e.style.setProperty("stroke", w.strokeCol, "important");
            if (w.clearBi || w.bgCol || w.textCol || w.fillCol || w.strokeCol) w.e.setAttribute("data-sd-lt", "1");
        }
        if (at < queue.length && isLight()) requestAnimationFrame(step);
        else { queue = []; at = 0; running = false; }
    }

    function clearLightEl(e) {
        if (!e || !e.hasAttribute || !e.hasAttribute("data-sd-lt")) return;
        e.style.removeProperty("background-image");
        e.style.removeProperty("background-color");
        e.style.removeProperty("color");
        e.style.removeProperty("-webkit-text-fill-color");
        e.style.removeProperty("fill");
        e.style.removeProperty("stroke");
        e.removeAttribute("data-sd-lt");
        done.delete(e);
        queued.delete(e);
    }

    function clearLight() {
        document.querySelectorAll("[data-sd-lt]").forEach(clearLightEl);
        done = new WeakSet();
        queued = new WeakSet();
        queue = [];
        at = 0;
        running = false;
    }

    let lightMo = null;
    function start() {
        add(document.body);
        if (!lightMo) {
            lightMo = new MutationObserver((list) => {
                if (!isLight()) return;
                for (const m of list) for (const n of m.addedNodes) {
                    if (n.nodeType === 3 && m.target.nodeType === 1 && done.has(m.target) && n.data.trim()) { done.delete(m.target); addOne(m.target); }
                    else add(n);
                }
            });
            lightMo.observe(document.body, { childList: true, subtree: true });
        }
    }
    let started = false, lastKey = "", checking = false;
    function go() {
        if (want) fix(want);
        if (!isLight()) {
            if (started) { started = false; clearLight(); }
            return;
        }
        if (started) return;
        started = true;
        if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
    }
    function applyWant(w) {
        if (!w) return;
        const key = safeTheme(w.theme) + "|" + file(w.accent);
        if (key === lastKey && want) return;
        lastKey = key;
        want = w;
        try { localStorage.setItem(CACHE, JSON.stringify({ theme: safeTheme(w.theme), accent: w.accent || "" })); } catch (err) {}
        go();
    }
    function recheck() {
        if (checking || document.hidden) return;
        checking = true;
        readSettings(true).then((w) => { checking = false; applyWant(w); }).catch(() => { checking = false; });
    }
    go();
    readSettings().then(applyWant);
    {
        const target = document.head || document.documentElement;
        const mo = new MutationObserver((list) => {
            for (const m of list) {
                for (const n of m.addedNodes) {
                    if (n.nodeName === "LINK" || n.nodeName === "HEAD") { go(); return; }
                }
            }
        });
        mo.observe(target, { childList: true, subtree: target !== document.head });
        setTimeout(() => mo.disconnect(), 15000);
        window.addEventListener("focus", recheck);
        document.addEventListener("visibilitychange", () => { if (!document.hidden) recheck(); });
    }

    /* Steam sometimes opens a page with dead message functions ("Unknown method"); a new frame brings them back */
    let healed = false;
    function heal() {
        if (healed) return;
        healed = true;
        whenHydrated(() => {
            const f = document.createElement("iframe");
            f.className = "sd-bv";
            f.style.display = "none";
            f.setAttribute("aria-hidden", "true");
            f.tabIndex = -1;
            document.body.append(f);
        });
    }
    function sdBus() {
        if (window.__sdBV) return window.__sdBV;
        const bv = window.SteamClient && window.SteamClient.BrowserView;
        if (!bv || typeof bv.PostMessageToParent !== "function" || typeof bv.RegisterForMessageFromParent !== "function") return null;
        const subs = new Set();
        try {
            bv.RegisterForMessageFromParent((msg, raw) => subs.forEach((f) => { try { f(msg, raw); } catch (e) {} }));
        } catch (e) { heal(); return null; }
        return (window.__sdBV = { on(f) { subs.add(f); return () => subs.delete(f); }, post(m, d) { bv.PostMessageToParent(m, d); } });
    }
    function putSheet(from, to) {
        const here = (x) => (x && (x.affects || []).some((r) => { try { return new RegExp(r).test(location.href); } catch (e) { return false; } }) ? x.src : "");
        const was = here(from), will = here(to), all = [...document.querySelectorAll("link[href]")];
        const at = (src) => (src ? all.find((l) => l.href.split("?")[0].endsWith("/" + src)) : null);
        const old = at(was), base = themeBase(all);
        if (was === will || !base) return;
        if (!will) { if (old) old.remove(); }
        else if (old) return swapLink(old, base + "/" + will);
        else if (!at(will) && document.head) {
            const l = document.createElement("link"), last = all.filter((x) => /\/config\/[^?]+\.css/.test(x.href)).pop();
            l.rel = "stylesheet";
            l.href = base + "/" + will;
            if (last) last.after(l); else document.head.append(l);
        }
        requestAnimationFrame(() => document.dispatchEvent(new CustomEvent("sd-theme")));
    }
    /* Ctrl + Space on a page opens the search box of the Steam window. */
    document.addEventListener("keydown", (e) => {
        if (e.code !== "Space" || !e.ctrlKey || e.shiftKey || e.altKey || e.metaKey || e.repeat) return;
        const bus = sdBus();
        if (!bus) return;
        e.preventDefault();
        e.stopPropagation();
        bus.post("sd-search", "1");
    }, true);
    /* The side menu's shadow, drawn here because Steam puts this page above its own window (MenuShadow.js). */
    let shade = null;
    function menuShadow(side) {
        const id = "sd-menu-shadow", at = side === "right" ? "left: 100vw; transform: scaleX(-1);" : "left: -40px;";
        try { if (side) sessionStorage.setItem(id, side); else sessionStorage.removeItem(id); } catch (e) {}
        if (!shade) {
            if (!side) return;
            /* No element is added: React would build the page again */
            shade = new CSSStyleSheet();
            document.adoptedStyleSheets = [...document.adoptedStyleSheets, shade];
        }
        /* Nothing on the page can stand over its scroll bar, so on the right the bar's own ground carries on the shadow */
        const dark = (a) => "rgb(0 0 0 / calc(" + a + " * var(--sd-menu-dark, 1)))";
        const bar = side === "right" ? " html::-webkit-scrollbar, body::-webkit-scrollbar { background-image: linear-gradient(to left, "
            + dark(0.5) + ", " + dark(0.37) + " 35%, " + dark(0.24) + " 70%, " + dark(0.17) + ") !important; }" : "";
        shade.replaceSync(side ? "html::after { content: ''; position: fixed; top: -40px; bottom: -40px; " + at + " width: 40px; z-index: 2147483647; pointer-events: none;"
            + " box-shadow: var(--sd-menu-shadow, 8px 0 28px -6px rgba(0, 0, 0, 0.7), 3px 0 8px -2px rgba(0, 0, 0, 0.45)); }" + bar : "");
    }
    try { menuShadow(sessionStorage.getItem("sd-menu-shadow") || ""); } catch (e) {}
    (function whenBus(n) {
        const bus = sdBus();
        if (bus) {
            bus.on(onSetting);
            /* A window opened from a page starts with that page's memory; no menu answers there */
            const none = setTimeout(() => menuShadow(""), 3000);
            bus.on((msg, raw) => { if (msg === "sd-menu") { clearTimeout(none); menuShadow(raw); } });
            bus.post("sd-menu?", "1");
        } else if (n < 100) setTimeout(() => whenBus(n + 1), 100);
    })(0);
    function onSetting(msg, raw) {
        if (msg !== "sd-setting") return;
        const d = JSON.parse(raw);
        if (d.name === "Store Game Page") {
            if (/^\/(app|recommended\/morelike)\//.test(location.pathname)) location.reload();
            return;
        }
        if (d.name === "Theme" || d.name === "Accent Color") applyWant({ theme: safeTheme(d.theme), accent: d.accent });
        else putSheet(d.from, d.to);
        document.dispatchEvent(new CustomEvent("sd-setting", { detail: { name: d.name, value: d.value } }));
    }

    /* React replaces the page if it is changed before it has taken it over */
    function whenHydrated(fn) {
        const isReact = () => !!(document.getElementById("StoreTemplate") || document.querySelector('script[src*="/store/ssr/"]'));
        const hasFiber = (e) => !!e && Object.keys(e).some((k) => k.indexOf("__reactFiber$") === 0);
        let n = 0;
        (function tick() {
            if (!document.body || document.readyState === "loading") return setTimeout(tick, 50);
            if (!isReact()) return fn();
            const marks = [document.body, document.getElementById("StoreTemplate"), document.querySelector("footer")].filter(Boolean);
            if (marks.every(hasFiber) || ++n > 80) return requestAnimationFrame(() => requestAnimationFrame(fn));
            setTimeout(tick, 100);
        })();
    }

    if (location.hostname === "store.steampowered.com") (function cart() {
        const TRL = /^tr/i.test(document.documentElement.lang || navigator.language || "");
        const cfg = () => document.getElementById("application_config");
        const tokOf = () => { try { return JSON.parse(cfg().dataset.store_user_config).webapi_token || ""; } catch (e) { return ""; } };
        const ccOf = () => { try { return (JSON.parse(cfg().dataset.userinfo) || {}).country_code || ""; } catch (e) { try { return localStorage.getItem("sd-store-cc") || ""; } catch (e2) { return ""; } } };
        const onCartPage = /^\/(cart|checkout)\b/i.test(location.pathname);
        try { if (ccOf()) localStorage.setItem("sd-store-cc", ccOf()); } catch (e) {}
        const pkgApps = {};
        let btn = null, last = "", seenN = -1;
        function state(c) {
            const items = (c && c.line_items) || [];
            const pkgs = [], bundles = [];
            items.forEach((i) => { if (i.bundleid) bundles.push(+i.bundleid); else if (i.packageid) pkgs.push(+i.packageid); });
            const sub = c && c.subtotal;
            return { n: items.length, total: (sub && sub.formatted_amount) || "", pkgs, bundles, apps: [] };
        }
        function publish(st) {
            const need = st.pkgs.filter((p) => !(p in pkgApps));
            const done = () => {
                st.apps = [].concat(...st.pkgs.map((p) => pkgApps[p] || []));
                const key = JSON.stringify(st);
                if (key === last) return;
                last = key;
                window.__sdCart = st;
                try { window.dispatchEvent(new CustomEvent("sd-cart", { detail: st })); } catch (e) {}
                draw(st);
            };
            if (!need.length) return done();
            const input = { ids: need.map((packageid) => ({ packageid })), context: Object.assign({ language: "english" }, ccOf() ? { country_code: ccOf() } : {}), data_request: {} };
            fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(JSON.stringify(input)), { credentials: "omit", signal: fetchSig() })
                .then((r) => (r.ok ? r.json() : null))
                .then((j) => { ((j && j.response && j.response.store_items) || []).forEach((it) => { if (it && it.id) pkgApps[+it.id] = (it.included_appids || []).map(Number); }); })
                .catch(() => {})
                .then(() => { need.forEach((p) => { if (!(p in pkgApps)) pkgApps[p] = []; }); done(); });
        }
        function draw(st) {
            if (onCartPage || !document.body) return;
            if (!btn) {
                btn = document.createElement("a");
                btn.className = "sd-cartbtn";
                btn.href = "https://store.steampowered.com/cart/";
                btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.4 10.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.76L20 8H6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="19" r="1.6" fill="currentColor"/><circle cx="17" cy="19" r="1.6" fill="currentColor"/></svg><span class="t"></span><b class="n"></b><span class="s"></span>';
                document.body.appendChild(btn);
            }
            btn.hidden = !st.n;
            btn.querySelector(".t").textContent = TRL ? "Sepet" : "Cart";
            btn.querySelector(".n").textContent = String(st.n);
            btn.querySelector(".s").textContent = st.total;
            btn.title = TRL ? "Sepete git" : "Go to your cart";
        }
        let cartInFlight = null;
        let timers = [];
        function readCart() {
            const tok = tokOf();
            if (tok) {
                return fetch("https://api.steampowered.com/IAccountCartService/GetCart/v1?access_token=" + encodeURIComponent(tok) + (ccOf() ? "&user_country=" + ccOf() : ""), { credentials: "omit", signal: fetchSig() })
                    .then((r) => (r.ok ? r.json() : null))
                    .then((j) => (j && j.response ? j.response.cart || {} : null));
            }
            return fetch("https://store.steampowered.com/legal/", { credentials: "same-origin", cache: "no-store", signal: fetchSig() })
                .then((r) => (r.ok ? r.text() : ""))
                .then((h) => {
                    const c = h && new DOMParser().parseFromString(h, "text/html").getElementById("application_config");
                    const a = c && c.dataset.store_user_config ? JSON.parse(c.dataset.store_user_config).accountcart : null;
                    return a ? a.cart || {} : null;
                });
        }
        function cancelSoon() { timers.forEach(clearTimeout); timers = []; }
        function refresh(fromSoon) {
            if (cartInFlight) return cartInFlight;
            cartInFlight = readCart()
                .then((c) => {
                    if (c) {
                        const st = state(c);
                        if (fromSoon && st.n !== seenN) cancelSoon();
                        seenN = st.n;
                        publish(st);
                    }
                })
                .catch(() => {})
                .finally(() => { cartInFlight = null; });
            return cartInFlight;
        }
        function soon() {
            cancelSoon();
            timers = [900, 2500, 6000].map((t) => setTimeout(() => refresh(true), t));
        }
        function first() {
            let c = null;
            try { c = (JSON.parse(cfg().dataset.store_user_config).accountcart || {}).cart || null; } catch (e) { c = null; }
            if (c) { const st = state(c); seenN = st.n; publish(st); } else refresh();
        }
        whenHydrated(first);
        document.addEventListener("click", (e) => {
            const t = e.target && e.target.closest && e.target.closest("a, button, [role=button], .btn_addtocart, .newmodal, [role=dialog]");
            if (!t) return;
            const href = (t.getAttribute && t.getAttribute("href")) || "";
            const cls = typeof t.className === "string" ? t.className : "";
            const dlg = t.closest(".newmodal, [role=dialog]");
            const inCartDlg = !!(dlg && dlg.querySelector('a[href*="/cart"]'));
            if (/ToCart|Cart\(|removeFrom/i.test(href) || t.closest(".btn_addtocart, .sd-sm-cta") || inCartDlg || /cart/i.test(cls)) soon();
        }, true);
        document.addEventListener("sd-cart-added", () => { cancelSoon(); Promise.resolve(cartInFlight).then(() => refresh()); });
        window.addEventListener("pageshow", (e) => { if (e.persisted) refresh(); });
        document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
    })();

    if (location.hostname === "store.steampowered.com") (function cartPage() {
        const onCart = /^\/cart\b/i.test(location.pathname);
        const rgba = (s) => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(",").map((x) => parseFloat(x)); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
        const done = new WeakSet();
        const kept = new WeakMap();
        let classObsStarted = false;
        function ensureClassObs() {
            if (classObsStarted || !document.body) return;
            classObsStarted = true;
            new MutationObserver((list) => {
                for (const m of list) {
                    const set = kept.get(m.target);
                    if (set) set.forEach((k) => { if (!m.target.classList.contains(k)) m.target.classList.add(k); });
                }
            }).observe(document.body, { attributes: true, attributeFilter: ["class"], subtree: true });
        }
        function untag(e, k) {
            if (!e) return;
            const set = kept.get(e);
            if (set) set.delete(k);
            e.classList.remove(k);
        }
        function tag(e, k) {
            if (!e) return;
            e.classList.add(k);
            if (k === "sd-cp-primary" || k === "sd-cp-line" || k === "sd-cp-clearbg") {
                clearLightEl(e);
                if (k === "sd-cp-primary") e.querySelectorAll("[data-sd-lt]").forEach(clearLightEl);
            }
            let set = kept.get(e);
            if (!set) { set = new Set(); kept.set(e, set); }
            set.add(k);
            ensureClassObs();
        }
        function readCartEl(e) {
            if (done.has(e) || !(e instanceof HTMLElement) || e.closest(".sd-cartbtn")) return null;
            const cs = getComputedStyle(e);
            const c = rgba(cs.backgroundColor), img = cs.backgroundImage || "none";
            const h = e.offsetHeight, tn = e.tagName;
            const tags = [];
            if (tn === "FOOTER") tags.push("sd-cp-foot");
            else if (c && c.a > 0.9 && c.r < 70 && c.g > 120 && c.b > 220) tags.push(h <= 4 ? "sd-cp-line" : "sd-cp-primary");
            else if (c && c.a > 0.1 && c.a < 0.45 && c.r < 12 && c.g < 12 && c.b < 12 && h > 20) tags.push("sd-cp-panel");
            else if (/rgba\(103, 193, 245/.test(img)) tags.push("sd-cp-panel");
            else if (c && c.a > 0.9 && (tn === "A" || tn === "BUTTON" || (h <= 34 && e.querySelector("span"))) && c.r >= 45 && c.r <= 95 && c.b >= c.r && c.b - c.r < 30) tags.push("sd-cp-btn");
            else if (c && c.a > 0.9 && h > 0 && h <= 8 && c.r >= 50 && c.r <= 80 && c.b > c.r) tags.push("sd-cp-none");
            else if (onCart && e.offsetWidth > 400 && h > 120 && e.closest("#StoreTemplate") && !e.closest(".sd-ci-list, .sd-cs-col, .sd-cp-panel, .sd-own, footer, .ModalPosition, .FullModalOverlay, [role=dialog]")) {
                if ((img !== "none" && !/deepnight-bg/i.test(img)) || (c && c.a > 0 && c.b > c.r + 4)) tags.push("sd-cp-clearbg");
            }
            const t = rgba(cs.color);
            if (t && Math.abs(t.r - 198) < 6 && Math.abs(t.g - 212) < 6 && Math.abs(t.b - 223) < 6) tags.push("sd-cp-tx");
            else if (t && t.b > t.r && t.r > 120 && t.r < 185 && t.b - t.r < 25) tags.push("sd-cp-mut");
            return tags.length ? { e, tags } : null;
        }
        function paint(root) {
            if (!root || !root.querySelectorAll) return;
            const batch = [];
            const r0 = readCartEl(root);
            if (r0) batch.push(r0);
            const all = root.querySelectorAll("*");
            for (let i = 0; i < all.length; i++) {
                const r = readCartEl(all[i]);
                if (r) batch.push(r);
            }
            for (let i = 0; i < batch.length; i++) {
                const b = batch[i];
                for (let j = 0; j < b.tags.length; j++) tag(b.e, b.tags[j]);
                done.add(b.e);
            }
        }
        function hideMenu() {
            const tpl = document.getElementById("StoreTemplate");
            const f = tpl && tpl.querySelector("form input");
            if (!f) return false;
            let el = f;
            while (el && el !== tpl && !(el.offsetHeight >= 40 && el.offsetHeight <= 80 && el.offsetWidth >= innerWidth * 0.8 && el.querySelector('a[href*="wishlist"]'))) el = el.parentElement;
            if (!el || el === tpl) return false;
            const up = el.parentElement;
            if (up && up !== tpl && up.offsetHeight <= 80 && up.offsetHeight >= el.offsetHeight) el = up;
            tag(el, "sd-cp-menu");
            const box = el.parentElement && el.parentElement.parentElement;
            const sec = box && box.querySelector(":scope > section");
            if (sec) tag(sec, "sd-cp-sect");
            return true;
        }
        let queue = [], raf = 0;
        function later(n) {
            queue.push(n);
            if (!raf) raf = requestAnimationFrame(() => { raf = 0; const q = queue; queue = []; q.forEach(paint); if (onCart && !document.querySelector(".sd-cp-menu")) hideMenu(); if (onCart) { cards(); document.documentElement.classList.add("sd-cartready"); } });
        }
        function start() {
            if (onCart) {
                document.documentElement.classList.add("sd-cartpage");
                later(document.body);
                [700, 2000, 5000].forEach((t) => setTimeout(() => later(document.body), t));
            }
            new MutationObserver((list) => {
                for (const m of list) {
                    for (const n of m.addedNodes) {
                        if (n.nodeType !== 1 || (n.closest && n.closest(".sd-own"))) continue;
                        if (onCart || (n.closest && n.closest(".FullModalOverlay, .ModalPosition, [role=dialog]")) || (n.querySelector && n.querySelector(".ModalPosition, [role=dialog]"))) later(n);
                    }
                    if (onCart && m.removedNodes.length && m.target.nodeType === 1 && !(m.target.closest && m.target.closest(".sd-own"))) {
                        const gone = [...m.removedNodes].some((n) => !(n.nodeType === 1 && n.classList && n.classList.contains("sd-own")));
                        if (gone) later(m.target);
                    }
                }
            }).observe(document.body, { childList: true, subtree: onCart });
            if (onCart) ensureClassObs();
            else if (document.getElementById("StoreTemplate")) (function menuAway(n) {
                if (!hideMenu() && n < 12) setTimeout(menuAway, 400, n + 1);
            })(0);
        }

        const TRC = /^tr/i.test(document.documentElement.lang || navigator.language || "");
        let owned = null, ownedP = null;
        const bundleInfo = {}, chipExpanded = {}, discEnd = {};
        let bWant = [], bTimer = 0;
        function extractDiscEnd(it) {
            if (!it) return 0;
            const nowS = Math.floor(Date.now() / 1000);
            const pick = (bp) => {
                const ds = bp && bp.active_discounts;
                if (!Array.isArray(ds)) return 0;
                let best = 0;
                ds.forEach((d) => {
                    const t = Number(d && d.discount_end_date) || 0;
                    if (t > nowS && (!best || t < best)) best = t;
                });
                return best;
            };
            const direct = pick(it.best_purchase_option);
            if (direct) return direct;
            const inc = (it.included_items && (it.included_items.included_apps || it.included_items.apps)) || [];
            let earliest = 0;
            inc.forEach((a) => {
                const t = pick(a && a.best_purchase_option);
                if (t && (!earliest || t < earliest)) earliest = t;
            });
            return earliest;
        }
        function formatSaleEnd(ts) {
            const nowS = Math.floor(Date.now() / 1000);
            const diff = ts - nowS;
            if (!ts || diff <= 0) return null;
            const loc = TRC ? "tr-TR" : "en-US";
            const d = new Date(ts * 1000);
            const full = d.toLocaleString(loc, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
            const tip = TRC ? "İndirim bitişi: " + full : "Offer ends: " + full;
            const urgent = diff < 48 * 3600;
            let text = "";
            if (diff < 3600) {
                const m = Math.max(1, Math.round(diff / 60));
                text = TRC ? m + " dk kaldı" : "Ends in " + m + "m";
            } else if (diff < 24 * 3600) {
                const h = Math.max(1, Math.round(diff / 3600));
                text = TRC ? h + " sa kaldı" : "Ends in " + h + "h";
            } else if (urgent) {
                const h = Math.round(diff / 3600);
                text = TRC ? h + " sa kaldı" : "Ends in " + h + "h";
            } else {
                const opt = { day: "numeric", month: "short" };
                if (d.getFullYear() !== new Date().getFullYear()) opt.year = "numeric";
                const ds = d.toLocaleDateString(loc, opt);
                text = TRC ? "Bitiş: " + ds : "Ends " + ds;
            }
            return { text, tip, urgent };
        }
        function ownedApps() {
            if (ownedP) return ownedP;
            ownedP = fetch("/dynamicstore/userdata/", { credentials: "include", signal: fetchSig() })
                .then((r) => {
                    if (!r.ok) throw new Error("HTTP " + r.status);
                    return r.json();
                })
                .then((j) => { owned = new Set(((j && j.rgOwnedApps) || []).map(Number)); return owned; })
                .catch(() => { ownedP = null; return owned || new Set(); });
            return ownedP;
        }
        function askBundles() {
            bTimer = 0;
            const keys = bWant.filter((k) => !(k in bundleInfo));
            bWant = [];
            if (!keys.length) return;
            keys.forEach((k) => { bundleInfo[k] = null; });
            let cc = "";
            try { cc = localStorage.getItem("sd-store-cc") || ""; } catch (e) { cc = ""; }
            const reqIds = keys.map((k) => {
                const [kind, id] = k.split(":");
                return kind === "sub" ? { packageid: +id } : { bundleid: +id };
            });
            const input = { ids: reqIds, context: { language: TRC ? "turkish" : "english", country_code: /^[A-Z]{2}$/.test(cc) ? cc : "US" }, data_request: { include_included_items: true } };
            Promise.all([
            fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(JSON.stringify(input)), { credentials: "omit", signal: fetchSig() })
                    .then((r) => (r.ok ? r.json() : null)).catch(() => null),
                ownedApps(),
            ]).then(([j]) => {
                ((j && j.response && j.response.store_items) || []).forEach((it) => {
                    if (!it || !it.id) return;
                    const kind = (it.item_type === 1 || /^\/?sub\//i.test(it.store_url_path || "")) ? "sub" : "bundle";
                    const bKey = kind + ":" + (+it.id);
                    const endT = extractDiscEnd(it);
                    if (endT) discEnd[bKey] = endT;
                    bundleInfo[bKey] = (((it.included_items || {}).included_apps) || []).filter((a) => a && a.id).map((a) => {
                        const bp = a.best_purchase_option && !a.best_purchase_option.bundleid ? a.best_purchase_option : null;
                        return {
                            id: +a.id,
                            name: a.name || "",
                            type: +a.type || 0,
                            price: (bp && bp.formatted_final_price) || "",
                            orig: (bp && bp.formatted_original_price) || "",
                        };
                    });
                });
                document.querySelectorAll(".sd-ci[data-sd-bundle]").forEach((c) => chips(c));
                arrange();
            });
        }
        function chips(card, force) {
            const key = card.dataset.sdBundle || "";
            const isSub = key.indexOf("sub:") === 0;
            let parts = bundleInfo[key];
            if ((!parts || !parts.length) && isSub && owned) {
                const incLinks = [...card.querySelectorAll('.sd-ci-inc a[href*="/app/"]')];
                if (incLinks.length >= 2) {
                    parts = incLinks.map((a) => {
                        const m = (a.getAttribute("href") || "").match(/\/app\/(\d+)/);
                        return m ? { id: +m[1], name: a.textContent.trim(), price: "" } : null;
                    }).filter(Boolean);
                }
            }
            if (!parts || !parts.length || (isSub && parts.length < 2) || !owned) return;
            let box = card.querySelector(".sd-ci-chips");
            if (box && !force) return;
            const name = card.querySelector(".sd-ci-name");
            if (!name) return;
            const sortPart = (a, b) => (a.type === 4 ? 1 : 0) - (b.type === 4 ? 1 : 0);
            const mine = parts.filter((p) => owned.has(p.id)).sort(sortPart);
            const buy = parts.filter((p) => !owned.has(p.id)).sort(sortPart);
            const all = buy.concat(mine);
            const open = !!chipExpanded[key];
            const clamp = all.length >= 10 && !open;
            const shown = clamp ? all.slice(0, 5) : all;
            const hiddenN = all.length - shown.length;
            if (!box) {
                box = document.createElement("div");
                box.className = "sd-ci-chips sd-own";
                name.after(box);
            }
            const esc = (t) => String(t).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
            const headLbl = L2("Includes", "İçerik") + " (" + all.length + " " + L2(all.length === 1 ? "item" : "items", "öğe") + ")" +
                (mine.length ? " · " + (TRC ? mine.length + " sende · " + buy.length + " alınıyor" : mine.length + " owned · buying " + buy.length) : "");
            const toggleBtn = all.length >= 10
                ? '<button type="button" class="sd-ci-more' + (open ? " is-less" : "") + '">' +
                    (open ? L2("Show less ▴", "Daha az ▴") : "+" + hiddenN + " " + L2("more ▾", "daha ▾")) + "</button>"
                : "";
            const rowsHtml = shown.map((p) => {
                const own = owned.has(p.id);
                const isDlc = p.type === 4;
                const isBonus = p.type === 6 || p.type === 7;
                const tagTxt = own ? "✓" : isDlc ? "+DLC" : isBonus ? L2("+Bonus", "+Ek") : L2("Base", "Ana");
                const tagCls = own ? "own" : isDlc ? "dlc" : "base";
                const rightTxt = own
                    ? '<span class="sd-ci-iown">' + L2("In library", "Kütüphanede") + "</span>"
                    : p.price
                        ? '<span class="sd-ci-iprc">' + (p.orig && p.orig !== p.price ? "<s>" + esc(p.orig) + "</s> " : "") + "<b>" + esc(p.price) + "</b></span>"
                        : '<span class="sd-ci-ionly">' + (isSub ? L2("Only in this edition", "Sadece bu sürümde") : L2("Included", "Dahil")) + "</span>";
                return '<a class="sd-ci-irow' + (own ? " is-own" : "") + '" href="https://store.steampowered.com/app/' + p.id + '/">' +
                    '<span class="sd-ci-itag ' + tagCls + '">' + tagTxt + '</span>' +
                    '<span class="sd-ci-iname">' + esc(p.name) + '</span>' +
                    rightTxt + "</a>";
            }).join("");
            box.innerHTML = '<div class="sd-ci-ihead"><span>' + esc(headLbl) + "</span>" + toggleBtn + '</div><div class="sd-ci-ilist">' + rowsHtml + "</div>";
            const moreBtn = box.querySelector(".sd-ci-more");
            if (moreBtn) moreBtn.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); chipExpanded[key] = !chipExpanded[key]; chips(card, true); });
            tag(card, "has-chips");
            card.querySelectorAll(".sd-ci-inc").forEach((r) => { r.hidden = true; });
        }
        function cards() {
            document.querySelectorAll('#StoreTemplate a[href*="/app/"] > img, #StoreTemplate a[href*="/bundle/"] > img, #StoreTemplate a[href*="/sub/"] > img').forEach((img) => {
                const link = img.parentElement;
                const card = link.closest(".sd-cp-panel");
                if (!card || card.classList.contains("sd-ci")) return;
                const info = link.parentElement && link.parentElement.nextElementSibling;
                if (!info || info.children.length < 2) return;
                tag(card, "sd-ci");
                tag(link, "sd-ci-img");
                tag(info, "sd-ci-info");
                const rows = [...info.children];
                tag(rows[0], "sd-ci-name");
                tag(card.parentElement, "sd-ci-wrap");
                if (card.parentElement) tag(card.parentElement.parentElement, "sd-ci-list");
                tag(link.parentElement, "sd-ci-imgcol");
                rows.forEach((r) => { if (!r.children.length && !r.textContent.trim()) tag(r, "sd-ci-gap"); });
                const WARN_RE = /already in your cart|overlap|sepetinizde zaten|çakış|zaten sahip/i;
                rows.slice(1).forEach((r) => {
                    if (r === rows[rows.length - 1] || r === rows[rows.length - 2] || r.classList.contains("sd-ci-gap")) return;
                    if (WARN_RE.test(r.textContent || "") || r.querySelector("sup")) { tag(r, "sd-ci-warn"); return; }
                    if (r.querySelector('a[href*="/app/"]') && !r.querySelector(".StoreOriginalPrice, .StoreSaleDiscountBox") && /\d/.test((r.firstElementChild || r).textContent)) tag(r, "sd-ci-inc");
                });
                const last = rows[rows.length - 1];
                tag(last, "sd-ci-acts");
                const pr = rows[rows.length - 2];
                if (pr) {
                    tag(pr, "sd-ci-pricerow");
                    if (pr.children.length >= 2) { tag(pr.firstElementChild, "sd-ci-plat"); tag(pr.lastElementChild, "sd-ci-pblock"); }
                    else if (pr.children.length === 1) tag(pr.firstElementChild, "sd-ci-pblock");
                    const leaves = [...pr.querySelectorAll("*")].filter((x) => !x.children.length && /\d/.test(x.textContent) && !x.closest(".StoreOriginalPrice, .StoreSaleDiscountBox"));
                    if (leaves.length) tag(leaves[leaves.length - 1], "sd-ci-price");
                    if (pr.querySelector(".StoreSaleDiscountBox")) tag(card, "is-sale");
                }
                if (last.children.length >= 2) { tag(last.firstElementChild, "sd-ci-acc"); tag(last.lastElementChild, "sd-ci-links"); }
                const links = [...last.querySelectorAll("*")].filter((x) => !x.children.length && x.textContent.trim());
                if (links.length) tag(links[links.length - 1], "sd-ci-remove");
                const rb = [...last.querySelectorAll("[role=button]")];
                if (rb.length >= 2) { tag(rb[0], "sd-ci-add"); tag(rb[rb.length - 1], "sd-ci-del"); }
                else if (rb.length === 1) tag(rb[0], "sd-ci-del");
                const km = (link.getAttribute("href") || "").match(/\/(app|bundle|sub)\/(\d+)/);
                if (km) {
                    card.dataset.sdKind = km[1];
                    card.dataset.sdId = km[2];
                    if (km[1] === "app" && !(+km[2] in appInfo)) { aWant.push(+km[2]); if (!aTimer) aTimer = setTimeout(askApps, 50); }
                }
                const m = (link.getAttribute("href") || "").match(/\/(bundle|sub)\/(\d+)/);
                if (m) {
                    const bKey = m[1] + ":" + m[2];
                    card.dataset.sdBundle = bKey;
                    bWant.push(bKey);
                    if (!bTimer) bTimer = setTimeout(askBundles, 50);
                    chips(card);
                }
            });
            arrange();
        }

        const appInfo = {}, parentName = {}, parentImg = {};
        let aWant = [], aTimer = 0;
        const groupOpen = {}, groupEls = {}, catEls = {}, groupBusy = {};
        function removeGroup(parentId, ids) {
            if (groupBusy[parentId] || !ids.length) return;
            groupBusy[parentId] = true;
            const head = groupEls[parentId];
            if (head) head.classList.add("is-busy");
            const todo = new Map();
            ids.forEach((x) => { const k = String(x); todo.set(k, (todo.get(k) || 0) + 1); });
            const waitGone = (el, ms) => new Promise((res) => {
                const end = Date.now() + ms;
                (function poll() {
                    if (!el.isConnected || Date.now() >= end) return res();
                    setTimeout(poll, 45);
                })();
            });
            (async () => {
                try {
                    let guard = ids.length + 4;
                    while (todo.size && guard-- > 0) {
                        const card = [...document.querySelectorAll(".sd-ci[data-sd-kind='app']")].find((c) => todo.has(c.dataset.sdId));
                        if (!card) break;
                        const id = card.dataset.sdId;
                        const left = (todo.get(id) || 1) - 1;
                        if (left > 0) todo.set(id, left); else todo.delete(id);
                        const del = card.querySelector(".sd-ci-del");
                        if (del) {
                            del.click();
                            await waitGone(card, 900);
                            await new Promise((r) => setTimeout(r, 40));
                        }
                    }
                } finally {
                    delete groupBusy[parentId];
                    if (groupEls[parentId]) groupEls[parentId].classList.remove("is-busy");
                }
            })();
        }
        const L2 = (en, tr) => (TRC ? tr : en);
        function storeCC() { let cc = ""; try { cc = localStorage.getItem("sd-store-cc") || ""; } catch (e) { cc = ""; } return /^[A-Z]{2}$/.test(cc) ? cc : "US"; }
        function getItems(ids, withAssets) {
            const dr = { include_related_items: true };
            if (withAssets) dr.include_assets = true;
            const input = { ids, context: { language: TRC ? "turkish" : "english", country_code: storeCC() }, data_request: dr };
            return fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(JSON.stringify(input)), { credentials: "omit", signal: fetchSig() })
                .then((r) => (r.ok ? r.json() : null)).then((j) => (j && j.response && j.response.store_items) || []).catch(() => []);
        }
        function assetUrl(it) {
            const a = it && it.assets;
            if (!a || !a.asset_url_format) return "";
            const f = a.small_capsule || a.header || a.capsule;
            return f ? "https://shared.fastly.steamstatic.com/store_item_assets/" + a.asset_url_format.replace("${FILENAME}", f) : "";
        }
        function askApps() {
            aTimer = 0;
            const ids = aWant.filter((id) => !(id in appInfo));
            aWant = [];
            if (!ids.length) return;
            ids.forEach((id) => { appInfo[id] = null; });
            getItems(ids.map((appid) => ({ appid }))).then((items) => {
                items.forEach((it) => {
                    if (!it || !it.id) return;
                    appInfo[+it.id] = { type: +it.type || 0, parent: +((it.related_items || {}).parent_appid || 0), name: it.name || "" };
                    const endT = extractDiscEnd(it);
                    if (endT) discEnd["app:" + (+it.id)] = endT;
                });
                const need = [...new Set(Object.values(appInfo).filter((a) => a && a.parent && !(a.parent in parentName)).map((a) => a.parent))];
                if (!need.length) return arrange();
                need.forEach((p) => { parentName[p] = ""; });
                return getItems(need.map((appid) => ({ appid })), true).then((ps) => {
                    ps.forEach((it) => {
                        if (!it || !it.id) return;
                        parentName[+it.id] = it.name || "";
                        const u = assetUrl(it);
                        if (u) parentImg[+it.id] = u;
                    });
                    arrange();
                });
            });
        }
        const NUM = /\d[\d.,\u00a0\u202f ]*\d|\d/;
        function centsOf(t) {
            const m = String(t || "").match(NUM);
            if (!m) return null;
            const run = m[0], dm = run.match(/[.,](\d{2})$/);
            return +(dm ? run.slice(0, -3) : run).replace(/\D/g, "") * 100 + (dm ? +dm[1] : 0);
        }
        function moneyLike(sample) {
            const t = String(sample || "").trim(), m = t.match(NUM);
            if (!m) return (c) => (c / 100).toFixed(2);
            const run = m[0], dm = run.match(/([.,])\d{2}$/), dec = dm ? dm[1] : "";
            const th = dec === "," ? "." : ",";
            return (c) => {
                const neg = c < 0; c = Math.abs(Math.round(c));
                const whole = String(Math.floor(c / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, th);
                return (neg ? "-" : "") + t.replace(run, dec ? whole + dec + String(c % 100).padStart(2, "0") : whole);
            };
        }
        function own(tagName, cls, html) {
            const e = document.createElement(tagName);
            e.className = cls + " sd-own";
            if (html != null) e.innerHTML = html;
            return e;
        }
        const escH = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
        function setHTML(e, h) { if (e.__sdH !== h) { e.__sdH = h; e.innerHTML = h; } }
        function shortName(full, parent) {
            let t = full;
            if (parent && t.toLowerCase().indexOf(parent.toLowerCase()) === 0) t = t.slice(parent.length).replace(/^[\s:–—-]+/, "");
            const k = t.lastIndexOf(": ");
            if (k > 0 && t.length - k > 5) t = t.slice(k + 2);
            return t || full;
        }
        let bgScanAt = 0;
        function arrange() {
            const list = document.querySelector(".sd-ci-list");
            if (!list) return;
            const left = list.parentElement, main = left && left.parentElement;
            const right = main && main.lastElementChild !== left ? main.lastElementChild : null;
            const WARN_RE = /already in your cart|overlap|sepetinizde zaten|çakış|zaten sahip/i;
            const rows = [...list.children].map((w) => {
                const c = w.querySelector(":scope > .sd-ci") || (w.classList.contains("sd-ci") ? w : null);
                if (!c) return null;
                const kind = c.dataset.sdKind || "", id = +c.dataset.sdId || 0;
                const nameEl = c.querySelector(".sd-ci-name");
                const titleChild = nameEl && [...nameEl.children].find((x) => !x.classList.contains("sd-own"));
                const name = nameEl ? (titleChild ? titleChild.textContent : [...nameEl.childNodes].filter((n) => n.nodeType === 3 || (n.nodeType === 1 && !n.classList.contains("sd-own"))).map((n) => n.textContent).join("")).trim() : "";
                const fin = centsOf((c.querySelector(".sd-ci-price") || {}).textContent);
                const orig = centsOf((c.querySelector(".StoreOriginalPrice") || {}).textContent);
                const ai = kind === "app" ? appInfo[id] : null;
                const isEdName = /\b(ultimate|deluxe|gold|collector'?s?|complete|goty|definitive|enhanced|special)\s+edition\b|\bedition\b|sürüm/i.test(name);
                const type = kind === "bundle" ? (/edition|sürüm/i.test(name) ? "edition" : "bundle")
                    : kind === "sub" ? (isEdName ? "edition" : "pack")
                    : ai ? (ai.type === 4 ? "dlc" : (isEdName ? "edition" : "game"))
                    : (isEdName ? "edition" : "game");
                const cat = type === "dlc" ? "dlc" : type === "bundle" ? "bundle" : "game";
                const db = c.querySelector(".StoreSaleDiscountBox");
                if (db) {
                    const pms = (db.textContent || "").match(/-\s*\d+\s*%/g);
                    if (pms && pms.length) {
                        let best = pms[pms.length - 1];
                        if (pms.length > 1 && orig && fin && orig > fin) {
                            const want = Math.round((1 - fin / orig) * 100);
                            best = pms.reduce((a, b) => (Math.abs(parseInt(b.replace(/\D/g, ""), 10) - want) < Math.abs(parseInt(a.replace(/\D/g, ""), 10) - want) ? b : a));
                        }
                        const clean = best.replace(/\s+/g, "");
                        if (db.textContent.trim() !== clean) { db.dataset.sdPct = clean; tag(db, "sd-ci-disc-pct"); }
                        else if (db.classList.contains("sd-ci-disc-pct")) { untag(db, "sd-ci-disc-pct"); delete db.dataset.sdPct; }
                    }
                }
                const pb = c.querySelector(".sd-ci-pblock");
                if (pb) {
                    const isSale = c.classList.contains("is-sale") || !!db;
                    const endTs = isSale && kind && id ? (discEnd[kind + ":" + id] || 0) : 0;
                    const se = endTs ? formatSaleEnd(endTs) : null;
                    let endEl = pb.querySelector(":scope > .sd-ci-end");
                    if (se) {
                        if (!endEl) { endEl = own("span", "sd-ci-end"); pb.appendChild(endEl); }
                        endEl.classList.toggle("is-soon", !!se.urgent);
                        if (endEl.title !== se.tip) endEl.title = se.tip;
                        const html = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2"/><path d="M8 4.6v3.6l2.4 1.4"/></svg><span>' + escH(se.text) + "</span>";
                        setHTML(endEl, html);
                    } else if (endEl) {
                        endEl.remove();
                    }
                }
                const info = c.querySelector(".sd-ci-info");
                let hasWarn = false;
                if (info) {
                    [...info.children].forEach((ch) => {
                        if (ch.classList.contains("sd-own") || ch.classList.contains("sd-ci-name") || ch.classList.contains("sd-ci-gap") || ch.classList.contains("sd-ci-pricerow") || ch.classList.contains("sd-ci-acts")) return;
                        const txt = (ch.textContent || "").trim();
                        if (!txt) { if (ch.classList.contains("sd-ci-warn")) untag(ch, "sd-ci-warn"); return; }
                        if (WARN_RE.test(txt) || ch.querySelector("sup")) {
                            untag(ch, "sd-ci-inc");
                            ch.hidden = false;
                            tag(ch, "sd-ci-warn");
                            hasWarn = true;
                        } else if (ch.classList.contains("sd-ci-warn")) {
                            untag(ch, "sd-ci-warn");
                        }
                    });
                }
                if (hasWarn) { tag(w, "is-overlap"); tag(c, "is-overlap"); }
                else { untag(w, "is-overlap"); untag(c, "is-overlap"); }
                const acc = c.querySelector(".sd-ci-acc");
                if (acc) {
                    if (/gift|private|hediye|gizli/i.test(acc.textContent || "")) tag(acc, "is-special");
                    else untag(acc, "is-special");
                }
                return { w, c, kind, id, name, nameEl, fin: fin || 0, orig: orig || fin || 0, type, cat, parent: ai && ai.type === 4 ? ai.parent : 0, overlap: hasWarn };
            }).filter(Boolean);
            const showCats = rows.length >= 2;
            rows.forEach((r) => {
                const col = r.c.querySelector(".sd-ci-imgcol");
                if (col) col.querySelectorAll(":scope > .sd-ci-type").forEach((old) => old.remove());
                if (!r.nameEl) return;
                let lab = "";
                if (r.type === "edition") lab = L2("EDITION", "SÜRÜM");
                else if (r.type === "bundle") {
                    const parts = bundleInfo[r.kind + ":" + r.id];
                    if (parts && parts.length) lab = parts.length + " " + L2("ITEMS", "ÖĞE");
                    else if (!showCats) lab = L2("BUNDLE", "PAKET");
                } else if (!showCats) {
                    lab = { game: L2("GAME", "OYUN"), dlc: "DLC", pack: L2("PACK", "PAKET") }[r.type] || "";
                }
                let b = r.nameEl.querySelector(":scope > .sd-ci-type");
                if (!lab) { if (b) b.remove(); return; }
                if (!b) { b = own("span", "sd-ci-type"); r.nameEl.appendChild(b); }
                if (b.textContent !== lab) b.textContent = lab;
                if (b.dataset.type !== r.type) b.dataset.type = r.type;
            });
            const byParent = {};
            rows.forEach((r) => { if (r.type === "dlc" && r.parent) (byParent[r.parent] = byParent[r.parent] || []).push(r); });
            const groups = Object.keys(byParent).filter((p) => byParent[p].length >= 2);
            const CATS = [
                { key: "game",   ico: "■", label: L2("Games", "Oyunlar") },
                { key: "bundle", ico: "❖", label: L2("Bundles", "Paketler") },
                { key: "dlc",    ico: "◆", label: L2("DLC & Add-ons", "DLC ve Eklentiler") }
            ];
            let k = 0;
            const placed = new Set();
            const samplePrice = (rows.find((r) => r.fin > 0) || rows[0] || {});
            const catFm = moneyLike(samplePrice.c ? (samplePrice.c.querySelector(".sd-ci-price") || {}).textContent : "");
            rows.forEach((r) => { untag(r.w, "sd-ci-catlast"); });
            CATS.forEach((catDef) => {
                const bucket = rows.filter((r) => r.cat === catDef.key);
                if (!bucket.length) {
                    if (catEls[catDef.key] && catEls[catDef.key].parentElement) catEls[catDef.key].remove();
                    return;
                }
                if (showCats) {
                    let ch = catEls[catDef.key];
                    if (!ch) {
                        ch = catEls[catDef.key] = own("div", "sd-cat");
                        ch.dataset.cat = catDef.key;
                    }
                    if (ch.parentElement !== list) list.appendChild(ch);
                    ch.style.order = String(k++);
                    ch.classList.toggle("is-first", k === 1);
                    const cTot = bucket.reduce((a, r) => a + r.fin, 0);
                    setHTML(ch, '<span class="sd-cat-l"><i class="sd-cat-ico">' + catDef.ico + '</i><span>' + escH(catDef.label) + '</span><em class="sd-cat-n">' + bucket.length + '</em></span><b class="sd-cat-tot">' + escH(catFm(cTot)) + "</b>");
                } else if (catEls[catDef.key] && catEls[catDef.key].parentElement) {
                    catEls[catDef.key].remove();
                }

                if (catDef.key !== "dlc") {
                    bucket.forEach((r, idx) => {
                        r.w.style.order = String(k++);
                        if (idx === bucket.length - 1) tag(r.w, "sd-ci-catlast");
                    });
                    return;
                }

                const singles = [];
                bucket.forEach((r) => {
                    const g = r.parent && byParent[r.parent].length >= 2 ? r.parent : 0;
                    if (!g) { singles.push(r); return; }
                    if (placed.has(g)) return;
                    placed.add(g);
                    const mem = byParent[g];
                    let head = groupEls[g];
                    if (!head) {
                        head = groupEls[g] = own("div", "sd-cg");
                        head.setAttribute("role", "button");
                        head.tabIndex = 0;
                        head.addEventListener("click", (e) => {
                            if (e.target.closest(".sd-cg-del")) return;
                            groupOpen[g] = !(groupOpen[g] !== false);
                            arrange();
                        });
                        head.addEventListener("keydown", (e) => {
                            if (e.target.closest(".sd-cg-del")) return;
                            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); groupOpen[g] = !(groupOpen[g] !== false); arrange(); }
                        });
                    }
                    if (head.parentElement !== list) list.appendChild(head);
                    head.style.order = String(k++);
                    const open = groupOpen[g] !== false;
                    const tot = mem.reduce((a, m) => a + m.fin, 0), save = mem.reduce((a, m) => a + (m.orig - m.fin), 0);
                    const fm = moneyLike((mem[0].c.querySelector(".sd-ci-price") || {}).textContent);
                    const pn = parentName[g] || "";
                    const fallbackImg = (mem[0].c.querySelector(".sd-ci-img img") || {}).src || "";
                    const pImg = parentImg[g] || ("https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/" + g + "/header.jpg");
                    const subTxt = mem.length + " " + L2("DLCs grouped", "DLC gruplandı") + (save > 0 ? " · -" + fm(save) : "");
                    const delTitle = L2("Remove all " + mem.length + " DLCs", mem.length + " DLC'nin tümünü kaldır");
                    setHTML(head, '<span class="sd-cg-img"><img src="' + escH(pImg) + '" alt=""></span>' +
                        '<span class="sd-cg-meta"><span class="sd-cg-top"><b class="sd-cg-t">' + escH(pn ? pn + " — " + L2("Add-ons", "Eklentiler") : L2("Add-ons", "Eklentiler")) + '</b>' +
                        '<span class="sd-cg-n">' + mem.length + ' DLC<svg class="sd-cg-chev" width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span>' +
                        '<span class="sd-cg-sub">' + escH(subTxt) + '</span></span>' +
                        '<span class="sd-cg-grow"></span>' +
                        '<span class="sd-cg-right"><b class="sd-cg-tot">' + escH(fm(tot)) + '</b>' +
                        '<button type="button" class="sd-cg-del" title="' + escH(delTitle) + '" aria-label="' + escH(delTitle) + '"></button></span>');
                    const delBtn = head.querySelector(".sd-cg-del");
                    if (delBtn) delBtn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); removeGroup(g, mem.map((m) => m.id)); };
                    const imgEl = head.querySelector(".sd-cg-img img");
                    if (imgEl && fallbackImg && !imgEl.__sdFb) {
                        imgEl.__sdFb = true;
                        imgEl.addEventListener("error", () => { if (imgEl.src !== fallbackImg) imgEl.src = fallbackImg; }, { once: true });
                    }
                    head.setAttribute("aria-expanded", String(open));
                    head.classList.toggle("is-open", open);
                    mem.forEach((m, i) => {
                        m.w.style.order = String(k++);
                        tag(m.w, "sd-ci-sub");
                        if (i === mem.length - 1) tag(m.w, "sd-ci-sublast"); else untag(m.w, "sd-ci-sublast");
                        if (open) untag(m.w, "sd-ci-hid"); else tag(m.w, "sd-ci-hid");
                        let sn = m.nameEl && m.nameEl.querySelector(":scope > .sd-ci-short");
                        if (m.nameEl && !sn) { sn = own("span", "sd-ci-short"); m.nameEl.appendChild(sn); }
                        const st = shortName(m.name, pn);
                        if (sn && sn.textContent !== st) { sn.textContent = st; sn.title = m.name; }
                    });
                });
                singles.forEach((r, idx) => {
                    r.w.style.order = String(k++);
                    if (idx === singles.length - 1) tag(r.w, "sd-ci-catlast");
                });
            });
            rows.forEach((r) => {
                if (r.type === "dlc" && r.parent && byParent[r.parent].length >= 2) return;
                untag(r.w, "sd-ci-sub"); untag(r.w, "sd-ci-sublast"); untag(r.w, "sd-ci-hid");
            });
            Object.keys(groupEls).forEach((g) => { if (!groups.includes(g) && groupEls[g].parentElement) groupEls[g].remove(); });
            const top = main && main.parentElement;
            const heads = top ? [...top.children].filter((x) => x !== main && !x.classList.contains("sd-own") && (x.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING)) : [];
            const crumb = heads.find((x) => x.querySelector("a[href]"));
            const title = heads.find((x) => x !== crumb && !x.children.length);
            const notes = heads.filter((x) => x !== crumb && x !== title);
            const removeAllRow = [...left.children].find((x) => x !== list && x.querySelector("[role=button]") && x.querySelector(".sd-cp-primary, .sd-cp-btn"));
            const removeAll = removeAllRow && removeAllRow.querySelector("[role=button]");
            if (left && rows.length) {
                let hd = left.querySelector(":scope > .sd-ch") || (top && top.querySelector(":scope > .sd-ch"));
                if (!hd) {
                    hd = own("div", "sd-ch");
                    hd.innerHTML = '<span class="sd-ch-t"></span><span class="sd-ch-n"></span><span class="sd-cg-grow"></span><button type="button" class="sd-ch-clear"></button>';
                    hd.querySelector(".sd-ch-clear").addEventListener("click", () => {
                        const ra = document.querySelector(".sd-ci-btmrow [role=button]");
                        if (ra) ra.click();
                    });
                }
                if (hd.parentElement !== left) left.insertBefore(hd, list);
                untag(hd, "sd-ci-hidden");
                hd.querySelector(".sd-ch-t").textContent = L2("Your Shopping Cart", "Alışveriş Sepetin");
                hd.querySelector(".sd-ch-n").textContent = rows.length + " " + L2(rows.length === 1 ? "item" : "items", "ürün");
                const cl = hd.querySelector(".sd-ch-clear");
                cl.textContent = L2("Clear cart", "Sepeti boşalt");
                cl.hidden = !removeAll;
                tag(title, "sd-ci-hidden"); tag(crumb, "sd-ci-hidden");
                const overlapNow = rows.some((r) => r.overlap);
                notes.forEach((x) => { if (overlapNow) tag(x, "sd-ci-hidden"); else untag(x, "sd-ci-hidden"); });
                if (removeAllRow) tag(removeAllRow, "sd-ci-btmrow");
                tag(main, "sd-ci-main"); tag(left, "sd-ci-left");
            }
            const tp = right && right.querySelector(".sd-cp-panel");
            if (tp && rows.length) {
                tag(right, "sd-cs-col");
                tag(tp, "sd-cs");
                const kids = [...tp.children].filter((x) => !x.classList.contains("sd-own"));
                if (kids[0]) tag(kids[0], "sd-cs-total");
                if (kids[1]) tag(kids[1], "sd-cs-tax");
                if (kids[2]) tag(kids[2], "sd-cs-pay");
                const lic = [...right.querySelectorAll(".sd-cp-panel")].find((x) => x !== tp);
                if (lic) tag(lic, "sd-cs-lic");
                const totalTxt = kids[0] ? (kids[0].lastElementChild || kids[0]).textContent : "";
                const fm = moneyLike(totalTxt);
                const total = centsOf(totalTxt) || 0;
                const sub = rows.reduce((a, r) => a + r.orig, 0), fin = rows.reduce((a, r) => a + r.fin, 0);
                const save = Math.max(0, sub - fin);
                let head = tp.querySelector(":scope > .sd-cs-head");
                if (!head) { head = own("div", "sd-cs-head"); tp.appendChild(head); }
                if (head.textContent !== L2("Order summary", "Sipariş özeti")) head.textContent = L2("Order summary", "Sipariş özeti");
                let lines = tp.querySelector(":scope > .sd-cs-lines");
                if (!lines) { lines = own("div", "sd-cs-lines"); tp.appendChild(lines); }
                const savePct = sub > 0 ? Math.round(save / sub * 100) : 0;
                setHTML(lines, '<div><span>' + L2("Subtotal", "Ara toplam") + " (" + rows.length + ')</span><b>' + escH(fm(sub)) + "</b></div>" +
                    (save > 0 ? '<div class="save"><span>' + L2("Discount savings", "İndirim kazancı") + '</span><b>-' + escH(fm(save)) + " (" + L2(savePct + "%", "%" + savePct) + ")</b></div>" : ""));
                const n = { game: 0, dlc: 0, bundle: 0 };
                rows.forEach((r) => { if (r.type === "dlc") n.dlc++; else if (r.type === "bundle") n.bundle++; else n.game++; });
                const parts = [];
                if (n.game) parts.push(n.game + " " + L2(n.game === 1 ? "Game" : "Games", "Oyun"));
                if (n.dlc) parts.push(n.dlc + " DLC");
                if (n.bundle) parts.push(n.bundle + " " + L2(n.bundle === 1 ? "Bundle" : "Bundles", "Paket"));
                let cnt = tp.querySelector(":scope > .sd-cs-counts");
                if (!cnt) { cnt = own("div", "sd-cs-counts"); tp.appendChild(cnt); }
                setHTML(cnt, "<span>" + escH(parts.join(" · ")) + "</span>");
                const overlapRows = rows.filter((r) => r.overlap);
                let warn = tp.querySelector(":scope > .sd-cs-warn");
                if (!warn) {
                    warn = own("button", "sd-cs-warn");
                    warn.type = "button";
                    warn.addEventListener("click", () => {
                        const hit = document.querySelector(".sd-ci-wrap.is-overlap");
                        if (hit) hit.scrollIntoView({ behavior: "smooth", block: "center" });
                    });
                    tp.appendChild(warn);
                }
                if (overlapRows.length) {
                    warn.hidden = false;
                    setHTML(warn, "<b>⚠ " + overlapRows.length + " " + L2(overlapRows.length === 1 ? "overlapping item" : "overlapping items", "çakışan ürün") + "</b><span>" +
                        L2("Remove duplicate packages to enable checkout.", "Ödemeye geçmek için çakışan paketleri kaldırın.") + "</span>");
                } else {
                    warn.hidden = true;
                }
                let cont = tp.querySelector(":scope > .sd-cs-cont");
                if (!cont) { cont = own("a", "sd-cs-cont"); cont.href = "https://store.steampowered.com/"; tp.appendChild(cont); }
                const ct = "← " + L2("Continue Shopping", "Alışverişe devam");
                if (cont.textContent !== ct) cont.textContent = ct;
                const syncTop = () => {
                    if (!right || !list || !left) return;
                    const dy = Math.max(0, Math.round(list.getBoundingClientRect().top - left.getBoundingClientRect().top));
                    right.style.setProperty("--sd-cs-top", dy + "px");
                };
                syncTop();
                requestAnimationFrame(syncTop);
                void total;
            }
            const tpl = document.getElementById("StoreTemplate");
            if (tpl && main && list) {
                [list, main].forEach((anchor) => {
                    let sib = anchor && anchor.nextElementSibling;
                    while (sib) {
                        if (!sib.classList.contains("sd-own") && !sib.contains(list) && !sib.contains(main) &&
                            (sib.querySelectorAll('a[href*="/app/"] img').length >= 2 || (sib.previousElementSibling && sib.previousElementSibling.classList.contains("sd-ci-btmrow")))) {
                            tag(sib, "sd-ci-rec");
                        }
                        sib = sib.nextElementSibling;
                    }
                });
            }
            const nowT = Date.now();
            if (tpl && main && nowT - bgScanAt > 1500) {
                bgScanAt = nowT;
                for (let p = main; p && p !== tpl.parentElement; p = p.parentElement) tag(p, "sd-cp-clearbg");
                tpl.querySelectorAll("img").forEach((im) => {
                    if (!im.closest("a, .sd-ci-list, .sd-cs-col, .sd-own, footer") && im.offsetWidth > 400 && im.offsetHeight > 180) tag(im, "sd-ci-hidden");
                });
                const REC_RE = /^(recommendations for you|recommended for you|sizin için öneriler|sana özel öneriler)$/i;
                const hideRecBlock = (el) => {
                    let cur = el;
                    while (cur && cur !== tpl && cur.parentElement && !cur.parentElement.contains(list) && !cur.parentElement.contains(main)) cur = cur.parentElement;
                    if (cur && cur !== tpl && !cur.contains(list) && !cur.contains(main) && !list.contains(cur)) tag(cur, "sd-ci-rec");
                };
                tpl.querySelectorAll("div, h1, h2, h3, span").forEach((el) => {
                    if (el.children.length || el.closest(".sd-ci-list, .sd-cs-col, .sd-own")) return;
                    if (REC_RE.test((el.textContent || "").trim())) hideRecBlock(el);
                });
            }
            document.documentElement.classList.toggle("sd-cartfull", rows.length > 0);
        }
        whenHydrated(start);
    })();
})();
