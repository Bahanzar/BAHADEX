/* Library game page: moves Steam's sections into the theme's columns. */
(function () {
    if (window.__sdGamePageLayout) return;
    window.__sdGamePageLayout = true;
    (function guardMovedNodes() {
        const P = Node.prototype;
        if (P.removeChild.__sdGuard) return;
        const rc = P.removeChild, ib = P.insertBefore;
        const removeChild = function (child) {
            if (child && child.parentNode && child.parentNode !== this) {
                return rc.call(child.parentNode, child);
            }
            return rc.apply(this, arguments);
        };
        const insertBefore = function (node, ref) {
            if (ref && ref.parentNode !== this) return ib.call(this, node, null);
            return ib.apply(this, arguments);
        };
        removeChild.__sdGuard = insertBefore.__sdGuard = true;
        P.removeChild = removeChild;
        P.insertBefore = insertBefore;
    })();

    (function gamePageHasSheets() {
        const HAS = [
            [/\/Steam\.css(\?|$)/, "steam/GamePageLayoutHas.css"],
            [/\/config\/GamePageMinimal\.css(\?|$)/, "config/GamePageMinimalHas.css"]
        ];
        const TOGGLE_ONLY = [
            [/\/config\/GamePageScrollbarHidden\.css(\?|$)/i, "game"],
            [/\/steam\/GamePageLayout\.css(\?|$)/i, "game"],
            [/\/steam\/GameAchievements\.css(\?|$)/i, "game"],
            [/\/steam\/GameNotes\.css(\?|$)/i, "game"],
            [/\/steam\/PlayBarStats\.css(\?|$)/i, "game"],
            [/\/steam\/AchievementStats\.css(\?|$)/i, "game"],
            [/\/steam\/Franchise\.css(\?|$)/i, "game"],
            [/\/steam\/Downloads\.css(\?|$)/i, "dl"],
            [/\/steam\/CollectionFan\.css(\?|$)/i, "col"],
            [/\/steam\/AchievementPage\.css(\?|$)/i, "ap"],
            [/\/steam\/YearInReview\.css(\?|$)/i, "yr"],
            [/\/steam\/ReleaseCalendar\.css(\?|$)/i, "cal"],
            [/\/steam\/Feed\.css(\?|$)/i, "fd"]
        ];
        const ROUTE_GROUPS = ["game", "dl", "col"];
        const matchRoute = {
            game: (p) => /^\/library\/app\//.test(p || ""),
            dl: (p) => /^\/(?:library\/)?downloads(\/|$)/.test(p || ""),
            col: (p) => /^\/library\/collections(\/|$)/.test(p || "")
        };
        const MODAL_CLASS = {
            ap: "sd-ap-open",
            yr: "sd-yr-open",
            cal: "sd-cal-open",
            fd: "sd-fd-open"
        };
        const MODAL_GROUPS = Object.keys(MODAL_CLASS);
        const getHistory = () => {
            try { return (window.opener || window).SteamUIStore.WindowStore.MainWindowInstance.m_history; }
            catch (e) { return null; }
        };
        const links = [];
        const extraLinks = [];
        const want = { game: false, dl: false, col: false, ap: false, yr: false, cal: false, fd: false };
        const offT = { game: 0, dl: 0, col: 0, ap: 0, yr: 0, cal: 0, fd: 0 };
        const initH = getHistory();
        if (initH && initH.location) {
            ROUTE_GROUPS.forEach((g) => { want[g] = matchRoute[g](initH.location.pathname); });
        }
        MODAL_GROUPS.forEach((g) => { want[g] = document.documentElement.classList.contains(MODAL_CLASS[g]); });

        const apply = () => {
            const disableGame = !want.game;
            links.forEach((l) => {
                const sh = l && l.sheet;
                if (sh && sh.disabled !== disableGame) sh.disabled = disableGame;
            });
            extraLinks.forEach((entry) => {
                if (!entry) return;
                const sh = entry.link && entry.link.sheet;
                const disable = !want[entry.group];
                if (sh && sh.disabled !== disable) sh.disabled = disable;
            });
        };
        function place() {
            const allLinks = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
            HAS.forEach(([re, file], i) => {
                if (links[i] && links[i].isConnected) return;
                const existing = allLinks.find((l) => l.getAttribute("data-sd-has") === file);
                if (existing) { links[i] = existing; return; }
                const anchor = allLinks.find((l) => re.test(l.href));
                if (!anchor) return;
                const l = document.createElement("link");
                l.rel = "stylesheet";
                l.href = anchor.href.slice(0, anchor.href.search(re) + 1) + file;
                l.setAttribute("data-sd-has", file);
                l.addEventListener("load", apply);
                anchor.after(l);
                links[i] = l;
            });
            TOGGLE_ONLY.forEach(([re, group], i) => {
                if (extraLinks[i] && extraLinks[i].link && extraLinks[i].link.isConnected) return;
                const found = allLinks.find((l) => re.test(l.href));
                if (!found) return;
                found.addEventListener("load", apply);
                extraLinks[i] = { link: found, group };
            });
            apply();
            return links.filter(Boolean).length === HAS.length && extraLinks.filter(Boolean).length === TOGGLE_ONLY.length;
        }
        if (!place() && document.head) {
            const mo = new MutationObserver(() => { if (place()) mo.disconnect(); });
            mo.observe(document.head, { childList: true });
            setTimeout(() => mo.disconnect(), 30000);
        }
        function syncModals() {
            const cl = document.documentElement.classList;
            let changed = false;
            MODAL_GROUPS.forEach((g) => {
                const open = cl.contains(MODAL_CLASS[g]);
                clearTimeout(offT[g]);
                offT[g] = 0;
                if (open) {
                    if (!want[g]) { want[g] = true; changed = true; }
                } else if (want[g]) {
                    offT[g] = setTimeout(() => { offT[g] = 0; want[g] = false; apply(); }, 350);
                }
            });
            if (changed) apply();
        }
        new MutationObserver(syncModals).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

        function syncPath(p, immediate) {
            ROUTE_GROUPS.forEach((g) => {
                clearTimeout(offT[g]);
                offT[g] = 0;
                if (matchRoute[g](p)) {
                    want[g] = true;
                } else if (immediate) {
                    want[g] = false;
                } else if (want[g]) {
                    offT[g] = setTimeout(() => { offT[g] = 0; want[g] = false; apply(); }, 1500);
                }
            });
            apply();
        }
        (function hook(n) {
            const h = getHistory();
            if (!h || typeof h.listen !== "function") { if (n < 60) setTimeout(() => hook(n + 1), 500); return; }
            syncPath(h.location && h.location.pathname, true);
            h.listen((loc) => syncPath(loc && loc.pathname, false));
            setInterval(() => {
                const curH = getHistory();
                if (!curH || !curH.location) return;
                const p = curH.location.pathname;
                ROUTE_GROUPS.forEach((g) => {
                    const should = matchRoute[g](p);
                    if (should !== want[g] && !offT[g]) want[g] = should;
                });
                apply();
            }, 2000);
        })(0);
    })();

    const SCREENSHOTS = "._2_TE0KLOU7kWWxa9LS7iXA";
    const SIDEBAR = "._2aor4XVOYzN1PBSREk0UbO";
    const ACTIVITY_COL = "._1sZgBDTw5NH-yuVDZK1SUU";
    const SECTION = ".vzLedtsu3TtTlKLEKzIhH";
    const GAME_INFO = "._25oBZpa3dUcMw8QAsa2u67";
    const DLC_SECTION = "._2ycfNEAjDWvJwI6a-Wef4Q";
    const DLC_GRID = "._15tTAQr0o8mb0NcLEUOz1c";
    const DLC_REMAINDER = "._2DggpVPhzW3cwx3WERwras";
    const SS_SECTION = "._2_TE0KLOU7kWWxa9LS7iXA";
    const SS_GRID = "._2fgcqIGs6BXH_KJiTLhJX5";
    const SS_MAX = 3;
    const ATTR_SS_INJECTED = "data-sd-ss-injected";
    const ACHIEVEMENT_MARKERS = [
        "._3jC8om-5Sci_dkUB-6VYiU",
        "._14U8eM1W6Z4uJhCc5zvbKC",
        "._3Rm36_oeAhvIg6ZYP9l1Jj",
    ];
    let scheduled = false;

    function sectionWrapper(el) {
        if (!el) return null;
        return (
            el.closest(SECTION) ||
            el.closest(`${SIDEBAR} > *`) ||
            el.closest(`${ACTIVITY_COL} > *`) ||
            el.parentElement
        );
    }

    function findAchievementsWrap(sidebar) {
        for (let i = 0; i < ACHIEVEMENT_MARKERS.length; i++) {
            const hit = sidebar.querySelector(ACHIEVEMENT_MARKERS[i]);
            if (!hit) continue;
            const wrap = sectionWrapper(hit);
            if (wrap && wrap.parentElement === sidebar) return wrap;
        }
        return null;
    }

    function relocateScreenshots() {
        const sidebar = document.querySelector(SIDEBAR);
        const shotEl = document.querySelector(SCREENSHOTS);
        if (!sidebar || !shotEl) return;

        const screenshots = sectionWrapper(shotEl);
        if (!screenshots) return;

        const achievements = findAchievementsWrap(sidebar);
        if (document.documentElement.classList.contains("sd-gpm")) {
            const row = sidebar.querySelector(":scope > .sd-pr-row");
            let prev = achievements;
            if (row) {
                if (prev) { if (row.previousElementSibling !== prev) prev.after(row); }
                else if (sidebar.firstElementChild !== row) sidebar.insertBefore(row, sidebar.firstChild);
                prev = row;
            }
            if (prev) {
                if (screenshots.parentElement !== sidebar || screenshots.previousElementSibling !== prev) prev.after(screenshots);
            } else if (screenshots.parentElement !== sidebar || sidebar.firstElementChild !== screenshots) {
                sidebar.insertBefore(screenshots, sidebar.firstChild);
            }
            return;
        }
        if (achievements) {
            if (screenshots.parentElement !== sidebar || screenshots.previousElementSibling !== achievements) {
                achievements.after(screenshots);
            }
            return;
        }

        const dlcEl = sidebar.querySelector(DLC_SECTION);
        const dlcWrap = dlcEl ? sectionWrapper(dlcEl) : null;
        if (dlcWrap && dlcWrap.parentElement === sidebar) {
            if (screenshots.parentElement !== sidebar || screenshots.nextElementSibling !== dlcWrap) {
                sidebar.insertBefore(screenshots, dlcWrap);
            }
            return;
        }

        if (screenshots.parentElement !== sidebar) {
            sidebar.insertBefore(screenshots, sidebar.firstChild);
        }
    }

    const HERO = ".NZMJ6g2iVnFsOOp-lDmIP";
    const HERO_RATIO = 1920 / 620;
    const HERO_MIN_PX = 220;
    const HERO_MAX_VH = 0.62;
    let heroEl = null;
    let heroRO = null;
    let heroW = 0;

    function heroRatio(el) {
        const imgs = el.querySelectorAll("img.HNbe3eZf6H7dtJ042x1vM:not(.HSQWw9HUAP6jtA2OZjS-u)");
        let best = null;
        for (let i = 0; i < imgs.length; i++) {
            const im = imgs[i];
            if (im.naturalWidth > 600 && im.naturalHeight > 0 && (!best || im.naturalWidth > best.naturalWidth)) best = im;
        }
        const r = best ? best.naturalWidth / best.naturalHeight : 0;
        return r > 2.2 && r < 4.5 ? r : HERO_RATIO;
    }

    function applyHeroHeight() {
        if (!heroEl || !heroEl.isConnected) return;
        const w = heroW;
        if (w < 1) return;
        const max = Math.max(HERO_MIN_PX, window.innerHeight * HERO_MAX_VH);
        const h = Math.round(Math.max(HERO_MIN_PX, Math.min(max, w / heroRatio(heroEl))));
        const cur = heroEl.style.getPropertyValue("--header-height");
        if (cur !== h + "px") heroEl.style.setProperty("--header-height", h + "px", "important");
    }

    function fitHeroHeight() {
        const el = document.querySelector(HERO);
        if (!el) return;
        if (el !== heroEl) {
            if (heroRO) heroRO.disconnect();
            heroEl = el;
            if (!(heroW > 0)) heroW = el.getBoundingClientRect().width;
            heroRO = new ResizeObserver(function (entries) {
                const e = entries[entries.length - 1];
                const b = e && e.borderBoxSize && e.borderBoxSize[0];
                const nw = b ? b.inlineSize : (e ? e.contentRect.width : heroW);
                if (nw > 0) heroW = nw;
                applyHeroHeight();
            });
            heroRO.observe(el);
            el.addEventListener("load", function () { applyHeroHeight(); }, true);
        }
        applyHeroHeight();
    }
    window.addEventListener("resize", function () { applyHeroHeight(); }, { passive: true });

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
    const DLC_TR = /^(turkish|tr)/i.test(lang);

    const NAV_TAB = "._7AlhCx3XGzBeIrQaCneUD";
    const ACCOUNT_MENU = "._3yD46y5pd3zOGR7CzKs0mC";
    const STEAMID64_BASE = BigInt("76561197960265728");
    const ID_KEY_RE = /^(m_)?(str|ul|un)?(steam_?id|account_?id)(64)?$/i;
    let myAccountId = 0;

    function toAccountId(v, keyIsAccount) {
        try {
            if (v == null) return 0;
            if (typeof v === "string") {
                if (/^7656119\d{10}$/.test(v)) return Number(BigInt(v) - STEAMID64_BASE);
                if (keyIsAccount && /^\d{1,10}$/.test(v)) return Number(v) >>> 0;
                return 0;
            }
            if (typeof v === "bigint") return v > STEAMID64_BASE ? Number(v - STEAMID64_BASE) : 0;
            if (typeof v === "number") return keyIsAccount && v > 0 && v < 4294967296 ? v : 0;
            if (typeof v === "object") {
                if (typeof v.GetAccountID === "function") return v.GetAccountID() >>> 0;
                if (typeof v.ConvertTo64BitString === "function") return toAccountId(v.ConvertTo64BitString(), false);
                if (typeof v.low === "number" && typeof v.high === "number" && v.high) return v.low >>> 0;
                if (v.m_ulSteamID) return toAccountId(v.m_ulSteamID, false);
            }
        } catch (e) {
        }
        return 0;
    }

    function accountIdIn(obj, depth) {
        if (!obj || typeof obj !== "object" || obj.nodeType || obj.$$typeof) return 0;
        const direct = toAccountId(obj, false);
        if (direct) return direct;
        const keys = Object.keys(obj);
        for (let i = 0; i < keys.length && i < 80; i++) {
            const k = keys[i];
            if (!ID_KEY_RE.test(k)) continue;
            let v;
            try {
                v = obj[k];
            } catch (e) {
                continue;
            }
            const id = toAccountId(v, /account/i.test(k));
            if (id) return id;
        }
        if (depth > 0) {
            for (let i = 0; i < keys.length && i < 80; i++) {
                const k = keys[i];
                if (SKIP_KEYS[k] || k === "style" || k === "className") continue;
                let v;
                try {
                    v = obj[k];
                } catch (e) {
                    continue;
                }
                if (v && typeof v === "object" && !Array.isArray(v)) {
                    const id = accountIdIn(v, depth - 1);
                    if (id) return id;
                }
            }
        }
        return 0;
    }

    function accountIdNear(el, levels) {
        let fiber = getFiber(el);
        for (let up = 0; fiber && up < levels; up++, fiber = fiber.return) {
            const id = accountIdIn(fiber.memoizedProps, 2);
            if (id) return id;
        }
        return 0;
    }

    function myAccount() {
        if (myAccountId) return myAccountId;
        const sources = [];
        try { sources.push(window.App); } catch (e) {}
        try { if (window.opener) sources.push(window.opener.App); } catch (e) {}
        try { if (window.top && window.top !== window) sources.push(window.top.App); } catch (e) {}
        for (let i = 0; i < sources.length; i++) {
            const app = sources[i];
            const user = app && app.m_CurrentUser;
            if (!user) continue;
            const id = toAccountId(user.strSteamID, false) || accountIdIn(user, 1);
            if (id) return (myAccountId = id);
        }
        const tabs = document.querySelectorAll(NAV_TAB);
        const menu = document.querySelector(ACCOUNT_MENU);
        const near = (tabs.length >= 4 && accountIdNear(tabs[3], 8)) || (menu && accountIdNear(menu, 8)) || 0;
        if (near) myAccountId = near;
        return myAccountId;
    }

    function publishAccountId() {
        if (!window.__sdMyAccountId) {
            const me = myAccount();
            if (me) window.__sdMyAccountId = me;
        }
    }

    const SKIP_KEYS = { children: 1, _owner: 1, ref: 1, return: 1, stateNode: 1, _debugOwner: 1, alternate: 1 };

    function getFiber(el) {
        if (!el) return null;
        const keys = Object.keys(el);
        for (let i = 0; i < keys.length; i++) {
            const k = keys[i];
            if (k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$")) {
                return el[k];
            }
        }
        return null;
    }

    function detailsFromProps(props) {
        if (!props) return null;
        if (props.details && Array.isArray(props.details.vecDLC)) return props.details;
        if (Array.isArray(props.vecDLC)) {
            return {
                vecDLC: props.vecDLC,
                unAppID: props.unAppID,
                rtPurchased: props.rtPurchased,
            };
        }
        return null;
    }

    const dlcDetailsCache = new WeakMap();

    function findDlcDetails(sectionEl) {
        if (!sectionEl) return null;
        const now = Date.now();
        const hit = dlcDetailsCache.get(sectionEl);
        if (hit && now - hit.at < (hit.details ? 2000 : 400)) return hit.details;
        const details = walkDlcDetails(sectionEl);
        dlcDetailsCache.set(sectionEl, { details: details, at: now });
        return details;
    }

    function walkDlcDetails(sectionEl) {
        const root = getFiber(sectionEl);
        if (!root) return null;

        let fiber = root;
        for (let i = 0; i < 50 && fiber; i++) {
            const found = detailsFromProps(fiber.memoizedProps) || detailsFromProps(fiber.pendingProps);
            if (found && found.vecDLC.length) return found;
            fiber = fiber.return;
        }

        const queue = [root];
        let steps = 0;
        while (queue.length && steps < 300) {
            const f = queue.shift();
            steps++;
            const found = detailsFromProps(f.memoizedProps) || detailsFromProps(f.pendingProps);
            if (found && found.vecDLC.length) return found;
            if (f.child) queue.push(f.child);
            if (f.sibling) queue.push(f.sibling);
        }
        return null;
    }

    function sortDlc(a, b) {
        if (a.bAvailableOnStore && !b.bAvailableOnStore) return -1;
        if (b.bAvailableOnStore && !a.bAvailableOnStore) return 1;
        if (a.rtPurchaseDate === b.rtPurchaseDate) {
            return String(a.strName || "").localeCompare(String(b.strName || ""));
        }
        return (b.rtPurchaseDate || 0) - (a.rtPurchaseDate || 0);
    }

    function parentAppIdFromDetails(details) {
        if (!details) return null;
        if (details.unAppID) return details.unAppID;
        if (details.appid) return details.appid;
        return null;
    }

    function resolveParentAppId(details) {
        const fromDetails = parentAppIdFromDetails(details);
        if (fromDetails) return fromDetails;
        try {
            const box = document.querySelector(
                "._1Id6ZFEUVa5PKEMIvSg4nE img[src], ._3JzkHhrsBKThuVrwsu3Q7T img[src]"
            );
            if (box && box.src) {
                const m = box.src.match(/\/apps\/(\d+)\//);
                if (m) return Number(m[1]);
            }
        } catch (e) {}
        return null;
    }

    const URL_BAR = ".UkR3sY319PuaUNuUWks2K";
    const STUCK_RE = /data:text\/html[^]*tracking/i;
    const STUCK_MS = 1200;
    const WATCH_MS = 9000;
    const MAX_RETRIES = 2;
    let storeWatch = null;

    function executeSteamUrl(url) {
        try {
            if (window.SteamClient && SteamClient.URL && typeof SteamClient.URL.ExecuteSteamURL === "function") {
                SteamClient.URL.ExecuteSteamURL(url);
                return;
            }
        } catch (e) {
        }
        try {
            window.location.href = url;
        } catch (e) {
        }
    }

    function browserUrlText() {
        let text = "";
        document.querySelectorAll(URL_BAR).forEach(function (bar) {
            bar.querySelectorAll("input").forEach(function (inp) {
                text += " " + (inp.value || "");
            });
            text += " " + (bar.textContent || "");
        });
        return text;
    }

    function watchStoreNavigation(url) {
        if (storeWatch) clearInterval(storeWatch);
        const started = Date.now();
        let stuckSince = 0;
        let retries = 0;
        storeWatch = setInterval(function () {
            const now = Date.now();
            if (now - started > WATCH_MS) {
                clearInterval(storeWatch);
                storeWatch = null;
                return;
            }
            const text = browserUrlText();
            if (/store\.steampowered\.com\/app\//i.test(text)) {
                clearInterval(storeWatch);
                storeWatch = null;
                return;
            }
            if (!STUCK_RE.test(text)) {
                stuckSince = 0;
                return;
            }
            if (!stuckSince) stuckSince = now;
            if (now - stuckSince >= STUCK_MS) {
                if (retries >= MAX_RETRIES) {
                    clearInterval(storeWatch);
                    storeWatch = null;
                    return;
                }
                retries++;
                stuckSince = 0;
                executeSteamUrl(url);
            }
        }, 250);
    }

    function openDlcStorePage(appid) {
        const url = "steam://url/StoreAppPage/" + appid;
        executeSteamUrl(url);
        watchStoreNavigation(url);
    }

    try { localStorage.removeItem("sd-dlc-art-v2"); localStorage.removeItem("sd-dlc-noart-v1"); } catch (e) {}

    const dlcSortByGame = new Map();
    const dlcExpandedGames = new Set();
    const DLC_FIRST = 6;
    let dlcSortGame = "";
    function dlcSortGet() {
        return dlcSortByGame.get(dlcSortGame) || { key: "added", dir: -1 };
    }
    function dlcSortSet(v) {
        dlcSortByGame.set(dlcSortGame, v);
    }

    function num(v) {
        if (v == null || v === "") return NaN;
        const n = typeof v === "object" && v.low != null ? v.low + v.high * 4294967296 : Number(v);
        return isFinite(n) ? n : NaN;
    }
    function dlcAdded(it) {
        const keys = ["rtPurchaseDate", "rtAddedToAccount", "rtTimeAcquired", "rtAdded", "rtDateAdded"];
        for (let i = 0; i < keys.length; i++) {
            const n = num(it[keys[i]]);
            if (n > 0) return n;
        }
        return 0;
    }
    function dlcSize(it) {
        const keys = ["lDiskUsageBytes", "nDiskUsageBytes", "ulDiskUsageBytes", "lDiskUsage", "nDiskUsage", "lSizeOnDisk", "nSizeOnDisk"];
        for (let i = 0; i < keys.length; i++) {
            const n = num(it[keys[i]]);
            if (n >= 0) return n;
        }
        const k = Object.keys(it).find(function (key) { return /disk|size|bytes/i.test(key) && num(it[key]) >= 0; });
        return k ? num(it[k]) : -1;
    }
    function dlcEnabled(it) {
        if (typeof it.bEnabled === "boolean") return it.bEnabled;
        if (typeof it.bInstalled === "boolean") return it.bInstalled;
        return null;
    }
    function fmtSize(b) {
        if (!(b > 0)) return "";
        const u = ["B", "KB", "MB", "GB", "TB"];
        let i = 0;
        while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
        return (b >= 100 || i === 0 ? Math.round(b) : b.toFixed(2).replace(".", DLC_TR ? "," : ".")) + " " + u[i];
    }
    function fmtDate(rt) {
        if (!rt) return "";
        try {
            return new Date(rt * 1000).toLocaleDateString(DLC_TR ? "tr-TR" : "en-US", { year: "numeric", month: "short", day: "numeric" });
        } catch (e) { return ""; }
    }

    function relabelManageDlc(section, count) {
        const all = section.querySelectorAll("*");
        for (let i = 0; i < all.length; i++) {
            const el = all[i];
            if (el.children.length || el.closest(DLC_GRID) || el.closest("[class^='sd-'],[class*=' sd-']")) continue;
            const t = (el.textContent || "").trim();
            if (!t || t.length > 60) continue;
            if (/^manage\s+(?:my\s+\d+|all)\s+dlc$/i.test(t)) {
                const next = "Manage my " + count + " DLC";
                if (el.textContent !== next) el.textContent = next;
                return;
            }
        }
    }

    function renderDlcList(section, grid, items, parentAppId) {
        dlcSortGame = String(parentAppId || "");
        section.setAttribute("data-sd-dlc-view", "list");
        grid.querySelectorAll(DLC_REMAINDER).forEach(function (el) { el.style.setProperty("display", "none", "important"); });

        const sort = dlcSortGet();
        const rows = items.filter(function (it) { return it && it.unAppID; }).map(function (it) {
            return {
                id: it.unAppID,
                name: String(it.strName || it.unAppID),
                on: dlcEnabled(it),
                added: dlcAdded(it),
                size: dlcSize(it),
                store: it.bAvailableOnStore !== false,
            };
        });
        const m = rows.length > 1 && rows[0].name.match(/^(.+?)\s+[-–:]\s+/);
        const prefix = m && rows.every(function (r) { return r.name.indexOf(m[0]) === 0; }) ? m[0] : "";
        rows.forEach(function (r) { r.short = prefix ? r.name.slice(prefix.length) : r.name; });
        const cmp = {
            name: function (a, b) { return a.short.localeCompare(b.short); },
            on: function (a, b) { return (a.on ? 1 : 0) - (b.on ? 1 : 0); },
            added: function (a, b) { return a.added - b.added; },
            size: function (a, b) { return a.size - b.size; },
        }[sort.key] || function () { return 0; };
        rows.sort(function (a, b) { return cmp(a, b) * sort.dir || a.short.localeCompare(b.short); });

        const sig = sort.key + sort.dir + "|" + rows.map(function (r) { return r.id + ":" + r.on + ":" + r.size + ":" + r.added; }).join(",");
        let table = section.querySelector(".sd-dlc-list");
        if (table && table.getAttribute("data-sig") === sig) return;
        try { relabelManageDlc(section, items.length); } catch (e) {}
        if (!table) {
            table = document.createElement("div");
            table.className = "sd-dlc-list";
            grid.parentElement.insertBefore(table, grid);
        }
        table.setAttribute("data-sig", sig);
        table.textContent = "";

        const T = DLC_TR
            ? {
                name: "Ad", on: "Etkin", added: "Eklenme", size: "Boyut",
                stOn: "Etkin", stOff: "Devre dışı", total: "DLC",
                store: "Mağaza sayfasını aç", sortOn: "Etkin olanlara göre sırala",
                showAll: function (n) { return "Tüm " + n + " DLC'yi göster ↓"; }, showLess: "Daha az göster ↑",
            }
            : {
                name: "Name", on: "Enabled", added: "Added", size: "Size",
                stOn: "Enabled", stOff: "Disabled", total: "DLC",
                store: "Open Store page", sortOn: "Sort by enabled",
                showAll: function (n) { return "Show all " + n + " DLC ↓"; }, showLess: "Show less ↑",
            };

        const isExp = dlcExpandedGames.has(dlcSortGame);
        table.classList.toggle("is-expanded", isExp);

        const head = document.createElement("div");
        head.className = "sd-dlc-row sd-dlc-head";
        [["on", T.on], ["name", T.name], ["added", T.added], ["size", T.size]].forEach(function (c) {
            const h = document.createElement("div");
            h.className = "sd-dlc-c sd-dlc-c-" + c[0] + (sort.key === c[0] ? " is-sorted" : "");
            const arrow = sort.key === c[0] ? (sort.dir > 0 ? "▲" : "▼") : "";
            h.textContent = c[0] === "on" ? arrow : c[1] + (arrow ? " " + arrow : "");
            if (c[0] === "on") h.title = T.sortOn;
            h.addEventListener("click", function (e) {
                e.stopPropagation();
                const cur = dlcSortGet();
                dlcSortSet(cur.key === c[0] ? { key: c[0], dir: -cur.dir } : { key: c[0], dir: c[0] === "name" ? 1 : -1 });
                const t = section.querySelector(".sd-dlc-list");
                if (t) t.removeAttribute("data-sig");
                renderDlcList(section, grid, items, parentAppId);
            });
            head.appendChild(h);
        });
        table.appendChild(head);

        let total = 0;
        rows.forEach(function (r, idx) {
            if (r.size > 0) total += r.size;
            const row = document.createElement("div");
            row.className = "sd-dlc-row" + (idx >= DLC_FIRST ? " sd-dlc-extra" : "");
            const on = document.createElement("div");
            on.className = "sd-dlc-c sd-dlc-c-on" + (r.on === true ? " is-on" : r.on === false ? " is-off" : "");
            const box = document.createElement("span");
            box.className = "sd-dlc-chk";
            on.appendChild(box);
            if (r.on === true) on.title = T.stOn;
            else if (r.on === false) on.title = T.stOff;
            const name = document.createElement("div");
            name.className = "sd-dlc-c sd-dlc-c-name" + (r.store ? " is-link" : "");
            name.textContent = r.short;
            name.title = r.name + (r.store ? " — " + T.store : "");
            if (r.store) {
                name.addEventListener("click", function (e) {
                    e.stopPropagation();
                    openDlcStorePage(r.id);
                });
            }
            const addedStr = fmtDate(r.added);
            const added = document.createElement("div");
            added.className = "sd-dlc-c sd-dlc-c-added" + (addedStr ? "" : " is-empty");
            added.textContent = addedStr || "–";
            const sizeStr = fmtSize(r.size);
            const size = document.createElement("div");
            size.className = "sd-dlc-c sd-dlc-c-size" + (sizeStr ? "" : " is-empty");
            size.textContent = sizeStr || "–";
            row.appendChild(on);
            row.appendChild(name);
            row.appendChild(added);
            row.appendChild(size);
            table.appendChild(row);
        });

        if (rows.length > DLC_FIRST) {
            const tog = document.createElement("button");
            tog.type = "button";
            tog.className = "sd-dlc-toggle";
            tog.textContent = isExp ? T.showLess : T.showAll(rows.length);
            tog.setAttribute("aria-expanded", isExp ? "true" : "false");
            tog.addEventListener("click", function (e) {
                e.stopPropagation();
                const gameKey = String(parentAppId || "");
                const nextExp = !table.classList.contains("is-expanded");
                if (nextExp) dlcExpandedGames.add(gameKey);
                else dlcExpandedGames.delete(gameKey);
                table.classList.toggle("is-expanded", nextExp);
                tog.textContent = nextExp ? T.showLess : T.showAll(rows.length);
                tog.setAttribute("aria-expanded", nextExp ? "true" : "false");
            });
            table.appendChild(tog);
        }

        const foot = document.createElement("div");
        foot.className = "sd-dlc-foot";
        foot.textContent = rows.length + " " + T.total + (total ? " · " + fmtSize(total) : "");
        table.appendChild(foot);

    }

    function showDlcList() {
        const section = document.querySelector(DLC_SECTION);
        if (!section) return;
        const grid = section.querySelector(DLC_GRID);
        if (!grid) return;
        const details = findDlcDetails(section);
        if (!details || !details.vecDLC || !details.vecDLC.length) return;
        const list = details.vecDLC.slice().sort(sortDlc);
        renderDlcList(section, grid, list, resolveParentAppId(details));
    }

    function expandScreenshotsGrid() {
        const section = document.querySelector(SS_SECTION);
        if (!section) return;

        section.querySelectorAll("button").forEach(function (b) {
            const leaf = b.querySelector(":scope > span, :scope > div") || b;
            const t = (leaf.textContent || "").trim();
            if (/^Change My Screenshot Key$/i.test(t) && t !== "Change my screenshot key") {
                leaf.textContent = "Change my screenshot key";
            }
        });

        const grid = section.querySelector(SS_GRID);
        if (!grid) return;

        const children = Array.prototype.slice.call(grid.children);
        let visible = 0;

        for (let i = 0; i < children.length; i++) {
            const child = children[i];
            if (child.hasAttribute(ATTR_SS_INJECTED)) {
                if (child.parentNode) child.parentNode.removeChild(child);
                continue;
            }
            if (visible < SS_MAX) {
                child.style.removeProperty("display");
                visible++;
            } else {
                child.style.setProperty("display", "none", "important");
            }
        }

        bindScreenshotTiltAll();
    }

    let tiltLayoutGen = 0;
    window.addEventListener("scroll", function () { tiltLayoutGen++; }, { capture: true, passive: true });
    window.addEventListener("resize", function () { tiltLayoutGen++; }, { passive: true });

    function rafTilt(el, scale, onFrame) {
        let rect = null;
        let gen = -1;
        let x = 0;
        let y = 0;
        let raf = 0;
        el.addEventListener("mouseenter", function () {
            rect = null;
        });
        el.addEventListener("mousemove", function (e) {
            x = e.clientX;
            y = e.clientY;
            if (raf) return;
            raf = requestAnimationFrame(function () {
                raf = 0;
                if (!rect || gen !== tiltLayoutGen) {
                    const scaled = el.classList.contains("sd-ss-tilt-active") ||
                        el.classList.contains("sd-info-tilt-active");
                    rect = el.getBoundingClientRect();
                    gen = tiltLayoutGen;
                    if (scaled) {
                        rect = {
                            left: rect.left + (rect.width - rect.width / scale) / 2,
                            top: rect.top + (rect.height - rect.height / scale) / 2,
                            width: rect.width / scale,
                            height: rect.height / scale,
                        };
                    }
                }
                if (!rect.width || !rect.height) return;
                const nx = 0.5 + ((x - rect.left) / rect.width - 0.5) / scale;
                const ny = 0.5 + ((y - rect.top) / rect.height - 0.5) / scale;
                onFrame(nx, ny);
            });
        });
        el.addEventListener("mouseleave", function () {
            if (raf) {
                cancelAnimationFrame(raf);
                raf = 0;
            }
            rect = null;
        });
    }

    function bindScreenshotTilt(card) {
        if (!card || card.dataset.sdSsTiltBound === "1") return;
        if (card.style.display === "none") return;
        card.dataset.sdSsTiltBound = "1";

        const MAX_X = 12;
        const MAX_Y = 10;
        const SCALE = 1.3;

        function hideSteamSsHover() {
            document.querySelectorAll("._2EMM516bLA2dC0r3OreZnv").forEach(function (el) {
                const host = el.closest("._3vg1vYU7iTWqONciv9cuJN") || el;
                host.style.setProperty("display", "none", "important");
            });
        }

        function reset() {
            card.style.removeProperty("transform");
            card.style.removeProperty("z-index");
            card.style.removeProperty("filter");
            card.style.removeProperty("box-shadow");
            card.classList.remove("sd-ss-tilt-active");
        }

        card.addEventListener("mouseenter", hideSteamSsHover);
        rafTilt(card, SCALE, function (nx, ny) {
            const rotY = remap(nx, 0, 1, -MAX_X, MAX_X);
            const rotX = remap(ny, 0, 1, MAX_Y, -MAX_Y);
            const bright = remap(Math.abs(rotY) + Math.abs(rotX), 0, MAX_X + MAX_Y, 1, 1.12);

            card.classList.add("sd-ss-tilt-active");
            card.style.zIndex = "8";
            card.style.filter = "brightness(" + bright.toFixed(3) + ")";
            card.style.boxShadow = "0 14px 32px rgba(0, 0, 0, 0.55)";
            card.style.transform =
                "perspective(900px) rotateX(" +
                rotX.toFixed(2) +
                "deg) rotateY(" +
                rotY.toFixed(2) +
                "deg) scale3d(" +
                SCALE +
                ", " +
                SCALE +
                ", 1)";
        });
        card.addEventListener("mouseleave", reset);
    }

    function bindScreenshotTiltAll() {
        const section = document.querySelector(SS_SECTION);
        if (!section) return;
        const grid = section.querySelector(SS_GRID);
        if (!grid) return;
        const children = grid.children;
        for (let i = 0; i < children.length; i++) {
            if (children[i].style.display === "none") continue;
            if (children[i].hasAttribute(ATTR_SS_INJECTED)) continue;
            bindScreenshotTilt(children[i]);
        }
    }

    function clamp(v, lo, hi) {
        return Math.max(lo, Math.min(hi, v));
    }

    function remap(v, a0, a1, b0, b1) {
        return b0 + ((clamp(v, a0, a1) - a0) * (b1 - b0)) / (a1 - a0);
    }

    const APP_SECTION = "._2r4TK4BAuU-J4FuF_O7v_5";
    const SIDEBAR_ROOT = "._2aor4XVOYzN1PBSREk0UbO";
    const ACTIVITY_SECTION = "._3yTl3RiWfo-Itg-xp967wP";
    const HIDE_SECTION_MARKERS = [
        "._21DlIyo8Kp99Kz3KmWiFno",
        "._2H1MiFt6wMYuJDB8kZElFs",
        "._3G7i5g23e7CREVJMvy-uuM",
        "._3Jcr-Z5xp4fy3VmiMJYIIl",
        "._2L6IIbLCMWUJcOhliUVqKb",
        "._3ii4EUZ1oF_rrhxGNbOcXO",
        "._2r-N9f1W6yltOqoSt80m8_",
        ".wTCesdvNchS3DQ22NNDwe",
    ];
    const HIDE_LABEL_RE = /^(notes|notlar|trading cards|koleksiyon kartları|my review|your review|incelemem|incelemeniz)$/i;

    function hideSectionEl(el) {
        if (!el) return;
        el.style.setProperty("display", "none", "important");
    }

    function sectionFor(el) {
        if (!el || !el.closest) return null;
        if (!el.closest(SIDEBAR_ROOT)) return null;
        if (el.closest(ACTIVITY_COL) || el.closest(ACTIVITY_SECTION)) return null;
        return el.closest(APP_SECTION) || el.closest("._31ptFGGMZrSQc5BCX1e5lm");
    }

    let friendsPatched = false;

    function friendsSectionOff() {
        try {
            if (window.sdCssVar) return window.sdCssVar("--sd-friends-section") === "off";
            return getComputedStyle(document.documentElement).getPropertyValue("--sd-friends-section").trim() === "off";
        } catch (e) {
            return false;
        }
    }

    function patchFriendsSection() {
        if (friendsPatched) return;
        let f = getFiber(document.querySelector(SIDEBAR) || document.querySelector(ACTIVITY_COL));
        for (let d = 0; f && d < 80; d++, f = f.return) {
            const inst = f.stateNode;
            if (!inst || typeof inst.GetSections !== "function" || typeof inst.forceUpdate !== "function") continue;
            const proto = Object.getPrototypeOf(inst);
            if (!proto.__sdFriendsPatch) {
                const orig = proto.GetSections;
                const filtered = new WeakMap();
                proto.GetSections = function () {
                    const set = orig.apply(this, arguments);
                    if (!set || typeof set.has !== "function" || !set.has("friends") || !friendsSectionOff()) return set;
                    let out = filtered.get(set);
                    if (!out) {
                        out = new Set(set);
                        out.delete("friends");
                        filtered.set(set, out);
                    }
                    return out;
                };
                proto.__sdFriendsPatch = true;
            }
            friendsPatched = true;
            if (friendsSectionOff()) inst.forceUpdate();
            return;
        }
    }

    document.addEventListener("sd-setting", function (e) {
        if (!e.detail || e.detail.name !== "Friends Who Play") return;
        const redraw = function () {
            let f = getFiber(document.querySelector(SIDEBAR) || document.querySelector(ACTIVITY_COL));
            for (let d = 0; f && d < 80; d++, f = f.return) {
                const inst = f.stateNode;
                if (inst && typeof inst.GetSections === "function" && typeof inst.forceUpdate === "function") { inst.forceUpdate(); return; }
            }
        };
        setTimeout(redraw, 150);
        setTimeout(redraw, 1200);
    });

    function hideUnwantedGameSections() {
        const sidebar = document.querySelector(SIDEBAR_ROOT);
        if (!sidebar) return;

        HIDE_SECTION_MARKERS.forEach(function (sel) {
            sidebar.querySelectorAll(sel).forEach(function (el) {
                const section = sectionFor(el);
                if (section) hideSectionEl(section);
            });
        });

        sidebar.querySelectorAll(APP_SECTION).forEach(function (section) {
            if (section.matches(ACTIVITY_SECTION) || section.closest(ACTIVITY_COL)) return;
            if (section.style.display === "none") return;

            let text = "";
            const id = section.getAttribute("aria-labelledby");
            if (id) {
                const lab = document.getElementById(id);
                if (lab) text = (lab.textContent || "").trim();
            }
            if (!text) {
                const lab = section.querySelector("[class*='SectionHeader'] [class*='Label'], [class*='SectionHeader']");
                if (lab) text = (lab.textContent || "").trim();
            }
            text = String(text)
                .replace(/\?/g, "")
                .replace(/\s+/g, " ")
                .trim();
            if (HIDE_LABEL_RE.test(text)) hideSectionEl(section);
        });
    }

    function protectActivitySection() {
        const col = document.querySelector(ACTIVITY_COL);
        if (!col) return;

        col.querySelectorAll(ACTIVITY_SECTION).forEach(function (el) {
            el.style.removeProperty("display");
            const wrap = el.closest(SECTION);
            if (wrap) wrap.style.removeProperty("display");
            const app = el.closest(APP_SECTION) || (el.matches(APP_SECTION) ? el : null);
            if (app) app.style.removeProperty("display");
        });

        col.querySelectorAll(SECTION).forEach(function (wrap) {
            if (wrap.querySelector(ACTIVITY_SECTION)) {
                wrap.style.removeProperty("display");
            }
        });
    }

    function isGamePage() {
        return !!(document.querySelector(GAME_INFO) || document.querySelector(SIDEBAR));
    }

    const loggedErrors = new Set();
    function reportError(step, e) {
        const msg = step + ": " + (e && e.message ? e.message : String(e));
        if (loggedErrors.has(msg)) return;
        loggedErrors.add(msg);
        try { console.error("[BAHADEX GamePageLayout]", msg, e); } catch (x) {}
    }

    const RUN_STEPS = [
        ["fitHeroHeight", fitHeroHeight],
        ["relocateScreenshots", relocateScreenshots],
        ["publishAccountId", publishAccountId],
        ["patchFriendsSection", patchFriendsSection],
        ["showDlcList", showDlcList],
        ["expandScreenshotsGrid", expandScreenshotsGrid],
        ["hideUnwantedGameSections", hideUnwantedGameSections],
        ["protectActivitySection", protectActivitySection],
    ];

    function run() {
        if (!isGamePage()) return;
        for (let i = 0; i < RUN_STEPS.length; i++) {
            try { RUN_STEPS[i][1](); } catch (e) { reportError(RUN_STEPS[i][0], e); }
        }
    }

    const RUN_GAP_MS = 100;
    let lastRun = 0;

    const RAF_FALLBACK_MS = 250;

    let scheduledAt = 0;

    function scheduleFromMutation() {
        const now = Date.now();
        if (now - lastRun >= RUN_GAP_MS || (scheduled && now - scheduledAt >= RAF_FALLBACK_MS)) {
            lastRun = now;
            run();
        }
        schedule();
    }

    function schedule() {
        if (scheduled) return;
        scheduled = true;
        scheduledAt = Date.now();
        const go = function () {
            let done = false;
            const fire = function () {
                if (done) return;
                done = true;
                scheduled = false;
                lastRun = Date.now();
                run();
            };
            requestAnimationFrame(fire);
            setTimeout(fire, RAF_FALLBACK_MS);
        };
        const wait = lastRun + RUN_GAP_MS - Date.now();
        if (wait > 0) setTimeout(go, wait);
        else go();
    }

    function isOwnNode(n) {
        if (!n || n.nodeType !== 1) return n && n.nodeType === 3 ? false : true;
        if (n.hasAttribute("data-sd-store-tip")) return true;
        const cls = typeof n.className === "string" ? n.className : "";
        return cls.indexOf("sd-") === 0 || cls.indexOf(" sd-") !== -1;
    }

    function onlyOwnChanges(mutations) {
        for (let i = 0; i < mutations.length; i++) {
            const m = mutations[i];
            for (let j = 0; j < m.addedNodes.length; j++) if (!isOwnNode(m.addedNodes[j])) return false;
            for (let j = 0; j < m.removedNodes.length; j++) if (!isOwnNode(m.removedNodes[j])) return false;
        }
        return true;
    }

    function sdHasElementChanges(mutations) {
        for (let i = 0; i < mutations.length; i++) {
            const m = mutations[i];
            for (let j = 0; j < m.addedNodes.length; j++) if (m.addedNodes[j].nodeType === 1) return true;
            for (let j = 0; j < m.removedNodes.length; j++) if (m.removedNodes[j].nodeType === 1) return true;
        }
        return false;
    }

    let sdGameAt = Date.now();
    function sdOnGame() {
        let p;
        try { p = (window.opener || window).SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname; } catch (e) { return true; }
        if (typeof p !== "string") return true;
        if (p.indexOf("/library/app/") === 0) { sdGameAt = Date.now(); return true; }
        return Date.now() - sdGameAt < 3000;
    }
    run();
    window.addEventListener("resize", function () { if (sdOnGame()) schedule(); }, { passive: true });
    new MutationObserver(function (mutations) {
        if (!sdOnGame()) return;
        if (!sdHasElementChanges(mutations)) return;
        const hero = document.querySelector(HERO);
        if (hero && hero !== heroEl) { try { fitHeroHeight(); } catch (e) { reportError("fitHeroHeight", e); } }
        if (onlyOwnChanges(mutations)) return;
        scheduleFromMutation();
    }).observe(document.documentElement, {
        childList: true,
        subtree: true,
    });
})();
