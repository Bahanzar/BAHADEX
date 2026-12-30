/* Game page, achievements: a summary that knows Steam's Achievement Sets. */
(function () {
    if (window.__sdAchSets) return;
    window.__sdAchSets = true;
    const SIDEBAR = "._2aor4XVOYzN1PBSREk0UbO";
    const APP_SECTION = "._2r4TK4BAuU-J4FuF_O7v_5";
    const APP_BTNS = ".lO1IF132jJ1gc9yz2HYvV";
    const ACHIEVEMENT_MARKERS = ["._3jC8om-5Sci_dkUB-6VYiU", "._14U8eM1W6Z4uJhCc5zvbKC", "._3Rm36_oeAhvIg6ZYP9l1Jj"];
    const LOCKED_SECTION = "._3ca11X3AK6npLS3emMa5Lr";
    const BODY = "._5uvIN6jXDXzzck59F-nhv";
    const UNLOCKED_ICON = "._1fEbX-PfpZ2FhkhttWcm-V";
    const API = "https://api.steampowered.com/IPlayerService/";
    const RARE_PCT = 10;
    const NO_TIME = 1191999600;
    const SCHEMA_TTL = 30 * 60 * 1000;
    const USER_TTL = 60 * 1000;
    const STEAMID64_BASE = BigInt("76561197960265728");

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
    const NUM = TR ? "tr-TR" : "en-US";
    const T = TR
        ? {
            unlocked: function (a, t, p) { return a + "/" + t + " başarım açıldı (" + p + "%)"; },
            unlockedText: function (p) { return "başarım açıldı (%" + p + ")"; },
            unlockedLabel: "Açılan Başarımlar",
            bands: ["Çok Yaygın (%50+)", "Yaygın (%25–50)", "Seyrek (%10–25)", "Nadir (<%10)"],
            bandTip: function (done, total) { return done + "/" + total + " açıldı"; },
            lastUnlock: function (d) { return "Son açılış: " + d; },
            activeDays: function (n) { return n + " aktif gün"; },
            completedIn: function (n) { return n + " günde tamamlandı"; },
            peakDay: function (d, n) { return "En verimli: " + d + " (+" + n + ")"; },
            peakTip: "En çok başarım açılan günü incele",
            moreTip: function (n) { return "+" + n + " başarım daha · Tümü için tıkla"; },
            clickTip: "Ayrıntılar için tıkla",
            drawerCount: function (n, r) { return "+" + n + " başarım" + (r ? " · " + r + " nadir" : ""); },
            close: "Kapat",
            progressTitle: "Başarım ilerlemesi",
            leftCount: function (n) { return n + " kaldı"; },
            gapFmt: function (days) {
                if (days >= 365) return Math.round(days / 365) + "y";
                if (days >= 60) return Math.round(days / 30) + "a";
                return days + "g";
            },
            setsDone: "Tamamlanan set",
            rare: function (n) { return n + " nadir"; },
            base: "Ana oyun",
            rareTip: "Oyuncuların %10'undan azının açtığı başarımlar",
            showSets: "Setleri göstermek için tıkla",
            showLocked: "Kilitli başarımları göstermek için tıkla",
            showBoth: "Setleri ve kilitli başarımları göstermek için tıkla",
            perfect: "★ Tamamlandı",
          }
        : {
            unlocked: function (a, t, p) { return a + "/" + t + " achievements unlocked (" + p + "%)"; },
            unlockedText: function (p) { return "achievements unlocked (" + p + "%)"; },
            unlockedLabel: "Unlocked Achievements",
            bands: ["Very Common (50%+)", "Common (25–50%)", "Uncommon (10–25%)", "Rare (<10%)"],
            bandTip: function (done, total) { return done + "/" + total + " unlocked"; },
            lastUnlock: function (d) { return "Last unlock: " + d; },
            activeDays: function (n) { return n + (n === 1 ? " active day" : " active days"); },
            completedIn: function (n) { return n === 1 ? "Completed in 1 day" : "Completed in " + n + " days"; },
            peakDay: function (d, n) { return "Peak: " + d + " (+" + n + ")"; },
            peakTip: "Inspect your most productive day",
            moreTip: function (n) { return "+" + n + " more · Click to view all"; },
            clickTip: "Click to inspect",
            drawerCount: function (n, r) { return "+" + n + (n === 1 ? " achievement" : " achievements") + (r ? " · " + r + " Rare" : ""); },
            close: "Close",
            progressTitle: "Achievement progress",
            leftCount: function (n) { return n + " left"; },
            gapFmt: function (days) {
                if (days >= 365) return Math.round(days / 365) + "y";
                if (days >= 60) return Math.round(days / 30) + "mo";
                return days + "d";
            },
            setsDone: "Sets complete",
            rare: function (n) { return n + " Rare"; },
            base: "Base Game",
            rareTip: "Unlocked by fewer than 10% of players",
            showSets: "Click to show the sets",
            showLocked: "Click to show the locked achievements",
            showBoth: "Click to show the sets and locked achievements",
            perfect: "★ Completed",
          };

    const cache = new Map();
    const pending = new Map();

    function api(method, input) {
        return fetch(API + method + "/v1/?input_json=" + encodeURIComponent(JSON.stringify(input)), { credentials: "omit", signal: (typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined) })
            .then(function (r) {
                if (!r.ok) throw new Error(method + " HTTP " + r.status);
                return r.json();
            })
            .then(function (j) {
                if (!j || !j.response) throw new Error(method + ": empty response");
                return j.response;
            });
    }

    function cached(key, ttl, fn) {
        const hit = cache.get(key);
        if (hit && Date.now() - hit.t < ttl) return Promise.resolve(hit.d);
        if (pending.has(key)) return pending.get(key);
        const p = fn().then(function (d) {
            cache.set(key, { t: Date.now(), d: d });
            return d;
        });
        pending.set(key, p);
        p.then(function () { pending.delete(key); }, function () { pending.delete(key); });
        return p;
    }

    const LS_KEY = "sd-ach-cache-v1";
    const LS_MAX = 300;
    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, removeItem: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };

    function lsAll() {
        try { return JSON.parse(CS().getItem(LS_KEY) || "{}") || {}; } catch (e) { return {}; }
    }
    function lsGet(key) {
        const e = lsAll()[key];
        return e && e.d ? e.d : null;
    }
    function slimForLs(d) {
        if (!d || !d.session || !Array.isArray(d.session.pts)) return d;
        return Object.assign({}, d, {
            session: Object.assign({}, d.session, {
                pts: d.session.pts.map(function (p) {
                    if (Array.isArray(p)) return p;
                    return [p.ts, p.cum, p.add, p.rare || 0, p.fromTs || p.ts];
                }),
            }),
        });
    }
    function lsPut(key, d) {
        try {
            const all = lsAll();
            all[key] = { t: Date.now(), d: slimForLs(d) };
            const keys = Object.keys(all);
            if (keys.length > LS_MAX) {
                keys.sort(function (a, b) { return all[a].t - all[b].t; })
                    .slice(0, keys.length - LS_MAX)
                    .forEach(function (k) { delete all[k]; });
            }
            CS().setItem(LS_KEY, JSON.stringify(all));
        } catch (e) {}
    }

    function mySteamId64() {
        const apps = [];
        try { apps.push(window.App); } catch (e) {}
        try { if (window.opener) apps.push(window.opener.App); } catch (e) {}
        for (let i = 0; i < apps.length; i++) {
            const u = apps[i] && apps[i].m_CurrentUser;
            const s = u && String(u.strSteamID || "");
            if (/^7656\d{13}$/.test(s)) return s;
        }
        const acc = window.__sdMyAccountId;
        if (acc && /^\d+$/.test(String(acc))) return (STEAMID64_BASE + BigInt(acc)).toString();
        return "";
    }

    function load(appid, steamid) {
        const lang = TR ? "turkish" : "english";
        const schemaP = cached("s" + appid + lang, SCHEMA_TTL, function () {
            return api("GetGameAchievements", { appid: Number(appid), language: lang });
        });
        const userP = cached("u" + appid + steamid, USER_TTL, function () {
            return api("GetUserAchievements", { steamid: steamid, appid: Number(appid) });
        });
        return Promise.all([schemaP, userP]).then(function (r) {
            const d = summarize(r[0], r[1], appid);
            return withLocal(appid, r[0], r[1], d);
        });
    }

    function localAch(appid) {
        const c = [];
        try { if (window.opener) c.push(window.opener); } catch (e) {}
        c.push(window);
        for (let i = 0; i < c.length; i++) {
            try {
                const st = c[i].appDetailsStore;
                const d = st && st.GetAppDetails && st.GetAppDetails(Number(appid));
                if (d && d.achievements && d.achievements.nTotal > 0) return d.achievements;
            } catch (e) {}
        }
        return null;
    }
    function achIconUrl(appid, ic) {
        if (!ic) return "";
        if (/^https?:\/\//i.test(ic)) return ic;
        return "https://shared.fastly.steamstatic.com/community_assets/images/apps/" + appid + "/" + ic;
    }

    function withLocal(appid, schema, user, d) {
        const loc = localAch(appid);
        const noUserGroups = !(user && Array.isArray(user.groups) && user.groups.length > 0);
        if (!loc || (!(loc.nAchieved > d.unlocked) && !(noUserGroups && d.total > loc.nTotal))) return d;
        const pct = {}, groupOf = {}, metaByKey = {};
        (schema.achievements || []).forEach(function (a) {
            pct[a.internal_key] = parseFloat(a.player_percent_unlocked);
            groupOf[a.internal_key] = a.groupid || 0;
            metaByKey[a.internal_key] = a;
            if (a.internal_name) metaByKey[a.internal_name] = a;
        });
        const got = (loc.vecHighlight || []).concat(loc.vecAchievedHidden || [])
            .filter(function (a) { return a && (a.bAchieved !== false); });
        const seen = {};
        const list = got.filter(function (a) { const k = a.strID; if (!k || seen[k]) return false; seen[k] = true; return true; });
        const full = list.length >= loc.nAchieved;
        let rare = 0;
        const bandsDone = [0, 0, 0, 0];
        const locItems = [];
        list.forEach(function (a) {
            const sm = metaByKey[a.strID] || null;
            const p = a.strID in pct ? pct[a.strID] : (sm ? parseFloat(sm.player_percent_unlocked) : parseFloat(a.flAchieved));
            const isRare = !isNaN(p) && p < RARE_PCT;
            if (isRare) rare++;
            if (!isNaN(p)) bandsDone[bandOf(p)]++;
            const ut = Number(a.rtUnlocked) || 0;
            if (ut > NO_TIME) {
                locItems.push({
                    t: ut,
                    name: (sm && sm.localized_name) || a.strName || String(a.strID || ""),
                    desc: (sm && sm.localized_desc) || a.strDescription || "",
                    icon: achIconUrl(appid, (sm && sm.icon) || a.strImage || ""),
                    pct: isNaN(p) ? null : p,
                    rare: isRare,
                });
            }
        });
        const sets = full ? d.sets.map(function (s) { return Object.assign({}, s, { done: 0, rare: 0, achievable: true, complete: false }); }) : [];
        if (full) {
            const byId = {};
            sets.forEach(function (s) { byId[s.id] = s; });
            list.forEach(function (a) {
                const s = byId[groupOf[a.strID] || 0];
                if (!s) return;
                s.done++;
                const p = a.strID in pct ? pct[a.strID] : parseFloat(a.flAchieved);
                if (p < RARE_PCT) s.rare++;
            });
        }
        const locSess = buildSession(locItems);
        return {
            total: loc.nTotal,
            unlocked: loc.nAchieved,
            rare: full ? rare : Math.min(rare, loc.nAchieved),
            sets: sets,
            setCount: sets.length,
            setsComplete: sets.filter(function (s) { return s.total && s.done >= s.total; }).length,
            bands: d.bands,
            bandsDone: full ? bandsDone : d.bandsDone,
            session: locSess || d.session || null,
            local: true,
        };
    }

    function buildSession(rawItems) {
        const entries = (rawItems || []).map(function (x) {
            return typeof x === "number" ? { t: x, name: "", desc: "", icon: "", pct: null, rare: false } : x;
        }).filter(function (x) { return x && x.t > NO_TIME; });
        if (!entries.length) return null;
        let first = entries[0].t, last = entries[0].t;
        const byDay = new Map();
        for (let i = 0; i < entries.length; i++) {
            const it = entries[i], t = it.t;
            if (t < first) first = t;
            if (t > last) last = t;
            const dt = new Date(t * 1000);
            const ds = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
            const k = dt.getFullYear() * 10000 + (dt.getMonth() + 1) * 100 + dt.getDate();
            let cur = byDay.get(k);
            if (!cur) {
                cur = { ts: Math.floor(ds.getTime() / 1000), n: 0, rare: 0, items: [] };
                byDay.set(k, cur);
            }
            cur.n++;
            if (it.rare) cur.rare++;
            if (it.name) cur.items.push(it);
        }
        const days = Array.from(byDay.values()).sort(function (a, b) { return a.ts - b.ts; });
        days.forEach(function (d) { d.items.sort(function (a, b) { return a.t - b.t; }); });
        let cum = 0;
        const allPts = days.map(function (d) {
            cum += d.n;
            return { ts: d.ts, fromTs: d.ts, cum: cum, add: d.n, rare: d.rare, items: d.items };
        });
        let pts = allPts;
        if (allPts.length > 24) {
            const keep = new Set([0, allPts.length - 1]);
            for (let i = 1; i < allPts.length; i++) {
                if ((allPts[i].ts - allPts[i - 1].ts) >= 30 * 86400) {
                    keep.add(i - 1);
                    keep.add(i);
                }
            }
            const step = (allPts.length - 1) / 20;
            for (let s = 1; s < 20; s++) keep.add(Math.round(s * step));
            const idx = Array.from(keep).sort(function (a, b) { return a - b; });
            pts = idx.map(function (curI, k) {
                const startI = k > 0 ? idx[k - 1] + 1 : 0;
                let addSum = 0, rareSum = 0;
                const merged = [];
                for (let j = startI; j <= curI; j++) {
                    addSum += allPts[j].add;
                    rareSum += allPts[j].rare;
                    for (let m = 0; m < allPts[j].items.length; m++) merged.push(allPts[j].items[m]);
                }
                return {
                    ts: allPts[curI].ts,
                    fromTs: allPts[startI].ts,
                    cum: allPts[curI].cum,
                    add: addSum,
                    rare: rareSum,
                    items: merged,
                };
            });
        }
        let bestIdx = 0;
        for (let i = 1; i < pts.length; i++) {
            if (pts[i].add > pts[bestIdx].add || (pts[i].add === pts[bestIdx].add && pts[i].rare > pts[bestIdx].rare)) bestIdx = i;
        }
        const spanDays = Math.max(1, Math.round((days[days.length - 1].ts - days[0].ts) / 86400) + 1);
        return { last: last, first: first, days: days.length, spanDays: spanDays, bestIdx: bestIdx, pts: pts };
    }

    function bandOf(p) { return p < RARE_PCT ? 3 : p < 25 ? 2 : p < 50 ? 1 : 0; }

    function summarize(schema, user, appid) {
        const pct = {};
        const groupOf = {};
        const meta = {};
        (schema.achievements || []).forEach(function (a) {
            if (a.archived) return;
            pct[a.internal_key] = parseFloat(a.player_percent_unlocked);
            groupOf[a.internal_key] = a.groupid || 0;
            meta[a.internal_key] = a;
        });

        const userGroups = {};
        (user.groups || []).forEach(function (g) { userGroups[g.groupid] = g; });
        const hasUserGroups = (user.groups || []).length > 0;

        const sets = (schema.groups || [])
            .filter(function (g) { return !g.archived && !g.developeronly && g.ispublic !== false && g.total_achievements > 0; })
            .map(function (g) {
                const ug = userGroups[g.groupid];
                return {
                    id: g.groupid,
                    name: g.localized_name || "",
                    dlc: !!g.dlcappid,
                    order: g.order || 0,
                    total: g.total_achievements,
                    done: 0,
                    rare: 0,
                    achievable: hasUserGroups ? !!ug && ug.is_achievable !== false : true,
                    complete: !!(ug && ug.is_completed),
                };
            })
            .sort(function (a, b) {
                if (a.achievable !== b.achievable) return a.achievable ? -1 : 1;
                if (a.dlc !== b.dlc) return a.dlc ? 1 : -1;
                if (!a.name !== !b.name) return a.name ? 1 : -1;
                return a.order - b.order || a.id - b.id;
            });
        const setById = {};
        sets.forEach(function (s) { setById[s.id] = s; });

        const bands = [0, 0, 0, 0], bandsDone = [0, 0, 0, 0];
        Object.keys(pct).forEach(function (k) {
            const s = setById[groupOf[k]];
            if (s && s.achievable && !isNaN(pct[k])) bands[bandOf(pct[k])]++;
        });

        let unlocked = 0;
        let rare = 0;
        const unlockedItems = [];
        (user.achievements || []).forEach(function (a) {
            if (!a.unlocked || !(a.internal_key in pct)) return;
            const s = setById[groupOf[a.internal_key]];
            if (!s || !s.achievable) return;
            unlocked++;
            s.done++;
            const p = pct[a.internal_key];
            const isRare = !isNaN(p) && p < RARE_PCT;
            if (!isNaN(p)) bandsDone[bandOf(p)]++;
            if (isRare) {
                rare++;
                s.rare++;
            }
            const ut = Number(a.unlock_time) || 0;
            if (ut > NO_TIME) {
                const m = meta[a.internal_key] || {};
                unlockedItems.push({
                    t: ut,
                    name: m.localized_name || m.internal_name || "",
                    desc: m.localized_desc || "",
                    icon: achIconUrl(appid, m.icon || ""),
                    pct: isNaN(p) ? null : p,
                    rare: isRare,
                });
            }
        });

        const earnable = sets.filter(function (s) { return s.achievable; });
        const total = earnable.reduce(function (n, s) { return n + s.total; }, 0);
        return {
            total: total,
            unlocked: unlocked,
            rare: rare,
            sets: sets,
            setCount: earnable.length,
            setsComplete: earnable.filter(function (s) { return s.complete || (s.total && s.done >= s.total); }).length,
            bands: bands,
            bandsDone: bandsDone,
            session: buildSession(unlockedItems),
        };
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

    function achievementsSection() {
        const sidebar = document.querySelector(SIDEBAR);
        if (!sidebar) return null;
        for (let i = 0; i < ACHIEVEMENT_MARKERS.length; i++) {
            const hit = sidebar.querySelector(ACHIEVEMENT_MARKERS[i]);
            if (hit) return hit.closest(APP_SECTION) || null;
        }
        return null;
    }

    const COUNT_RE = /\d+\s*\/\s*\d+/;
    const PLAYBAR_COUNT_RE = /(^|[^\d\/])\d+\s*\/\s*\d+(?![\d\/])/;

    function norm(t) {
        return String(t || "").replace(/\s+/g, " ").trim();
    }

    const ANY_COUNT_RE = /\d\s*\/\s*\d/;
    function deepestMatch(root, re, accept) {
        let found = null;
        const text = new Map();
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, {
            acceptNode: function (el) {
                if (el.classList.contains("sd-ach")) return NodeFilter.FILTER_REJECT;
                const t = el.textContent || "";
                if (!ANY_COUNT_RE.test(t)) return NodeFilter.FILTER_REJECT;
                text.set(el, t);
                return NodeFilter.FILTER_ACCEPT;
            },
        });
        for (let el = walker.nextNode(); el; el = walker.nextNode()) {
            if (!re.test(text.get(el))) continue;
            if (accept && !accept(el)) continue;
            if (!found || found.contains(el)) found = el;
            else break;
        }
        return found;
    }

    function hasBar(el, minWidth) {
        const all = el.querySelectorAll("*");
        for (let i = 0; i < all.length; i++) {
            const c = all[i];
            if (c.closest(".sd-ach")) continue;
            const h = c.offsetHeight;
            if (h >= 2 && h <= 14 && c.offsetWidth >= minWidth) return true;
        }
        return false;
    }

    function findSteamHeader(section) {
        const text = deepestMatch(section, COUNT_RE, function (el) {
            return el.offsetHeight > 0 && el.offsetHeight < 60;
        });
        if (!text) return null;
        const minWidth = Math.max(120, section.offsetWidth * 0.4);
        for (let el = text; el && el !== section; el = el.parentElement) {
            if (el.classList.contains("sd-ach") || el.querySelector(".sd-ach")) return null;
            if (el.offsetHeight > 130) return null;
            if (hasBar(el, minWidth)) return el;
        }
        return null;
    }

    function findPlaybarStat(btns, sidebar) {
        const br = btns.getBoundingClientRect();
        if (br.height < 1 || br.width < 1) return {};
        let root = btns;
        for (let i = 0; i < 12 && root.parentElement; i++) {
            const up = root.parentElement;
            if (sidebar && up.contains(sidebar)) break;
            root = up;
        }
        const done = root.querySelector('[data-sd-ach-hidden="playbar"]');
        if (done) {
            if (PLAYBAR_COUNT_RE.test(norm(done.textContent))) return { item: done };
            done.removeAttribute("data-sd-ach-hidden");
        }
        const midY = br.top + br.height / 2;
        const accept = function (el) {
            if (el.contains(btns) || btns.contains(el)) return false;
            if (sidebar && (el.contains(sidebar) || sidebar.contains(el))) return false;
            const r = el.getBoundingClientRect();
            return r.height > 0 && r.height < 70 && Math.abs(r.top + r.height / 2 - midY) <= 50;
        };
        let value = deepestMatch(root, PLAYBAR_COUNT_RE, accept);
        if (!value && root.parentElement) value = deepestMatch(root.parentElement, PLAYBAR_COUNT_RE, accept);
        if (!value) return {};
        let item = value;
        while (item.parentElement && item.parentElement !== root && item.parentElement !== root.parentElement) {
            const p = item.parentElement;
            let stats = 0;
            for (let i = 0; i < p.children.length; i++) if (norm(p.children[i].textContent)) stats++;
            if (stats >= 3) break;
            item = p;
        }
        if (item.offsetWidth > 400 || item.contains(btns) || item.querySelector("button")) {
            return {};
        }
        return { item: item };
    }

    let playbarMiss = { appid: "", at: 0 };
    function hidePlaybarStat(force) {
        if (document.documentElement.classList.contains("sd-gpm")) return 0;
        const appid = currentAppId();
        if (!force && appid && playbarMiss.appid === appid && Date.now() - playbarMiss.at < 1500) return 0;
        const sidebar = document.querySelector(SIDEBAR);
        const copies = document.querySelectorAll(APP_BTNS);
        let hidden = 0;
        for (let i = 0; i < copies.length; i++) {
            const res = findPlaybarStat(copies[i], sidebar);
            if (res.item) {
                if (!res.item.hasAttribute("data-sd-ach-hidden")) res.item.setAttribute("data-sd-ach-hidden", "playbar");
                hidden++;
            }
        }
        playbarMiss = hidden ? { appid: "", at: 0 } : { appid: appid || "", at: Date.now() };
        return hidden;
    }

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }

    function pctText(n) {
        const v = Math.round(n * 10) / 10;
        return (TR ? String(v).replace(".", ",") : String(v));
    }

    function setName(s) {
        if (!s.name) return T.base;
        return s.name.replace(/\s+Achievements?(\s+Group)?$/i, "").replace(/\s+Başarımları$/i, "") || s.name;
    }

    function updateToggle(box, section) {
        if (section) { try { placeDist(box, section); } catch (e) {} }
        const hasSets = box.getAttribute("data-sd-sets") === "1";
        const hasLocked = !!(section && section.querySelector(LOCKED_SECTION));
        const gpm = document.documentElement.classList.contains("sd-gpm");
        const more = gpm && (box.getAttribute("data-sd-dist") === "1" || !!(section && section.querySelector(BODY + " " + UNLOCKED_ICON)));
        const can = box.getAttribute("data-state") === "ok" && (hasSets || hasLocked || more);
        box.classList.toggle("is-toggle", can);
        if (can) {
            if (box.getAttribute("role") !== "button") box.setAttribute("role", "button");
            if (box.tabIndex !== 0) box.tabIndex = 0;
        } else {
            box.removeAttribute("role");
            box.removeAttribute("tabindex");
        }
        const tip = can && !box.classList.contains("is-open")
            ? (hasSets && hasLocked ? T.showBoth : hasSets ? T.showSets : T.showLocked)
            : "";
        box._sdTip = tip;
        if (box.title !== tip) box.title = tip;
    }

    function render(box, appid, d) {
        box.textContent = "";
        const total = d.total || 0;
        const pct = total ? (d.unlocked / total) * 100 : 0;

        const top = el("div", "sd-ach-top");
        const title = el("div", "sd-ach-title");
        if (total && d.unlocked >= total) {
            box.classList.add("is-perfect");
            title.appendChild(el("span", "sd-ach-perfect", T.perfect));
        } else {
            box.classList.remove("is-perfect");
        }
        const count = el("span", "sd-ach-count");
        count.appendChild(el("b", "sd-ach-num", d.unlocked + "/" + total));
        count.appendChild(document.createTextNode(" " + T.unlockedText(pctText(pct))));
        title.appendChild(count);
        top.appendChild(title);

        const side = el("div", "sd-ach-side");
        if (d.setCount > 1) {
            const sc = el("span", "sd-ach-setsdone", T.setsDone + " " + d.setsComplete + "/" + d.setCount);
            side.appendChild(sc);
        }
        if (d.rare > 0) {
            const r = el("span", "sd-ach-rare", T.rare(d.rare));
            r.title = T.rareTip;
            side.appendChild(r);
        }
        if (total > 0 && d.unlocked < total) {
            side.appendChild(el("span", "sd-ach-left", T.leftCount(total - d.unlocked)));
        }
        top.appendChild(side);
        box.appendChild(top);

        const bar = el("div", "sd-ach-bar");
        const common = el("div", "sd-ach-fill sd-ach-fill-common");
        const rareFill = el("div", "sd-ach-fill sd-ach-fill-rare");
        common.style.width = total ? ((d.unlocked - d.rare) / total) * 100 + "%" : "0%";
        rareFill.style.width = total ? (d.rare / total) * 100 + "%" : "0%";
        bar.appendChild(common);
        bar.appendChild(rareFill);
        box.appendChild(bar);

        if (box.getAttribute("data-sd-ach-app") !== String(appid)) {
            box.setAttribute("data-sd-ach-app", String(appid));
            box.classList.remove("is-open");
        }
        box.setAttribute("data-sd-sets", d.sets.length > 1 ? "1" : "0");
        if (!box._sdToggle) {
            box._sdToggle = true;
            const flip = function (e) {
                if (!box.classList.contains("is-toggle")) return;
                e.stopPropagation();
                const open = box.classList.toggle("is-open");
                box.title = open ? "" : box._sdTip || "";
                if (open && typeof box._sdFetchNow === "function") box._sdFetchNow();
            };
            box.addEventListener("click", flip);
            box.addEventListener("keydown", function (e) {
                if (e.target === box && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); flip(e); }
            });
        }

        if (d.sets.length > 1) {
            const list = el("div", "sd-ach-setlist");
            d.sets.forEach(function (s, i) {
                const item = el("div", "sd-ach-set");
                if (s.dlc) item.classList.add("is-dlc");
                if (!s.achievable) item.classList.add("is-locked");
                if (s.achievable && s.done >= s.total) item.classList.add("is-complete");
                const head = el("div", "sd-ach-set-head");
                head.appendChild(el("span", "sd-ach-set-name", setName(s)));
                head.appendChild(el("span", "sd-ach-set-count", s.achievable ? s.done + "/" + s.total : "—/" + s.total));
                item.appendChild(head);
                const sb = el("div", "sd-ach-set-bar");
                const sc = el("div", "sd-ach-fill sd-ach-fill-common");
                const sr = el("div", "sd-ach-fill sd-ach-fill-rare");
                sc.style.width = s.achievable ? ((s.done - s.rare) / s.total) * 100 + "%" : "0%";
                sr.style.width = s.achievable ? (s.rare / s.total) * 100 + "%" : "0%";
                sb.appendChild(sc);
                sb.appendChild(sr);
                item.appendChild(sb);
                item.title = (s.name || T.base) + " — " + (s.achievable ? s.done + "/" + s.total : s.total) +
                    (s.rare ? " · " + T.rare(s.rare) : "");
                list.appendChild(item);
            });
            box.appendChild(list);
        }
        renderDist(box, d);
    }

    function buildCurvePaths(coords, gaps) {
        const n = coords.length;
        const m = new Array(n).fill(0);
        const d = new Array(n - 1);
        for (let i = 0; i < n - 1; i++) {
            const dx = coords[i + 1].x - coords[i].x;
            d[i] = dx ? (coords[i + 1].y - coords[i].y) / dx : 0;
        }
        m[0] = d[0];
        m[n - 1] = d[n - 2];
        for (let i = 1; i < n - 1; i++) {
            if (gaps[i - 1] || gaps[i]) {
                m[i] = 0;
            } else if (d[i - 1] * d[i] <= 0) {
                m[i] = 0;
            } else {
                const dx1 = coords[i].x - coords[i - 1].x;
                const dx2 = coords[i + 1].x - coords[i].x;
                m[i] = (3 * (dx1 + dx2)) / ((2 * dx2 + dx1) / d[i - 1] + (dx2 + 2 * dx1) / d[i]);
            }
        }
        for (let i = 0; i < n - 1; i++) {
            if (Math.abs(d[i]) < 1e-6) { m[i] = 0; m[i + 1] = 0; continue; }
            const a = m[i] / d[i], b = m[i + 1] / d[i];
            const s = a * a + b * b;
            if (s > 9) {
                const t = 3 / Math.sqrt(s);
                m[i] = t * a * d[i];
                m[i + 1] = t * b * d[i];
            }
        }
        const segs = [];
        let fullLine = "M " + coords[0].x.toFixed(1) + " " + coords[0].y.toFixed(1);
        for (let i = 0; i < n - 1; i++) {
            const p0 = coords[i], p1 = coords[i + 1];
            const dx = (p1.x - p0.x) / 3;
            const c1x = p0.x + dx, c1y = p0.y + m[i] * dx;
            const c2x = p1.x - dx, c2y = p1.y - m[i + 1] * dx;
            const cmd = gaps[i]
                ? "L " + p1.x.toFixed(1) + " " + p1.y.toFixed(1)
                : "C " + c1x.toFixed(1) + " " + c1y.toFixed(1) + ", " + c2x.toFixed(1) + " " + c2y.toFixed(1) + ", " + p1.x.toFixed(1) + " " + p1.y.toFixed(1);
            segs.push({ d: "M " + p0.x.toFixed(1) + " " + p0.y.toFixed(1) + " " + cmd, gap: !!gaps[i] });
            fullLine += " " + cmd;
        }
        return { segs: segs, fullLine: fullLine };
    }

    function normPt(p) {
        if (Array.isArray(p)) {
            return { ts: p[0], cum: p[1], add: p[2], rare: p[3] || 0, fromTs: p[4] || p[0], items: [] };
        }
        return {
            ts: p.ts,
            fromTs: p.fromTs || p.ts,
            cum: p.cum,
            add: p.add,
            rare: p.rare || 0,
            items: Array.isArray(p.items) ? p.items : [],
        };
    }

    function renderCurve(d) {
        const s = d.session;
        const rawPts = s && Array.isArray(s.pts) ? s.pts : null;
        if (!rawPts || rawPts.length < 2) return null;
        const pts = rawPts.map(normPt);

        const n = pts.length;
        const firstTs = pts[0].ts, lastTs = pts[n - 1].ts;
        const totalSpan = Math.max(1, lastTs - firstTs);
        const multiYear = new Date(firstTs * 1000).getFullYear() !== new Date(lastTs * 1000).getFullYear();
        const isPerfect = !!(d.total && d.unlocked >= d.total);

        const gaps = [];
        let maxGapDays = 0;
        for (let i = 0; i < n - 1; i++) {
            const gd = Math.round((pts[i + 1].ts - pts[i].ts) / 86400);
            if (gd > maxGapDays) maxGapDays = gd;
            gaps.push(gd > 30 ? gd : 0);
        }
        const compress = maxGapDays > 30;

        const W = 600, H = 76;
        const PX = 10, PT = 8, PB = 6;
        const innerW = W - PX * 2, innerH = H - PT - PB;
        const maxVal = Math.max(1, pts[n - 1].cum);

        const coords = pts.map(function (p, i) {
            const tx = compress ? (i / (n - 1)) : ((p.ts - firstTs) / totalSpan);
            const x = PX + tx * innerW;
            const y = PT + innerH * (1 - p.cum / maxVal);
            return {
                x: x, y: y, xp: (x / W) * 100, yp: (y / H) * 100,
                ts: p.ts, fromTs: p.fromTs, cum: p.cum, add: p.add, rare: p.rare, items: p.items,
            };
        });

        const wrap = el("div", "sd-ach-curve");
        const main = el("div", "sd-ach-curve-main");

        const yaxis = el("div", "sd-ach-curve-y");
        const midVal = Math.round(maxVal / 2);
        yaxis.appendChild(el("span", "", String(maxVal)));
        yaxis.appendChild(el("span", "", midVal > 0 && midVal < maxVal ? String(midVal) : ""));
        yaxis.appendChild(el("span", "", "0"));
        main.appendChild(yaxis);

        const plot = el("div", "sd-ach-curve-plot");
        const NS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("class", "sd-ach-curve-svg");
        svg.setAttribute("viewBox", "0 0 " + W + " " + H);
        svg.setAttribute("preserveAspectRatio", "none");

        const gradId = "sd-ach-g-" + Math.random().toString(36).slice(2, 8);
        const defs = document.createElementNS(NS, "defs");
        const lg = document.createElementNS(NS, "linearGradient");
        lg.setAttribute("id", gradId);
        lg.setAttribute("x1", "0"); lg.setAttribute("y1", "0");
        lg.setAttribute("x2", "0"); lg.setAttribute("y2", "1");
        const st1 = document.createElementNS(NS, "stop");
        st1.setAttribute("offset", "0%"); st1.setAttribute("stop-color", "var(--sd-ach-curve-col)"); st1.setAttribute("stop-opacity", "0.24");
        const st2 = document.createElementNS(NS, "stop");
        st2.setAttribute("offset", "100%"); st2.setAttribute("stop-color", "var(--sd-ach-curve-col)"); st2.setAttribute("stop-opacity", "0.01");
        lg.appendChild(st1); lg.appendChild(st2);
        defs.appendChild(lg);
        svg.appendChild(defs);

        [PT, PT + innerH / 2, H - PB].forEach(function (gy) {
            const gl = document.createElementNS(NS, "line");
            gl.setAttribute("class", "sd-ach-curve-grid");
            gl.setAttribute("x1", "0"); gl.setAttribute("x2", String(W));
            gl.setAttribute("y1", gy.toFixed(1)); gl.setAttribute("y2", gy.toFixed(1));
            gl.setAttribute("vector-effect", "non-scaling-stroke");
            svg.appendChild(gl);
        });

        const paths = buildCurvePaths(coords, gaps);

        const area = document.createElementNS(NS, "path");
        area.setAttribute("class", "sd-ach-curve-area");
        area.setAttribute("fill", "url(#" + gradId + ")");
        area.setAttribute("d", paths.fullLine + " L " + coords[n - 1].x.toFixed(1) + " " + (H - PB) + " L " + coords[0].x.toFixed(1) + " " + (H - PB) + " Z");
        svg.appendChild(area);

        paths.segs.forEach(function (seg) {
            const p = document.createElementNS(NS, "path");
            p.setAttribute("class", "sd-ach-curve-line" + (seg.gap ? " is-gap" : ""));
            p.setAttribute("d", seg.d);
            p.setAttribute("vector-effect", "non-scaling-stroke");
            svg.appendChild(p);
        });
        plot.appendChild(svg);

        for (let i = 0; i < gaps.length; i++) {
            if (!gaps[i]) continue;
            const c0 = coords[i], c1 = coords[i + 1];
            const badge = el("span", "sd-ach-curve-gap", T.gapFmt(gaps[i]));
            badge.style.left = ((c0.xp + c1.xp) / 2).toFixed(2) + "%";
            badge.style.top = ((c0.yp + c1.yp) / 2).toFixed(2) + "%";
            plot.appendChild(badge);
        }

        const guide = el("div", "sd-ach-curve-guide");
        const tip = el("div", "sd-ach-curve-tip");
        plot.appendChild(guide);
        plot.appendChild(tip);

        const fmtShort = function (rt, withYear) {
            return new Date(rt * 1000).toLocaleDateString(NUM, withYear ? { year: "numeric", month: "short", day: "numeric" } : { month: "short", day: "numeric" });
        };
        const fmtSpan = function (c) {
            if (c.fromTs && c.fromTs !== c.ts) {
                const y0 = new Date(c.fromTs * 1000).getFullYear();
                const y1 = new Date(c.ts * 1000).getFullYear();
                return fmtShort(c.fromTs, y0 !== y1) + " – " + fmtShort(c.ts, true);
            }
            return fmtShort(c.ts, true);
        };
        const fmtTime = function (rt) {
            return new Date(rt * 1000).toLocaleTimeString(NUM, { hour: "2-digit", minute: "2-digit" });
        };
        const fmtPct = function (p) {
            if (p == null || isNaN(p)) return "";
            const v = pctText(p);
            return TR ? "%" + v : v + "%";
        };
        const pctOfTotal = function (cum) {
            if (!d.total) return "";
            const p = Math.round((cum / d.total) * 100);
            return TR ? "%" + p : p + "%";
        };

        const dots = [];
        coords.forEach(function (c, idx) {
            const isFinalPerfect = isPerfect && idx === n - 1;
            const dot = el("span", "sd-ach-curve-dot" + (c.rare > 0 ? " is-rare" : "") + (isFinalPerfect ? " is-perfect" : ""));
            dot.style.left = c.xp.toFixed(2) + "%";
            dot.style.top = c.yp.toFixed(2) + "%";
            plot.appendChild(dot);
            dots.push(dot);
        });

        const drawer = el("div", "sd-ach-drawer");
        drawer.hidden = true;
        let hoverIdx = -1;
        let pinnedIdx = -1;

        const syncDots = function () {
            dots.forEach(function (dt, j) {
                dt.classList.toggle("is-hot", j === hoverIdx);
                dt.classList.toggle("is-pin", j === pinnedIdx);
            });
        };

        const renderDrawer = function (idx) {
            pinnedIdx = idx;
            syncDots();
            if (idx < 0 || !coords[idx]) {
                drawer.hidden = true;
                drawer.textContent = "";
                return;
            }
            const c = coords[idx];
            drawer.textContent = "";
            const head = el("div", "sd-ach-drawer-head");
            const left = el("div", "sd-ach-drawer-meta");
            left.appendChild(el("b", "sd-ach-drawer-date", fmtSpan(c)));
            left.appendChild(el("span", "sd-ach-drawer-badge" + (c.rare > 0 ? " is-rare" : ""), T.drawerCount(c.add, c.rare)));
            if (d.total) {
                left.appendChild(el("span", "sd-ach-drawer-cum", c.cum + "/" + d.total + " (" + pctOfTotal(c.cum) + ")"));
            }
            const closeBtn = el("button", "sd-ach-drawer-close", "✕");
            closeBtn.type = "button";
            closeBtn.title = T.close;
            closeBtn.setAttribute("aria-label", T.close);
            closeBtn.addEventListener("click", function (e) {
                e.stopPropagation();
                renderDrawer(-1);
            });
            head.appendChild(left);
            head.appendChild(closeBtn);
            drawer.appendChild(head);

            if (c.items.length) {
                const grid = el("div", "sd-ach-drawer-grid");
                const isRange = c.fromTs && c.fromTs !== c.ts;
                const list = c.items.slice().sort(function (a, b) { return b.t - a.t; });
                list.forEach(function (it) {
                    const card = el("div", "sd-ach-ditem" + (it.rare ? " is-rare" : ""));
                    if (it.icon) {
                        const img = document.createElement("img");
                        img.className = "sd-ach-dicon";
                        img.src = it.icon;
                        img.alt = "";
                        img.loading = "lazy";
                        card.appendChild(img);
                    }
                    const info = el("div", "sd-ach-dinfo");
                    const top = el("div", "sd-ach-dtop");
                    top.appendChild(el("span", "sd-ach-dname", it.name));
                    const right = el("span", "sd-ach-dright");
                    if (it.pct != null) right.appendChild(el("span", "sd-ach-dpct" + (it.rare ? " is-rare" : ""), fmtPct(it.pct)));
                    right.appendChild(el("span", "sd-ach-dtime", isRange ? fmtShort(it.t, false) + " · " + fmtTime(it.t) : fmtTime(it.t)));
                    top.appendChild(right);
                    info.appendChild(top);
                    if (it.desc) {
                        const ds = el("div", "sd-ach-ddesc", it.desc);
                        ds.title = it.desc;
                        info.appendChild(ds);
                    }
                    card.appendChild(info);
                    grid.appendChild(card);
                });
                drawer.appendChild(grid);
            }
            drawer.hidden = false;
        };

        const showIdx = function (idx) {
            hoverIdx = idx;
            syncDots();
            if (idx < 0) {
                guide.classList.remove("is-on");
                tip.classList.remove("is-on");
                return;
            }
            const c = coords[idx];
            guide.style.left = c.xp.toFixed(2) + "%";
            guide.classList.add("is-on");

            tip.textContent = "";
            const hdr = el("div", "sd-ach-tip-head");
            hdr.appendChild(el("b", "sd-ach-tip-date", fmtSpan(c)));
            hdr.appendChild(el("span", "sd-ach-tip-stat", "+" + c.add + " → " + c.cum + (d.total ? "/" + d.total + " (" + pctOfTotal(c.cum) + ")" : "")));
            tip.appendChild(hdr);

            const showPreview = c.items.length > 0 && pinnedIdx !== idx;
            tip.classList.toggle("is-rich", showPreview);
            if (showPreview) {
                const listEl = el("div", "sd-ach-tip-list");
                const sorted = c.items.slice().sort(function (a, b) {
                    if (a.rare !== b.rare) return a.rare ? -1 : 1;
                    return b.t - a.t;
                });
                const MAX_TIP = 4;
                sorted.slice(0, MAX_TIP).forEach(function (it) {
                    const row = el("div", "sd-ach-tip-row" + (it.rare ? " is-rare" : ""));
                    if (it.icon) {
                        const img = document.createElement("img");
                        img.className = "sd-ach-tip-ic";
                        img.src = it.icon;
                        img.alt = "";
                        row.appendChild(img);
                    }
                    row.appendChild(el("span", "sd-ach-tip-nm", it.name));
                    if (it.pct != null) row.appendChild(el("span", "sd-ach-tip-pct", fmtPct(it.pct)));
                    listEl.appendChild(row);
                });
                tip.appendChild(listEl);
                if (sorted.length > MAX_TIP) {
                    tip.appendChild(el("div", "sd-ach-tip-foot", T.moreTip(sorted.length - MAX_TIP)));
                } else {
                    tip.appendChild(el("div", "sd-ach-tip-foot", T.clickTip));
                }
            }

            tip.classList.add("is-on");
            const pw = plot.clientWidth || 0;
            const tw = tip.offsetWidth || 0;
            if (pw > 0 && tw > 0) {
                const targetPx = (c.xp / 100) * pw;
                const half = tw / 2;
                const clamped = Math.max(half + 4, Math.min(pw - half - 4, targetPx));
                tip.style.left = clamped.toFixed(1) + "px";
            } else {
                tip.style.left = Math.min(82, Math.max(18, c.xp)).toFixed(2) + "%";
            }
        };

        const nearestIdx = function (e) {
            const r = plot.getBoundingClientRect();
            if (!(r.width > 0)) return -1;
            const px = ((e.clientX - r.left) / r.width) * 100;
            let best = 0, bestDist = Infinity;
            for (let i = 0; i < coords.length; i++) {
                const dist = Math.abs(coords[i].xp - px);
                if (dist < bestDist) { bestDist = dist; best = i; }
            }
            return best;
        };

        plot.addEventListener("mousemove", function (e) {
            const idx = nearestIdx(e);
            if (idx >= 0) showIdx(idx);
        });
        plot.addEventListener("mouseleave", function () { showIdx(-1); });
        plot.addEventListener("click", function (e) {
            e.stopPropagation();
            const idx = nearestIdx(e);
            if (idx < 0 || !coords[idx].items.length) return;
            renderDrawer(pinnedIdx === idx ? -1 : idx);
            showIdx(idx);
        });

        main.appendChild(plot);
        wrap.appendChild(main);

        const xaxis = el("div", "sd-ach-curve-x");
        const pickIdx = [0];
        if (n <= 6) {
            for (let i = 1; i < n - 1; i++) pickIdx.push(i);
        } else {
            const count = 4;
            for (let s = 1; s <= count; s++) {
                const idx = Math.round((s / (count + 1)) * (n - 1));
                if (pickIdx.indexOf(idx) < 0 && idx < n - 1) pickIdx.push(idx);
            }
        }
        pickIdx.push(n - 1);
        let lastXp = -99;
        pickIdx.forEach(function (idx, k) {
            const c = coords[idx];
            const isFirst = k === 0, isLast = k === pickIdx.length - 1;
            if (!isFirst && !isLast && (c.xp - lastXp < 14 || coords[n - 1].xp - c.xp < 14)) return;
            lastXp = c.xp;
            const showYear = multiYear ? (isFirst || isLast || (idx > 0 && new Date(coords[idx].ts * 1000).getFullYear() !== new Date(coords[idx - 1].ts * 1000).getFullYear())) : isLast;
            const lab = el("span", "sd-ach-curve-xl" + (isFirst ? " is-first" : isLast ? " is-last" : ""), fmtShort(c.ts, showYear));
            lab.style.left = c.xp.toFixed(2) + "%";
            xaxis.appendChild(lab);
        });
        wrap.appendChild(xaxis);
        wrap.appendChild(drawer);

        wrap._sdPin = function (idx) {
            if (idx < 0 || idx >= coords.length || !coords[idx].items.length) return;
            renderDrawer(pinnedIdx === idx ? -1 : idx);
        };
        return wrap;
    }

    function renderDist(box, d) {
        const b = d.bands || [];
        const all = b.reduce(function (n, x) { return n + x; }, 0);
        if (box._sdDist) box._sdDist.remove();
        box._sdDist = null;
        box.setAttribute("data-sd-dist", all ? "1" : "0");
        if (!all) return;
        const dist = el("div", "sd-ach-dist");
        const curve = renderCurve(d);
        if (curve) dist.appendChild(curve);
        const legend = el("div", "sd-ach-dist-legend");
        const bar = el("div", "sd-ach-dist-bar");
        b.forEach(function (n, i) {
            const tip = T.bandTip((d.bandsDone || [])[i] || 0, n);
            const item = el("span", "sd-ach-dist-item is-b" + i);
            item.appendChild(el("span", "sd-ach-dist-name", T.bands[i]));
            item.appendChild(el("b", "sd-ach-dist-n", String(n)));
            item.title = tip;
            legend.appendChild(item);
            if (!n) return;
            const seg = el("i", "is-b" + i);
            seg.style.flexGrow = String(n);
            seg.title = T.bands[i] + " — " + tip;
            bar.appendChild(seg);
        });
        dist.appendChild(legend);
        dist.appendChild(bar);
        if (d.session && d.session.last) {
            const sess = el("div", "sd-ach-sess");
            const lastStr = new Date(d.session.last * 1000).toLocaleDateString(NUM, { year: "numeric", month: "short", day: "numeric" });
            sess.appendChild(el("span", "", T.lastUnlock(lastStr)));
            const isPerfect = !!(d.total && d.unlocked >= d.total);
            if (isPerfect && d.session.spanDays) {
                sess.appendChild(el("span", "sd-ach-sess-sep", "·"));
                sess.appendChild(el("span", "sd-ach-sess-perfect", T.completedIn(d.session.spanDays)));
            } else if (d.session.days && d.session.days > 1) {
                sess.appendChild(el("span", "sd-ach-sess-sep", "·"));
                sess.appendChild(el("span", "", T.activeDays(d.session.days)));
            }
            const rawPts = Array.isArray(d.session.pts) ? d.session.pts : null;
            const bestIdx = typeof d.session.bestIdx === "number" ? d.session.bestIdx : -1;
            if (curve && rawPts && bestIdx >= 0 && rawPts[bestIdx]) {
                const bp = normPt(rawPts[bestIdx]);
                if (bp.add > 1) {
                    const bpDate = new Date(bp.ts * 1000).toLocaleDateString(NUM, { month: "short", day: "numeric" });
                    sess.appendChild(el("span", "sd-ach-sess-sep", "·"));
                    const peakBtn = el("button", "sd-ach-sess-btn", T.peakDay(bpDate, bp.add));
                    peakBtn.type = "button";
                    peakBtn.title = T.peakTip;
                    peakBtn.addEventListener("click", function (e) {
                        e.stopPropagation();
                        if (curve._sdPin) curve._sdPin(bestIdx);
                    });
                    sess.appendChild(peakBtn);
                }
            }
            dist.appendChild(sess);
        }
        box._sdDist = dist;
    }
    function placeDist(box, section) {
        const host = box.parentElement;
        const dist = box._sdDist;
        if (dist && host && box.getAttribute("data-state") === "ok" && dist.parentElement !== host) host.appendChild(dist);
        if (dist && box.getAttribute("data-state") !== "ok") dist.remove();
        const body = section.querySelector(BODY);
        if (body && body.getAttribute("data-sd-label") !== T.unlockedLabel) body.setAttribute("data-sd-label", T.unlockedLabel);
    }

    function ensure() {
        hidePlaybarStat();

        const section = achievementsSection();
        if (!section) return;
        const appid = currentAppId();
        if (!appid) return;

        let box = section.querySelector(".sd-ach");
        if (box && box.getAttribute("data-appid") === appid) {
            const st0 = box.getAttribute("data-state");
            const nx = box.nextElementSibling;
            if ((st0 === "ok" || st0 === "placeholder") && nx && nx.getAttribute("data-sd-ach-hidden") === "header") {
                updateToggle(box, section);
                return;
            }
        }
        const header = findSteamHeader(section);

        if (!box) {
            box = el("div", "sd-ach");
            box.setAttribute("data-state", "loading");
        }
        const anchor = header || null;
        if (anchor) {
            if (box.nextElementSibling !== anchor || box.parentElement !== anchor.parentElement) {
                anchor.parentElement.insertBefore(box, anchor);
            }
        } else if (!box.parentElement) {
            return;
        }

        if (box.getAttribute("data-appid") === appid) {
            const st = box.getAttribute("data-state");
            if ((st === "ok" || st === "placeholder") && header) header.setAttribute("data-sd-ach-hidden", "header");
            updateToggle(box, section);
            return;
        }
        if (box.getAttribute("data-fail") === appid) return;

        const steamid = mySteamId64();
        if (!steamid) {
            return;
        }

        section.querySelectorAll('[data-sd-ach-hidden="header"]').forEach(function (h) {
            h.removeAttribute("data-sd-ach-hidden");
        });
        box.setAttribute("data-appid", appid);
        box.removeAttribute("data-fail");
        box.style.removeProperty("min-height");

        const key = appid + ":" + steamid + ":" + (TR ? "tr" : "en");
        const hideHeader = function () {
            const h = header || findSteamHeader(section);
            if (h) {
                h.setAttribute("data-sd-ach-hidden", "header");
            }
        };
        const show = function (d) {
            if (!d.total) {
                box.setAttribute("data-state", "empty");
                box.textContent = "";
                updateToggle(box, section);
                section.querySelectorAll('[data-sd-ach-hidden="header"]').forEach(function (h) {
                    h.removeAttribute("data-sd-ach-hidden");
                });
                return;
            }
            box.style.removeProperty("min-height");
            render(box, appid, d);
            box.setAttribute("data-state", "ok");
            updateToggle(box, section);
            hideHeader();
        };

        const quickProgress = function (id) {
            try {
                const w = window.opener || window;
                const mc = w && w.appAchievementProgressCache && w.appAchievementProgressCache.m_achievementProgress && w.appAchievementProgressCache.m_achievementProgress.mapCache;
                const v = mc && mc.get(Number(id));
                const tot = v ? (Number(v.total) || 0) : 0;
                if (tot > 0) {
                    const unl = Math.min(tot, Number(v.unlocked) || 0);
                    return { total: tot, unlocked: unl, rare: 0, setCount: 0, setsComplete: 0, sets: [], bands: null, _quick: true };
                }
            } catch (e) {}
            return null;
        };

        const stale = lsGet(key);
        const quick = stale ? null : quickProgress(appid);
        const initial = stale || quick;
        if (initial) {
            show(initial);
        } else {
            const h = header;
            box.textContent = "";
            if (h && h.offsetHeight) box.style.setProperty("min-height", h.offsetHeight + "px");
            box.setAttribute("data-state", "placeholder");
            hideHeader();
        }

        const staleJson = stale ? JSON.stringify(stale) : "";
        let fetchStarted = false;
        let deferTimer = 0;
        const startFullFetch = function () {
            if (fetchStarted) return;
            fetchStarted = true;
            if (deferTimer) { clearTimeout(deferTimer); deferTimer = 0; }
            box._sdFetchNow = null;
            if (box.getAttribute("data-appid") !== appid) return;
            load(appid, steamid).then(
                function (d) {
                    if (box.getAttribute("data-appid") !== appid) return;
                    lsPut(key, d);
                    if (!stale || JSON.stringify(d) !== staleJson) show(d);
                },
                function (err) {
                    if (box.getAttribute("data-appid") !== appid) return;
                    try { console.warn("[BAHADEX AchievementSets]", appid, err); } catch (x) {}
                    if (initial) {
                        return;
                    }
                    box.setAttribute("data-state", "empty");
                    box.textContent = "";
                    box.style.removeProperty("min-height");
                    box.removeAttribute("data-appid");
                    box.setAttribute("data-fail", appid);
                    updateToggle(box, section);
                    section.querySelectorAll('[data-sd-ach-hidden="header"]').forEach(function (h) {
                        h.removeAttribute("data-sd-ach-hidden");
                    });
                }
            );
        };
        if (initial) {
            box._sdFetchNow = startFullFetch;
            deferTimer = setTimeout(startFullFetch, 350);
        } else {
            startFullFetch();
        }
    }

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
        const held = !!document.querySelector(".Rt1W3uXgXFk-:not([data-sd-ready])");
        if (held) Promise.resolve().then(fire);
        else if (sdFreshPage()) requestAnimationFrame(fire);
        else requestAnimationFrame(fire);
        setTimeout(fire, 250);
    }

    function isOwn(n) {
        if (n.nodeType !== 1) return true;
        return sdOwn(n) || !!(n.closest && n.closest(".sd-ach"));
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
    let scrollTimer = 0;
    window.addEventListener("scroll", function () {
        if (scrollTimer) return;
        if (!sdOnGame()) return;
        scrollTimer = setTimeout(function () {
            scrollTimer = 0;
            try { hidePlaybarStat(true); } catch (e) {}
        }, 200);
    }, { capture: true, passive: true });

    new MutationObserver(function (muts) {
        if (!sdOnGame()) return;
        for (let i = 0; i < muts.length; i++) {
            const m = muts[i];
            if (inOwn(m.target)) continue;
            for (let j = 0; j < m.addedNodes.length; j++) if (!isOwn(m.addedNodes[j])) return schedule();
            for (let j = 0; j < m.removedNodes.length; j++) {
                const n = m.removedNodes[j];
                if (n.nodeType === 1 && !sdHover(n) && (typeof n.className !== "string" || n.className.indexOf("sd-ach-") !== 0)) return schedule();
            }
        }
    }).observe(document.documentElement, { childList: true, subtree: true });

    schedule();
})();
