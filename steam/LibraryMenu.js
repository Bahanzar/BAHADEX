/* Groups Steam's menus and adds the theme's pages to them. */
(function () {
    if (window.__sdLibraryMenu) return;
    window.__sdLibraryMenu = true;

    function ctxs() {
        const c = [];
        try { if (window.opener) c.push(window.opener); } catch (e) {}
        c.push(window);
        return c;
    }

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

    const ADD = {
        "Library Supernav": {
            "SdAllGames": { name: "#LibraryTab_AllGames", steamURL: "steam://open/library/collection/type-games" },
            "#Menu_HiddenGames": { name: "#Menu_HiddenGames", steamURL: "steam://open/library/collection/hidden" },
            "#Menu_Soundtracks": { name: "#Menu_Soundtracks", steamURL: "steam://open/library/view/soundtracks" },
            "#Menu_Screenshots_New": { name: "#Menu_Screenshots_New", steamURL: "steam://open/screenshots" },
            "#Menu_BigPictureMode": { name: "#Menu_BigPictureMode", steamURL: "steam://open/bigpicture" },
            "#Menu_SmallMode": { name: "#Menu_SmallMode", steamURL: "steam://open/minigameslist" },
            "SdDelisted": {
                name: TR ? "Mağazada Olmayanlar" : "Not in Store",
                route: "/library/collection/sd-delisted",
            },
            "SdAchStats": {
                name: TR ? "Başarım İstatistikleri" : "Achievement Statistics",
                sdPage: "ach",
                onClick: function () { try { if (window.__sdFeed) window.__sdFeed.close(); window.__sdAchPage.open(); } catch (e) {} },
            },
        },
        "Store Supernav": {
            "SdSpecials": {
                name: TR ? "Özel Teklifler" : "Specials",
                steamURL: "https://store.steampowered.com/specials",
            },
            "SdMissed": {
                name: TR ? "Kaçırdıkların" : "Games You Missed",
                steamURL: "https://store.steampowered.com/specials?sd=missed",
            },
            "SdBundles": {
                name: TR ? "Paketler ve Etkinlikler" : "Bundles & Events",
                sdFeed: true,
                onClick: function () { try { window.__sdFeed.open({ tab: "shop" }); } catch (e) {} },
            },
            "SdCart": {
                name: TR ? "Sepet" : "Cart",
                steamURL: "https://store.steampowered.com/cart/",
            },
            "SdPersonalCalendar": {
                name: TR ? "Kişisel Takvim" : "Personal Calendar",
                sdPage: "cal",
                onClick: function () {
                    try { if (window.__sdFeed) window.__sdFeed.close(); } catch (e) {}
                    try { if (window.__sdCal) { window.__sdCal.open(); return; } } catch (e) {}
                    try { (window.opener || window).SteamClient.URL.ExecuteSteamURL("steam://openurl/https://store.steampowered.com/personalcalendar"); } catch (e) {}
                },
            },
        },
        "Profile Supernav": {
            "SdNotifications": {
                name: TR ? "Bildirimler" : "Notifications",
                steamURL: "https://steamcommunity.com/my/notifications",
            },
            "SdYearInReview": {
                name: TR ? "Yıllık Özet" : "Year in Review",
                sdPage: "year",
                onClick: function () {
                    try { if (window.__sdFeed) window.__sdFeed.close(); } catch (e) {}
                    try { if (window.__sdYearRev) { window.__sdYearRev.open(); return; } } catch (e) {}
                    try { (window.opener || window).SteamClient.URL.ExecuteSteamURL("steam://openurl/https://store.steampowered.com/yearinreview/"); } catch (e) {}
                },
            },
        },
    };
    const RENAME = {
        "Store Supernav": { "#Menu_News": TR ? "Steam Haber Merkezi" : "Steam News Hub" },
        "Community Supernav": { "#Menu_Home": TR ? "Topluluk Merkezi" : "Community Hub" },
    };

    const GROUPS = {
        "Store Supernav": [
            ["#Menu_Featured", "SdSpecials", "SdMissed", "SdBundles", "#Menu_DiscoveryQueue", "#Menu_Wishlist", "SdCart", "SdPersonalCalendar", "#Menu_PointsShop"],
            ["#Menu_News", "#Menu_Stats"],
        ],
        "Library Supernav": [
            ["#Menu_Home", "SdAllGames", "#Menu_Collections", "#Menu_HiddenGames", "SdDelisted"],
            ["#Menu_SmallMode", "#Menu_BigPictureMode"],
            ["#Menu_Soundtracks", "#Menu_Screenshots_New"],
            ["SdAchStats"],
            ["#Menu_Downloads"],
        ],
        "Community Supernav": [
            ["#Menu_Home", "#Menu_Discussions"],
            ["#Menu_Workshop", "#Menu_Broadcasts"],
            ["#Menu_Market"],
        ],
        "Profile Supernav": [
            ["#Menu_Activity", "#Menu_Profile", "SdNotifications", "#Menu_Friends", "#Menu_Groups"],
            ["#Menu_Content", "#Menu_Badges", "#Menu_Inventory"],
            ["SdYearInReview"],
        ],
    };

    const isSep = (i) => i && !i.route && !i.steamURL && !i.dialog && !i.onClick && !i.disabled;

    const STANDS_FOR = {
        "Store Supernav": { "SdPersonalCalendar": "#Menu_PersonalCalendar" },
        "Profile Supernav": { "SdYearInReview": "#Menu_YearInReview" },
    };

    function build(title, orig) {
        const groups = GROUPS[title];
        if (!groups || !Array.isArray(orig) || orig.__sdLib) return orig;
        if (orig.some((i) => i && i.urlName)) return orig;
        const real = orig.filter((i) => i && !isSep(i));
        const used = new Set();
        const pick = (n) => {
            const it = real.find((i) => i.name === n && !used.has(i));
            if (it) {
                used.add(it);
                const to = RENAME[title] && RENAME[title][n];
                return to ? Object.assign({}, it, { name: to }) : it;
            }
            if (n === "SdAchStats" && !window.__sdAchPage) return null;
            const add = ADD[title] && ADD[title][n] ? ADD[title][n] : null;
            const steams = add && STANDS_FOR[title] && STANDS_FOR[title][n];
            if (steams) real.forEach((i) => { if (i.name === steams) used.add(i); });
            return add;
        };
        const lists = groups.map((g) => g.map(pick).filter(Boolean));
        const rest = real.filter((i) => !used.has(i));
        if (rest.length) lists[lists.length - 1].push(...rest);
        const out = [];
        let k = 0;
        lists.forEach((g) => {
            if (!g.some((i) => i.visible !== false)) { out.push(...g); return; }
            if (out.some((i) => i.visible !== false && !isSep(i))) out.push({ name: "SeparatorSD" + ++k });
            out.push(...g);
        });
        out.__sdLib = true;
        return out;
    }

    function isMenu(p) {
        return p && typeof p === "object" && typeof p.title === "string" && GROUPS[p.title] && Array.isArray(p.menuItems);
    }

    const GEAR_TR = TR;
    const GEAR_ITEMS = [
        { key: "discussions", path: "discussions/", label: GEAR_TR ? "Tartışmalar" : "Discussions" },
        { key: "guides", path: "guides/", label: GEAR_TR ? "Rehberler" : "Guides" },
        { key: "workshop", path: "workshop/", label: GEAR_TR ? "Atölye" : "Workshop", show: hasWorkshop },
    ];
    function hasWorkshop(appid) {
        const c = ctxs();
        for (let i = 0; i < c.length; i++) {
            try {
                const st = c[i].appDetailsStore;
                const d = st && st.GetAppDetails && st.GetAppDetails(appid);
                if (d) return !!d.bWorkshopVisible;
            } catch (e) {}
        }
        return false;
    }
    let baseJsx = null, MenuItemT = null, SepT = null;
    let gearOpenAt = 0;

    function learn(rt, type, props) {
        if (MenuItemT && SepT) return;
        if (type !== rt.Fragment || !gearOpenAt || Date.now() - gearOpenAt > 1000) return;
        if (!props || !Array.isArray(props.children) || props.children.length !== 2) return;
        const a = props.children[0], b = props.children[1];
        if (!a || !b || !a.type || !b.type || typeof a.type === "string" || typeof b.type === "string") return;
        if (!a.props || Object.keys(a.props).length !== 0) return;
        if (!b.props || typeof b.props.onSelected !== "function" || typeof b.props.children !== "string") return;
        SepT = a.type;
        MenuItemT = b.type;
    }

    function openCommunity(appid, def) {
        const url = def.url ? def.url(appid) : "steam://openurl/https://steamcommunity.com/app/" + appid + "/" + def.path;
        const c = ctxs();
        for (let i = 0; i < c.length; i++) {
            try {
                const u = c[i].SteamClient && c[i].SteamClient.URL;
                if (u && typeof u.ExecuteSteamURL === "function") { u.ExecuteSteamURL(url); return; }
            } catch (e) {}
        }
    }

    function SdGearItem(p) {
        if (!MenuItemT || !baseJsx) return null;
        return baseJsx(MenuItemT, {
            onSelected: function () { if (p.def.run) p.def.run(p.appid); else openCommunity(p.appid, p.def); },
            children: p.def.label,
        });
    }
    let minAt = 0, minVal = true;
    function minimalPage() {
        const now = Date.now();
        if (now - minAt > 5000) {
            minAt = now;
            try { minVal = getComputedStyle(document.documentElement).getPropertyValue("--sd-gp-layout").trim() === "minimal"; } catch (e) { minVal = false; }
        }
        return minVal;
    }
    function gameFolder(appid) {
        const c = ctxs();
        for (let i = 0; i < c.length; i++) {
            try {
                const d = c[i].appDetailsStore && c[i].appDetailsStore.GetAppDetails(Number(appid));
                if (!d) continue;
                return (d.strShortcutStartDir && d.strShortcutStartDir.length ? d.strShortcutStartDir : d.strInstallFolder) || "";
            } catch (e) {}
        }
        return "";
    }
    function openFolder(path) {
        const c = ctxs();
        for (let i = 0; i < c.length; i++) {
            try {
                const sys = c[i].SteamClient && c[i].SteamClient.System;
                if (sys && typeof sys.OpenLocalDirectoryInSystemExplorer === "function") { sys.OpenLocalDirectoryInSystemExplorer(path); return; }
            } catch (e) {}
        }
    }
    const GEAR_FILES = { key: "files", label: GEAR_TR ? "Yerel dosyalara göz at" : "Browse local files", run: function (appid) { const f = gameFolder(appid); if (f) openFolder(f); } };
    const GEAR_STORE = { key: "store", label: GEAR_TR ? "Mağaza Sayfası" : "Store Page", url: function (appid) { return "steam://openurl/https://store.steampowered.com/app/" + appid + "/"; } };
    function SdGearSep() {
        if (!SepT || !baseJsx) return null;
        return baseJsx(SepT, {});
    }

    function gearProps(props) {
        if (!props || props.client !== "selected" || props.omitPrimaryAction !== true || props.bInGamepadUI) return null;
        const ov = props.overview;
        const appid = ov && Number(ov.appid);
        if (!appid) return null;
        let shortcut = appid >= 2147483648;
        try { if (typeof ov.BIsModOrShortcut === "function" && ov.BIsModOrShortcut()) shortcut = true; } catch (e) { return null; }
        const min = minimalPage();
        if (shortcut && !min) return null;
        if (props.additionalActions || !baseJsx) return null;
        const item = function (def) { return baseJsx(SdGearItem, { appid: appid, def: def }, "sd-gear-" + def.key); };
        const extra = [];
        if (min && gameFolder(appid)) extra.push(item(GEAR_FILES), baseJsx(SdGearSep, {}, "sd-gear-sep0"));
        if (!shortcut) {
            if (min) extra.push(item(GEAR_STORE));
            GEAR_ITEMS.filter(function (def) {
                try { return !def.show || def.show(appid); } catch (e) { return false; }
            }).forEach(function (def) { extra.push(item(def)); });
            extra.push(baseJsx(SdGearSep, {}, "sd-gear-sep"));
        }
        if (!extra.length) return null;
        gearOpenAt = Date.now();
        return Object.assign({}, props, { additionalActions: extra });
    }

    const T_RM = TR
        ? { rm: "Hesaptan kaldır…", no: "Hesaptan kaldırılamaz (Steam izin vermiyor)" }
        : { rm: "Remove from account…", no: "Can't be removed from account (Steam doesn't allow it)" };
    const rmTypes = new WeakMap();
    function isSteamRemove(el) {
        const t = el && el.type;
        if (typeof t !== "function" || !el.props) return false;
        const k = Object.keys(el.props);
        if (k.length !== 1 || k[0] !== "app") return false;
        let v = rmTypes.get(t);
        if (v === undefined) {
            let src = "";
            try { src = Function.prototype.toString.call(t); } catch (e) { src = ""; }
            v = src.indexOf("GameAction_RemoveGameLicense") >= 0 && src.indexOf("bFreeRemovableLicense") >= 0;
            rmTypes.set(t, v);
        }
        return v;
    }
    function appDetails(appid) {
        const c = ctxs();
        for (let i = 0; i < c.length; i++) {
            try {
                const st = c[i].appDetailsStore;
                if (!st) continue;
                const d = st.GetAppDetails && st.GetAppDetails(appid);
                if (!d && typeof st.RequestAppDetails === "function") { try { st.RequestAppDetails(appid); } catch (e) {} }
                return d || null;
            } catch (e) {}
        }
        return null;
    }
    function askRemove(appid) {
        const c = ctxs();
        for (let i = 0; i < c.length; i++) {
            try {
                const h = c[i].SteamUIStore.WindowStore.MainWindowInstance.m_history;
                h.replace(h.location.pathname, Object.assign({}, h.location.state, { RemoveFreeAppTarget: appid }));
                return;
            } catch (e) {}
        }
    }
    function SdDemoRemove(p) {
        if (!baseJsx || !p.itemT) return null;
        const d = appDetails(p.appid);
        if (!d) return null;
        if (d.bFreeRemovableLicense || d.unMasterSubAppID) {
            return baseJsx(p.itemT, { onSelected: function () { askRemove(p.appid); }, children: T_RM.rm });
        }
        return baseJsx(p.itemT, { disabled: true, onSelected: function () {}, children: T_RM.no });
    }
    function demoRemove(ch) {
        let at = -1, itemT = null;
        for (let i = 0; i < ch.length; i++) {
            const el = ch[i];
            if (!el || typeof el !== "object") continue;
            if (at < 0 && isSteamRemove(el)) at = i;
            else if (!itemT && el.props && typeof el.props.onSelected === "function" && typeof el.type !== "string" && el.props.children != null) itemT = el.type;
        }
        if (at < 0 || !itemT) return null;
        const app = ch[at].props.app;
        if (!app || app.app_type !== 8) return null;
        const appid = Number(app.appid);
        if (!appid) return null;
        const out = ch.slice();
        out.splice(at, 1, baseJsx(SdDemoRemove, { appid: appid, itemT: itemT }, "sd-demo-remove"));
        return out;
    }

    function manageOrder(ch) {
        let si = -1, bi = -1;
        for (let i = 0; i < ch.length; i++) {
            const k = ch[i] && ch[i].key;
            if (k === "AddDesktopShortcut") si = i;
            else if (k === "BackupFiles") bi = i;
        }
        if (si < 0 || bi < 0 || si > bi) return null;
        const out = ch.slice();
        const it = out.splice(si, 1)[0];
        out.splice(bi, 0, it);
        return out;
    }

    const PIN_KEY = "sd-cf-pins";
    let ColSepT = null;
    function readPins() {
        const c = ctxs();
        for (let i = 0; i < c.length; i++) {
            try {
                const raw = c[i].localStorage && c[i].localStorage.getItem(PIN_KEY);
                if (raw) {
                    const arr = JSON.parse(raw);
                    if (Array.isArray(arr) && arr.length) return arr;
                }
            } catch (e) {}
        }
        return null;
    }
    function collectionPinOrder(ch) {
        if (!Array.isArray(ch) || ch.length < 2) return null;
        const k0 = ch[0] && ch[0].key;
        const k1 = ch[1] && ch[1].key;
        const sample = typeof k0 === "string" ? k0 : (typeof k1 === "string" ? k1 : "");
        const prefix = sample.indexOf("add-to-") === 0 ? "add-to-"
            : sample.indexOf("remove-from-") === 0 ? "remove-from-" : "";
        if (!prefix) return null;

        for (let i = ch.length - 1; i >= 0; i--) {
            const el = ch[i];
            if (el && el.key === "add-all-to-new-separator" && el.type) { ColSepT = el.type; break; }
            if (el && el.key === "sd-pin-sep") return null;
        }

        const pins = readPins();
        if (!pins || !pins.length) return null;
        const pinIndex = new Map();
        for (let i = 0; i < pins.length; i++) pinIndex.set(pins[i], i);

        const head = [];
        const pinned = [];
        const rest = [];
        const tail = [];
        let seenCol = false, inTail = false;
        for (let i = 0; i < ch.length; i++) {
            const el = ch[i];
            const k = el && typeof el.key === "string" ? el.key : "";
            if (!inTail && k.indexOf(prefix) === 0) {
                seenCol = true;
                const id = k.slice(prefix.length);
                const pi = pinIndex.get(id);
                if (pi !== undefined) pinned.push({ idx: pi, el: el });
                else rest.push(el);
            } else if (!seenCol) {
                head.push(el);
            } else {
                inTail = true;
                tail.push(el);
            }
        }
        if (!pinned.length) return null;
        pinned.sort(function (a, b) { return a.idx - b.idx; });

        const out = head.slice();
        for (let i = 0; i < pinned.length; i++) out.push(pinned[i].el);
        const sepType = ColSepT || SepT;
        if (rest.length && sepType && baseJsx) {
            out.push(baseJsx(sepType, {}, "sd-pin-sep"));
        }
        for (let i = 0; i < rest.length; i++) out.push(rest[i]);
        for (let i = 0; i < tail.length; i++) out.push(tail[i]);
        return out;
    }

    function sdJsxInstall(rt, name, list) {
        const cur = rt[name];
        if (typeof cur !== "function") return false;
        const desc = Object.getOwnPropertyDescriptor(rt, name);
        if (desc && !desc.writable && !desc.set) return false;
        const orig = cur;
        const fn = function (type, props) {
            if (props && typeof props === "object") {
                if (props === list.ping) { list.seen = true; return orig.apply(this, arguments); }
                let p = props;
                for (let i = 0; i < list.length; i++) {
                    let r;
                    try { r = list[i].part(type, p); } catch (e) { r = undefined; }
                    if (r && r !== p) p = r;
                }
                if (p !== props) {
                    const args = Array.prototype.slice.call(arguments);
                    args[1] = p;
                    return orig.apply(this, args);
                }
            }
            return orig.apply(this, arguments);
        };
        fn.__sdJsxParts = list;
        fn.__sdJsxBase = orig;
        try { rt[name] = fn; } catch (e) { return false; }
        if (rt[name] !== fn) return false;
        try { Object.defineProperty(rt, "__sdJsxParts_" + name, { value: list, configurable: true }); } catch (e) { return false; }
        return true;
    }
    function sdJsxAlive(rt, name) {
        const list = rt ? rt["__sdJsxParts_" + name] : null;
        if (!list || typeof rt[name] !== "function") return false;
        if (!list.ping) list.ping = {};
        list.seen = false;
        try { rt[name]("div", list.ping); } catch (e) {}
        return list.seen === true;
    }
    function sdJsxHook(rt, name, key, part) {
        if (typeof rt[name] !== "function") return false;
        let list = rt["__sdJsxParts_" + name];
        if (!list) {
            list = [];
            list.ping = {};
            if (!sdJsxInstall(rt, name, list)) return false;
        } else if (!sdJsxAlive(rt, name)) {
            if (!sdJsxInstall(rt, name, list)) return false;
        }
        for (let i = 0; i < list.length; i++) if (list[i].key === key) { list[i].part = part; return true; }
        list.push({ key: key, part: part });
        return true;
    }
    function sdJsxHooked(rt, name, key) {
        const list = rt ? rt["__sdJsxParts_" + name] : null;
        if (!list) return false;
        let has = false;
        for (let i = 0; i < list.length; i++) if (list[i].key === key) has = true;
        return has && sdJsxAlive(rt, name);
    }

    function wrap(rt, name) {
        const ok = sdJsxHook(rt, name, "libMenu", function (type, props) { return menuPart(rt, type, props); });
        if (ok && name === "jsx" && !baseJsx) baseJsx = rt.jsx.__sdJsxBase || rt.jsx;
        return ok;
    }
    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    let heroT = null;
    function heroTexts() {
        if (heroT) return heroT;
        const LM = O.LocalizationManager;
        if (!LM || typeof LM.LocalizeString !== "function") return null;
        const L = (t) => { try { return LM.LocalizeString(t); } catch (e) { return null; } };
        const t = {
            bgSet: L("#CustomArt_SetCustomBackground"), bgClr: L("#CustomArt_ClearCustomBackground"),
            logoSet: L("#CustomArt_SetCustomLogo"), logoClr: L("#CustomArt_ClearCustomLogo"),
            edit: L("#CustomArt_EditLogoPosition"), reset: L("#CustomArt_ResetLogoPosition"),
            artSet: L("#GameAction_SetCustomArtwork"), artClr: L("#GameAction_ClearCustomArtwork"),
        };
        if (!t.bgSet || !t.logoSet || t.bgSet.charAt(0) === "#") return null;
        if (t.artSet === "Set custom artwork") t.artSet = "Set Custom Artwork";
        if (t.artClr === "Clear custom artwork") t.artClr = "Clear Custom Artwork";
        heroT = t;
        return t;
    }
    const HERO_SVG = (p) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>";
    const HERO_ICON = {
        bg: HERO_SVG('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="M21 15.5l-5-5L5 19"/>'),
        logo: HERO_SVG('<path d="M3.5 15c1.6-5.5 3.6-6.6 4.6-3.7s1.8 3.6 3.6.6 2.7-3.4 4.1-.9 2.5 2.4 4.7-.5"/><path d="M4 19h16"/>'),
        art: HERO_SVG('<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M6 15.5l3.5-3.5 3 3 2-2L18 16.5"/>'),
        edit: HERO_SVG('<path d="M12 3v18M3 12h18"/><path d="M9.5 5.5L12 3l2.5 2.5M9.5 18.5L12 21l2.5-2.5M5.5 9.5L3 12l2.5 2.5M18.5 9.5L21 12l-2.5 2.5"/>'),
        reset: HERO_SVG('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>'),
    };
    function heroKind(t, T) {
        if (t === T.bgSet || t === T.bgClr) return "bg";
        if (t === T.logoSet || t === T.logoClr) return "logo";
        if (t === T.artSet || t === T.artClr) return "art";
        if (t === T.edit) return "edit";
        if (t === T.reset) return "reset";
        return null;
    }
    function pageAppId() {
        try {
            const m = /^\/library\/app\/(\d+)/.exec(O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname);
            return m ? Number(m[1]) : 0;
        } catch (e) { return 0; }
    }
    function hasCustomCover(id) {
        try {
            const u = O.appStore.GetCustomVerticalCapsuleURLs(O.appStore.GetAppOverviewByAppID(id));
            return !!(u && u.length);
        } catch (e) { return false; }
    }
    function pickCover(id) {
        const SC = O.SteamClient;
        const inp = document.createElement("input");
        inp.type = "file";
        inp.accept = "image/png,image/jpeg";
        inp.style.display = "none";
        const rm = () => { if (inp.isConnected) inp.remove(); };
        inp.addEventListener("cancel", rm, { once: true });
        window.addEventListener("focus", () => setTimeout(rm, 500), { once: true });
        inp.addEventListener("change", () => {
            const f = inp.files && inp.files[0];
            rm();
            if (!f) return;
            let ext = (/image\/(.+)/.exec(f.type) || [])[1];
            if (ext === "jpeg") ext = "jpg";
            if (ext !== "jpg" && ext !== "png") return;
            const rd = new FileReader();
            rd.onload = () => {
                const s = String(rd.result);
                try { SC.Apps.SetCustomArtworkForApp(id, s.slice(s.indexOf("base64,") + 7), ext, 0); } catch (e) {}
            };
            rd.readAsDataURL(f);
        });
        document.body.appendChild(inp);
        inp.click();
    }
    function heroItem(c, T) {
        const t = c.props.children;
        const k = typeof t === "string" ? heroKind(t, T) : null;
        if (!k) return c;
        return baseJsx(c.type, Object.assign({}, c.props, {
            children: [
                baseJsx("span", { className: "sd-mi-ico sd-mi-ico-" + k, "aria-hidden": "true", dangerouslySetInnerHTML: { __html: HERO_ICON[k] } }, "i"),
                baseJsx("span", { className: "sd-mi-txt", children: t }, "t"),
            ],
        }), c.key);
    }
    function heroMenu(ch) {
        if (!baseJsx || ch.length < 2 || ch.length > 8) return null;
        const T = heroTexts();
        if (!T) return null;
        let bi = -1, li = -1;
        for (let i = 0; i < ch.length; i++) {
            const c = ch[i];
            if (!c || !c.props || typeof c.props.onSelected !== "function") continue;
            const t = c.props.children;
            if (typeof t !== "string") return null;
            if (t === T.bgSet || t === T.bgClr) bi = i;
            else if (t === T.logoSet || t === T.logoClr) li = i;
        }
        if (bi < 0 || li < 0) return null;
        const out = ch.slice();
        const id = pageAppId();
        if (id) {
            const custom = hasCustomCover(id);
            out.splice(li + 1, 0, baseJsx(ch[li].type, {
                onSelected: function () {
                    if (custom) { try { O.SteamClient.Apps.ClearCustomArtworkForApp(id, 0); } catch (e) {} }
                    else pickCover(id);
                },
                children: custom ? T.artClr : T.artSet,
            }, "sd-hero-art"));
        }
        return out.map((c) => (c && c.props && typeof c.props.onSelected === "function" ? heroItem(c, T) : c));
    }

    /* "Next Up" (steam/NextUp.js): its line in Steam's menu on a game, in the place Steam keeps for such lines. */
    function nextProps(props) {
        const N = window.__sdNextUp, ov = props.overview, M = N && baseJsx && O.MILLENNIUM_API && O.MILLENNIUM_API.MenuItem;
        if (!M || props.sdNext || props.bInGamepadUI || !ov || !(Number(ov.appid) > 0) || typeof props.launchSource !== "number") return null;
        /* With several covers selected, Steam's menu is about all of them; so is this line. */
        const S = props.includeMultiSelect && O.multiSelectStore;
        const many = S && S.GetSelectedAppsInContext().some((x) => x.appid === ov.appid && x.strCollectionId === props.strCollectionId);
        const a = N.action(many ? S.GetSelectedAppIds() : [ov.appid]);
        if (!a) return null;
        const line = baseJsx(M, { onSelected: a.run, children: a.label }, "sd-next");
        return Object.assign({}, props, { sdNext: true, additionalActions: [].concat(props.additionalActions || [], line) });
    }

    function menuPart(rt, type, props) {
        if (props && props.overview && props.client) {
            let own = null, next = null;
            try { own = gearProps(props); } catch (e) {}
            try { next = nextProps(own || props); } catch (e) {}
            return next || own || undefined;
        }
        {
            try { learn(rt, type, props); } catch (e) {}
            if (typeof type !== "string" && props && Array.isArray(props.children) && props.children.length >= 2) {
                let col = null;
                try { col = collectionPinOrder(props.children); } catch (e) { col = null; }
                if (col) return Object.assign({}, props, { children: col });
            }
            if (typeof type !== "string" && props && Array.isArray(props.children) && props.children.length >= 2 && props.children.length <= 8) {
                let h = null;
                try { h = heroMenu(props.children); } catch (e) { h = null; }
                if (h) return Object.assign({}, props, { children: h });
            }
            if (typeof type !== "string" && props && Array.isArray(props.children) && props.children.length > 4 && props.children.length < 60) {
                let r = null;
                try { r = manageOrder(props.children); } catch (e) { r = null; }
                let d = null;
                try { d = baseJsx ? demoRemove(r || props.children) : null; } catch (e) { d = null; }
                if (d) r = d;
                if (r) return Object.assign({}, props, { children: r });
            }
            if (props && props.menuItems && isMenu(props)) {
                let p = props;
                try { const items = build(props.title, props.menuItems); if (items !== props.menuItems) p = Object.assign({}, props, { menuItems: items }); } catch (e) {}
                return p;
            }
            return undefined;
        }
    }

    function isRuntime(ex) {
        return ex && typeof ex === "object" && typeof ex.jsx === "function" && typeof ex.jsxs === "function" && "Fragment" in ex;
    }

    function findRuntime(ctx) {
        try { if (isRuntime(ctx.__sdJsxRT)) return ctx.__sdJsxRT; } catch (e) {}
        let chunk = null;
        try { chunk = ctx.webpackChunksteamui; } catch (e) { chunk = null; }
        if (!chunk || typeof chunk.push !== "function") return null;
        let req = null;
        try { chunk.push([[Symbol("sdLibMenu")], {}, function (r) { req = r; }]); } catch (e) { req = null; }
        if (typeof req !== "function" || !req.m) return null;
        const ids = Object.keys(req.m);
        for (let k = 0; k < ids.length; k++) {
            let src = "";
            try { src = Function.prototype.toString.call(req.m[ids[k]]); } catch (e) { continue; }
            if (src.length > 4000 || src.indexOf(".jsxs=") < 0 || src.indexOf(".Fragment=") < 0) continue;
            let ex = null;
            try { ex = req(ids[k]); } catch (e) { ex = null; }
            if (isRuntime(ex)) { try { ctx.__sdJsxRT = ex; } catch (e) {} return ex; }
        }
        return null;
    }

    function hook() {
        const c = ctxs();
        for (let i = 0; i < c.length; i++) {
            const rt = findRuntime(c[i]);
            if (rt && (wrap(rt, "jsx") | wrap(rt, "jsxs"))) return true;
        }
        return false;
    }

    function fiberOf(el) {
        for (const k in el) if (k.indexOf("__reactFiber$") === 0) return el[k];
        return null;
    }

    function patchLive() {
        let n = 0;
        document.querySelectorAll(".SuperNav .SuperNavMenu").forEach((el) => {
            let f = fiberOf(el);
            for (let d = 0; f && d < 12; d++, f = f.return) {
                const lists = [f.memoizedProps, f.pendingProps, f.stateNode && f.stateNode.props];
                let hit = false;
                lists.forEach((p) => {
                    if (!isMenu(p)) return;
                    hit = true;
                    const items = build(p.title, p.menuItems);
                    if (items !== p.menuItems) { try { p.menuItems = items; n++; } catch (e) {} }
                    else if (p.menuItems.__sdLib) n++;
                });
                if (hit) break;
            }
        });
        return n > 0;
    }

    window.__sdMenuBuild = function (title, items) {
        try { return build(title, items); } catch (e) { return items; }
    };

    let tries = 0;
    (function start() {
        let hooked = false, live = false;
        try { hooked = hook(); } catch (e) { hooked = false; }
        try { live = patchLive(); } catch (e) { live = false; }
        if ((!hooked || !live) && tries++ < 10) setTimeout(start, 1000);
    })();

    let lastSearch = 0;
    function hookAlive() {
        const c = ctxs();
        for (let i = 0; i < c.length; i++) {
            let rt = null;
            try { rt = c[i].__sdJsxRT; } catch (e) { rt = null; }
            if (isRuntime(rt)) {
                if (sdJsxHooked(rt, "jsx", "libMenu") && sdJsxHooked(rt, "jsxs", "libMenu")) return true;
                if (wrap(rt, "jsx") | wrap(rt, "jsxs")) return true;
            }
        }
        return false;
    }
    function watch() {
        try {
            if (!hookAlive() && Date.now() - lastSearch > 30000) {
                lastSearch = Date.now();
                hook();
            }
            patchLive();
        } catch (e) {}
    }
    setInterval(function () { if (!document.hidden) watch(); }, 3000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) watch(); });
})();
