/* Game page: Steam, Metacritic and How Long To Beat (from the HLTB plugin). */
(function () {
    if (window.__sdReviewScores) return;
    window.__sdReviewScores = true;
    const ACTIVITY_COL = "._1sZgBDTw5NH-yuVDZK1SUU";
    const APP_BTNS = ".lO1IF132jJ1gc9yz2HYvV";
    const BOX_CLASS = "sd-reviews";
    const SIDEBAR = "._2aor4XVOYzN1PBSREk0UbO";
    const ROW_CLASS = "sd-pr-row";
    const STORE = "https://store.steampowered.com";
    const SHORTCUT_APPID_MIN = 2147483648;

    const lang = (function () {
        try {
            const w = window.opener || window;
            const q = new URLSearchParams(w.location.search).get("LANGUAGE");
            if (q) return q;
            const l = w.LocalizationManager && w.LocalizationManager.m_rgLocalesToUse;
            if (Array.isArray(l) && l[0]) return l[0];
        } catch (e) {}
        return document.documentElement.lang || navigator.language || "";
    })();
    const TR = /^(turkish|tr)/i.test(lang);
    const T = TR
        ? { all: "Steam İncelemeleri", noRev: "Yeterli inceleme yok", noMc: "Puan yok", noKey: "Anahtar gerekli", head: "İncelemeler" }
        : { all: "Steam Reviews", noRev: "Not enough reviews", noMc: "No Score", noKey: "Needs a key", head: "Reviews" };

    const LABELS_EN = ["", "Overwhelmingly Negative", "Very Negative", "Negative", "Mostly Negative", "Mixed",
        "Mostly Positive", "Positive", "Very Positive", "Overwhelmingly Positive"];
    const LABELS_TR = ["", "Son Derece Olumsuz", "Çok Olumsuz", "Olumsuz", "Çoğunlukla Olumsuz", "Karışık",
        "Çoğunlukla Olumlu", "Olumlu", "Çok Olumlu", "Son Derece Olumlu"];
    const LABELS = TR ? LABELS_TR : LABELS_EN;

    const HLTB_PLUGIN = "hltb-for-millennium";
    const HLTB_LS = "sd-hltb-v1";
    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, removeItem: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };

    function hltbAll() {
        try { return JSON.parse(CS().getItem(HLTB_LS) || "{}") || {}; } catch (e) { return {}; }
    }
    function hltbLastKnown(appid) {
        const e = hltbAll()[appid];
        return e && e.d ? e.d : null;
    }
    function hltbPut(appid, d) {
        try {
            const all = hltbAll();
            all[appid] = { t: Date.now(), d: d };
            const keys = Object.keys(all);
            if (keys.length > 500) {
                keys.sort(function (a, b) { return all[a].t - all[b].t; })
                    .slice(0, keys.length - 500).forEach(function (k) { delete all[k]; });
            }
            CS().setItem(HLTB_LS, JSON.stringify(all));
        } catch (e) {}
    }

    function millennium() {
        const cands = [];
        try { cands.push(window.Millennium); } catch (e) {}
        try { if (window.opener) cands.push(window.opener.Millennium); } catch (e) {}
        try { if (window.top && window.top !== window) cands.push(window.top.Millennium); } catch (e) {}
        for (let i = 0; i < cands.length; i++) {
            if (cands[i] && typeof cands[i].callServerMethod === "function") return cands[i];
        }
        return null;
    }

    function overview(appid) {
        const c = [window];
        try { if (window.opener) c.push(window.opener); } catch (e) {}
        for (let i = 0; i < c.length; i++) {
            try {
                const ov = c[i].appStore && c[i].appStore.GetAppOverviewByAppID(Number(appid));
                if (ov) return ov;
            } catch (e) {}
        }
        return null;
    }

    function gameName(appid) {
        const ov = overview(appid);
        return (ov && (ov.display_name || ov.name)) || "";
    }

    function metascore(appid) {
        const ov = overview(appid);
        const v = ov ? Number(ov.metacritic_score) : 0;
        return v > 0 && v <= 100 ? Math.round(v) : 0;
    }

    const ITAD_KEY_LS = "sd-itad-key";
    const ITAD_MC_LS = "sd-rs-itad-mc-v1";
    const ITAD_MC_TTL = 24 * 3600 * 1000;
    const itadMcPending = new Map();

    function itadKey() {
        const wins = [window];
        try { if (window.opener) wins.push(window.opener); } catch (e) {}
        for (let i = 0; i < wins.length; i++) {
            try {
                const k = (wins[i].localStorage.getItem(ITAD_KEY_LS) || "").trim();
                if (k) return k;
            } catch (e) {}
        }
        return "";
    }
    function itadMcAll() {
        try {
            const p = JSON.parse(CS().getItem(ITAD_MC_LS) || "{}");
            return (p && typeof p === "object" && !Array.isArray(p)) ? p : {};
        } catch (e) { return {}; }
    }
    function itadMcCached(appid) {
        const hit = itadMcAll()[String(appid)];
        if (hit && hit.d && "oc" in hit.d && (Date.now() - (hit.t || 0)) < ITAD_MC_TTL) return hit.d;
        return null;
    }
    function itadMcPut(appid, d) {
        try {
            const all = itadMcAll();
            all[String(appid)] = { t: Date.now(), d: d };
            const keys = Object.keys(all);
            if (keys.length > 250) {
                keys.sort(function (a, b) { return (all[a].t || 0) - (all[b].t || 0); })
                    .slice(0, keys.length - 250).forEach(function (k) { delete all[k]; });
            }
            CS().setItem(ITAD_MC_LS, JSON.stringify(all));
        } catch (e) {}
    }
    function loadItadMc(appid) {
        const sid = String(appid);
        const key = itadKey();
        if (!key) return Promise.resolve(null);
        if (itadMcPending.has(sid)) return itadMcPending.get(sid);
        const p = Promise.resolve(CS().ready).then(function () {
            const cached = itadMcCached(sid);
            if (cached) return cached;
            const ctl = typeof AbortController === "function" ? new AbortController() : null;
            const to = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (e) {} }, 8000);
            const fetchJson = function (url) {
                return fetch(url, ctl ? { signal: ctl.signal, credentials: "omit" } : { credentials: "omit" })
                    .then(function (r) { return r.ok ? r.json() : null; }, function () { return null; });
            };
            return fetchJson("https://api.isthereanydeal.com/games/lookup/v1?appid=" + encodeURIComponent(sid) + "&key=" + encodeURIComponent(key))
                .then(function (lk) {
                    if (!lk || typeof lk !== "object") return null;
                    const gid = lk.found && lk.game && lk.game.id;
                    if (!gid) {
                        const empty = { mc: 0, mcCnt: 0, mcUrl: "", oc: 0, ocCnt: 0, ocUrl: "" };
                        itadMcPut(sid, empty);
                        return empty;
                    }
                    return fetchJson("https://api.isthereanydeal.com/games/info/v2?id=" + encodeURIComponent(gid) + "&key=" + encodeURIComponent(key))
                        .then(function (inf) {
                            if (!inf || typeof inf !== "object") return null;
                            const revs = Array.isArray(inf.reviews) ? inf.reviews : [];
                            const from = function (re) {
                                const r = revs.find(function (x) { return x && re.test(String(x.source || "")); });
                                if (!r || !(Number(r.score) > 0)) return { v: 0, n: 0, u: "" };
                                return {
                                    v: Math.min(100, Math.round(Number(r.score))),
                                    n: Math.max(0, Math.round(Number(r.count || 0))),
                                    u: (typeof r.url === "string" && /^https?:\/\//i.test(r.url)) ? r.url : "",
                                };
                            };
                            const ms = from(/^metascore$/i), oc = from(/^opencritic$/i);
                            const d = { mc: ms.v, mcCnt: ms.n, mcUrl: ms.u, oc: oc.v, ocCnt: oc.n, ocUrl: oc.u };
                            itadMcPut(sid, d);
                            return d;
                        });
                })
                .catch(function () { return null; })
                .finally(function () { clearTimeout(to); });
        }).finally(function () {
            itadMcPending.delete(sid);
        });
        itadMcPending.set(sid, p);
        return p;
    }

    function localReviews(appid) {
        const S = window.sdSteamScore, r = S && S.of(appid);
        return r ? { v: r.v, n: r.n, pct: r.p, score: r.s } : null;
    }

    function withTimeout(p, ms) {
        return new Promise(function (resolve, reject) {
            const t = setTimeout(function () { reject(new Error("HLTB timeout")); }, ms);
            Promise.resolve(p).then(function (v) { clearTimeout(t); resolve(v); }, function (e) { clearTimeout(t); reject(e); });
        });
    }

    function hltbRpc(M, appid, force) {
        const args = {
            app_id: Number(appid),
            fallback_name: String(gameName(appid) || ""),
            force_refresh: !!force,
        };
        return withTimeout(M.callServerMethod(HLTB_PLUGIN, "GetHltbData", args), 12000).then(function (r) {
            const j = typeof r === "string" ? JSON.parse(r) : r;
            if (!j || !j.success) throw new Error("plugin: " + ((j && j.error) || "no data"));
            return j;
        });
    }

    function hltbFromDom() {
        const box = document.getElementById(HLTB_PLUGIN);
        if (!box) return null;
        const vals = box.querySelectorAll(".hltb-gametime");
        if (vals.length < 3) return null;
        const h = function (t) {
            t = String(t || "").trim();
            let m = t.match(/^([\d.]+)\s*h/i);
            if (m) return parseFloat(m[1]);
            m = t.match(/^([\d.]+)\s*m/i);
            if (m) return parseFloat(m[1]) / 60;
            return null;
        };
        if (/loading/i.test(box.textContent || "")) return null;
        return { comp_main: h(vals[0].textContent), comp_plus: h(vals[1].textContent), comp_100: h(vals[2].textContent) };
    }

    function waitForDom(ms) {
        return new Promise(function (resolve) {
            const t0 = Date.now();
            (function poll() {
                const d = hltbFromDom();
                const elapsed = Date.now() - t0;
                if (d || elapsed > ms || (elapsed > 1500 && !document.getElementById(HLTB_PLUGIN))) return resolve(d);
                setTimeout(poll, 300);
            })();
        });
    }

    function loadHltb(appid) {
        const M = millennium();
        if (M) {
            return hltbRpc(M, appid, false).then(function (j) {
                const data = j.data || null;
                const idNum = Number(appid);
                const shortcut = idNum >= SHORTCUT_APPID_MIN || idNum < 0;
                const needRefresh = !shortcut && j.fromCache && (j.isStale || !hasTimes(data));
                const refresh = needRefresh
                    ? hltbRpc(M, appid, true).then(function (k) { return k.data || null; }, function () { return null; })
                    : null;
                return { data: data, refresh: refresh };
            }, function (err) {
                return waitForDom(8000).then(function (d) { return { data: d, refresh: null }; });
            });
        }
        return waitForDom(8000).then(function (d) {
            return { data: d, refresh: null };
        });
    }

    /* For the game card on a cover: what is known, and what has to be asked for. */
    function slimTimes(d) {
        return { game_id: d.game_id || null, game_name: d.game_name || "", searched_name: d.searched_name || "",
            comp_main: d.comp_main || null, comp_plus: d.comp_plus || null, comp_100: d.comp_100 || null };
    }
    const timesAsked = new Map();
    window.sdReviews = {
        times: function (appid) { return hltbLastKnown(appid); },
        canAskTimes: function () { return !!millennium(); },
        askTimes: function (appid) {
            const M = millennium();
            if (!M) return Promise.resolve(null);
            if (!timesAsked.has(appid)) {
                timesAsked.set(appid, hltbRpc(M, appid, false).then(function (j) {
                    if (!j.data) return null;
                    const d = slimTimes(j.data);
                    hltbPut(appid, d);
                    return d;
                }, function () { return null; }).finally(function () { timesAsked.delete(appid); }));
            }
            return timesAsked.get(appid);
        },
        hasTimes: hasTimes,
        metacritic: metascore,
        critics: function (appid) { return itadMcCached(appid); },
        canAskCritics: function () { return !!itadKey(); },
        askCritics: loadItadMc,
        bar: progressBar,
    };

    function hasTimes(d) {
        return !!d && [d.comp_main, d.comp_plus, d.comp_100].some(function (v) { return v > 0; });
    }

    function getFiber(el) {
        if (!el) return null;
        const keys = Object.keys(el);
        for (let i = 0; i < keys.length; i++) {
            if (keys[i].startsWith("__reactFiber$") || keys[i].startsWith("__reactInternalInstance$")) return el[keys[i]];
        }
        return null;
    }

    function currentAppId() {
        try {
            const m = String(location.pathname || "").match(/\/library\/app\/(\d+)/) ||
                String(location.hash || "").match(/\/(?:library\/)?app\/(\d+)/);
            if (m) return m[1];
        } catch (e) {}
        let fiber = getFiber(document.querySelector(APP_BTNS));
        for (let d = 0; fiber && d < 40; d++, fiber = fiber.return) {
            const p = fiber.memoizedProps || fiber.pendingProps;
            if (!p) continue;
            if (p.overview && p.overview.appid) return String(p.overview.appid);
            if (p.details && p.details.unAppID) return String(p.details.unAppID);
            if (p.appid) return String(p.appid);
        }
        return "";
    }

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }

    let steamSvg = "";
    function steamMark() {
        if (steamSvg) return steamSvg;
        const src = document.querySelector(".sd-vx-steamlogo, .RootMenuButton svg");
        if (!src) return "";
        const c = src.cloneNode(true);
        ["class", "style", "width", "height"].forEach(function (a) { c.removeAttribute(a); });
        return (steamSvg = c.outerHTML);
    }
    function markOf(kind) {
        if (kind !== "steam") return MARK[kind];
        const m = steamMark();
        if (!m) setTimeout(function () {
            const late = steamMark();
            if (late) document.querySelectorAll(".is-steam > .sd-rc-logo:empty, .is-steam > .sd-rb-logo:empty").forEach(function (n) { n.innerHTML = late; });
        }, 3000);
        return m;
    }
    const MARK = {
        opencritic: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9.4" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M12 6.1a5.9 5.9 0 0 1 3 .9L12 10L9 7a5.9 5.9 0 0 1 3-.9zM17 9a5.9 5.9 0 0 1 0 6L14 12zM15 17a5.9 5.9 0 0 1-6 0l3-3zM7 15a5.9 5.9 0 0 1 0-6l3 3z"/></svg>',
        metacritic: '<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M12 1a11 11 0 1 1 0 22a11 11 0 0 1 0-22zM12 3.1a8.9 8.9 0 1 0 0 17.8a8.9 8.9 0 0 0 0-17.8z"/><path transform="rotate(-14 12 12)" d="M5.4 16.3V8.4h2.3v1.2c.5-.9 1.3-1.4 2.3-1.4 1 0 1.8.5 2.2 1.4.6-.9 1.5-1.4 2.6-1.4 1.8 0 3 1.2 3 3.2v4.9h-2.4v-4.4c0-1-.5-1.6-1.4-1.6s-1.5.6-1.5 1.7v4.3h-2.4v-4.4c0-1-.5-1.6-1.4-1.6s-1.5.6-1.5 1.7v4.3H5.4z"/></svg>',
    };
    const isCat = function () { return !!window.sdRating && window.sdRating.kind() === "cat"; };
    function boardCell(rows) {
        const c = el("div", "sd-reviews-cell sd-rcat" + (rows.some(function (x) { return x.v > 0; }) ? "" : " is-none"));
        const b = window.sdRating.board(rows);
        b.querySelectorAll(".sd-rb-row").forEach(function (r, i) { if (rows[i].go) bindKeyLink(r, rows[i].go); });
        c.append(b);
        return c;
    }
    function card(kind, x, go) {
        const R = window.sdRating;
        if (R.kind() === "cat") return { kind: kind, name: x.name, sub: x.sub, v: x.v, off: x.v > 0 && R.few(x.n || 0), say: x.say, tip: x.tip.filter(Boolean).join("\n"), logo: markOf(kind), go: go };
        const c = plainCard(kind, x);
        if (go) {
            if (kind !== "metacritic") c.classList.add("sd-reviews-link");
            bindKeyLink(c, go);
        }
        return c;
    }
    function plainCard(kind, x) {
        const R = window.sdRating, off = !(x.v > 0), l = off ? 1 : R.level(x.v);
        const few = !off && R.few(x.n || 0);
        const c = el("div", "sd-reviews-cell sd-rc is-" + kind + (kind === "metacritic" ? " sd-mc" : "") + (off ? " is-none" : "") + (few ? " is-few" : "") + " is-plain");
        c.style.setProperty("--fc", R.tint(l, off || few));
        c.style.setProperty("--fi", R.ink(off || few ? 0 : l));
        c.style.setProperty("--fv", (off || few ? 0 : x.v) + "%");
        c.innerHTML = '<span class="sd-rc-logo" aria-hidden="true">' + markOf(kind) + "</span>";
        c.append(el("div", "sd-reviews-title", x.name), el("b", "sd-rc-v", off ? "–" : R.num(x.v)));
        const s = el("div", "sd-rc-s"), w = /^(\d.*) (\S+)$/.exec(x.sub);
        s.append.apply(s, (w ? [w[1], w[2]] : [x.sub]).map(function (t) { return el("span", "", t); }));
        c.append(s);
        c.title = x.tip.filter(Boolean).join("\n");
        return c;
    }
    const NF = function (n) { return n.toLocaleString(TR ? "tr-TR" : "en-US"); };
    function shortNum(n) {
        const f = function (v, u) { return (v >= 10 ? Math.round(v) : Math.round(v * 10) / 10).toString().replace(".", TR ? "," : ".") + u; };
        return n >= 1e6 ? f(n / 1e6, TR ? " Mn" : "M") : n >= 1000 ? f(n / 1000, TR ? " B" : "K") : String(n);
    }
    function steamCard(appid, r) {
        return card("steam", r ? {
            name: "Steam", v: r.v, say: LABELS[r.score],
            sub: r.n ? shortNum(r.n) + (TR ? " inceleme" : r.n === 1 ? " review" : " reviews") : LABELS[r.score],
            tip: [LABELS[r.score] + " · " + (r.n ? (TR ? NF(r.n) + " incelemenin %" + r.pct + " kadarı olumlu" : r.pct + "% positive of " + NF(r.n)) : (TR ? "%" + r.pct + " olumlu" : r.pct + "% positive")),
                r.n ? (TR ? "Puan, yüzdenin inceleme sayısına göre düzeltilmiş hâli" : "The score weighs the percentage by the number of reviews")
                    : (TR ? "Mağaza bu oyunun inceleme sayısını vermiyor: puan temkinli bir tahmindir" : "The store gives no number of reviews for this game: the score is a careful estimate"),
                TR ? "Mağazadaki incelemeleri aç" : "Open reviews in the Store"],
        } : { name: "Steam", v: 0, sub: T.noRev, tip: [TR ? "Mağazadaki incelemeleri aç" : "Open reviews in the Store"] }, function () { openReviews(appid); });
    }

    function openReviews(appid) {
        const url = STORE + "/app/" + appid + "/#app_reviews_hash";
        try {
            if (window.SteamClient && SteamClient.URL && typeof SteamClient.URL.ExecuteSteamURL === "function") {
                SteamClient.URL.ExecuteSteamURL("steam://openurl/" + url);
                return;
            }
        } catch (e) {}
        window.open(url);
    }

    function fmtHours(v) {
        if (!(v > 0)) return "--";
        if (v < 1) return Math.round(v * 60) + (TR ? " dk" : "m");
        const r = v >= 100 ? Math.round(v) : Math.round(v * 10) / 10;
        return (TR ? String(r).replace(".", ",") : String(r)) + (TR ? " sa" : "h");
    }

    const PT = TR
        ? { title: "İlerleme", labels: ["Ana Hikâye", "Ana + Ekstra", "Tamamlayıcı"], you: "Oynama süren", open: "HowLongToBeat sayfasını aç" }
        : { title: "Progress", labels: ["Main Story", "Main + Extras", "Completionist"], you: "Your play time", open: "Open on HowLongToBeat" };
    function fmtShort(v) {
        if (!(v > 0)) return "-";
        const r = v >= 100 ? Math.round(v) : Math.round(v * 100) / 100;
        return (TR ? String(r).replace(".", ",") : String(r)) + (TR ? " sa" : "h");
    }
    function playHours(appid) {
        const ov = overview(appid);
        return ov ? (Number(ov.minutes_playtime_forever) || 0) / 60 : 0;
    }
    function hltbUrl(d) {
        const gid = Math.floor(Number(d && d.game_id));
        return gid > 0
            ? "https://howlongtobeat.com/game/" + gid
            : "https://howlongtobeat.com/?q=" + encodeURIComponent((d && (d.searched_name || d.game_name)) || "");
    }
    function openExternal(url) {
        try {
            if (window.SteamClient && SteamClient.URL && typeof SteamClient.URL.ExecuteSteamURL === "function") {
                SteamClient.URL.ExecuteSteamURL("steam://openurl_external/" + url);
                return;
            }
        } catch (x) {}
        window.open(url);
    }
    function bindKeyLink(node, fn) {
        node.tabIndex = 0;
        node.setAttribute("role", "link");
        node.addEventListener("click", fn);
        node.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fn(e);
            }
        });
    }
    /* The bar of How Long To Beat: story, extras, everything, filled up to the time played. The game card draws it too. */
    function progressBar(vals, you) {
        const max = Math.max.apply(null, vals);
        const bar = el("div", "sd-progress-bar");
        const cuts = vals.filter(function (v) { return v > 0 && v < max; })
            .filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (a, b) { return a - b; });
        let from = 0;
        const segs = cuts.concat([max]);
        segs.forEach(function (v) {
            const seg = el("i", "sd-progress-seg");
            const span = v - from;
            seg.style.flexGrow = String(span);
            const fillPct = you <= from ? 0 : you >= v ? 100 : ((you - from) / span) * 100;
            if (fillPct > 0) {
                const fill = el("span", "sd-progress-fill");
                fill.style.width = fillPct.toFixed(4) + "%";
                seg.appendChild(fill);
            }
            bar.appendChild(seg);
            from = v;
        });
        const mark = el("span", "sd-progress-mark");
        const gapsTotal = (segs.length - 1) * 4;
        let gapsBefore = 0;
        for (let i = 0; i < cuts.length; i++) if (you > cuts[i]) gapsBefore++;
        const p = Math.min(1, Math.max(0, you / max));
        mark.style.left = gapsTotal
            ? "calc((100% - " + gapsTotal + "px) * " + p.toFixed(6) + " + " + (gapsBefore * 4) + "px)"
            : (p * 100).toFixed(4) + "%";
        mark.title = PT.you + ": " + fmtShort(you).replace("-", TR ? "0 sa" : "0h");
        bar.appendChild(mark);
        return bar;
    }
    function progressCard(appid, d) {
        const wrap = el("div", "sd-progress");
        const h = el("h2", "_3A_c3YHYd4YIjA8Y-olnPl Reset _1Q2q_tQ9_Eq8YdEHNAHS3F sd-progress-head");
        const lab = el("div", "_1SQ30LQnUhED7sXI79rmas");
        lab.appendChild(el("div", "_3i0kopAostOz2IDi9HqmeN", PT.title));
        const you = playHours(appid);
        if (you > 0) {
            const youEl = el("span", "sd-progress-you", fmtShort(you));
            youEl.title = PT.you + ": " + fmtShort(you);
            lab.appendChild(youEl);
        }
        h.appendChild(lab);
        wrap.appendChild(h);
        const card = el("div", "_31ptFGGMZrSQc5BCX1e5lm sd-progress-card");
        const vals = d ? [d.comp_main, d.comp_plus, d.comp_100].map(function (v) { return v > 0 ? Number(v) : 0; }) : [0, 0, 0];
        const max = Math.max.apply(null, vals);
        const rows = isCat() && !(Number(appid) >= SHORTCUT_APPID_MIN || Number(appid) < 0);
        if (rows) {
            card.classList.add("is-rows");
            vals.forEach(function (v, i) {
                const r = el("div", "sd-progress-row" + (v > 0 ? "" : " is-none"));
                const pct = v > 0 ? Math.min(100, (you / v) * 100) : 0;
                const seg = el("i", "sd-progress-seg"), fill = el("span", "sd-progress-fill");
                fill.style.width = pct.toFixed(4) + "%";
                seg.appendChild(fill);
                r.append(el("span", "sd-progress-label", PT.labels[i]), seg, el("b", "sd-progress-val", fmtShort(v)));
                if (v > 0) r.title = PT.you + ": " + (you > 0 ? fmtShort(you) : TR ? "0 sa" : "0h") + " / " + fmtShort(v) + " (" + (TR ? "%" + Math.floor(pct) : Math.floor(pct) + "%") + ")";
                card.appendChild(r);
            });
        } else if (max > 0) {
            card.appendChild(progressBar(vals, you));
        } else {
            card.classList.add("is-empty");
        }
        const row = el("div", "sd-progress-times");
        vals.forEach(function (v, i) {
            const c = el("div", "sd-progress-time");
            c.appendChild(el("span", "sd-progress-label", PT.labels[i]));
            c.appendChild(el("b", "sd-progress-val", fmtShort(v)));
            row.appendChild(c);
        });
        if (!rows) card.appendChild(row);
        if (d && (d.game_id || d.game_name || d.searched_name)) {
            card.classList.add("is-link");
            card.title = PT.open;
            if (rows) card.querySelectorAll(".sd-progress-row[title]").forEach(function (r) { r.title += "\n" + PT.open; });
            bindKeyLink(card, function (e) { e.stopPropagation(); openExternal(hltbUrl(d)); });
        }
        wrap.appendChild(card);
        return wrap;
    }
    function paintProgress(box, appid) {
        const st = box.__sd || {};
        const sig = appid + ":" + JSON.stringify(st.hltb || null) + ":" + Math.round(playHours(appid) * 60) + (isCat() ? ":cat" : "");
        let p = box.__prog;
        let built = false;
        if (!p || p.getAttribute("data-sd-sig") !== sig) {
            const n = progressCard(appid, st.hltb);
            n.setAttribute("data-sd-sig", sig);
            n.setAttribute("data-sd-app", appid);
            /* New numbers for the same game go into the card that stands there; a new card would fade in again. */
            if (p && p.isConnected && p.getAttribute("data-sd-app") === appid) {
                p.replaceChildren(...n.childNodes);
                p.setAttribute("data-sd-sig", sig);
            } else {
                if (p) p.replaceWith(n);
                p = box.__prog = n;
            }
            built = true;
        }
        if (p.parentElement !== box.parentElement || p.nextElementSibling !== box) {
            box.parentElement.insertBefore(p, box);
            built = true;
        }
        if (built || !box.style.getPropertyValue("--sd-card-mx")) {
            try {
                const cs = getComputedStyle(p.querySelector(".sd-progress-card"));
                box.style.setProperty("--sd-card-mx", cs.marginLeft);
                box.style.setProperty("--sd-card-my", cs.marginTop);
            } catch (e) {}
        }
    }

    function hltbCell(d) {
        const c = el("div", "sd-reviews-cell sd-hltb");
        c.appendChild(el("div", "sd-reviews-title", "How Long To Beat"));
        const row = el("div", "sd-hltb-row");
        const labels = TR ? ["Ana Hikâye", "Ana + Ekstra", "Tamamlayıcı"] : ["Main Story", "Main + Extras", "Completionist"];
        [d.comp_main, d.comp_plus, d.comp_100].forEach(function (v, i) {
            const st = el("div", "sd-hltb-stat");
            st.appendChild(el("span", "sd-hltb-time" + (v > 0 ? "" : " is-empty"), fmtHours(v)));
            st.appendChild(el("span", "sd-hltb-label", labels[i]));
            row.appendChild(st);
        });
        c.appendChild(row);
        const url = hltbUrl(d);
        c.title = TR ? "HowLongToBeat sayfasını aç" : "Open on HowLongToBeat";
        bindKeyLink(c, function (e) {
            e.stopPropagation();
            try {
                if (window.SteamClient && SteamClient.URL && typeof SteamClient.URL.ExecuteSteamURL === "function") {
                    SteamClient.URL.ExecuteSteamURL("steam://openurl_external/" + url);
                    return;
                }
            } catch (x) {}
            window.open(url);
        });
        return c;
    }

    function critics(n) {
        return !n ? "" : TR ? NF(n) + " eleştirmen incelemesi" : NF(n) + (n === 1 ? " critic review" : " critic reviews");
    }
    function ocCell(oc) {
        const has = oc && oc.v > 0, none = itadKey() ? T.noMc : T.noKey;
        return card("opencritic", {
            name: "OpenCritic", v: has ? oc.v : 0, say: has ? (TR ? "Eleştirmen ortalaması" : "Critics' average") : none, n: has ? oc.n : 0, sub: has ? (oc.n ? NF(oc.n) + (TR ? " inceleme" : oc.n === 1 ? " review" : " reviews") : (TR ? "basın notu" : "critic score")) : none,
            tip: has ? [critics(oc.n), TR ? "OpenCritic'te aç" : "Open on OpenCritic"]
                : [itadKey() ? "" : (TR ? "IsThereAnyDeal anahtarınla görünür (BAHADEX Ayarları → Bağlantılar ve bakım)" : "Shown with your IsThereAnyDeal key (BAHADEX Settings → Connections & upkeep)")],
        }, has ? function (e) { e.stopPropagation(); openExternal(oc.u || "https://opencritic.com/"); } : null);
    }

    function mcCell(appid, score, mcUrl, cnt) {
        if (!score) {
            return card("metacritic", { name: "Metacritic", v: 0, sub: T.noMc, tip: [TR ? "Metacritic'te ara" : "Search on Metacritic"] }, function (e) { e.stopPropagation(); openExternal("https://www.metacritic.com/search/" + encodeURIComponent(gameName(appid)) + "/?category=13"); });
        }
        const names = TR
            ? (score >= 90 ? "Evrensel Beğeni" : score >= 75 ? "Genel Olarak Olumlu" : score >= 50 ? "Karışık veya Ortalama" : score >= 20 ? "Genel Olarak Olumsuz" : "Ezici Beğenisizlik")
            : (score >= 90 ? "Universal Acclaim" : score >= 75 ? "Generally Favorable" : score >= 50 ? "Mixed or Average" : score >= 20 ? "Generally Unfavorable" : "Overwhelming Dislike");
        const name = gameName(appid);
        const url = (typeof mcUrl === "string" && /^https?:\/\//i.test(mcUrl))
            ? mcUrl
            : ("https://www.metacritic.com/search/" + encodeURIComponent(name) + "/?category=13");
        return card("metacritic", { name: "Metacritic", v: score, say: names, n: cnt, sub: cnt ? NF(cnt) + (TR ? " inceleme" : cnt === 1 ? " review" : " reviews") : (TR ? "basın notu" : "critic score"), tip: [names, critics(cnt), TR ? "Metacritic'te aç" : "Open on Metacritic"] }, function (e) {
            e.stopPropagation();
            openExternal(url);
        });
    }

    function paint(box, appid) {
        const st = box.__sd || {};
        const want = [];
        if (!st.shortcut) {
            want.push(["head", "head", function () {
                const h = el("h2", "_3A_c3YHYd4YIjA8Y-olnPl Reset _1Q2q_tQ9_Eq8YdEHNAHS3F sd-reviews-head");
                const lab = el("div", "_1SQ30LQnUhED7sXI79rmas");
                lab.appendChild(el("div", "_3i0kopAostOz2IDi9HqmeN", T.head));
                h.appendChild(lab);
                return h;
            }]);
        }
        if (!st.shortcut) {
            const R = window.sdRating, k = R ? ":" + R.kind() : "";
            if (isCat()) {
                want.push(["cat", [appid, JSON.stringify(st.rev || 0), JSON.stringify(st.oc || 0), st.mc, st.mcUrl || "", st.mcCnt || 0].join(":"), function () {
                    return boardCell([steamCard(appid, st.rev), ocCell(st.oc), mcCell(appid, st.mc, st.mcUrl, st.mcCnt)]);
                }]);
            } else if (R) {
                want.push(["rev", appid + ":" + (st.rev ? st.rev.score + ":" + st.rev.pct + ":" + st.rev.n : "none") + k, function () { return steamCard(appid, st.rev); }]);
                want.push(["oc", appid + ":" + (st.oc ? st.oc.v + ":" + st.oc.n : itadKey() ? "none" : "nokey") + k, function () { return ocCell(st.oc); }]);
                want.push(["mc", appid + ":" + st.mc + ":" + (st.mcUrl || "") + ":" + (st.mcCnt || 0) + k, function () { return mcCell(appid, st.mc, st.mcUrl, st.mcCnt); }]);
            }
        }
        if (!document.documentElement.classList.contains("sd-gpm") && hasTimes(st.hltb)) {
            want.push(["hltb", JSON.stringify(st.hltb), function () { return hltbCell(st.hltb); }]);
        }

        const keep = new Set();
        let prev = null;
        want.forEach(function (w) {
            let c = box.querySelector(':scope > [data-sd-key="' + w[0] + '"]');
            if (c && c.getAttribute("data-sd-sig") !== w[1]) { c.remove(); c = null; }
            if (!c) {
                c = w[2]();
                c.setAttribute("data-sd-key", w[0]);
                c.setAttribute("data-sd-sig", w[1]);
            }
            const at = prev ? prev.nextSibling : box.firstChild;
            if (at !== c) box.insertBefore(c, at);
            keep.add(c);
            prev = c;
        });
        Array.prototype.slice.call(box.children).forEach(function (ch) { if (!keep.has(ch)) ch.remove(); });
        box.setAttribute("data-state", box.querySelector(":scope > .sd-reviews-cell:not(.is-none)") ? "ok" : "empty");
        box.setAttribute("data-sd-any", want.some(function (w) { return w[0] === "rev" || w[0] === "mc" || w[0] === "cat"; }) ? "1" : "");
        try { paintProgress(box, appid); } catch (e) {}
    }

    function target() {
        const minimal = document.documentElement.classList.contains("sd-gpm");
        const row = document.querySelector("." + ROW_CLASS);
        const idNum = Number(currentAppId() || 0);
        const shortcut = idNum >= SHORTCUT_APPID_MIN || idNum < 0;
        if (document.documentElement.classList.contains("sd-gp-shortcut") !== shortcut) document.documentElement.classList.toggle("sd-gp-shortcut", shortcut);
        if (!minimal || shortcut) {
            if (row) row.remove();
            return document.querySelector(ACTIVITY_COL);
        }
        const side = document.querySelector(SIDEBAR);
        if (!side) return null;
        document.querySelectorAll(ACTIVITY_COL + " > ." + BOX_CLASS + ", " + ACTIVITY_COL + " > .sd-progress").forEach(function (n) { n.remove(); });
        if (row && row.parentElement === side) return row;
        if (row) row.remove();
        const r = el("div", ROW_CLASS);
        side.prepend(r);
        return r;
    }

    function ensure() {
        const col = target();
        if (!col) return;
        const appid = currentAppId();
        const idNum = Number(appid);
        let box = col.querySelector(":scope > ." + BOX_CLASS);

        if (!appid || idNum === 0) {
            if (box) { if (box.__prog) { box.__prog.remove(); box.__prog = null; } box.remove(); }
            return;
        }
        const shortcut = idNum >= SHORTCUT_APPID_MIN || idNum < 0;
        if (!box) {
            col.querySelectorAll(":scope > .sd-progress").forEach(function (n) { n.remove(); });
            box = el("div", BOX_CLASS);
            col.insertBefore(box, col.firstChild);
        } else if (col.firstElementChild !== box && !(box.__prog && col.firstElementChild === box.__prog && box.__prog.nextElementSibling === box)) {
            col.insertBefore(box, col.firstChild);
        }
        if (box.getAttribute("data-appid") === appid) {
            try { paintProgress(box, appid); } catch (e) {}
            const st0 = box.__sd;
            if (st0 && !st0.shortcut && (!st0.rev || !st0.mc)) {
                const rev = localReviews(appid), mc = metascore(appid);
                let changed = false;
                if (rev && !st0.rev) { st0.rev = rev; changed = true; }
                if (mc && !st0.mc) { st0.mc = mc; changed = true; }
                if (changed) paint(box, appid);
            }
            return;
        }

        box.setAttribute("data-appid", appid);
        const steamMc = shortcut ? 0 : metascore(appid);
        const cachedItad = !shortcut ? itadMcCached(appid) : null;
        const st = (box.__sd = {
            rev: shortcut ? null : localReviews(appid),
            mc: steamMc || (cachedItad && cachedItad.mc > 0 ? cachedItad.mc : 0),
            mcUrl: (cachedItad && cachedItad.mcUrl) ? cachedItad.mcUrl : "",
            mcCnt: cachedItad ? cachedItad.mcCnt : 0,
            oc: cachedItad ? { v: cachedItad.oc, n: cachedItad.ocCnt, u: cachedItad.ocUrl } : null,
            hltb: hltbLastKnown(appid),
            shortcut: shortcut,
        });
        paint(box, appid);

        const current = function () { return box.getAttribute("data-appid") === appid && box.__sd === st; };
        if (!shortcut && !cachedItad) {
            loadItadMc(appid).then(function (d) {
                if (!current() || !d) return;
                if (!steamMc && d.mc > 0) st.mc = d.mc;
                st.mcUrl = d.mcUrl || "";
                st.mcCnt = d.mcCnt;
                st.oc = { v: d.oc, n: d.ocCnt, u: d.ocUrl };
                paint(box, appid);
            }, function () {});
        }
        if (!shortcut && window.sdSteamScore && !(st.rev && st.rev.n)) {
            window.sdSteamScore.need(appid).then(function () {
                if (current()) { st.rev = localReviews(appid); paint(box, appid); }
            });
        }
        const applyHltb = function (d) {
            if (!current() || !d) return;
            const slim = slimTimes(d);
            if (!hasTimes(slim) && hasTimes(st.hltb)) return;
            hltbPut(appid, slim);
            if (JSON.stringify(slim) === JSON.stringify(st.hltb)) return;
            st.hltb = slim;
            paint(box, appid);
        };
        loadHltb(appid).then(function (r) {
            applyHltb(r.data);
            if (r.refresh) r.refresh.then(applyHltb);
        }, function () {});
    }

    ["sd-rating", "sd-rating-face", "sd-steam-score"].forEach(function (n) {
        document.addEventListener(n, function () {
            document.querySelectorAll("." + BOX_CLASS + "[data-appid]").forEach(function (box) {
                const st = box.__sd, id = box.getAttribute("data-appid");
                if (!st || st.shortcut || currentAppId() !== id) return;
                st.rev = localReviews(id);
                paint(box, id);
            });
        });
    });

    let sdBuiltFor = "";
    function sdFreshPage() {
        let k = "";
        try { const l = (window.opener || window).SteamUIStore.WindowStore.MainWindowInstance.m_history.location; k = (l.key || "") + l.pathname; } catch (e) { return false; }
        const fresh = k !== sdBuiltFor;
        sdBuiltFor = k;
        return fresh;
    }
    let scheduled = false;
    function schedule() {
        if (scheduled) return;
        scheduled = true;
        let done = false;
        const fire = function () {
            if (done) return;
            done = true;
            scheduled = false;
            try { ensure(); } catch (e) {}
        };
        if (sdFreshPage()) requestAnimationFrame(function () { setTimeout(fire, 0); });
        else requestAnimationFrame(fire);
        setTimeout(fire, 250);
    }

    function sdOwn(n) { return n.nodeType === 1 && typeof n.className === "string" && /(^| )sd-/.test(n.className); }
    const OWN_SEL = '#sd-vx, #sd-vx-search, [class^="sd-"]:not(html):not(body)';
    function inOwn(t) { return !!(t && t.closest && t.closest(OWN_SEL)); }
    function sdHover(n) {
        return n.nodeType === 1 && ((typeof n.className === "string" && /(^| )sd-box/.test(n.className)) ||
            (n.hasAttribute && n.hasAttribute("data-sd-store-tip")));
    }

    let sdGameAt = Date.now();
    function sdOnGame() {
        let p;
        try { p = (window.opener || window).SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname; } catch (e) { return true; }
        if (typeof p !== "string") return true;
        if (p.indexOf("/library/app/") === 0) { sdGameAt = Date.now(); return true; }
        return Date.now() - sdGameAt < 3000;
    }
    new MutationObserver(function (muts) {
        if (!sdOnGame()) return;
        for (let i = 0; i < muts.length; i++) {
            const m = muts[i];
            if (inOwn(m.target)) continue;
            for (let j = 0; j < m.addedNodes.length; j++) {
                const n = m.addedNodes[j];
                if (n.nodeType === 1 && !sdOwn(n)) return schedule();
            }
            for (let j = 0; j < m.removedNodes.length; j++) {
                const n = m.removedNodes[j];
                if (n.nodeType === 1 && !sdHover(n)) return schedule();
            }
        }
    }).observe(document.documentElement, { childList: true, subtree: true });

    schedule();
})();
