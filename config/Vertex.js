/* The side bar: account, sections, recent games, search and the Steam menu. */
(function () {
    "use strict";
    if (window.__sdVertex) return;
    window.__sdVertex = true;

    const root = document.documentElement;
    const lang = (function () {
        try {
            const w = window.opener || window;
            const q = new URLSearchParams(w.location.search).get("LANGUAGE");
            if (q) return q;
            const l = w.LocalizationManager && w.LocalizationManager.m_rgLocalesToUse;
            if (Array.isArray(l) && l[0]) return l[0];
        } catch (e) {}
        return root.lang || navigator.language || "";
    })();
    const TR = /^(turkish|tr)/i.test(lang);
    const T = TR ? {
        sections: ["Mağaza", "Kütüphane", "Topluluk", "Profil", "Akış"], recent: "Son oynananlar",
        feedUnread: function (n) { return n + " okunmamış"; },
        friends: "Arkadaşlar ve Sohbet", settings: "Ayarlar", addNonSteam: "Steam Dışı Oyun Ekle",
        unreadMsgs: function (n) { return n + " okunmamış mesaj"; },
        inVoice: "Sesli sohbettesin", inVoiceMuted: "Sesli sohbettesin, mikrofonun kapalı",
        steam: "Steam", restart: "Steam'i Yeniden Başlat", reload: "Arayüzü Yenile",
        bell: "Bildirimler", open: "Aç / kapat",
        newNotes: function (n) { return n + " yeni"; }, unreadNotes: "okunmamış: ",
        accMenuHint: "hesap menüsü için sağ tık",
        online: "Çevrimiçi", offline: "Çevrimdışı", away: "Uzakta", busy: "Meşgul", invisible: "Görünmez",
        playing: "Oynuyor: ", dl: "İndiriliyor", paused: "Duraklatıldı", queued: "sırada",
        downloads: "İndirmeler", waiting: "bekliyor", sec: "sn", min: "dk", hr: "sa",
        resize: "Genişlik: sürükle (daraltınca simgelere küçülür) · çift tıklama: küçült / büyüt",
        cGames: "Oyun", cDlc: "DLC", cWish: "İstek Listesi", cHours: "Oyun Saati", cAch: "Başarım",
        top: "Yukarı Çık", topTip: "Sayfanın başına dön",
        list: "Kütüphane Paneli", listTip: "Kütüphanenin oyun listesi, filtresi ve araması: aç / kapat",
    } : {
        sections: ["Store", "Library", "Community", "Profile", "Feed"], recent: "Recently played",
        feedUnread: function (n) { return n + " unread"; },
        friends: "Friends & Chat", settings: "Settings", addNonSteam: "Add a Non-Steam Game",
        unreadMsgs: function (n) { return n + (n === 1 ? " unread message" : " unread messages"); },
        inVoice: "You are in a voice chat", inVoiceMuted: "You are in a voice chat, your microphone is off",
        steam: "Steam", restart: "Restart Steam", reload: "Reload UI",
        bell: "Notifications", open: "Open / close",
        newNotes: function (n) { return n + " new"; }, unreadNotes: "unread: ",
        accMenuHint: "right-click for account menu",
        online: "Online", offline: "Offline", away: "Away", busy: "Busy", invisible: "Invisible",
        playing: "Playing ", dl: "Downloading", paused: "Paused", queued: "queued",
        downloads: "Downloads", waiting: "waiting", sec: "s", min: "min", hr: "h",
        resize: "Width: drag (narrow, it shrinks to icons) · double-click: shrink / expand",
        cGames: "Games", cDlc: "DLC", cWish: "Wishlist", cHours: "Hours Played", cAch: "Achievements",
        top: "Scroll to Top", topTip: "Back to the top of the page",
        list: "Library Panel", listTip: "The library's game list, filter and search: show / hide",
    };
    const SECTIONS = [
        { tab: 0, icon: "store" },
        { tab: 1, icon: "library" },
        { tab: 2, icon: "community" },
        { tab: 3, icon: "profile" },
        { feed: true, icon: "feed" },
    ];

    const TABS = "._2D64jIEK7wpUR_NlObDW76 > ._7AlhCx3XGzBeIrQaCneUD";
    const SELECTED = "_1gqEjB5QsKT_NftD1dEsdZ";
    const URL_TEXT = ".MZPxEZcxAGtPDf1NYtouS";
    const BELL = ".RtSv39ZoBOySnb8XQ5hJf";
    const RECENT_N = 5;

    function O() { try { return window.opener || window; } catch (e) { return window; } }
    const sdVars = new Map(), sdVarsT0 = Date.now();
    function sdVar(name) {
        if (window.sdCssVar) return window.sdCssVar(name);
        const now = Date.now(), e = sdVars.get(name);
        if (e && now - e.t < (now - sdVarsT0 < 15000 ? 1500 : 5000)) return e.v;
        let v = e ? e.v : "";
        try { v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); } catch (x) {}
        if (v) sdVars.set(name, { v: v, t: now });
        return v;
    }
    function cssOn() { return sdVar("--sd-vx") === "on"; }
    function recentOn() { return sdVar("--sd-vx-recent") !== "off"; }
    function cssSide() { return sdVar("--sd-vx-side") === "right" ? "right" : "left"; }
    function loc(s) {
        try { const l = O().LocalizationManager; if (l && s && s[0] === "#") return l.LocalizeIfToken(s); } catch (e) {}
        return s;
    }
    function steamURL(u) {
        const c = [O(), window];
        for (let i = 0; i < c.length; i++) {
            try {
                const x = c[i].SteamClient && c[i].SteamClient.URL;
                if (x && typeof x.ExecuteSteamURL === "function") { x.ExecuteSteamURL(u); return; }
            } catch (e) {}
        }
    }
    function navigate(route) {
        try { O().SteamUIStore.Navigate(route); } catch (e) {}
    }
    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text) e.textContent = text;
        return e;
    }
    function icon(name) {
        const i = el("i", "sd-vx-ico");
        i.style.setProperty("--sd-vx-icon", "var(--sd-icon-" + name + ")");
        return i;
    }
    const SUB_ICONS = {
        featured: '<path d="M12 3.5l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.5l-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>',
        specials: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.2" cy="9.2" r="1" fill="currentColor" stroke="none"/><circle cx="14.8" cy="14.8" r="1" fill="currentColor" stroke="none"/>',
        missed: '<path d="M4.4 12a7.8 7.8 0 1 0 2.5-5.7"/><path d="M4.2 4.2v3.9h3.9"/><path d="M12.2 7.8v4.5l3 1.8"/>',
        top100: '<path d="M4 19.5h16M5.5 19.5v-5h4v5M9.5 19.5v-8.5h5v8.5M14.5 19.5v-6.5h4v6.5"/><path d="M12 4.2l.9 1.9 2.1.3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.4 2.1-.3z"/>',
        queue: '<circle cx="12" cy="12" r="8.5"/><polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2"/>',
        wishlist: '<path d="M12 20s-7.5-4.8-7.5-10.2a4.3 4.3 0 0 1 7.5-2.8 4.3 4.3 0 0 1 7.5 2.8C19.5 15.2 12 20 12 20z"/>',
        cart: '<circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17.5" cy="19.5" r="1.4"/><path d="M3 4.5h2.5l2 10.5h10.5l2-7.5H6.5"/>',
        calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3.2v3.2M16 3.2v3.2"/>',
        points: '<path d="M6.5 4.5h11l3 5L12 20 3.5 9.5z"/><path d="M3.5 9.5h17M9 4.5l3 15.5 3-15.5"/>',
        news: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8.5h8M8 12h8M8 15.5h5"/>',
        charts: '<path d="M4.5 19.5V13M9.5 19.5V9M14.5 19.5V11.5M19.5 19.5V5.5"/>',
        home: '<path d="M3.5 10.5L12 3.8l8.5 6.7"/><path d="M5.5 9.2V19a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V9.2"/>',
        allgames: '<path d="M6.5 8.5h11a4 4 0 0 1 3.8 5l-.8 3a2.4 2.4 0 0 1-4.1 1l-1.9-2h-5l-1.9 2a2.4 2.4 0 0 1-4.1-1l-.8-3a4 4 0 0 1 3.8-5z"/><path d="M8 11.5v3M6.5 13h3"/><circle cx="16.5" cy="12" r=".8" fill="currentColor" stroke="none"/><circle cx="14.8" cy="14" r=".8" fill="currentColor" stroke="none"/>',
        collections: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4.2l2 2.2H18.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
        hidden: '<path d="M2.8 12C4.9 8 8.2 6 12 6s7.1 2 9.2 6c-2.1 4-5.4 6-9.2 6s-7.1-2-9.2-6z"/><path d="M14.7 12a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 0 1 5.4 0z"/><path d="M4.6 19.4L19.4 4.6"/>',
        delisted: '<rect x="3.5" y="4.5" width="17" height="4" rx="1"/><path d="M5 8.5v9.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5"/><path d="M10 13h4"/>',
        soundtracks: '<path d="M9 17.5V6.5l10-2v11"/><circle cx="6.8" cy="17.5" r="2.2"/><circle cx="16.8" cy="15.5" r="2.2"/>',
        screenshots: '<rect x="3.5" y="5" width="17" height="14" rx="2.2"/><circle cx="8.8" cy="10" r="1.4"/><path d="M20.5 15.5l-4.5-4.5-6.5 6.5"/>',
        achievements: '<path d="M7.5 4.5h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6.5H4.5a1.5 1.5 0 0 0 0 3c0 1.8 1.2 3 3 3M16.5 6.5h3a1.5 1.5 0 0 1 0 3c0 1.8-1.2 3-3 3"/><path d="M12 14v5M8.5 19.5h7"/>',
        downloads: '<path d="M12 4.5v10.5M7.8 10.8L12 15l4.2-4.2"/><path d="M5 19h14"/>',
        communityhub: '<circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="3.8" ry="8.5"/><path d="M3.8 12h16.4"/>',
        discussions: '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H10l-4.5 3.5v-3.5H6a2 2 0 0 1-2-2z"/><path d="M8.5 9.2h7M8.5 12.4h4.5"/>',
        workshop: '<path d="M14.7 6.3a4.5 4.5 0 0 0-5.4 6.1L4.5 17.2a1.8 1.8 0 0 0 2.5 2.5l4.8-4.8a4.5 4.5 0 0 0 6.1-5.4l-2.6 2.6-2.4-2.4 2.6-2.6z"/>',
        broadcasts: '<rect x="3.5" y="5.5" width="17" height="12" rx="2.2"/><polygon points="10.2 9.2 15.2 11.5 10.2 13.8"/><path d="M8.5 20.5h7"/>',
        market: '<path d="M4 11.5V5.5A1.5 1.5 0 0 1 5.5 4h6l8.2 8.2a1.8 1.8 0 0 1 0 2.5l-5 5a1.8 1.8 0 0 1-2.5 0z"/><circle cx="8.5" cy="8.5" r="1.1" fill="currentColor" stroke="none"/>',
        activity: '<path d="M3.5 12.5h3.5l2.5-6.5 4.5 12 2.5-5.5h4"/>',
        profile: '<circle cx="12" cy="8.2" r="3.6"/><path d="M5 19.5c0-3.5 3.1-5.8 7-5.8s7 2.3 7 5.8"/>',
        notifications: '<path d="M6.2 16V10.8a5.8 5.8 0 0 1 11.6 0V16l1.7 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
        friends: '<circle cx="9.2" cy="8.5" r="3"/><path d="M3.5 19c0-3 2.5-5 5.7-5s5.7 2 5.7 5"/><circle cx="16.8" cy="9.5" r="2.2"/><path d="M16.5 14c2.3.3 4 2 4 5"/>',
        groups: '<path d="M12 3.5l7.5 3v5.5c0 4.5-3.2 7.5-7.5 8.8-4.3-1.3-7.5-4.3-7.5-8.8V6.5z"/>',
        content: '<rect x="4" y="4" width="16" height="16" rx="2.2"/><path d="M4 10h16M10 10v10"/>',
        badges: '<circle cx="12" cy="9.5" r="5"/><path d="M8.8 13.8L7.5 20.5l4.5-2.2 4.5 2.2-1.3-6.7"/>',
        inventory: '<path d="M12 3.5l8 4.2v8.6l-8 4.2-8-4.2V7.7z"/><path d="M4 7.7L12 12l8-4.3M12 12v8.5"/>',
        yearinreview: '<path d="M12 3.5l1.6 4.9 4.9 1.6-4.9 1.6L12 16.5l-1.6-4.9-4.9-1.6 4.9-1.6z"/><path d="M18.5 15.5l.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7z"/>',
        st_key: '<circle cx="8" cy="15.5" r="4"/><path d="M10.9 12.6L19.5 4"/><path d="M16.6 6.9l2.4 2.4"/><path d="M14 9.5l1.8 1.8"/>',
        st_wallet: '<rect x="3.5" y="6" width="17" height="13" rx="2.4"/><path d="M3.5 10h17"/><path d="M7 15h3.5"/>',
        st_add: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8.2v7.6M8.2 12h7.6"/>',
        st_update: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.8v8M8.7 12.6l3.3 3.3 3.3-3.3"/>',
        st_restore: '<rect x="3.5" y="4.5" width="17" height="4" rx="1"/><path d="M5 8.5v9.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5"/><path d="M12 17v-5M9.6 14l2.4-2.4 2.4 2.4"/>',
        st_tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8.5 20.5h7"/>',
        st_look: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.4 0 1.9-1 1.4-2.1-.6-1.3.3-2.6 1.7-2.6H17.7a2.8 2.8 0 0 0 2.8-2.8c0-5.2-3.8-9.5-8.5-9.5z"/><circle cx="7.8" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="10.2" cy="7.9" r="1" fill="currentColor" stroke="none"/><circle cx="14.8" cy="8.1" r="1" fill="currentColor" stroke="none"/>',
        st_settings: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
        st_mil: '<path d="M9 7V5.5a2 2 0 0 1 4 0V7h3.5A1.5 1.5 0 0 1 18 8.5V12h.800a2 2 0 0 1 0 4H18v3a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 19v-3h1a2 2 0 0 0 0-4H5V8.5A1.5 1.5 0 0 1 6.5 7z"/>',
        st_restart: '<path d="M12 3.5v8"/><path d="M7 6.8a7.5 7.5 0 1 0 10 0"/>',
        st_reload: '<path d="M19.6 13.6A7.7 7.7 0 1 1 18.5 8"/><path d="M19 3.9V8.3h-4.4"/>',
        st_exit: '<path d="M10 4H6.5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2H10"/><path d="M15 8l4.5 4-4.5 4M19 12H9.5"/>',
        dot: '<circle cx="12" cy="12" r="2.4"/>',
    };
    const SUB_BY_TOKEN = {
        "#Menu_Featured": "featured",
        "#Menu_DiscoveryQueue": "queue",
        "#Menu_Wishlist": "wishlist",
        "#Menu_PersonalCalendar": "calendar",
        "#Menu_PointsShop": "points",
        "#Menu_News": "news",
        "#Menu_Stats": "charts",
        "#Menu_Home": "home",
        "#LibraryTab_AllGames": "allgames",
        "#Menu_Collections": "collections",
        "#Menu_HiddenGames": "hidden",
        "#Menu_Soundtracks": "soundtracks",
        "#Menu_Screenshots_New": "screenshots",
        "#Menu_Downloads": "downloads",
        "#Menu_Discussions": "discussions",
        "#Menu_Workshop": "workshop",
        "#Menu_Broadcasts": "broadcasts",
        "#Menu_Market": "market",
        "#Menu_Activity": "activity",
        "#Menu_Profile": "profile",
        "#Menu_Friends": "friends",
        "#Menu_Groups": "groups",
        "#Menu_Content": "content",
        "#Menu_Badges": "badges",
        "#Menu_Inventory": "inventory",
        "#Menu_YearInReview": "yearinreview",
    };
    function subIconKey(i) {
        if (!i) return "dot";
        const n = String(i.name || "");
        const r = String(i.route || "");
        const u = String(i.steamURL || "");
        if (/steamcommunity\.com\/home\/?$/i.test(u)) return "communityhub";
        if (SUB_BY_TOKEN[n]) return SUB_BY_TOKEN[n];
        if (r === "/library/collection/sd-delisted") return "delisted";
        if (r === "/library/home") return "home";
        if (r === "/library/collections") return "collections";
        if (r === "/library/downloads") return "downloads";
        if (/\/cart\/?$/i.test(u)) return "cart";
        if (/[?&]sd=missed\b/.test(u)) return "missed";
        if (/[?&]sd=top100\b/.test(u)) return "top100";
        if (/\/specials(\/|$|\?)/i.test(u)) return "specials";
        if (/personalcalendar/i.test(u)) return "calendar";
        if (/\/news(\/|$|\?)/i.test(u)) return "news";
        if (/\/notifications(\/|$|\?)/i.test(u)) return "notifications";
        if (/yearinreview/i.test(u)) return "yearinreview";
        if (/collection\/type-games/i.test(u)) return "allgames";
        if (/collection\/hidden/i.test(u)) return "hidden";
        if (/soundtracks/i.test(u)) return "soundtracks";
        if (/screenshots/i.test(u)) return "screenshots";
        if (/discussions/i.test(u)) return "discussions";
        if (/workshop/i.test(u)) return "workshop";
        if (/broadcasts/i.test(u)) return "broadcasts";
        if (/\/market(\/|$|\?)/i.test(u)) return "market";
        if (n === "Personal Calendar" || n === "Kişisel Takvim") return "calendar";
        if (n === "Achievement Statistics" || n === "Başarım İstatistikleri") return "achievements";
        if (n === "Year in Review" || n === "Yıllık Özet") return "yearinreview";
        if (n === "Steam News Hub" || n === "Steam Haber Merkezi") return "news";
        if (n === "Not in Store" || n === "Mağazada Olmayanlar") return "delisted";
        if (n === "Cart" || n === "Sepet") return "cart";
        if (n === "Specials" || n === "Özel Teklifler") return "specials";
        if (n === "Top 100" || n === "En İyi 100") return "top100";
        if (n === "Notifications" || n === "Bildirimler") return "notifications";
        if (n === "Community Hub" || n === "Topluluk Merkezi") return "communityhub";
        return "dot";
    }
    function subSvg(k) {
        const p = SUB_ICONS[k] || SUB_ICONS.dot;
        return '<svg data-k="' + (SUB_ICONS[k] ? k : "dot") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>";
    }

    function tabs() {
        return Array.prototype.map.call(document.querySelectorAll(TABS), function (t) {
            const k = Object.keys(t).find(function (x) { return x.indexOf("__reactFiber") === 0; });
            let f = k && t[k], props = null;
            for (let i = 0; f && i < 6; i++, f = f.return) {
                if (f.memoizedProps && Array.isArray(f.memoizedProps.menuItems)) { props = f.memoizedProps; break; }
            }
            let items = props ? props.menuItems : [];
            if (props && items && !items.__sdLib && typeof window.__sdMenuBuild === "function") {
                items = window.__sdMenuBuild(props.title, items) || items;
            }
            return { el: t, items: items, selected: t.classList.contains(SELECTED) };
        });
    }
    function isSep(i) { return !i.route && !i.steamURL && !i.onClick; }
    function openItem(i) {
        const coll = i.steamURL && /^steam:\/\/open\/library\/collection\/([^/?#]+)/.exec(i.steamURL);
        if (i.route) navigate(i.route);
        else if (coll) navigate("/library/collection/" + coll[1]);
        else if (i.steamURL) steamURL(/^steam:/.test(i.steamURL) ? i.steamURL : "steam://openurl/" + i.steamURL);
        else if (typeof i.onClick === "function") { try { i.onClick(); } catch (e) {} }
        later(refresh, 120);
    }
    function where() {
        let path = "", url = "";
        try { path = O().SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || ""; } catch (e) {}
        if (/^\/browser/.test(path)) {
            const u = document.querySelector(URL_TEXT);
            url = u ? u.textContent.trim() : "";
        }
        return { path: path, url: url };
    }
    const norm = (u) => String(u || "").replace(/^https?:\/\//, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
    function myIds() {
        const ids = ["my"];
        try { ids.push(String(O().App.m_CurrentUser.strSteamID)); } catch (e) {}
        parts.groups.forEach(function (p) {
            (p.links || []).forEach(function (l) {
                const m = /^https?:\/\/steamcommunity\.com\/(?:id|profiles)\/([^/?#]+)/i.exec(l.item.steamURL || "");
                if (m) ids.push(m[1]);
            });
        });
        return ids.map(function (i) { return i.toLowerCase(); });
    }
    function normMy(u, ids) {
        return norm(u).replace(/^(steamcommunity\.com|store\.steampowered\.com\/wishlist)\/(?:id|profiles)\/([^/]+)/i, function (all, base, id) {
            const shop = base !== "steamcommunity.com";
            if (ids.indexOf(id.toLowerCase()) < 0) return shop ? "" : all;
            return shop ? base : base + "/my";
        });
    }
    /* Pages that Steam serves under another address than the one in its menu. */
    const ALSO = {
        "steamcommunity.com/my/wishlist": ["store.steampowered.com/wishlist"],
        "store.steampowered.com/stats": ["store.steampowered.com/charts"],
        "store.steampowered.com/points/shop": ["store.steampowered.com/points"],
        "steamcommunity.com/my/screenshots": ["steamcommunity.com/my/images", "steamcommunity.com/my/videos", "steamcommunity.com/my/myworkshopfiles", "steamcommunity.com/my/recommended"],
        "steamcommunity.com/my/badges": ["steamcommunity.com/my/gamecards"],
        "steamcommunity.com/my/inventory": ["steamcommunity.com/my/tradeoffers"],
    };
    const ONLY_ITSELF = ["store.steampowered.com", "steamcommunity.com", "steamcommunity.com/home"];
    const OVERLAYS = { ach: "sd-ap-open", cal: "sd-cal-open", year: "sd-yr-open" };
    function openOverlay() {
        return Object.keys(OVERLAYS).find(function (k) { return root.classList.contains(OVERLAYS[k]); }) || "";
    }
    function libraryRoute(item) {
        if (item.route) return item.route;
        const m = /^steam:\/\/open\/library\/(?:collection\/([^/?#]+)|view\/(soundtracks))/.exec(item.steamURL || "");
        return m ? "/library/collection/" + (m[1] || "type-music") : "";
    }
    function matches(item, w, ids) {
        const route = libraryRoute(item);
        if (route) return w.path === route || w.path.indexOf(route + "/") === 0 ? route.length : 0;
        if (!/^https?:/.test(item.steamURL || "") || !w.url) return 0;
        const q = /\?([^#]+)/.exec(item.steamURL);
        if (q && w.url.indexOf(q[1]) < 0) return 0;
        const a = normMy(w.url, ids), b = normMy(item.steamURL, ids);
        if (ONLY_ITSELF.indexOf(b) >= 0) return a === b || (b === "steamcommunity.com/home" && a === "steamcommunity.com") ? b.length + (q ? 100 : 0) : 0;
        return [b].concat(ALSO[b] || []).some(function (x) { return a === x || a.indexOf(x + "/") === 0; }) ? b.length + (q ? 100 : 0) : 0;
    }
    function persona() {
        try { return O().g_FriendsUIApp.FriendStore.self.persona; } catch (e) { return null; }
    }
    function capsule(app) {
        if (app.library_capsule_filename) return "https://steamloopback.host/assets/" + app.appid + "/" + app.library_capsule_filename;
        try { return O().appStore.GetIconURLForApp(app); } catch (e) { return ""; }
    }
    function iconOf(app) {
        try { return O().appStore.GetIconURLForApp(app); } catch (e) { return ""; }
    }
    function allGameApps() {
        try {
            const cs = O().collectionStore;
            const get = cs && (cs.__sdOrigGetCollection || cs.GetCollection);
            const c = get ? get.call(cs, "type-games") : null;
            if (c && Array.isArray(c.allApps) && c.allApps.length) return c.allApps;
        } catch (e) {}
        const m = O().appStore && O().appStore.m_mapApps;
        if (!m || typeof m.values !== "function") return [];
        const out = [];
        m.forEach(function (a) {
            if (!a || !a.visible_in_game_list) return;
            const t = a.app_type;
            if (t === 1 || t === 8 || t === 65536 || t === 1073741824) out.push(a);
        });
        return out;
    }
    function games() {
        try {
            const all = allGameApps();
            if (!all.length) return [];
            let hidden = null;
            try {
                const h = O().collectionStore.GetCollection("hidden");
                if (h && h.apps && typeof h.apps.has === "function") hidden = h.apps;
            } catch (e) {}
            return hidden ? all.filter(function (a) { return !hidden.has(a.appid); }) : all;
        } catch (e) { return []; }
    }
    function recent() {
        const top = [];
        games().forEach(function (a) {
            const t = a.rt_last_time_played || 0;
            if (!t) return;
            if (top.length < RECENT_N) { top.push(a); top.sort((x, y) => y.rt_last_time_played - x.rt_last_time_played); return; }
            if (t > top[top.length - 1].rt_last_time_played) {
                top[top.length - 1] = a;
                top.sort((x, y) => y.rt_last_time_played - x.rt_last_time_played);
            }
        });
        return top;
    }
    function img(src, fallback) {
        const i = el("img");
        i.loading = "lazy";
        i.alt = "";
        if (src) i.src = src;
        i.addEventListener("error", function () { if (fallback && i.src !== fallback) i.src = fallback; }, { once: true });
        return i;
    }

    const STATUSES = [
        { name: "#Menu_Status_Online", url: "steam://friends/status/online", states: [1, 5, 6] },
        { name: "#Menu_Status_Away", url: "steam://friends/status/away", states: [3, 4] },
        { name: "#Menu_Status_Invisible", url: "steam://friends/status/invisible", states: [7] },
        { name: "#Menu_Status_Offline", url: "steam://friends/status/offline", states: [0] },
    ];
    let pop = null, popOpener = null;
    function restoreEl(el) {
        try { if (el && el.isConnected && typeof el.focus === "function") el.focus(); } catch (e) {}
    }
    function closePop(restore) {
        const prev = popOpener;
        const wasOpen = !!(pop || (native.pop && native.pop.m_bVisible));
        popOpener = null;
        hideNative("pop");
        if (pop) {
            const p = pop;
            pop = null;
            p.classList.add("is-closing");
            setTimeout(function () { p.remove(); }, 120);
            if (parts.acc) parts.acc.classList.remove("is-open");
            if (parts.steamBtn) parts.steamBtn.classList.remove("is-open");
        }
        if (restore && wasOpen) restoreEl(prev);
    }
    function togglePop() {
        if (skipOpen === "acc") { skipOpen = ""; hideNative("pop"); return; }
        if (pop) { const up = pop.classList.contains("is-up"); closePop(); if (!up) return; }
        popOpener = document.activeElement || parts.acc || null;
        if (mini) {
            const rows = [{ label: loc("#Menu_EditProfile"), run: function () { steamURL("steam://url/SteamIDEditPage"); } }, { sep: true }];
            const p0 = persona();
            const s0 = p0 ? p0.m_ePersonaState : -1;
            STATUSES.forEach(function (x) { rows.push({ label: loc(x.name), on: x.states.indexOf(s0) >= 0, run: function () { steamURL(x.url); later(refresh, 400); } }); });
            const a0 = accountActions();
            if (a0.change || a0.signout) {
                rows.push({ sep: true });
                if (a0.change) rows.push({ label: loc("#Menu_ChangeAccount"), run: a0.change });
                if (a0.signout) rows.push({ label: loc("#Menu_SignOut"), run: a0.signout });
            }
            const r0 = parts.me.getBoundingClientRect();
            if (nativeMenu("pop", rows, beside(r0.top, null), {}, "acc")) return;
        }
        pop = el("div", "sd-vx-pop");
        pop.setAttribute("role", "menu");
        const add = function (label, url, checked) {
            const it = el("div", "sd-vx-pop-item");
            it.setAttribute("role", "menuitem");
            it.setAttribute("tabindex", "0");
            const ck = el("i", "sd-vx-check");
            if (checked) ck.classList.add("is-on");
            it.append(ck, el("span", "", label));
            const run = function () {
                closePop();
                if (typeof url === "function") { try { url(); } catch (e) {} } else steamURL(url);
                later(refresh, 400);
            };
            it.addEventListener("click", run);
            it.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); run(); } });
            pop.append(it);
        };
        add(loc("#Menu_EditProfile"), "steam://url/SteamIDEditPage", false);
        pop.append(el("div", "sd-vx-pop-sep"));
        const p = persona();
        const s = p ? p.m_ePersonaState : -1;
        STATUSES.forEach(function (x) { add(loc(x.name), x.url, x.states.indexOf(s) >= 0); });
        const acts = accountActions();
        if (acts.change || acts.signout) {
            pop.append(el("div", "sd-vx-pop-sep"));
            if (acts.change) add(loc("#Menu_ChangeAccount"), acts.change, false);
            if (acts.signout) add(loc("#Menu_SignOut"), acts.signout, false);
        }
        const r = (parts.me || parts.acc).getBoundingClientRect();
        if (mini) {
            besideBar(pop, r.top, 240);
        } else {
            pop.style.top = Math.round(r.bottom + 4) + "px";
            pop.style.left = Math.round(r.left) + "px";
            pop.style.width = Math.round(r.width) + "px";
        }
        document.body.append(noMenu(pop));
        parts.acc.classList.add("is-open");
    }
    document.addEventListener("pointerdown", function (e) {
        /* Steam closes its menu on this click; it must not open again */
        const inAcc = (parts.acc && parts.acc.contains(e.target)) || (mini && parts.bell && parts.bell.contains(e.target));
        if (native.pop && native.pop.m_bVisible) {
            const accToggle = !(mini && parts.bell && parts.bell.classList.contains("is-new")) || e.button === 2;
            if (inAcc && accToggle && native.popFor === "acc") skipOpen = "acc";
            if (parts.steamBtn && parts.steamBtn.contains(e.target) && native.popFor === "steam") skipOpen = "steam";
            if (e.button === 2 && native.popFor.indexOf("sec-") === 0) {
                const sg = parts.groups[Number(native.popFor.slice(4))];
                if (sg && sg.head && sg.head.contains(e.target)) skipOpen = native.popFor;
            }
            if (skipOpen) setTimeout(function () { skipOpen = ""; }, 600);
        }
        if (native.fly) closeFly();
        if (pop && !pop.contains(e.target) && !inAcc &&
            !(parts.steamBtn && parts.steamBtn.contains(e.target))) closePop();
        if (fly && !fly.contains(e.target) && !(bar && bar.contains(e.target))) closeFly();
    }, true);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closePop(true); closeFly(true); } }, true);

    function besideBar(box, top, width) {
        const b = bar.getBoundingClientRect();
        box.style.width = width + "px";
        if (top != null) box.style.top = Math.round(top) + "px";
        if (cssSide() === "right") { box.style.left = "auto"; box.style.right = Math.round(window.innerWidth - b.left + 6) + "px"; }
        else box.style.left = Math.round(b.right + 6) + "px";
    }

    const native = { pop: null, popFor: "", fly: null };
    let skipOpen = "";
    function hideNative(which) {
        const inst = native[which];
        native[which] = null;
        if (which === "pop") native.popFor = "";
        try { if (inst && inst.m_bVisible) inst.Hide(); } catch (e) {}
    }
    function beside(top, bottom) {
        const b = bar.getBoundingClientRect();
        const at = cssSide() === "right" ? { right: b.left - 6 } : { left: b.right + 6 };
        if (top != null) at.top = top; else at.bottom = bottom;
        return at;
    }
    function nativeMenu(which, rows, at, opts, owner) {
        let inst = null;
        try {
            const m = vxMods();
            if (!m || !m.rt || !m.menu || !m.items || !m.items.tz || !m.items.kt || !m.items.K5) return null;
            const jsx = m.rt.jsx, M = m.menu, I = m.items;
            const kids = rows.map(function (x, i) {
                if (x.sep) return jsx(I.K5, {}, "s" + i);
                if (x.box) return jsx("div", { ref: x.box }, "b" + i);
                const cls = (x.head ? "sd-vx-nm-head" : "")
                    + (x.on ? " sd-vx-nm-on" : "")
                    + (x.icon ? " sd-vx-nm-has-ico" : "");
                const body = x.icon ? [
                    jsx("span", { className: "sd-vx-nm-ico", "aria-hidden": "true", dangerouslySetInnerHTML: { __html: subSvg(x.icon) } }, "ic"),
                    jsx("span", { className: "sd-vx-nm-lbl", children: x.label }, "lb"),
                ] : x.label;
                return jsx(I.kt, {
                    className: cls.trim(),
                    onSelected: function () { try { x.run(); } catch (e) {} },
                    children: body,
                }, "i" + i);
            });
            hideNative(which);
            const anchor = owner === "steam" ? parts.steamBtn : bar;
            const ev = {
                preventDefault: function () {}, stopPropagation: function () {}, currentTarget: anchor,
                clientX: Math.round(at.left != null ? at.left : Math.max(0, at.right)),
                clientY: Math.round(at.top != null ? at.top : Math.max(0, at.bottom)),
            };
            const how = { bForcePopup: true };
            if (at.left == null) how.bPreferPopLeft = true;
            if (at.top == null) how.bPreferPopTop = true;
            inst = M.lX(jsx(I.tz, { children: kids }), ev, Object.assign(how, opts || {}));
        } catch (e) { inst = null; }
        if (!inst) return null;
        native[which] = inst;
        if (which === "pop") native.popFor = owner || "";
        settleNative(inst, at, which);
        return inst;
    }
    function settleNative(inst, at, which) {
        const sc = window.SteamClient && SteamClient.Window;
        if (!sc) return;
        const end = Date.now() + 2000;
        let again = 2;
        (function look() {
            if (native[which] !== inst || !inst.m_bVisible) return;
            const pw = inst.m_popupContextMenu && inst.m_popupContextMenu.m_popup;
            if (!pw || !pw.SteamClient) { if (Date.now() < end) setTimeout(look, 16); return; }
            if (which === "fly") hoverWatch(inst, pw);
            Promise.all([sc.GetWindowDimensions(), pw.SteamClient.Window.GetWindowDimensions()]).then(function (d) {
                const me = d[0], it = d[1];
                if (!me || !it || it.width <= 50) { if (Date.now() < end) setTimeout(look, 30); return; }
                if (again-- > 0) setTimeout(look, again ? 150 : 450);
                const k = window.devicePixelRatio || 1;
                let x = at.left != null ? me.x + at.left : me.x + at.right - it.width;
                let y = at.top != null ? me.y + at.top : me.y + at.bottom - it.height;
                const sw = screen.availWidth, sh = screen.availHeight;
                const sl = screen.availLeft || 0, st = screen.availTop || 0;
                x = Math.max(sl, Math.min(x, sl + sw - it.width));
                y = Math.max(st, Math.min(y, st + sh - it.height));
                if (Math.abs(me.x + it.x - x) > 1 || Math.abs(me.y + it.y - y) > 1) pw.SteamClient.Window.MoveTo(Math.round(x), Math.round(y), k);
            }).catch(function () {});
        })();
    }
    function hoverWatch(inst, pw) {
        if (pw.__sdVxHover) return;
        pw.__sdVxHover = true;
        try {
            pw.document.addEventListener("mouseover", function () { if (native.fly === inst) clearTimeout(flyT); });
            pw.document.documentElement.addEventListener("mouseleave", function () {
                if (native.fly !== inst) return;
                clearTimeout(flyT);
                flyT = setTimeout(flyMaybeClose, 250);
            });
        } catch (e) {}
    }

    let fly = null, flyG = -1, flyT = 0;
    let mx = -1, my = -1;
    document.addEventListener("mousemove", function (e) { if (!mini) return; mx = e.clientX; my = e.clientY; }, { capture: true, passive: true });
    document.documentElement.addEventListener("mouseleave", function () { mx = my = -1; });
    function flyMaybeClose() {
        const p = flyG >= 0 && parts.groups[flyG];
        if (p && mx >= 0) {
            const r = p.head.getBoundingClientRect();
            if (mx >= r.left && mx <= r.right && my >= r.top && my <= r.bottom) return;
        }
        closeFly();
    }
    let flyOpener = null;
    function closeFly(restore) {
        const prev = flyOpener;
        const wasOpen = !!(fly || (native.fly && native.fly.m_bVisible));
        flyOpener = null;
        clearTimeout(flyT);
        if (native.fly) { hideNative("fly"); flyG = -1; }
        if (fly) {
            const f = fly;
            fly = null;
            flyG = -1;
            f.classList.add("is-closing");
            setTimeout(function () { f.remove(); }, 120);
        }
        if (restore && wasOpen) restoreEl(prev);
    }
    function sectionMenuRows(p) {
        const rows = [];
        Array.prototype.forEach.call(p.inner.children, function (n) {
            if (n.classList.contains("sd-vx-sep")) { rows.push({ sep: true }); return; }
            const lbl = n.querySelector(".sd-vx-llbl");
            rows.push({
                label: (lbl ? lbl.textContent : n.textContent).trim(),
                icon: n.dataset.sdIcon || "dot",
                on: n.classList.contains("is-active"),
                run: function () { n.click(); },
            });
        });
        return rows;
    }
    function openSectionMenu(g) {
        if (!bar) return;
        const owner = "sec-" + g;
        if (skipOpen === owner) { skipOpen = ""; hideNative("pop"); return; }
        const p = parts.groups[g];
        if (!p || !p.inner) return;
        if (!p.inner.children.length) refresh();
        const rows = sectionMenuRows(p);
        if (!rows.length) return;
        closeFly();
        closePop();
        popOpener = p.head || document.activeElement || null;
        if (nativeMenu("pop", rows, beside(p.head.getBoundingClientRect().top, null), {}, owner)) return;
        const f = el("div", "sd-vx-pop");
        f.setAttribute("role", "menu");
        Array.prototype.forEach.call(p.inner.children, function (n) {
            if (n.classList.contains("sd-vx-sep")) { f.append(el("div", "sd-vx-pop-sep")); return; }
            const lbl = n.querySelector(".sd-vx-llbl");
            const row = el("div", "sd-vx-pop-item has-ico" + (n.classList.contains("is-active") ? " is-on" : ""));
            row.setAttribute("role", "menuitem");
            row.setAttribute("tabindex", "0");
            const ico = el("span", "sd-vx-pop-ico");
            ico.setAttribute("aria-hidden", "true");
            ico.innerHTML = subSvg(n.dataset.sdIcon || "dot");
            row.append(ico, el("span", "", (lbl ? lbl.textContent : n.textContent).trim()));
            const run = function () { closePop(); n.click(); };
            row.addEventListener("click", run);
            row.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); run(); } });
            f.append(row);
        });
        const h = p.head.getBoundingClientRect();
        besideBar(f, h.top, 230);
        document.body.append(noMenu(f));
        const fr = f.getBoundingClientRect();
        if (fr.bottom > window.innerHeight - 8) f.style.top = Math.max(8, Math.round(window.innerHeight - 8 - fr.height)) + "px";
        pop = f;
    }
    function showFly(g) {
        if (!mini || !bar) return;
        if ((fly || (native.fly && native.fly.m_bVisible)) && flyG === g) return;
        closeFly();
        closePop();
        const p = parts.groups[g];
        flyOpener = (document.activeElement && bar && bar.contains(document.activeElement)) ? document.activeElement : (p && p.head ? p.head : null);
        const rows = sectionMenuRows(p);
        if (nativeMenu("fly", rows, beside(p.head.getBoundingClientRect().top, null), { bNoFocusWhenShown: true, bDisableMouseOverlay: true })) { flyG = g; return; }
        const f = el("div", "sd-vx-pop sd-vx-fly");
        f.setAttribute("role", "menu");
        Array.prototype.forEach.call(p.inner.children, function (n) {
            if (n.classList.contains("sd-vx-sep")) { f.append(el("div", "sd-vx-pop-sep")); return; }
            const lbl = n.querySelector(".sd-vx-llbl");
            const row = el("div", "sd-vx-pop-item has-ico" + (n.classList.contains("is-active") ? " is-on" : ""));
            row.setAttribute("role", "menuitem");
            const ico = el("span", "sd-vx-pop-ico");
            ico.setAttribute("aria-hidden", "true");
            ico.innerHTML = subSvg(n.dataset.sdIcon || "dot");
            row.append(ico, el("span", "", (lbl ? lbl.textContent : n.textContent).trim()));
            row.addEventListener("click", function () { closeFly(); n.click(); });
            f.append(row);
        });
        const h = p.head.getBoundingClientRect();
        besideBar(f, h.top, 230);
        f.addEventListener("mouseenter", function () { clearTimeout(flyT); });
        f.addEventListener("mouseleave", function () { clearTimeout(flyT); flyT = setTimeout(closeFly, 220); });
        document.body.append(noMenu(f));
        const fr = f.getBoundingClientRect();
        if (fr.bottom > window.innerHeight - 8) f.style.top = Math.max(8, Math.round(window.innerHeight - 8 - fr.height)) + "px";
        fly = f;
        flyG = g;
    }
    let bellTip = T.bell;
    function updateAccTitle() {
        if (!parts.acc) return;
        const hasNew = mini && parts.bell && parts.bell.classList.contains("is-new");
        const tip = !mini ? "" : hasNew ? (bellTip + " · " + T.accMenuHint) : (parts.name.textContent || "");
        setLabel(parts.acc, tip);
        if (parts.bell) {
            const bTip = hasNew ? (bellTip + " · " + T.accMenuHint) : bellTip;
            setLabel(parts.bell, bTip);
        }
    }
    /* No hover cards on the menu: store pages are drawn over them. Screen readers still get the text. */
    function setLabel(el, v) {
        if (!el || (el.getAttribute("aria-label") || "") === v) return;
        if (v) el.setAttribute("aria-label", v); else el.removeAttribute("aria-label");
    }
    function miniTitles() {
        if (parts.steamBtn) setLabel(parts.steamBtn, mini ? T.steam : "");
        updateAccTitle();
        updateChat();
    }

    const STEAM_MENU = [
        [
            { icon: "st_add", menu: "Games Root Menu", name: "#Menu_AddNonSteam", url: "steam://open/addnonsteamgame", label: function () { return T.addNonSteam; } },
            { icon: "st_key", menu: "Games Root Menu", name: "#Menu_ActivateRetail", url: "steam://open/activateproduct" },
            { icon: "st_wallet", menu: "Games Root Menu", name: "#Menu_RedeemWallet", url: "steam://url/RedeemWalletVoucher" },
        ],
        [
            { icon: "st_tv", menu: "View Root Menu", name: "#Menu_BigPictureMode", url: "steam://open/bigpicture" },
            { icon: "st_update", menu: "Steam Root Menu", name: "#Menu_CheckForSteamUpdates" },
            { icon: "st_restore", menu: "Steam Root Menu", name: "#Menu_BackupRestore" },
        ],
        [
            { icon: "st_look", label: function () { return TR ? "BAHADEX Ayarları" : "BAHADEX Settings"; }, run: function () { if (window.__sdSettings) window.__sdSettings.open(); } },
            { icon: "st_settings", menu: "Steam Root Menu", name: "#Menu_Settings", url: "steam://open/settings" },
            { icon: "st_mil", menu: "Steam Root Menu", name: "Millennium", milKind: "settings" },
        ],
        [
            { icon: "st_restart", label: function () { return T.restart; }, run: restartSteam },
            { icon: "st_reload", label: function () { return T.reload; }, run: reloadUi },
            { icon: "st_exit", menu: "Steam Root Menu", name: "#Menu_Exit", url: "steam://exit" },
        ],
    ];
    function restartSteam() {
        const c = [O(), window];
        for (let i = 0; i < c.length; i++) {
            try { if (c[i].SteamClient && c[i].SteamClient.User && typeof c[i].SteamClient.User.StartRestart === "function") { c[i].SteamClient.User.StartRestart(true); return; } } catch (e) {}
        }
    }
    function reloadUi() {
        try { O().location.reload(); } catch (e) { try { window.location.reload(); } catch (x) {} }
    }
    function steamMenuEntry(menu, name, milKind) {
        let pops = [];
        try { pops = Array.from(O().g_PopupManager.GetPopups()); } catch (e) { return null; }
        let fallback = null;
        for (let i = 0; i < pops.length; i++) {
            let d = null;
            try { d = pops[i].m_popup.document; } catch (e) { d = null; }
            if (!d || d.title !== menu) continue;
            const divs = d.querySelectorAll("div");
            for (let j = 0; j < divs.length; j++) {
                const k = Object.keys(divs[j]).find(function (x) { return x.indexOf("__reactFiber") === 0; });
                let f = k && divs[j][k];
                for (let n = 0; f && n < 5; n++, f = f.return) {
                    const pr = f.memoizedProps;
                    if (!pr || !(pr.onClick || pr.dialog || pr.steamURL || pr.route)) continue;
                    if (pr.name === name) return divs[j];
                    if (milKind && pr.millenniumInjected && !fallback) {
                        const isMain = pr.name === "Millennium";
                        if ((milKind === "settings" && isMain) || (milKind === "library" && !isMain)) {
                            fallback = divs[j];
                        }
                    }
                }
            }
        }
        return fallback;
    }
    function steamLogo() {
        const b = parts.steamBtn;
        if (!b || b.querySelector(".sd-vx-steamlogo")) return;
        const src = document.querySelector(".RootMenuButton svg");
        if (!src) return;
        const logo = src.cloneNode(true);
        logo.setAttribute("class", "sd-vx-steamlogo");
        logo.removeAttribute("width");
        logo.removeAttribute("height");
        logo.setAttribute("aria-hidden", "true");
        const old = b.querySelector(".sd-vx-ico");
        if (old) old.replaceWith(logo); else b.prepend(logo);
    }

    const SW_THEMES = [
        { name: "Deep Night", file: "DeepNight", sw: "linear-gradient(160deg, #140e1c 35%, #3b2a5c)", tr: "Derin Gece", short: TR ? "Gece" : "Night" },
        { name: "Oled", sw: "#000000", tr: "OLED", short: "OLED" },
        { name: "Dark", sw: "#1f1f1f", tr: "Koyu", short: TR ? "Koyu" : "Dark" },
        { name: "Light", sw: "#e9e9e9", tr: "Açık", short: TR ? "Açık" : "Light" },
    ];
    const SW_ACCENTS = [
        { name: "Lavender", tr: "Lavanta", sw: "#785589" }, { name: "Violet", tr: "Menekşe", sw: "#8555ef" }, { name: "Indigo", tr: "İndigo", sw: "#6163ee" },
        { name: "Blue", tr: "Mavi", sw: "#2a70e3" }, { name: "Steam Blue", file: "SteamBlue", tr: "Steam Mavisi", sw: "#1a9fff" }, { name: "Cyan", tr: "Camgöbeği", sw: "#06b6d4" },
        { name: "Teal", tr: "Deniz Yeşili", sw: "#14b8a6" }, { name: "Green", tr: "Yeşil", sw: "#22c55e" }, { name: "Gold", tr: "Altın", sw: "#eab308" },
        { name: "Orange", tr: "Turuncu", sw: "#f97316" }, { name: "Red", tr: "Kırmızı", sw: "#dd3135" }, { name: "Rose", tr: "Gül", sw: "#df274e" },
        { name: "Pink", tr: "Pembe", sw: "#d42f85" }, { name: "Windows", tr: "Windows", sw: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='4' width='18' height='12' rx='2'/%3E%3Cpath d='M9 20h6'/%3E%3C/svg%3E\") center / 52% no-repeat, var(--SystemAccentColor, #785589)" }, { name: "Custom", tr: "Özel" },
    ];
    const SW_AUTO = { name: "Theme Default", file: "ThemeDefault", tr: "Tema varsayılanı" };
    const SW_THEME = { cond: "Theme", dir: "themes/" };
    const SW_ACCENT = { cond: "Accent Color", dir: "config/accent/" };
    const SW_CUSTOM = "--accent-custom", SW_CUSTOM_DEF = "#785589";
    const SW_CSS = [
        ".sd-sw{min-width:252px;padding:10px 12px 6px;cursor:default;box-sizing:content-box}",
        ".sd-sw-head{display:flex;align-items:center;justify-content:space-between;height:20px;margin:0 2px 7px}",
        ".sd-sw-ttl{font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--bx-text-3,#999)}",
        ".sd-sw-cur{font-size:12px;font-weight:600;color:var(--bx-text,#fff)}",
        ".sd-sw-seg{display:flex;gap:3px;padding:3px;margin-bottom:12px;border-radius:9px;background:color-mix(in srgb,var(--bx-text,#fff) 4%,transparent);border:1px solid color-mix(in srgb,var(--bx-text,#fff) 9%,transparent)}",
        ".sd-sw-opt{flex:1 1 0;min-width:0;height:26px;display:flex;align-items:center;justify-content:center;gap:5px;border-radius:6px;border:1px solid transparent;font-size:12px;color:var(--bx-text-2,#ccc);cursor:pointer;white-space:nowrap;transition:background-color .12s,color .12s}",
        ".sd-sw-opt:hover{background:color-mix(in srgb,var(--bx-text,#fff) 7%,transparent);color:var(--bx-text,#fff)}",
        ".sd-sw-opt.is-on{background:color-mix(in srgb,var(--accent) 20%,transparent);border-color:color-mix(in srgb,var(--accent) 75%,transparent);color:var(--bx-text,#fff);font-weight:600}",
        ".sd-sw-opt i{flex:none;width:9px;height:9px;border-radius:50%;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--bx-text,#fff) 32%,transparent)}",
        ".sd-sw-name{font-size:12px;font-weight:600;color:var(--accent)}",
        ".sd-sw-btn{height:20px;line-height:18px;padding:0 7px;box-sizing:border-box;border-radius:5px;border:1px solid color-mix(in srgb,var(--bx-text,#fff) 16%,transparent);font-size:11px;color:var(--bx-text-2,#ccc);cursor:pointer;transition:background-color .12s,color .12s}",
        ".sd-sw-btn:hover{background:color-mix(in srgb,var(--bx-text,#fff) 7%,transparent);color:var(--bx-text,#fff)}",
        ".sd-sw-btn.is-on{border-color:color-mix(in srgb,var(--accent) 75%,transparent);background:color-mix(in srgb,var(--accent) 20%,transparent);color:var(--bx-text,#fff)}",
        ".sd-sw-grid{display:grid;grid-template-columns:repeat(8,1fr);row-gap:9px;justify-items:center;padding:2px 0 6px}",
        ".sd-sw-dot{width:24px;height:24px;border-radius:50%;box-sizing:border-box;cursor:pointer;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--bx-text,#fff) 14%,transparent);transition:transform .12s ease}",
        ".sd-sw-dot:hover{transform:scale(1.1)}",
        ".sd-sw-dot.is-on{box-shadow:0 0 0 2px var(--sd-sw-bg,#16131f),0 0 0 4px var(--bx-text,#fff)}",
        ".sd-sw-dot.is-custom{background:radial-gradient(circle,var(--sd-sw-c,#785589) 0 38%,transparent 41%),conic-gradient(#f43f5e,#eab308,#22c55e,#06b6d4,#6366f1,#ec4899,#f43f5e)}",
        ".sd-sw-pick{display:grid;gap:9px;padding:6px 0 6px}",
        ".sd-sw-pick[hidden]{display:none}",
        ".sd-sw-sv{position:relative;height:112px;border-radius:8px;cursor:crosshair;touch-action:none}",
        ".sd-sw-hue{position:relative;height:10px;border-radius:5px;cursor:pointer;touch-action:none;background:linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)}",
        ".sd-sw-sv b,.sd-sw-hue b{position:absolute;width:12px;height:12px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.45),0 1px 3px rgba(0,0,0,.5);transform:translate(-50%,-50%);pointer-events:none}",
        ".sd-sw-hue b{top:50%}",
        ".sd-sw-row{display:flex;align-items:center;gap:8px}",
        ".sd-sw-prev{flex:none;width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--bx-text,#fff) 18%,transparent)}",
        ".sd-sw-hex{flex:1;min-width:0;height:24px;box-sizing:border-box;padding:0 8px;border-radius:6px;border:1px solid color-mix(in srgb,var(--bx-text,#fff) 14%,transparent);background:color-mix(in srgb,var(--bx-text,#fff) 5%,transparent);color:var(--bx-text,#fff);font:inherit;font-size:12px;letter-spacing:.04em;outline:none}",
        ".sd-sw-hex:focus{border-color:var(--accent)}",
    ].join("");
    function swConf() {
        try {
            const c = O().PLUGIN_LIST.core;
            const n = c.activeTheme && c.activeTheme.native;
            if (n && c.conditionals && c.conditionals[n]) return { core: c, native: n, values: c.conditionals[n] };
        } catch (e) {}
        return null;
    }
    function swApi(name) { return O().MILLENNIUM_API.ffi("core", name); }
    function swDocs() {
        const out = [document];
        try {
            Array.from(O().g_PopupManager.GetPopups()).forEach(function (p) {
                let d = null;
                try { d = p.m_popup && p.m_popup.document; } catch (e) { d = null; }
                if (d && out.indexOf(d) < 0) out.push(d);
            });
        } catch (e) {}
        const own = window.__sdSettings && window.__sdSettings.doc;
        if (own) out.push(own);
        return out;
    }
    function swSwap(doc, native, kind, it) {
        if (kind === SW_THEME && it.name === "Light" && /Big.{1,2}Picture|Geniş Ekran Modu|televisiotila|Голям екран|Nagy Kép|الصورة الكبيرة|Gambar Besar|大屏幕模式/.test(doc.title)) return;
        const mark = "/" + native + "/" + kind.dir;
        const links = doc.querySelectorAll('link[rel="stylesheet"]');
        let old = null;
        for (let i = 0; i < links.length; i++) {
            const h = links[i].href || "";
            const at = h.indexOf(mark);
            if (at >= 0 && h.indexOf("/", at + mark.length) < 0 && !links[i].hasAttribute("data-sd-sw-old")) old = links[i];
        }
        if (!old) return;
        const url = old.href.slice(0, old.href.indexOf(mark) + mark.length) + (it.file || it.name) + ".css";
        if (old.href === url) return;
        const nl = old.cloneNode(false);
        nl.href = url;
        old.setAttribute("data-sd-sw-old", "");
        let gone = false;
        const drop = function () { if (gone) return; gone = true; old.remove(); };
        nl.addEventListener("load", drop);
        nl.addEventListener("error", drop);
        setTimeout(drop, 4000);
        old.after(nl);
    }
    function swSet(kind, it) {
        const c = swConf();
        if (!c || c.values[kind.cond] === it.name) return;
        swDocs().forEach(function (d) { try { swSwap(d, c.native, kind, it); } catch (e) {} });
        c.values[kind.cond] = it.name;
        try {
            swApi("Core_ChangeCondition")(c.native, it.name, kind.cond).then(function (r) {
                if (!r || !r.success) console.warn("[BAHADEX] colour not saved", kind.cond, it.name, r);
            }, function (e) { console.warn("[BAHADEX] colour not saved", e); });
        } catch (e) { console.warn("[BAHADEX] colour not saved", e); }
    }
    function swCustomNow() {
        let x = "";
        try { const m = /--accent-custom:\s*([^;]+);/.exec(String(O().PLUGIN_LIST.core.RootColors || "")); if (m) x = m[1].trim(); } catch (e) { x = ""; }
        return /^#[0-9a-f]{6}$/i.test(x) ? x : (getComputedStyle(document.documentElement).getPropertyValue(SW_CUSTOM).trim() || SW_CUSTOM_DEF);
    }
    function swCustomShow(hex) {
        if (!/^#[0-9a-f]{6}$/i.test(String(hex || ""))) return;
        swDocs().forEach(function (d) {
            const st = d.getElementById("RootColors");
            if (st && st.innerHTML.indexOf(SW_CUSTOM + ":") >= 0) st.innerHTML = st.innerHTML.replace(/--accent-custom:.*?;/g, SW_CUSTOM + ": " + hex + ";");
        });
    }
    let swSaveT = 0, swSaved = "";
    function swCustomSave(hex) {
        clearTimeout(swSaveT);
        swSaveT = setTimeout(function () {
            const c = swConf();
            if (!c || hex === swSaved) return;
            swSaved = hex;
            try {
                swApi("Core_ChangeColor")(c.native, SW_CUSTOM, hex, 5).then(function () {
                    return swApi("Core_GetRootColors")();
                }).then(function (rc) { if (typeof rc === "string" && rc) c.core.RootColors = rc; }, function (e) { console.warn("[BAHADEX] colour not saved", e); });
            } catch (e) { console.warn("[BAHADEX] colour not saved", e); }
        }, 300);
    }
    function swHsv(hex) {
        const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
        if (!m) return null;
        const n = parseInt(m[1], 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
        const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
        let h = 0;
        if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
        return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx];
    }
    function swHex(h, s, v) {
        const f = function (n) {
            const k = (n + h / 60) % 6;
            const x = v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
            return ("0" + Math.round(x * 255).toString(16)).slice(-2);
        };
        return "#" + f(5) + f(3) + f(1);
    }
    window.__sdSw = { now: swCustomNow, show: swCustomShow, save: swCustomSave, hsv: swHsv, hex: swHex, def: SW_CUSTOM_DEF };

    function swFill(box) {
        if (!box || box.childNodes.length || !swConf()) return;
        const d = box.ownerDocument, w = d.defaultView;
        const mk = function (tag, cls, text) { const e = d.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
        const nm = function (it) { return TR && it.tr ? it.tr : it.name; };
        const keep = function (node) { ["mousedown", "mouseup", "pointerdown", "click"].forEach(function (t) { node.addEventListener(t, function (e) { e.stopPropagation(); }); }); };
        const tap = function (node, fn) { node.addEventListener("click", function () { fn(); paint(); }); };
        const val = function (cond) { const c = swConf(); return c ? c.values[cond] : ""; };
        let open = false;
        box.className = "sd-sw";
        keep(box);
        const st = mk("style");
        st.textContent = SW_CSS;
        const thName = mk("span", "sd-sw-cur");
        const th = mk("div", "sd-sw-head");
        th.append(mk("span", "sd-sw-ttl", TR ? "Tema" : "Theme"), thName);
        const seg = mk("div", "sd-sw-seg");
        const opts = SW_THEMES.map(function (it) {
            const o = mk("div", "sd-sw-opt");
            const i = mk("i");
            i.style.background = it.sw;
            o.append(i, mk("span", "", it.short));
            o.title = nm(it);
            tap(o, function () { swSet(SW_THEME, it); });
            seg.append(o);
            return o;
        });
        const acName = mk("span", "sd-sw-name");
        const ah = mk("div", "sd-sw-head");
        ah.append(mk("span", "sd-sw-ttl", TR ? "Vurgu" : "Accent"), acName);
        const grid = mk("div", "sd-sw-grid");
        const dots = SW_ACCENTS.map(function (it) {
            const o = mk("div", "sd-sw-dot" + (it.sw ? "" : " is-custom"));
            o.title = nm(it);
            if (it.sw) o.style.background = it.sw;
            tap(o, function () {
                if (!it.sw && val(SW_ACCENT.cond) === it.name) { open = !open; return; }
                open = !it.sw;
                swSet(SW_ACCENT, it);
            });
            grid.append(o);
            return o;
        });
        const pick = mk("div", "sd-sw-pick");
        const sv = mk("div", "sd-sw-sv"), svB = mk("b");
        const hue = mk("div", "sd-sw-hue"), hueB = mk("b");
        sv.append(svB);
        hue.append(hueB);
        const prev = mk("i", "sd-sw-prev");
        const hex = mk("input", "sd-sw-hex");
        hex.spellcheck = false;
        hex.maxLength = 7;
        const reset = mk("span", "sd-sw-btn", TR ? "Sıfırla" : "Reset");
        const row = mk("div", "sd-sw-row");
        row.append(prev, hex, reset);
        pick.append(sv, hue, row);
        let hsv = swHsv(swCustomNow()) || [0, 0, 0], now = swCustomNow(), raf = 0;
        function draw() {
            sv.style.background = "linear-gradient(to top,#000,rgba(0,0,0,0)),linear-gradient(to right,#fff,hsl(" + Math.round(hsv[0]) + ",100%,50%))";
            svB.style.left = hsv[1] * 100 + "%";
            svB.style.top = (1 - hsv[2]) * 100 + "%";
            hueB.style.left = hsv[0] / 3.6 + "%";
            prev.style.background = now;
            dots[dots.length - 1].style.setProperty("--sd-sw-c", now);
            if (d.activeElement !== hex) hex.value = now.toUpperCase();
        }
        function put(x, save) {
            now = x;
            draw();
            if (!raf) raf = w.requestAnimationFrame(function () { raf = 0; swCustomShow(now); });
            if (save) swCustomSave(now);
        }
        function drag(node, fn) {
            node.addEventListener("pointerdown", function (e) {
                e.preventDefault();
                try { node.setPointerCapture(e.pointerId); } catch (x) {}
                const r = node.getBoundingClientRect();
                const at = function (ev) {
                    fn(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height)));
                    put(swHex(hsv[0], hsv[1], hsv[2]), false);
                };
                const up = function () {
                    node.removeEventListener("pointermove", at);
                    node.removeEventListener("pointerup", up);
                    node.removeEventListener("pointercancel", up);
                    swCustomSave(now);
                };
                at(e);
                node.addEventListener("pointermove", at);
                node.addEventListener("pointerup", up);
                node.addEventListener("pointercancel", up);
            });
        }
        drag(sv, function (x, y) { hsv[1] = x; hsv[2] = 1 - y; });
        drag(hue, function (x) { hsv[0] = Math.min(x * 360, 359.9); });
        ["keydown", "keyup", "keypress"].forEach(function (t) {
            hex.addEventListener(t, function (e) { e.stopPropagation(); if (t === "keydown" && e.key === "Enter") hex.blur(); });
        });
        hex.addEventListener("input", function () {
            const x = "#" + hex.value.replace(/[^0-9a-f]/gi, "").slice(0, 6);
            if (x.length !== 7) return;
            hsv = swHsv(x);
            put(x.toLowerCase(), true);
        });
        hex.addEventListener("blur", function () { hex.value = now.toUpperCase(); });
        tap(reset, function () { hsv = swHsv(SW_CUSTOM_DEF); put(SW_CUSTOM_DEF, true); });
        function paint() {
            const t = val(SW_THEME.cond), a = val(SW_ACCENT.cond);
            const ti = SW_THEMES.find(function (it) { return it.name === t; });
            thName.textContent = ti ? nm(ti) : t;
            opts.forEach(function (o, i) { o.classList.toggle("is-on", SW_THEMES[i].name === t); });
            const ai = a === SW_AUTO.name ? SW_AUTO : SW_ACCENTS.find(function (it) { return it.name === a; });
            acName.textContent = ai ? nm(ai) : a;
            dots.forEach(function (o, i) { o.classList.toggle("is-on", SW_ACCENTS[i].name === a); });
            pick.hidden = !(open && a === "Custom");
            fit();
        }
        let boxH = 0;
        function fit() {
            const h = box.getBoundingClientRect().height, dh = Math.round(h - boxH);
            const first = !boxH;
            boxH = h;
            if (first || !dh || w === window) return;
            try {
                const W = w.SteamClient.Window, k = w.devicePixelRatio || 1;
                W.GetWindowDimensions().then(function (m) {
                    W.ResizeTo(m.width, m.height + dh, k);
                    W.MoveTo(m.x, Math.max(screen.availTop || 0, m.y - dh), k);
                }, function () {});
            } catch (e) {}
        }
        box.append(st, th, seg, ah, grid, pick);
        draw();
        paint();
        for (let n = box.parentElement; n; n = n.parentElement) {
            const b = w.getComputedStyle(n).backgroundColor;
            if (b && b !== "transparent" && !/,\s*0\)$/.test(b)) { box.style.setProperty("--sd-sw-bg", b); break; }
        }
    }

    function toggleSteamPop() {
        if (skipOpen === "steam") { skipOpen = ""; hideNative("pop"); return; }
        if (pop) { const was = pop.classList.contains("is-up"); closePop(); if (was) return; }
        {
            const all = [];
            if (swConf()) all.push({ box: function (n) { if (n) swFill(n); } });
            STEAM_MENU.forEach(function (group) {
                const rows = steamRows(group);
                if (!rows.length) return;
                if (all.length) all.push({ sep: true });
                rows.forEach(function (r) { all.push({ label: r.label, run: r.run, icon: r.icon }); });
            });
            const sb = parts.steamBtn.getBoundingClientRect();
            const right = cssSide() === "right";
            const at = mini ? beside(null, sb.bottom)
                : (right ? { right: sb.right, bottom: sb.top - 4 } : { left: sb.left, bottom: sb.top - 4 });
            if (nativeMenu("pop", all, at, {}, "steam")) return;
        }
        pop = el("div", "sd-vx-pop is-up");
        pop.setAttribute("role", "menu");
        let first = true;
        if (swConf()) { const b = el("div"); swFill(b); pop.append(b); first = false; }
        STEAM_MENU.forEach(function (group) {
            const rows = steamRows(group);
            if (!rows.length) return;
            if (!first) pop.append(el("div", "sd-vx-pop-sep"));
            first = false;
            rows.forEach(function (r) {
                const row = el("div", "sd-vx-pop-item has-ico"), ic = el("span", "sd-vx-pop-ico");
                row.setAttribute("role", "menuitem");
                ic.innerHTML = subSvg(r.icon);
                row.append(ic, el("span", "", r.label));
                row.addEventListener("click", function () { closePop(); try { r.run(); } catch (e) {} });
                pop.append(row);
            });
        });
        placeSteamPop();
    }
    function steamRows(group) {
        return group.map(function (it) {
                if (it.run) return { icon: it.icon, label: it.label(), run: it.run };
                const name = function (t) { return it.label ? it.label() : String(t || "").replace(/\s*(\.\.\.|\u2026)\s*$/, ""); };
                const node = steamMenuEntry(it.menu, it.name, it.milKind);
                if (node) return { icon: it.icon, label: name(node.textContent.trim() || loc(it.name)), run: function () { node.click(); } };
                if (it.url) return { icon: it.icon, label: name(it.name[0] === "#" ? loc(it.name) : it.name), run: function () { steamURL(it.url); } };
                return null;
            }).filter(Boolean);
    }
    function placeSteamPop() {
        popOpener = document.activeElement || parts.steamBtn || null;
        const b = parts.steamBtn.getBoundingClientRect();
        pop.style.width = Math.round(Math.max(b.width, 290)) + "px";
        if (mini) {
            pop.style.bottom = Math.round(window.innerHeight - b.bottom) + "px";
            besideBar(pop, null, 290);
        } else {
            pop.style.bottom = Math.round(window.innerHeight - b.top + 4) + "px";
            if (cssSide() === "right") pop.style.right = Math.round(window.innerWidth - b.right) + "px";
            else pop.style.left = Math.round(b.left) + "px";
        }
        document.body.append(noMenu(pop));
        parts.steamBtn.classList.add("is-open");
    }

    function openActivity() {
        const t = tabs()[3];
        const a = t && t.items.find(function (i) { return i && i.name === "#Menu_Activity" && i.steamURL; });
        steamURL("steam://openurl/" + (a ? a.steamURL : "https://steamcommunity.com/my/home/"));
        later(refresh, 120);
    }
    function feedApi() { const f = window.__sdFeed; return f && typeof f.open === "function" ? f : null; }
    function openFeed(tab) {
        const f = feedApi();
        if (f) { try { f.open(tab ? { tab: tab } : { feed: true }); } catch (e) {} }
        else if (tab === "friends") { openActivity(); return; }
        later(refresh, 120);
    }
    function feedOpenTab() {
        const f = feedApi();
        try { return f && typeof f.isOpen === "function" && f.isOpen() ? (typeof f.tab === "function" ? f.tab() : "") || "all" : ""; } catch (e) { return ""; }
    }
    function feedBadge() {
        const f = feedApi();
        let n = 0;
        try { n = f && typeof f.badge === "function" ? Math.max(0, f.badge() | 0) : 0; } catch (e) { n = 0; }
        const p = parts.feed;
        if (!p) return;
        const txt = n > 99 ? "99+" : String(n);
        p.head.classList.toggle("is-unread", n > 0);
        if (n > 0 && p.n.textContent !== txt) p.n.textContent = txt;
        const tip = n > 0 ? T.feedUnread(txt) : "";
        setLabel(p.n, tip);
    }

    const W_KEY = "sd-vx-width", W_MIN = 200, W_MAX = 440;
    const MINI_KEY = "sd-vx-mini", SNAP = 150;
    let mini = false;
    try { mini = localStorage.getItem(MINI_KEY) === "1"; } catch (e) {}
    function applyMini(on, save) {
        const was = mini;
        mini = !!on;
        root.classList.toggle("sd-vx-mini", mini);
        if (save) { try { localStorage.setItem(MINI_KEY, mini ? "1" : "0"); } catch (e) {} }
        if (was !== mini) {
            closePop();
            closeFly();
            if (bar) miniTitles();
            try { window.dispatchEvent(new Event("resize")); } catch (e) {}
        }
    }
    function setWidth(w, save) {
        if (w) root.style.setProperty("--sd-vx-w", w + "px");
        else root.style.removeProperty("--sd-vx-w");
        if (save) { try { if (w) localStorage.setItem(W_KEY, String(w)); else localStorage.removeItem(W_KEY); } catch (e) {} }
    }
    function savedWidth() {
        let w = 0;
        try { w = parseInt(localStorage.getItem(W_KEY), 10) || 0; } catch (e) {}
        return w ? Math.max(W_MIN, Math.min(W_MAX, w)) : 0;
    }
    function bindResize(grip) {
        grip.addEventListener("pointerdown", function (e) {
            if (e.button !== 0) return;
            e.preventDefault();
            closePop();
            grip.setPointerCapture(e.pointerId);
            root.classList.add("sd-vx-resizing");
            const right = cssSide() === "right";
            let w = 0, moved = false;
            const move = function (ev) {
                moved = true;
                const raw = Math.round(right ? window.innerWidth - ev.clientX : ev.clientX);
                if (raw < SNAP) { applyMini(true, false); w = 0; return; }
                applyMini(false, false);
                w = Math.max(W_MIN, Math.min(W_MAX, raw));
                setWidth(w, false);
            };
            const up = function () {
                grip.removeEventListener("pointermove", move);
                grip.removeEventListener("pointerup", up);
                grip.removeEventListener("pointercancel", up);
                root.classList.remove("sd-vx-resizing");
                if (!moved) return;
                applyMini(mini, true);
                if (!mini && w) setWidth(w, true);
            };
            grip.addEventListener("pointermove", move);
            grip.addEventListener("pointerup", up);
            grip.addEventListener("pointercancel", up);
        });
        grip.addEventListener("dblclick", function () { applyMini(!mini, true); });
    }

    let bar = null;
    const open = new Set();
    let chosen = -1, clickT = 0;
    function choose(g, byPage) {
        chosen = g;
        if (!byPage) clickT = Date.now();
        open.clear();
        open.add(g);
    }
    /* The section follows the page, a moment later: the address bar still shows the previous page. */
    let pageG = -1, nextG = -1, nextT = 0;
    function followPage(g) {
        if (g < 0 || g === pageG) { nextG = -1; return; }
        const now = Date.now();
        if (g === chosen) { pageG = g; nextG = -1; return; }
        if (now - clickT < 4000) return;
        if (g !== nextG) { nextG = g; nextT = now; setTimeout(refresh, 750); return; }
        if (now - nextT < 700) return;
        pageG = g;
        nextG = -1;
        choose(g, true);
    }
    function sectionOf(w, ids) {
        const tab = /^\/library(\/|$)/.test(w.path) ? 1
            : !/^https?:/.test(w.url) ? -1
            : /^https?:\/\/store\.steampowered\.com(\/|$)/i.test(w.url) ? 0
            : /^https?:\/\/steamcommunity\.com(\/|$)/i.test(w.url) ? (/^steamcommunity\.com\/my(\/|$)/.test(normMy(w.url, ids)) ? 3 : 2)
            : -1;
        return tab < 0 ? -1 : SECTIONS.findIndex(function (S) { return S.tab === tab; });
    }
    const parts = {};

    function build() {
        bar = el("aside");
        bar.id = "sd-vx";

        const acc = el("div", "sd-vx-account");
        acc.setAttribute("role", "button");
        const av = img("");
        av.className = "sd-vx-avatar";
        const nm = el("div", "sd-vx-name");
        const strong = el("strong"), small = el("small");
        nm.append(strong, small);
        const bell = el("div", "sd-vx-bell");
        setLabel(bell, T.bell);
        bell.setAttribute("role", "button");
        const bellN = el("b", "sd-vx-bell-n");
        bell.append(icon("bell"), bellN);
        acc.append(av, nm);
        const me = el("div", "sd-vx-me");
        me.append(acc, bell);
        acc.addEventListener("click", function () {
            if (mini && bell.classList.contains("is-new")) { closePop(); openSteamNotifications(); }
            else togglePop();
        });
        bell.addEventListener("click", function () {
            closePop();
            openSteamNotifications();
        });
        me.addEventListener("contextmenu", function (e) {
            if (!mini) return;
            e.preventDefault();
            e.stopPropagation();
            togglePop();
        });
        parts.me = me; parts.acc = acc; parts.av = av; parts.name = strong; parts.status = small; parts.bell = bell; parts.bellN = bellN;

        const stats = el("div", "sd-vx-stats");
        const stat = function (key, label, fn) {
            const c = el("div", "sd-vx-stat");
            const n = el("b", "is-wait");
            c.append(n, el("span", "", label));
            if (fn) {
                c.setAttribute("role", "button");
                c.classList.add("is-link");
                c.addEventListener("click", fn);
            }
            stats.append(c);
            parts["n" + key] = n;
        };
        stat("Games", T.cGames, function () { navigate("/library/collection/type-games"); later(refresh, 120); });
        stat("Dlc", T.cDlc, null);
        stat("Wish", T.cWish, function () { steamURL("steam://openurl/https://store.steampowered.com/wishlist/"); });
        const stats2 = el("div", "sd-vx-stats sd-vx-stats-2");
        const stat2 = function (key, label) {
            const c = el("div", "sd-vx-stat");
            const n = el("b", "is-wait");
            c.append(n, el("span", "", label));
            stats2.append(c);
            parts["n" + key] = n;
        };
        stat2("Hours", T.cHours);
        stat2("Ach", T.cAch);
        parts.stats = stats; parts.stats2 = stats2;

        const nav = el("nav", "sd-vx-nav");
        let feedGrp = null;
        parts.groups = [];
        for (let g = 0; g < SECTIONS.length; g++) {
            const S = SECTIONS[g];
            const grp = el("div", "sd-vx-group");
            const head = el("div", "sd-vx-item");
            head.setAttribute("role", "button");
            const label = el("span", "", T.sections[g]);
            const tog = el("div", "sd-vx-toggle");
            tog.setAttribute("role", "button");
            tog.setAttribute("tabindex", "0");
            tog.setAttribute("aria-label", T.open);
            tog.append(icon("chevron"));
            let feedN = null;
            if (S.feed) {
                head.classList.add("sd-vx-feed");
                grp.classList.add("is-feed");
                feedN = el("b", "sd-vx-feed-n");
                head.append(icon(S.icon), label, feedN);
            } else head.append(icon(S.icon), label, tog);
            const sub = el("div", "sd-vx-sub");
            const inner = el("div");
            sub.append(inner);
            grp.append(head, sub);
            head.addEventListener("mouseenter", function () {
                if (!mini || S.feed) return;
                clearTimeout(flyT);
                flyT = setTimeout(function () { showFly(g); }, fly ? 0 : 90);
            });
            head.addEventListener("mouseleave", function () {
                if (!mini) return;
                clearTimeout(flyT);
                flyT = setTimeout(flyMaybeClose, 220);
            });
            if (!S.feed) {
                head.addEventListener("contextmenu", function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    openSectionMenu(g);
                });
            }
            head.addEventListener("click", function (e) {
                if (e.target.closest(".sd-vx-toggle")) {
                    if (open.has(g)) open.delete(g); else { open.clear(); open.add(g); }
                    parts.groups.forEach(function (p, i) { p.grp.classList.toggle("is-open", open.has(i)); });
                    return;
                }
                if (S.feed) openFeed("");
                else {
                    const t = tabs()[S.tab];
                    if (t && t.el.firstElementChild) t.el.firstElementChild.click();
                }
                choose(g);
                grp.classList.add("is-open");
                later(refresh, 120);
            });
            if (S.feed) feedGrp = grp; else nav.append(grp);
            parts.groups.push({ grp: grp, head: head, inner: inner, key: "" });
            if (S.feed) parts.feed = { head: head, n: feedN, g: g };
        }

        const rec = el("div", "sd-vx-recent");
        rec.append(el("b", "", T.recent));
        const recList = el("div");
        recList.style.display = "grid";
        recList.style.gap = "2px";
        rec.append(recList);
        parts.rec = rec; parts.recList = recList; parts.recKey = "";

        const bottom = el("div", "sd-vx-bottom");
        const fr = el("div", "sd-vx-item");
        fr.setAttribute("role", "button");
        const frBadge = el("b", "sd-vx-badge");
        /* A voice chat goes on when the friends list is closed: this says so, and whether the microphone is on. */
        const frVoice = el("i", "sd-vx-voice");
        fr.append(frVoice, icon("chat"), el("span", "", T.friends), frBadge);
        fr.classList.add("sd-vx-friends");
        parts.friends = fr; parts.friendsBadge = frBadge;
        fr.addEventListener("click", function () { if (!window.__sdFriendsPanel || !window.__sdFriendsPanel.toggle()) steamURL("steam://open/friends"); });
        fr.addEventListener("contextmenu", function (e) { e.preventDefault(); if (window.__sdFriendsPanel) steamURL("steam://open/friends"); });
        const dq = el("div", "sd-vx-dq");
        dq.hidden = true;
        const dl = el("div", "sd-vx-dl");
        dl.hidden = true;
        dl.setAttribute("role", "button");
        const dlName = el("strong"), dlPct = el("b"), dlInfo = el("span"), dlQueue = el("span");
        const dlHead = el("div", "sd-vx-dl-head");
        dlHead.append(el("i", "sd-vx-dl-dot"), dlName, dlPct);
        const dlFoot = el("div", "sd-vx-dl-foot");
        dlFoot.append(dlInfo, dlQueue);
        const ringN = el("span"), ringQ = el("sup");
        const ring = el("div", "sd-vx-dl-ring");
        const dlBar = el("div", "sd-vx-dl-bar");
        dlBar.append(el("i", "sd-vx-dl-cat"));
        ring.append(el("i"), ringN, ringQ, el("i", "sd-vx-dl-cat"));
        dl.append(dlHead, dlBar, dlFoot, ring);
        dl.addEventListener("click", function () { navigate("/library/downloads"); later(refresh, 120); });
        dl.addEventListener("contextmenu", function (e) {
            e.preventDefault();
            e.stopPropagation();
            const s = window.__sdDownload;
            if (s) downloadMenu(e, s.appid);
        });
        const wait = el("div", "sd-vx-item sd-vx-dlwait");
        wait.hidden = true;
        wait.setAttribute("role", "button");
        const waitN = el("em");
        wait.append(icon("download"), el("i", "sd-vx-dlwait-dot"), el("span", "", T.downloads), waitN);
        wait.addEventListener("click", function () { navigate("/library/downloads"); later(refresh, 120); });
        dq.append(dl, wait);
        const sm = el("div", "sd-vx-item sd-vx-steam");
        sm.setAttribute("role", "button");
        sm.append(icon("steammenu"), el("span", "", T.steam));
        sm.addEventListener("click", function () { toggleSteamPop(); });
        parts.steamBtn = sm;
        if (feedGrp) bottom.append(feedGrp);
        bottom.append(fr, sm);
        parts.dl = { sec: dq, box: dl, name: dlName, pct: dlPct, info: dlInfo, queue: dlQueue, ringN: ringN, ringQ: ringQ, wait: wait, waitN: waitN };

        const grip = el("div", "sd-vx-resize");
        setLabel(grip, T.resize);
        bindResize(grip);
        const gl = el("div", "sd-vx-item sd-vx-listtoggle");
        gl.setAttribute("role", "button");
        setLabel(gl, T.listTip);
        const glArrow = el("div", "sd-vx-toggle");
        glArrow.setAttribute("role", "button");
        glArrow.setAttribute("tabindex", "0");
        glArrow.setAttribute("aria-label", T.listTip);
        glArrow.append(icon("chevron"));
        gl.append(icon("list"), el("span", "", T.list), glArrow);
        gl.addEventListener("click", function () {
            const api = window.__sdLibList;
            if (!api) return;
            const willOpen = api.collapsed();
            api.set(!willOpen);
            if (willOpen && !/^\/library/.test(where().path)) navigate("/library/home");
            later(refresh, 60);
        });
        parts.listToggle = gl;

        const top = el("div", "sd-vx-item sd-vx-top");
        top.setAttribute("role", "button");
        setLabel(top, T.topTip);
        top.hidden = true;
        top.append(icon("up"), el("span", "", T.top));
        top.addEventListener("click", function () {
            const sc = topScroller;
            if (!sc || !sc.isConnected) return;
            if (sc.scrollTop > sc.clientHeight * 2) sc.scrollTo({ top: sc.clientHeight * 0.6, behavior: "instant" });
            requestAnimationFrame(function () { requestAnimationFrame(function () { sc.scrollTo({ top: 0, behavior: "smooth" }); }); });
        });
        parts.top = top;

        bar.append(me, stats, stats2, nav, rec, top, dq, gl, bottom, grip);
        enableKeyButtons(bar);
        showCounts();
        document.body.append(noMenu(bar));
    }

    function enableKeyButtons(container) {
        if (!container) return;
        container.querySelectorAll('[role="button"]').forEach(function (b) {
            if (!b.hasAttribute("tabindex")) b.setAttribute("tabindex", "0");
        });
        if (container.__sdKeyBtn) return;
        container.__sdKeyBtn = true;
        container.addEventListener("keydown", function (e) {
            if (e.key !== "Enter" && e.key !== " ") return;
            const t = e.target;
            if (!t || t.tagName === "INPUT" || t.tagName === "TEXTAREA") return;
            if (t.getAttribute && t.getAttribute("role") === "button") {
                e.preventDefault();
                t.click();
            }
        });
    }

    function fillGroup(g, items, w) {
        const p = parts.groups[g];
        const list = items.filter(function (i) { return i && i.visible !== false && i.name !== "#Menu_SmallMode" && i.name !== "#Menu_BigPictureMode"; });
        const key = list.map(function (i) { return i.name + "=" + (i.route || i.steamURL || ""); }).join("|");
        if (key !== p.key) {
            p.key = key;
            p.inner.textContent = "";
            p.links = [];
            let prevSep = true;
            list.forEach(function (i) {
                if (isSep(i)) {
                    if (!prevSep) p.inner.append(el("div", "sd-vx-sep"));
                    prevSep = true;
                    return;
                }
                prevSep = false;
                const a = el("div", "sd-vx-link");
                const ik = subIconKey(i);
                a.dataset.sdIcon = ik;
                const ico = el("span", "sd-vx-lico");
                ico.setAttribute("aria-hidden", "true");
                ico.innerHTML = subSvg(ik);
                a.append(ico, el("span", "sd-vx-llbl", loc(i.name)));
                a.setAttribute("role", "button");
                a.setAttribute("tabindex", "0");
                a.addEventListener("click", function () {
                    choose(g);
                    openItem(i);
                });
                p.inner.append(a);
                p.links.push({ a: a, item: i });
            });
            const last = p.inner.lastElementChild;
            if (last && last.classList.contains("sd-vx-sep")) last.remove();
        }
        return p.links || [];
    }

    function fillFeed(g) {
        const p = parts.groups[g];
        if (p.key !== "feed") { p.key = "feed"; p.inner.textContent = ""; p.links = []; }
        return p.links;
    }

    function updateAccount() {
        const p = persona();
        if (!p) return;
        const name = p.m_strPlayerName || "";
        if (parts.name.textContent !== name) parts.name.textContent = name;
        const av = p.avatar_url_medium || "";
        if (av && parts.av.getAttribute("src") !== av) parts.av.src = av;
        let state = "offline", text = T.offline;
        const s = p.m_ePersonaState;
        if (p.m_unGamePlayedAppID) {
            state = "ingame";
            let g = "";
            try { const o = O().appStore.GetAppOverviewByAppID(p.m_unGamePlayedAppID); g = o ? o.display_name : ""; } catch (e) {}
            text = T.playing + (g || p.m_strGameExtraInfo || "");
        } else if (s === 1 || s === 5 || s === 6) { state = "online"; text = T.online; }
        else if (s === 2) { state = "away"; text = T.busy; }
        else if (s === 3 || s === 4) { state = "away"; text = T.away; }
        else if (s === 7) { state = "invisible"; text = T.invisible; }
        if (parts.acc.getAttribute("data-state") !== state) parts.acc.setAttribute("data-state", state);
        if (parts.status.textContent !== text) parts.status.textContent = text;
        const now = Date.now();
        if (!watchNotes() || notesBell !== parts.bell || now - notesAt > 10000) updateNotes();
    }

    const CHAT_TYPES = [8, 9];
    const TOAST_TYPES = [3, 4];
    const NOTE_KINDS = TR ? {
        wishlist: "İstek listesi", major_sale: "Büyük indirim", gifts: "Hediye", pending_gifts: "Bekleyen hediye",
        comments: "Yorum", invites: "Davet", pending_invites: "Arkadaşlık isteği", trade_offers: "Takas teklifi",
        inventory_items: "Envanter öğesi", async_game_updates: "Oyun sırası", moderator_messages: "Moderatör mesajı",
        help_request_replies: "Destek yanıtı", general: "Genel", playtest_invites: "Oyun testi daveti",
        requested_game_added: "İstenen oyun eklendi", family_invites: "Aile daveti", pending_family_invites: "Bekleyen aile daveti",
        family_purchase_requests: "Aile satın alma isteği", family_purchase_request_responses: "Satın alma isteği yanıtı",
        parental_feature_requests: "Ebeveyn izni isteği", parental_feature_access_responses: "Ebeveyn izni yanıtı",
        parental_playtime_requests: "Oyun süresi isteği", parental_playtime_responses: "Oyun süresi yanıtı",
    } : {
        wishlist: "Wishlist", major_sale: "Major sale", gifts: "Gifts", pending_gifts: "Pending gifts",
        comments: "Comments", invites: "Invites", pending_invites: "Friend requests", trade_offers: "Trade offers",
        inventory_items: "Inventory items", async_game_updates: "Game turns", moderator_messages: "Moderator messages",
        help_request_replies: "Support replies", general: "General", playtest_invites: "Playtest invites",
        requested_game_added: "Requested games added", family_invites: "Family invites", pending_family_invites: "Pending family invites",
        family_purchase_requests: "Family purchase requests", family_purchase_request_responses: "Purchase request replies",
        parental_feature_requests: "Parental requests", parental_feature_access_responses: "Parental replies",
        parental_playtime_requests: "Playtime requests", parental_playtime_responses: "Playtime replies",
    };
    function isNoteStore(v) {
        return !!v && typeof v === "object" && "m_nUnviewed" in v && "m_rgNotificationRollups" in v;
    }
    let snStore = null, snTryAt = 0;
    function steamNotes() {
        if (snStore) return snStore;
        const now = Date.now();
        if (now < snTryAt) return null;
        snTryAt = now + 60000;
        try { if (isNoteStore(O().NotificationStore)) return (snStore = O().NotificationStore); } catch (e) {}
        const r = steamReq();
        if (!r) return null;
        try { const m = r(7474); if (m && isNoteStore(m.$Z)) return (snStore = m.$Z); } catch (e) {}
        const ids = r.m ? Object.keys(r.m) : [];
        for (let k = 0; k < ids.length; k++) {
            let src = "";
            try { src = Function.prototype.toString.call(r.m[ids[k]]); } catch (e) { continue; }
            if (src.indexOf("m_rgNotificationRollups") < 0 || src.indexOf("m_nUnviewed") < 0) continue;
            let ex = null;
            try { ex = r(ids[k]); } catch (e) { ex = null; }
            if (!ex || typeof ex !== "object") continue;
            for (const key in ex) {
                let v; try { v = ex[key]; } catch (e) { continue; }
                if (isNoteStore(v)) return (snStore = v);
            }
        }
        return null;
    }
    function noteState() {
        const sn = steamNotes();
        if (sn && sn.m_bLoaded !== false) {
            const unviewed = Number(sn.m_nUnviewed) || 0;
            let fresh = 0;
            const rolls = sn.m_rgNotificationRollups || [];
            if (unviewed > 0) {
                for (let i = 0; i < rolls.length; i++) {
                    const it = rolls[i] && rolls[i].item;
                    if (it && !it.hidden && !it.viewed) fresh++;
                }
                fresh = Math.min(fresh || unviewed, unviewed);
            }
            const sum = sn.m_summary || {};
            const kinds = [];
            Object.keys(NOTE_KINDS).forEach(function (k) {
                const n = Number(sum[k]) || 0;
                if (n > 0) kinds.push(NOTE_KINDS[k] + " " + n);
            });
            return { fresh: fresh, kinds: kinds };
        }
        let fresh = 0;
        try {
            const ns = O().NotificationStore;
            if (ns && ns.m_nUnviewedNotifications > 0) {
                (ns.m_rgNotificationTray || []).forEach(function (g) {
                    const n = g && g.notifications && g.notifications[0];
                    if (n && n.bNewIndicator !== false && CHAT_TYPES.indexOf(n.eType) < 0 && TOAST_TYPES.indexOf(n.eType) < 0) fresh++;
                });
            }
        } catch (e) {}
        return { fresh: fresh, kinds: [] };
    }
    function updateBell() {
        const b = parts.bell;
        if (!b) return;
        let st = { fresh: 0, kinds: [] };
        try { st = noteState(); } catch (e) {}
        b.classList.toggle("is-new", st.fresh > 0);
        if (parts.me) parts.me.classList.toggle("has-new", st.fresh > 0);
        const n = st.fresh > 99 ? "99+" : st.fresh > 0 ? String(st.fresh) : "";
        if (parts.bellN && parts.bellN.textContent !== n) parts.bellN.textContent = n;
        const tip = T.bell + (st.fresh > 0 ? " — " + T.newNotes(st.fresh) : "") +
            (st.kinds.length ? " · " + T.unreadNotes + st.kinds.join(", ") : "");
        bellTip = tip;
        updateAccTitle();
    }
    let notesAt = 0, notesBell = null;
    function updateNotes() {
        notesAt = Date.now();
        notesBell = parts.bell || null;
        updateBell();
        updateChat();
    }
    let mobxReaction;
    function findReaction() {
        if (mobxReaction !== undefined) return mobxReaction;
        mobxReaction = null;
        const r = steamReq();
        if (!r || !r.m) return null;
        const ids = Object.keys(r.m);
        for (let k = 0; k < ids.length; k++) {
            let src = "";
            try { src = Function.prototype.toString.call(r.m[ids[k]]); } catch (e) { continue; }
            if (src.indexOf("[MobX]") < 0 || src.indexOf("fireImmediately") < 0) continue;
            let ex = null;
            try { ex = r(ids[k]); } catch (e) { ex = null; }
            if (!ex || typeof ex !== "object") continue;
            for (const key in ex) {
                let v; try { v = ex[key]; } catch (e) { continue; }
                if (typeof v !== "function" || v.length !== 3) continue;
                let fs = "";
                try { fs = Function.prototype.toString.call(v); } catch (e) { continue; }
                if (fs.indexOf("fireImmediately") >= 0 && fs.indexOf('"Reaction"') >= 0 && fs.indexOf("this.name_") < 0) return (mobxReaction = v);
            }
        }
        return null;
    }
    let notesWatch = null, notesWatchTried = false;
    function watchNotes() {
        if (notesWatch) return true;
        if (notesWatchTried && !snStore) return false;
        notesWatchTried = true;
        const reaction = findReaction();
        if (!reaction || !steamNotes()) return false;
        try {
            notesWatch = reaction(function () {
                const st = noteState();
                return st.fresh + "|" + st.kinds.join(",") + "|" + unreadChats() + "|" + voiceState();
            }, function () {
                try { updateNotes(); } catch (e) {}
            }, { fireImmediately: true });
        } catch (e) { notesWatch = null; return false; }
        window.addEventListener("unload", function () {
            try { if (notesWatch) notesWatch(); } catch (e) {}
            notesWatch = null;
        });
        return true;
    }
    function unreadChats() {
        try {
            const cs = O().g_FriendsUIApp.ChatStore;
            let n = 0;
            let friends = [];
            try { n += Number(cs.m_FriendChatStore.GetUnreadFriendMessageCount()) || 0; } catch (e) {}
            try { friends = cs.m_FriendChatStore.GetFriendsWithUnreadMessages(null) || []; } catch (e) {}
            try {
                n += (cs.GetChatsWithUnreadPriorityMessages() || []).filter(function (c) { return friends.indexOf(c) < 0; }).length;
            } catch (e) {}
            return n;
        } catch (e) { return 0; }
    }
    function voiceState() {
        try {
            const v = O().g_FriendsUIApp.VoiceStore;
            return !v.IsAnyVoiceActive() ? "" : v.IsMicMuted() || v.BNoMicAvailableForSession() ? "muted" : "on";
        } catch (e) { return ""; }
    }
    function updateChat() {
        const fr = parts.friends;
        if (!fr) return;
        const n = unreadChats();
        fr.classList.toggle("is-unread", n > 0);
        const t = n > 99 ? "99+" : n > 0 ? String(n) : "";
        if (parts.friendsBadge.textContent !== t) parts.friendsBadge.textContent = t;
        const v = voiceState();
        fr.classList.toggle("is-voice", !!v);
        fr.classList.toggle("is-muted", v === "muted");
        const tip = [v ? (v === "muted" ? T.inVoiceMuted : T.inVoice) : "", n > 0 ? T.unreadMsgs(n) : ""].filter(Boolean).join(" · ");
        setLabel(fr, tip || (mini ? T.friends : ""));
    }
    const NOTES_GAP = 8;
    let notesW = 300;
    function findNotesPopup() {
        try {
            return Array.from(O().g_PopupManager.GetPopups()).find(function (p) {
                return p.m_strTitle === "Notifications Menu" || /^Notifications/.test(p.m_strTitle || "");
            }) || null;
        } catch (e) { return null; }
    }
    function openSteamNotifications() {
        const wrap = document.querySelector("._3mGEzzp18imtSzGPkduedi");
        const btn = wrap && wrap.querySelector(BELL);
        const target = btn && btn.parentElement;
        if (!target || !parts.bell) { steamURL("steam://openurl/https://steamcommunity.com/my/notifications"); return; }
        const bar = document.getElementById("sd-vx");
        const b = bar ? bar.getBoundingClientRect() : { left: 0, right: 0 };
        const r = parts.bell.getBoundingClientRect();
        const right = cssSide() === "right" ? b.left - NOTES_GAP : b.right + NOTES_GAP + notesW;
        root.style.setProperty("--sd-vx-bell-x", Math.round(right - 1) + "px");
        root.style.setProperty("--sd-vx-bell-y", Math.round(r.top - 1) + "px");
        root.style.setProperty("--sd-vx-bell-w", "1px");
        root.style.setProperty("--sd-vx-bell-h", "1px");
        root.classList.add("sd-vx-bell-open");
        requestAnimationFrame(function () {
            try { target.click(); } catch (e) {}
            placeNotifications();
            later(refresh, 400);
        });
    }
    function placeNotifications() {
        const sc = window.SteamClient && SteamClient.Window;
        if (!sc || !parts.bell) return;
        const bar = document.getElementById("sd-vx");
        const end = Date.now() + 900;
        let pop = null, pw = null;
        function wait() {
            pop = findNotesPopup();
            pw = pop && pop.m_popup;
            if (pw && pw.SteamClient) { step(); return; }
            if (Date.now() < end) setTimeout(wait, 16);
            else root.classList.remove("sd-vx-bell-open");
        }
        function step() {
            Promise.all([sc.GetWindowDimensions(), pw.SteamClient.Window.GetWindowDimensions()]).then(function (d) {
                const me = d[0], it = d[1];
                if (!me || !it) return;
                const k = window.devicePixelRatio || 1;
                const b = bar ? bar.getBoundingClientRect() : { left: 0, right: 0 };
                const bell = parts.bell.getBoundingClientRect();
                const gap = 8;
                const w = it.width, h = it.height;
                if (w > 50) notesW = w;
                let x = root.getAttribute("data-sd-vx-side") === "right"
                    ? me.x + b.left - gap - w
                    : me.x + b.right + gap;
                let y = me.y + bell.top;
                const sw = screen.availWidth, sh = screen.availHeight;
                const sl = screen.availLeft || 0, st = screen.availTop || 0;
                x = Math.max(sl, Math.min(x, sl + sw - w));
                y = Math.max(st, Math.min(y, st + sh - h));
                if (w <= 50) return;
                if (Math.abs(me.x + it.x - x) > 1 || Math.abs(me.y + it.y - y) > 1) {
                    pw.SteamClient.Window.MoveTo(Math.round(x), Math.round(y), k);
                }
            }).catch(function () {}).then(function () {
                if (Date.now() < end) setTimeout(step, 60);
                else root.classList.remove("sd-vx-bell-open");
            });
        }
        wait();
    }

    let recentAt = 0;
    function updateRecent(w) {
        const on = recentOn();
        if (parts.rec.hidden === on) parts.rec.hidden = !on;
        if (!on) {
            if (parts.recKey) { parts.recKey = ""; parts.recList.textContent = ""; }
            return;
        }
        const now = Date.now();
        if (now - recentAt > 5000 || !parts.recList.firstChild) {
            recentAt = now;
            const list = recent();
            const key = list.map(function (a) { return a.appid; }).join(",");
            if (key !== parts.recKey) {
                parts.recKey = key;
                parts.recList.textContent = "";
                list.forEach(function (a) {
                    const row = el("div", "sd-vx-game");
                    row.setAttribute("role", "button");
                    row.setAttribute("tabindex", "0");
                    row.dataset.appid = a.appid;
                    row.append(img(capsule(a), iconOf(a)), el("span", "", a.display_name));
                    row.addEventListener("click", function () { navigate("/library/app/" + a.appid); later(refresh, 120); });
                    row.addEventListener("contextmenu", function (e) { gameMenu(e, a.appid); });
                    parts.recList.append(row);
                });
            }
        }
        const m = /^\/library\/app\/(\d+)/.exec(w.path);
        Array.prototype.forEach.call(parts.recList.children, function (r) {
            r.classList.toggle("is-active", !!m && r.dataset.appid === m[1]);
        });
    }

    function fmtBytes(b) {
        if (!(b > 0)) return "";
        const u = ["B", "KB", "MB", "GB", "TB"];
        let i = 0;
        while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
        return b.toLocaleString(TR ? "tr-TR" : "en-US", { maximumFractionDigits: i >= 3 ? 1 : 0 }) + " " + u[i];
    }
    function fmtEta(sec) {
        if (!(sec > 0)) return "";
        if (sec < 60) return Math.ceil(sec) + " " + T.sec;
        if (sec < 3600) return Math.ceil(sec / 60) + " " + T.min;
        const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60);
        return h + " " + T.hr + (m ? " " + m + " " + T.min : "");
    }
    function putText(node, text) { if (node.textContent !== text) node.textContent = text; }
    function updateDownload() {
        const s = window.__sdDownload, w = window.__sdDownloadPending;
        const d = parts.dl;
        const waitN = !s && w && w.n > 0 ? w.n : 0;
        const show = !!s || waitN > 0;
        if (d.sec.hidden === show) d.sec.hidden = !show;
        if (d.box.hidden === !!s) d.box.hidden = !s;
        if (d.wait.hidden === waitN > 0) d.wait.hidden = !(waitN > 0);
        if (waitN) {
            putText(d.waitN, waitN + " " + T.waiting);
            setLabel(d.wait, T.downloads + " — " + waitN + " " + T.waiting + ": " + w.names.join(", "));
        }
        if (!s) return;
        if (d.box.classList.contains("is-paused") !== !!s.paused) d.box.classList.toggle("is-paused", !!s.paused);
        putText(d.name, s.name);
        const pctN = Math.floor(s.pct);
        putText(d.pct, TR ? "%" + pctN : pctN + "%");
        putText(d.ringN, String(pctN));
        const speed = !s.paused && s.speed > 0 ? fmtBytes(s.speed) + (TR ? "/sn" : "/s") : "";
        putText(d.info, s.paused ? T.paused : [speed, fmtEta(s.eta)].filter(Boolean).join(" · ") || T.dl);
        putText(d.queue, s.queued > 0 ? "+" + s.queued + " " + T.queued : "");
        putText(d.ringQ, s.queued > 0 ? "+" + s.queued : "");
        const v = s.pct.toFixed(1) + "%";
        if (d.box.style.getPropertyValue("--sd-vx-pct") !== v) {
            d.box.style.setProperty("--sd-vx-pct", v);
            d.box.style.setProperty("--sd-vx-turn", (s.pct / 100).toFixed(3) + "turn");
        }
        setLabel(d.box, s.name + " — " + (TR ? "%" + pctN : pctN + "%") + " · " + d.info.textContent + (s.queued > 0 ? " · " + d.queue.textContent : "") + (s.total ? "  ·  " + fmtBytes(s.done) + " / " + fmtBytes(s.total) : ""));
    }

    function dlStore() { try { return O().downloadsStore || null; } catch (e) { return null; } }
    function clientId() {
        const st = dlStore();
        let c;
        try { c = st && st.CurrentViewingRemoteClientID; } catch (e) { c = undefined; }
        return c === undefined || c === null ? "0" : c;
    }
    function downloads() {
        const c = [O(), window];
        for (let i = 0; i < c.length; i++) {
            try { if (c[i].SteamClient && c[i].SteamClient.Downloads) return c[i].SteamClient.Downloads; } catch (e) {}
        }
        return null;
    }
    function togglePause() {
        const D = downloads();
        const s = window.__sdDownload;
        if (!D || !s) return;
        try { D.EnableAllDownloads(!!s.paused, clientId()); } catch (e) {}
        later(function () { document.dispatchEvent(new CustomEvent("sd-download")); }, 300);
    }

    let req = null;
    function steamReq() {
        if (req) return req;
        const c = [O(), window];
        for (let i = 0; i < c.length && !req; i++) {
            let chunk = null;
            try { chunk = c[i].webpackChunksteamui; } catch (e) { chunk = null; }
            if (!chunk || typeof chunk.push !== "function") continue;
            try { chunk.push([[Symbol("sdVertex")], {}, function (r) { req = r; }]); } catch (e) { req = null; }
        }
        return req;
    }
    let acctActs = null;
    function accountActions() {
        if (acctActs) return acctActs;
        acctActs = { change: null, signout: null };
        const r = steamReq();
        if (!r || !r.m) return acctActs;
        const ids = Object.keys(r.m);
        for (let k = 0; k < ids.length; k++) {
            let src = "";
            try { src = Function.prototype.toString.call(r.m[ids[k]]); } catch (e) { continue; }
            if (src.indexOf('"#Menu_SignOut"') < 0) continue;
            const pick = function (tok) {
                const m = src.match(new RegExp('name:"' + tok + '",onClick:\\(\\)=>\\(0,([\\w$]+)\\.([\\w$]+)\\)\\(\\)'));
                if (!m) return null;
                const v = src.match(new RegExp("[,;{ ]" + m[1].replace(/\$/g, "\\$") + "=[\\w$]+\\((\\d+)\\)"));
                if (!v) return null;
                let fn = null;
                try { fn = r(Number(v[1]))[m[2]]; } catch (e) { fn = null; }
                return typeof fn === "function" ? fn : null;
            };
            acctActs.change = pick("#Menu_ChangeAccount");
            acctActs.signout = pick("#Menu_SignOut");
            if (acctActs.change || acctActs.signout) break;
        }
        return acctActs;
    }

    let vxModCache = null, vxModFailAt = 0;
    function vxMods() {
        if (vxModCache) return vxModCache;
        if (vxModFailAt && Date.now() - vxModFailAt < 30000) return null;
        const r = steamReq();
        if (!r) {
            try {
                const p = typeof window.sdGetAppMenu === "function" ? window.sdGetAppMenu() : null;
                const rt = O().__sdJsxRT || O().SP_JSX_FACTORY || window.__sdJsxRT;
                const items = p && p.items && p.items.tz && p.items.kt && p.items.K5 ? p.items : null;
                if (p && p.Menu && typeof p.show === "function" && rt && rt.jsx) {
                    vxModCache = {
                        rt: rt,
                        menu: { lX: p.show },
                        items: items,
                        game: { uU: p.Menu, zq: p.options },
                        css: {},
                        icons: {},
                        src: { NwL: p.launchSource || 600, QO1: 100 },
                    };
                    return vxModCache;
                }
            } catch (e) {}
            return null;
        }
        let rt = null, menu = null, items = null, game = null, css = null, icons = null, src = null;
        try { rt = r(62540); } catch (e) { rt = null; }
        if (!rt || !rt.jsx) rt = O().__sdJsxRT || window.__sdJsxRT;
        try { menu = r(377); } catch (e) { menu = null; }
        try { items = r(12711); } catch (e) { items = null; }
        try { game = r(43394); } catch (e) { game = null; }
        try { css = r(66830); } catch (e) { css = null; }
        try { icons = r(69385); } catch (e) { icons = null; }
        try { src = r(94601); } catch (e) { src = null; }

        if ((!rt || !rt.jsx || !menu || typeof menu.lX !== "function" || !items || !items.kt || !game || !game.uU) && r.m) {
            const ids = Object.keys(r.m);
            for (let k = 0; k < ids.length; k++) {
                let s = "";
                try { s = Function.prototype.toString.call(r.m[ids[k]]); } catch (e) { continue; }
                if ((!rt || !rt.jsx) && s.indexOf("jsx:") >= 0 && s.indexOf("jsxs:") >= 0) {
                    try { const ex = r(ids[k]); if (ex && ex.jsx) rt = ex; } catch (e) {}
                }
                if ((!menu || typeof menu.lX !== "function") && s.indexOf("bForcePopup") >= 0 && s.indexOf("bDisableMouseOverlay") >= 0) {
                    try {
                        const ex = r(ids[k]);
                        for (const key in ex) if (typeof ex[key] === "function" && Function.prototype.toString.call(ex[key]).indexOf("ShowContextMenu") >= 0) { menu = { lX: ex[key] }; break; }
                    } catch (e) {}
                }
                if ((!items || !items.kt) && s.indexOf("ContextMenuSeparator") >= 0 && s.indexOf("bInteractable") >= 0) {
                    try {
                        const ex = r(ids[k]);
                        if (ex && ex.tz && ex.kt && ex.K5) items = ex;
                    } catch (e) {}
                }
                if ((!game || !game.uU) && s.indexOf("bInGamepadUI") >= 0 && s.indexOf("additionalActions") >= 0) {
                    try {
                        const ex = r(ids[k]);
                        if (ex && ex.uU) game = ex;
                    } catch (e) {}
                }
            }
        }
        css = css && css.default ? css.default : css || {};
        icons = icons || {};
        src = src || {};
        if (rt && rt.jsx && menu && typeof menu.lX === "function") {
            vxModCache = { rt: rt, menu: menu, items: items, game: game, css: css, icons: icons, src: src };
            return vxModCache;
        }
        vxModFailAt = Date.now();
        return null;
    }

    function downloadMenu(ev, appid) {
        try {
            const m = vxMods();
            if (!m || !m.rt || !m.menu || !m.game || !m.items) throw new Error("modules");
            const jsx = m.rt.jsx, menu = m.menu, game = m.game, items = m.items, icons = m.icons, src = m.src, css = m.css;
            const ov = O().appStore.GetAppOverviewByAppID(appid);
            const st = dlStore();
            let item = null;
            try { item = (st.m_DownloadItems.get(clientId()) || st.m_DownloadItems.get("0") || []).find(function (i) { return i.appid === appid; }); } catch (e) { item = null; }
            const D = downloads();
            const acts = [];
            const cls = function () { return Array.prototype.filter.call(arguments, Boolean).join(" "); };
            const check = function (on) { return icons.Checkmark ? jsx(icons.Checkmark, { className: cls(css.LaunchOnCompletion, on && css.Active) }) : null; };
            if (item && item.queue_index === 0) {
                acts.push(jsx(items.kt, {
                    className: css.ContextMenuItem,
                    onSelected: function () { D.SetLaunchOnUpdateComplete(item.launch_on_completion ? 0 : appid); },
                    children: [check(item.launch_on_completion), loc("#Downloads_LaunchWhenComplete")],
                }, "launch-on-complete"));
                let ovw = null;
                try { ovw = st.CurrentViewingDownloadOverview || st.m_DownloadOverview.get(clientId()); } catch (e) { ovw = null; }
                if (ovw && ovw.throttling_suspended !== undefined) {
                    acts.push(jsx(items.kt, {
                        className: css.ContextMenuItem,
                        onSelected: function () { D.SuspendDownloadThrottling(!ovw.throttling_suspended, clientId()); },
                        children: [check(ovw.throttling_suspended), loc("#Downloads_OverrideDownloadThrottle")],
                    }, "suspend-throttle"));
                }
            }
            acts.push(jsx(items.kt, {
                className: css.ContextMenuItem,
                onSelected: function () { navigate("/library/app/" + appid); },
                children: loc("#Generic_ViewInLibrary"),
            }, "view-in-library"));
            acts.push(jsx(items.K5, {}, "download-list-separator"));
            const content = jsx(game.uU, {
                overview: ov, client: clientId(), launchSource: src.QO1, bInGamepadUI: false,
                additionalActions: acts, ownerWindow: window,
            });
            menu.lX(content, ev, game.zq ? game.zq() : undefined);
        } catch (e) {
            ownDownloadMenu(ev, appid);
        }
    }
    function gameMenu(ev, appid) {
        ev.preventDefault();
        ev.stopPropagation();
        try {
            const m = vxMods();
            if (!m || !m.rt || !m.menu || !m.game) return;
            const ov = O().appStore.GetAppOverviewByAppID(Number(appid));
            if (!ov) return;
            m.menu.lX(m.rt.jsx(m.game.uU, {
                overview: ov, client: "mostavailable", launchSource: m.src.NwL !== undefined ? m.src.NwL : 600,
                bInGamepadUI: false, ownerWindow: window,
            }), ev);
        } catch (e) {}
    }

    function ownDownloadMenu(ev, appid) {
        closePop();
        const s = window.__sdDownload;
        pop = el("div", "sd-vx-pop");
        pop.setAttribute("role", "menu");
        const add = function (label, fn) {
            const it = el("div", "sd-vx-pop-item");
            it.append(el("i", "sd-vx-check"), el("span", "", label));
            it.addEventListener("click", function () { closePop(); fn(); });
            pop.append(it);
        };
        add(loc(s && s.paused ? "#Downloads_Resume_Tooltip" : "#Downloads_Pause_Tooltip"), togglePause);
        add(loc("#Generic_ViewInLibrary"), function () { navigate("/library/app/" + appid); });
        add(loc("#Menu_Downloads"), function () { navigate("/library/downloads"); });
        pop.style.left = Math.round(ev.clientX) + "px";
        pop.style.top = "0px";
        pop.style.minWidth = "180px";
        document.body.append(noMenu(pop));
        const h = pop.offsetHeight;
        pop.style.top = Math.round(Math.max(8, ev.clientY - h)) + "px";
    }

    const COUNT_KEY = "sd-vx-counts-v1", TYPE_KEY = "sd-vx-apptypes-v1";
    try {
        const drop = [];
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && (k === "sd-col-pad" || k === "sd-menu-labels" || k.indexOf("sd-bp-items-v1-") === 0 || k.indexOf("sd-bp-tags-v1-") === 0 ||
                k === "sd-diag-measure" || k === "sd-try-rate-v1" || k === "sd-bp-trailer-sound" || k === "sd-nw-size" ||
                k === "sd-dlbar-mini" || k === "sd-dlc-sort")) drop.push(k);
        }
        drop.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
    const COUNT_TTL = 30 * 60 * 1000;
    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, removeItem: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
    function lsGet(k) { try { return JSON.parse(CS().getItem(k) || "null"); } catch (e) { return null; } }
    function lsSet(k, v) { try { CS().setItem(k, JSON.stringify(v)); } catch (e) {} }
    function currentSteamId() {
        try {
            const p = persona();
            if (p && p.m_steamid && p.m_steamid.ConvertTo64BitString) return p.m_steamid.ConvertTo64BitString();
            const u = O().App && O().App.m_CurrentUser;
            if (u && u.strSteamID) return String(u.strSteamID);
            const f = O().g_FriendsUIApp && O().g_FriendsUIApp.FriendStore && O().g_FriendsUIApp.FriendStore.self;
            if (f && f.steamid) return String(f.steamid);
        } catch (e) {}
        return "";
    }
    const counts = Object.assign({ sid: "", games: null, dlc: null, wish: null, hours: null, ach: null, t: 0 }, lsGet(COUNT_KEY) || {});
    function checkCountAccount() {
        const sid = currentSteamId();
        if (!sid) return;
        if (counts.sid && counts.sid !== sid) {
            counts.sid = sid;
            counts.games = counts.dlc = counts.wish = counts.hours = counts.ach = null;
            counts.t = 0;
            gamesAt = 0;
            lsSet(COUNT_KEY, counts);
            showCounts();
        } else if (!counts.sid) {
            counts.sid = sid;
        }
    }
    function statsMode() {
        const v = sdVar("--sd-vx-stats");
        return v === "off" || v === "compact" ? v : "full";
    }
    function applyStatsMode() {
        if (!parts.stats) return "full";
        const m = statsMode();
        if (parts.stats.hidden !== (m === "off")) parts.stats.hidden = m === "off";
        if (parts.stats2.hidden !== (m !== "full")) parts.stats2.hidden = m !== "full";
        return m;
    }
    function fmtN(n) { return n === null || n === undefined ? "–" : Number(n).toLocaleString(TR ? "tr-TR" : "en-US"); }
    /* A ring stands for a number still being read; a dash for one that could not be read. */
    const LIB_WAIT = 60000, countsFrom = Date.now();
    let storeFailed = false;
    function showCounts() {
        const lib = Date.now() - countsFrom < LIB_WAIT, store = !storeFailed;
        [["Games", counts.games, lib], ["Dlc", counts.dlc, store], ["Wish", counts.wish, store], ["Hours", counts.hours, lib], ["Ach", counts.ach, lib]].forEach(function (x) {
            const n = parts["n" + x[0]];
            if (!n) return;
            const wait = (x[1] === null || x[1] === undefined) && x[2], t = wait ? "" : fmtN(x[1]);
            if (n.classList.contains("is-wait") !== wait) n.classList.toggle("is-wait", wait);
            if (n.textContent !== t) n.textContent = t;
        });
    }
    setTimeout(showCounts, LIB_WAIT + 500);
    let gamesAt = 0;
    function countGames() {
        checkCountAccount();
        const now = Date.now();
        if (now - gamesAt < 60000 && counts.games !== null) return;
        gamesAt = now;
        let all = [];
        try { all = allGameApps(); } catch (e) { return; }
        if (!all.length) return;
        const mine = all.filter(function (a) { return a && a.appid < 0x80000000 && a.app_type !== 1073741824; });
        const n = mine.length;
        let mins = 0;
        mine.forEach(function (a) { mins += Number(a.minutes_playtime_forever) || 0; });
        const hours = Math.floor(mins / 60);
        let ach = counts.ach;
        try {
            const map = O().appAchievementProgressCache.m_achievementProgress.mapCache;
            if (map && typeof map.get === "function" && map.size) {
                ach = 0;
                mine.forEach(function (a) { const v = map.get(a.appid); if (v) ach += Number(v.unlocked) || 0; });
            }
        } catch (e) {}
        if (n !== counts.games || hours !== counts.hours || ach !== counts.ach) {
            counts.games = n; counts.hours = hours; counts.ach = ach;
            lsSet(COUNT_KEY, counts); showCounts();
        }
    }
    function timeout(ms) { return typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined; }
    async function userdata() {
        const c = [O(), window];
        let err = null;
        for (let i = 0; i < c.length; i++) {
            try {
                const f = c[i].fetch ? c[i].fetch.bind(c[i]) : null;
                if (!f) continue;
                const r = await f("https://store.steampowered.com/dynamicstore/userdata/?t=" + Date.now(), { credentials: "include", signal: timeout(15000) });
                if (!r.ok) throw new Error("HTTP " + r.status);
                const j = await r.json();
                if (!j || !Array.isArray(j.rgOwnedApps) || !j.rgOwnedApps.length) throw new Error("no rgOwnedApps");
                return j;
            } catch (e) { err = e; }
        }
        throw err || new Error("no fetch");
    }
    async function appTypes(ids) {
        await CS().ready;
        const types = lsGet(TYPE_KEY) || {};
        const need = ids.filter(function (id) { return !(id in types); });
        let complete = true;
        const free = need.length ? await window.sdJobs.turn("types") : function () {};
        for (let i = 0; i < need.length; i += 250) {
            const chunk = need.slice(i, i + 250);
            try {
                const items = await window.sdJobs.items(chunk);
                const seen = {};
                items.forEach(function (it) {
                    const id = Number(it.appid || it.id);
                    if (!id) return;
                    seen[id] = true;
                    types[id] = typeof it.type === "number" ? it.type : (it.success === 1 ? 0 : -1);
                });
                chunk.forEach(function (id) { if (!seen[id]) types[id] = -1; });
                await new Promise(function (r) { setTimeout(r, 250); });
            } catch (e) { complete = false; break; }
        }
        free();
        lsSet(TYPE_KEY, types);
        return { types: types, complete: complete };
    }
    let countBusy = false;
    async function countStore() {
        if (countBusy || !window.sdJobs || Date.now() - counts.t < COUNT_TTL || !allGameApps().length) return;
        countBusy = true;
        storeFailed = false;
        showCounts();
        try {
            const j = await userdata();
            counts.wish = Array.isArray(j.rgWishlist) ? j.rgWishlist.length : counts.wish;
            showCounts();
            /* What the library lists itself (games, tools, soundtracks) is no DLC: only the rest is asked about. */
            const inLib = O().appStore.m_mapApps;
            const owned = j.rgOwnedApps.map(Number).filter(function (id) { return id && !inLib.has(id); });
            const res = await appTypes(owned);
            const dlc = owned.filter(function (id) { return res.types[id] === 4; }).length;
            if (res.complete) counts.dlc = dlc;
            storeFailed = !res.complete;
            counts.t = res.complete ? Date.now() : Date.now() - COUNT_TTL + 5 * 60 * 1000;
            lsSet(COUNT_KEY, counts);
            showCounts();
        } catch (e) {
            counts.t = Date.now() - COUNT_TTL + 5 * 60 * 1000;
            storeFailed = true;
            showCounts();
        } finally { countBusy = false; }
    }

    const LEFT_LIST = "._9sPoVBFyE_vE87mnZJ5aB";
    let topScroller = null, topPending = null, topFrame = 0, topTimer = 0;
    const scrollerOk = new WeakMap();
    function isMainScroller(t) {
        let ok = scrollerOk.get(t);
        if (ok !== undefined) return ok;
        ok = !(bar.contains(t) || (window.__sdSearch && window.__sdSearch.contains(t)) || (t.closest && (t.closest(LEFT_LIST) || t.closest("#sd-fp"))));
        scrollerOk.set(t, ok);
        return ok;
    }
    function topWanted(sc) {
        if (!sc || !sc.isConnected) return false;
        const p = where().path;
        if (!/^\/library/.test(p) || /^\/library\/app\//.test(p)) return false;
        const ch = sc.clientHeight;
        if (ch < 300) return false;
        return sc.scrollTop > Math.max(400, ch * 0.5);
    }
    function updateTop() {
        if (topPending) {
            const cand = topPending;
            topPending = null;
            if (cand.isConnected && cand.clientHeight >= 300) topScroller = cand;
        }
        if (!parts.top) return;
        const show = topWanted(topScroller);
        if (parts.top.hidden === show) parts.top.hidden = !show;
    }
    document.addEventListener("scroll", function (e) {
        const t = e.target;
        if (!t || t.nodeType !== 1 || !bar) return;
        if (t !== topScroller) {
            if (!isMainScroller(t)) return;
            topPending = t;
        }
        if (topTimer || topFrame) return;
        topTimer = setTimeout(function () {
            topTimer = 0;
            topFrame = requestAnimationFrame(function () { topFrame = 0; updateTop(); });
        }, 120);
    }, { capture: true, passive: true });

    function noMenu(node) {
        node.addEventListener("contextmenu", function (e) {
            e.stopPropagation();
            if (e.target && e.target.closest && e.target.closest("input, textarea")) return;
            e.preventDefault();
        });
        return node;
    }

    /* For the search box (steam/SearchPanel.js). */
    window.__sdNav = {
        games: games,
        pages: function () {
            const out = [], seen = new Set();
            tabs().forEach(function (t, i) {
                (t.items || []).forEach(function (x) {
                    if (!x || x.visible === false || isSep(x)) return;
                    const name = loc(x.name), key = name + "|" + (x.route || x.steamURL || "");
                    if (!name || name[0] === "#" || seen.has(key)) return;
                    seen.add(key);
                    out.push({ name: name, section: T.sections[i] || "Steam", svg: subSvg(subIconKey(x)), open: function () { openItem(x); } });
                });
            });
            return out;
        },
    };

    function later(fn, ms) { setTimeout(fn, ms); }

    function teardown() {
        if (bar) bar.remove();
        if (window.__sdSearch) window.__sdSearch.remove();
        bar = null;
        root.classList.remove("sd-vx", "sd-vx-mini", "sd-vx-bell-open");
        root.removeAttribute("data-sd-vx-side");
        root.style.removeProperty("--sd-vx-w");
        closePop();
        closeFly();
    }

    function listOnce() {
        let done = null;
        try { done = localStorage.getItem("sd-vx-list-init"); } catch (e) { return; }
        if (done) return;
        const api = window.__sdLibList;
        if (!api) return;
        try { localStorage.setItem("sd-vx-list-init", "1"); } catch (e) {}
        if (!api.collapsed()) api.set(true);
    }

    function refresh() {
        if (!cssOn()) { teardown(); return; }
        if (!document.body) return;
        if (!root.classList.contains("sd-vx")) root.classList.add("sd-vx");
        const s = cssSide();
        if (root.getAttribute("data-sd-vx-side") !== s) root.setAttribute("data-sd-vx-side", s);
        if (!bar || !bar.isConnected) {
            if (bar) bar.remove();
            const w = savedWidth();
            if (w) setWidth(w, false);
            applyMini(mini, false);
            build();
            miniTitles();
        }

        const w = where(), ids = myIds(), over = openOverlay();
        const ts = tabs();
        let active = -1, best = 0, bestG = -1;
        const bestLinks = new Set();
        const fTab = feedOpenTab();
        for (let g = 0; g < SECTIONS.length; g++) {
            const S = SECTIONS[g];
            if (S.feed) { fillFeed(g); continue; }
            const t = ts[S.tab];
            const links = fillGroup(g, t ? t.items : [], w);
            if (t && t.selected) active = g;
            links.forEach(function (l) {
                const m = over ? (l.item.sdPage === over ? 1 : 0) : matches(l.item, w, ids);
                if (m > best) { best = m; bestG = g; bestLinks.clear(); bestLinks.add(l.a); }
            });
        }
        if (fTab && parts.feed) bestLinks.clear();
        if (fTab) { pageG = -1; nextG = -1; }
        else followPage(bestG >= 0 ? bestG : sectionOf(w, ids));
        const shownG = fTab && parts.feed ? parts.feed.g : parts.feed && chosen === parts.feed.g ? active : chosen;
        if (chosen < 0 && active >= 0) choose(active, true);
        parts.groups.forEach(function (p, g) {
            p.head.classList.toggle("is-active", g === shownG);
            p.grp.classList.toggle("is-open", open.has(g));
            (p.links || []).forEach(function (l) { l.a.classList.toggle("is-active", bestLinks.has(l.a)); });
        });
        updateAccount();
        feedBadge();
        steamLogo();
        if (applyStatsMode() !== "off") {
            countGames();
            countStore();
        }
        updateRecent(w);
        updateDownload();
        if (mini) miniTitles();
        updateTop();
        if (window.__sdSearch) window.__sdSearch.refresh();
        listOnce();
        if (parts.listToggle) {
            const isOpen = !!window.__sdLibList && !window.__sdLibList.collapsed();
            parts.listToggle.classList.toggle("is-open", isOpen);
        }
    }

    let hooked = false, unlistenHist = null;
    function hookHistory() {
        if (hooked) return;
        try {
            const h = O().SteamUIStore.WindowStore.MainWindowInstance.m_history;
            if (h && typeof h.listen === "function") {
                unlistenHist = h.listen(function () { requestAnimationFrame(refresh); });
                hooked = true;
            }
        } catch (e) {}
    }
    window.addEventListener("unload", function () {
        hideNative("pop");
        hideNative("fly");
        if (unlistenHist) { try { unlistenHist(); } catch (e) {} unlistenHist = null; }
    });

    function tick() {
        try { refresh(); } catch (e) {}
        if (cssOn()) hookHistory();
    }
    let edgeAt = null, edgeT = 0;
    function measureEdge() {
        const sc = window.SteamClient && SteamClient.Window;
        if (!sc || typeof sc.GetWindowDimensions !== "function") return;
        Promise.resolve(sc.GetWindowDimensions()).then(function (d) {
            if (!d || !(d.width > 0)) return;
            const vw = window.visualViewport ? window.visualViewport.width : window.innerWidth;
            const e = vw - d.width;
            const v = e > 0.3 && e < 6 ? Math.round(e * 10) / 10 + "px" : "";
            if (v === edgeAt) return;
            edgeAt = v;
            if (v) root.style.setProperty("--sd-vx-edge", v); else root.style.removeProperty("--sd-vx-edge");
        }).catch(function () {});
    }
    window.addEventListener("resize", function () { clearTimeout(edgeT); edgeT = setTimeout(measureEdge, 200); });
    setTimeout(measureEdge, 300);
    setTimeout(measureEdge, 3000);
    document.addEventListener("sd-download", function () { if (bar) { try { updateDownload(); } catch (e) {} } });
    document.addEventListener("sd-feed", function () { if (bar) { try { refresh(); } catch (e) {} } });
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) tick(); });
    tick();
    (function early(n) {
        if ((bar && bar.isConnected) || n > 150) return;
        setTimeout(function () { tick(); early(n + 1); }, 100);
    })(0);
})();
