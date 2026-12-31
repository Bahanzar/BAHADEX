/* The search box: library, friends, settings, commands and the store in one list. Ctrl + Space opens it. */
(function () {
    "use strict";
    if (window.__sdSearch) return;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
    const lang = (() => { try { return new URLSearchParams(O.location.search).get("LANGUAGE") || ""; } catch (e) { return ""; } })() || root.lang || navigator.language || "";
    const TR = /^(turkish|tr)/i.test(lang), LANG = TR ? "tr-TR" : "en-US";
    const T = TR
        ? { hint: "Ara ya da komut çalıştır", shortcuts: "Kısayollar", commands: "Komutlar", storeOf: "Mağaza sayfası", key: "Ctrl + Enter", storeKey: "Shift + Enter", now: "Şu an", waiting: (n) => n + " bekliyor", run: "Çalıştır", sure: "Onaylamak için bir kez daha Enter'a bas.", back: "Geri", fwd: "İleri", recent: "Son oynananlar", games: "Kütüphane", friends: "Arkadaşlar", colls: "Koleksiyonlar", makers: "Seriler ve yapımcılar", dev: "Yapımcı", pub: "Yayıncı", series: "Seri", list: "Oyunları göster", within: "Bu oyunlarda ara", mine: (n) => "Kütüphanende " + n + " oyun", whole: "Bu listeyi mağazada aç", nothing: "Mağazada sende olmayan oyunu yok", undo: "Kaldır", more: "Sayfalar ve ayarlar", store: "Mağaza",
            none: "Eşleşen bir şey yok", inStore: (q) => "Mağazada “" + q + "” için tüm sonuçlar", toStore: "Mağazada aç", out: "Çıkış tarihi", all: "Tüm sonuçlar", wait: "Aranıyor…", empty: "Mağazada eşleşen ürün yok", err: "Mağazaya ulaşılamadı", owned: "Kütüphanende", free: "Ücretsiz", soon: "Yakında",
            play: "Oyna", running: "Çalışıyor", install: "Yükle", today: "Bugün", yesterday: "Dün", last: "Son oynama", total: "Oynama süresi", h: (n) => n + " sa", m: (n) => n + " dk",
            msg: "Mesaj gönder", profile: "Profil", playing: (g) => g + " oynuyor", open: "Aç", count: (n) => n + " oyun", settings: "BAHADEX ayarları", change: "Ayarlarda aç", steam: "Steam Ayarları", on: "Açık", off: "Kapalı", feed: "Akış", chat: "Arkadaşlar ve Sohbet" }
        : { hint: "Search or run a command", shortcuts: "Shortcuts", commands: "Commands", storeOf: "Store page", key: "Ctrl + Enter", storeKey: "Shift + Enter", now: "Now", waiting: (n) => n + " waiting", run: "Run", sure: "Press Enter once more to confirm.", back: "Back", fwd: "Forward", recent: "Last played", games: "Library", friends: "Friends", colls: "Collections", makers: "Series and studios", dev: "Developer", pub: "Publisher", series: "Series", list: "Show games", within: "Search these games", mine: (n) => n + " in your library", whole: "Open this list in the store", nothing: "Nothing in the store that you don't have", undo: "Remove", more: "Pages and settings", store: "Store",
            none: "Nothing matches", inStore: (q) => "All store results for “" + q + "”", toStore: "Open in store", out: "Release date", all: "All results", wait: "Searching…", empty: "No matching items in the store", err: "Couldn't reach the store", owned: "In library", free: "Free", soon: "Coming soon",
            play: "Play", running: "Running", install: "Install", today: "Today", yesterday: "Yesterday", last: "Last played", total: "Play time", h: (n) => n + "h", m: (n) => n + "m",
            msg: "Message", profile: "Profile", playing: (g) => "Playing " + g, open: "Open", count: (n) => n + (n === 1 ? " game" : " games"), settings: "BAHADEX settings", change: "Open in settings", steam: "Steam Settings", on: "On", off: "Off", feed: "Feed", chat: "Friends & Chat" };

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    function svg(d, box, line) {
        const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
        s.setAttribute("viewBox", "0 0 " + box + " " + box);
        s.setAttribute("aria-hidden", "true");
        if (line) s.setAttribute("class", "is-line");
        else p.setAttribute("fill-rule", "evenodd");
        p.setAttribute("d", d);
        s.append(p);
        return s;
    }
    const ICON = {
        play: "M4 2.5v11l9-5.5z", running: "M4 4h8v8H4z", install: "M7 2h2v6h3l-4 4-4-4h3zM3 13h10v1.5H3z",
        day: "M9.5 7V5a1.6 1.6 0 0 1 3.2 0V7H23.3V5a1.6 1.6 0 0 1 3.2 0V7H27A4.5 4.5 0 0 1 31.5 11.5V27A4.5 4.5 0 0 1 27 31.5H9A4.5 4.5 0 0 1 4.5 27V11.5A4.5 4.5 0 0 1 9 7ZM8 15.5V26.5A1.5 1.5 0 0 0 9.5 28H26.5A1.5 1.5 0 0 0 28 26.5V15.5ZM19.5 19.5H24.5V24.5H19.5Z",
        clock: "M3.4 18a14.6 14.6 0 1 1 29.2 0a14.6 14.6 0 1 1 -29.2 0ZM19.55 9.6L19.55 17.63L24.88 20.2A1.55 1.55 0 0 1 23.52 23L17.32 20A1.55 1.55 0 0 1 16.45 18.6L16.45 9.6A1.55 1.55 0 0 1 19.55 9.6Z",
        series: "M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4", studio: "M5 20V5h9v15M14 10h5v10M8 9h3M8 13h3M3 20h18",
        fold: "M4 9h16v10.5H4zM6.5 6h11M8.5 3.5h7", tune: "M4 7h10M18 7h2M4 17h4M12 17h8M14 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M8 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0", bag: "M6 8h12l1 12H5zM9 8a3 3 0 0 1 6 0", page: "M6 4h8l4 4v12H6zM14 4v4h4", chat: "M4 5h16v11H10l-4 3.5V16H4z",
        restart: "M12 3.5v8M7 6.8a7.5 7.5 0 1 0 10 0", reload: "M19.6 13.6A7.7 7.7 0 1 1 18.5 8M19 3.9V8.3h-4.4", tv: "M3.5 5h17v11h-17zM8.5 20h7M12 16v4", add: "M12 5v14M5 12h14", down: "M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14",
        dice: "M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8.3 7.8a.5.5 0 1 0 .01 0zM12 11.5a.5.5 0 1 0 .01 0zM15.7 15.2a.5.5 0 1 0 .01 0z", shot: "M5.5 5h13a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM20.5 15.5l-4.5-4.5-6.5 6.5M8.8 10h.01",
        person: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c.6-3.6 3.6-5.5 7.5-5.5s6.9 1.9 7.5 5.5",
    };
    const url = (u) => { try { O.SteamClient.URL.ExecuteSteamURL(u); } catch (e) {} };
    const web = (u) => url("steam://openurl/" + u);
    const go = (p) => { try { O.SteamUIStore.Navigate(p); } catch (e) {} };
    const path = () => { try { return O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || ""; } catch (e) { return ""; } };
    const nav = () => window.__sdNav || null;

    /* Letters without accents and marks, so "pokemon" finds "Pokémon" and "inside" finds "INSIDE" in every language. */
    const plain = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f™®©]/g, "").toLowerCase().replace(/ı/g, "i");
    const known = new WeakMap();
    function plainOf(o, name) {
        const k = known.get(o);
        if (k && k.name === name) return k.n;
        const n = plain(name);
        known.set(o, { name, n });
        return n;
    }
    /* 0: whole name, 1: starts with it, 2: a word does, 4: inside a word. One letter: only the start of a word. */
    function rank(n, words) {
        let r = 0;
        for (let i = 0; i < words.length; i++) {
            const w = words[i];
            let at = n.indexOf(w), best = -1;
            while (at >= 0) {
                const here = at === 0 ? 0 : /[^\p{L}\p{N}]/u.test(n[at - 1]) ? 1 : 3;
                if (best < 0 || here < best) best = here;
                if (best < 2) break;
                at = n.indexOf(w, at + 1);
            }
            if (best < 0 || (best === 3 && w.length < 2)) return -1;
            r += best;
        }
        return n === words.join(" ") ? 0 : r + 1;
    }

    const dayOf = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    function when(sec) {
        const d = new Date(sec * 1000), now = new Date(), days = Math.round((dayOf(now) - dayOf(d)) / 864e5);
        if (days <= 0) return T.today;
        if (days === 1) return T.yesterday;
        if (days < 7) return d.toLocaleDateString(LANG, { weekday: "long" });
        return d.toLocaleDateString(LANG, d.getFullYear() === now.getFullYear() ? { day: "numeric", month: "long" } : { day: "numeric", month: "long", year: "numeric" });
    }
    function span(min) {
        if (min < 60) return T.m(Math.max(1, Math.round(min)));
        const h = min / 60;
        return T.h((h < 10 ? Math.round(h * 10) / 10 : Math.round(h)).toLocaleString(LANG));
    }
    const CDN = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/", LOOP = "https://steamloopback.host";
    const local = (u) => (/^\//.test(u) ? LOOP + u : u);
    function ask(store, fn, arg) { try { return O[store][fn](arg); } catch (e) { return null; } }
    /* The address of a new game's picture is only in the details Steam loads when asked. */
    const hero = (id) => async () => {
        const D = O.appDetailsStore, url = () => { try { return D.GetAppDetails(id).libraryAssets.strHeroURL || ""; } catch (e) { return ""; } };
        if (!url()) try { await Promise.race([D.RequestAppDetails(id), new Promise((ok) => setTimeout(ok, 3000))]); } catch (e) {}
        return local(url());
    };
    function wide(id, a) {
        return [].concat((a && ask("appStore", "GetCustomHeroImageURLs", a)) || [], hero(id),
            [a && a.library_hero_filename ? LOOP + "/assets/" + id + "/" + a.library_hero_filename : "", LOOP + "/assets/" + id + "/library_hero.jpg", CDN + id + "/library_hero.jpg", CDN + id + "/header.jpg"]).filter(Boolean).map(local);
    }
    function tall(a) {
        return [].concat(ask("appStore", "GetCustomVerticalCapsuleURLs", a) || [], ask("appStore", "GetCachedVerticalCapsuleURL", a) || [],
            ask("appStore", "GetVerticalCapsuleURLForApp", a) || [], ask("appStore", "GetPregeneratedVerticalCapsuleForApp", a) || []).filter((u) => typeof u === "string" && u).map(local);
    }
    const icon = (a) => [ask("appStore", "GetIconURLForApp", a)].filter(Boolean).map(local).concat(tall(a));
    function picture(list, cls) {
        const urls = list.filter((u, i) => u && list.indexOf(u) === i), i = el("img", cls);
        i.alt = "";
        i.decoding = "async";
        i.draggable = false;
        if (cls === "sd-sr-pic") i.loading = "lazy";
        const next = () => {
            const u = urls.shift();
            if (typeof u === "function") u().then((x) => { if (x) i.src = x; else next(); });
            else if (u) i.src = u;
            else i.hidden = true;
        };
        i.addEventListener("error", next);
        next();
        return i;
    }
    const appOf = (id) => ask("appStore", "GetAppOverviewByAppID", Number(id));

    const game = (a) => ({ kind: "game", key: "g" + a.appid, name: String(a.display_name || "").trim(), a, run: () => go("/library/app/" + a.appid) });
    function friends() {
        try { return Array.from(O.g_FriendsUIApp.FriendStore.all_friends || []).filter((f) => f.persona && f.display_name); } catch (e) { return []; }
    }
    function status(f) {
        const p = f.persona;
        if (p.is_ingame) return { kind: "game", text: f.current_game_name || p.GetCurrentGameName() || "", id: Number(p.m_unGamePlayedAppID) || 0 };
        return { kind: p.is_online ? "on" : "off", text: f.localized_online_status || "", id: 0 };
    }
    function talk(f) {
        const F = O.g_FriendsUIApp;
        try { F.UIStore.ShowFriendChatDialog(F.GetDefaultBrowserContext(), f.accountid); } catch (e) {}
    }
    /* A friend with a nickname is also found by the name they use on Steam. */
    function friend(f) {
        const own = String(f.persona.m_strPlayerName || "").trim();
        return { kind: "friend", key: "f" + f.accountid, name: f.display_name, also: own !== f.display_name ? own : "", f, run: () => talk(f) };
    }
    function colls() {
        try { return Array.from(O.collectionStore.userCollections || []).filter((c) => c && c.id && c.displayName); } catch (e) { return []; }
    }
    const coll = (c) => ({ kind: "coll", key: "c" + c.id, name: c.displayName, c, run: () => go("/library/collection/" + c.id) });
    let makers = [], makersOf = "";
    function readMakers() {
        const M = window.__sdMakers, all = nav() ? nav().games() : [];
        if (!M) return;
        const now = M.version + "|" + all.length;
        if (now === makersOf && M.size) return;
        makersOf = now;
        makers = M.list(all).map((m) => ({ kind: "maker", key: "m" + (m.kinds.has("series") ? "s" : "") + m.name, name: m.name, m, stay: true, path: m.kinds.has("series") ? ICON.series : ICON.studio,
            what: ["series", "dev", "pub"].filter((k) => m.kinds.has(k)).map((k) => T[k]).join(", ") }));
        makers.forEach((x) => { x.run = () => enter(x); });
    }
    const lately = (x, y) => (y.rt_last_time_played || 0) - (x.rt_last_time_played || 0);
    let pageList = [];
    function readPages() {
        const list = (nav() ? nav().pages() : []).map((p) => ({ kind: "page", key: "p" + p.name + p.section, name: p.name, sub: p.section, art: p.svg, run: p.open }));
        const add = (name, art, run, sub) => { if (!list.some((x) => x.name === name)) list.push({ kind: "page", key: "p" + name, name, sub: sub || "Steam", path: art, run }); };
        if (window.__sdFeed) add(T.feed, ICON.page, () => window.__sdFeed.open({ feed: true }));
        const next = window.__sdNextUp && window.__sdNextUp.page();
        if (next) add(next.name, ICON.series, next.open, next.sub);
        add(T.chat, ICON.chat, () => { if (!window.__sdFriendsPanel || !window.__sdFriendsPanel.open()) url("steam://open/friends"); });
        add(T.steam, ICON.tune, () => url("steam://open/settings"));
        add(T.settings, ICON.tune, () => window.__sdSettings && window.__sdSettings.open());
        list[list.length - 1].names = ["Theme settings", "Tema ayarları"];
        pageList = list;
    }
    /* Commands and Steam's own settings: found by name in both languages and by a few words more. */
    const SELF = [
        ["online", "Online", "Çevrimiçi", [1, 5, 6], "Friends see that you are online.", "Arkadaşların çevrimiçi olduğunu görür."],
        ["away", "Away", "Uzakta", [3, 4], "Friends see that you are away.", "Arkadaşların uzakta olduğunu görür."],
        ["invisible", "Invisible", "Görünmez", [7], "Friends see you as offline, chat still works.", "Arkadaşların seni çevrimdışı görür, sohbet çalışır."],
        ["offline", "Offline", "Çevrimdışı", [0], "Signs you out of Friends & Chat.", "Arkadaşlar ve Sohbet oturumunu kapatır."],
    ];
    const STEAM_PARTS = [
        ["account", "Account", "Hesap"], ["friends", "Friends", "Arkadaşlar"], ["family", "Family", "Aile"], ["security", "Security", "Güvenlik", "Steam Guard", "Password", "Şifre"],
        ["notifications", "Notifications", "Bildirimler"], ["interface", "Interface", "Arayüz", "Language", "Dil"], ["store", "Store", "Mağaza"], ["library", "Library", "Kütüphane"],
        ["downloads", "Downloads", "İndirmeler"], ["storage", "Storage", "Depolama", "Disk", "Drive"], ["cloud", "Cloud", "Bulut"], ["ingame", "InGame", "Oyun İçi", "In Game", "Overlay", "FPS"],
        ["accessibility", "Accessibility", "Erişilebilirlik"], ["controller", "Controller", "Kumanda", "Denetleyici"], ["gamerecording", "GameRecording", "Oyun Kaydı", "Game Recording", "Clips"],
        ["voice", "Voice", "Ses", "Microphone", "Mikrofon"], ["broadcast", "Broadcast", "Yayın"], ["music", "Music", "Müzik"],
    ];
    function partName(p) {
        const token = "#Settings_Page_" + p[1];
        try { const n = O.LocalizationManager.LocalizeIfToken(token); if (n && n !== token) return n; } catch (e) {}
        return TR ? p[2] : p[3] && p[1] === p[3].replace(" ", "") ? p[3] : p[1];
    }
    /* Single settings of Steam: [section, Steam's own text, English, Turkish, other words]. A click opens the section. */
    const STEAM_SETS = [
        ["downloads", "DownloadSettings_BandwidthLimit", "Limit download speed", "İndirme hızını sınırla", "Bandwidth", "İndirme sınırı", "Hız sınırı"],
        ["downloads", "DownloadSettings_SelectRegion", "Download region", "İndirme bölgesi", "Server", "Sunucu"],
        ["downloads", "DownloadSettings_ScheduleAutoUpdates", "Schedule auto-updates", "Otomatik güncelleme saatleri", "Update time"],
        ["downloads", "DownloadSettings_GameUpdateTiming", "Game update timing", "Oyunların güncellenme zamanı"],
        ["downloads", "DownloadSettings_AllowDownloadDuringGameplay", "Allow downloads during gameplay", "Oyun sırasında indirme"],
        ["downloads", "DownloadSettings_DisplayInBitsPerSecond", "Display download rates in bits per second", "İndirme hızını bit olarak göster", "Mbps"],
        ["downloads", "DownloadSettings_ClearDownloadCache", "Clear Download Cache", "İndirme önbelleğini temizle"],
        ["downloads", "DownloadSettings_PeerContent", "Game File Transfer over Local Network", "Yerel ağda oyun dosyası aktarımı", "LAN"],
        ["downloads", "DownloadSettings_PreShaderHeader", "Shader Pre-Caching", "Gölgelendirici ön yüklemesi", "Vulkan"],
        ["interface", "Settings_Language_Select_Desktop", "Steam Client Language", "Steam'in dili", "Change language", "Dil değiştir"],
        ["interface", "Settings_Interface_RunAtStartup", "Run Steam when my computer starts", "Bilgisayar açılınca Steam'i başlat", "Autostart", "Windows ile başlat"],
        ["interface", "Settings_Interface_StartPage", "Start Up Location", "Açılış sayfası", "Start page"],
        ["interface", "Settings_Account_ClientBeta", "Client Beta Participation", "Steam beta sürümüne katıl"],
        ["interface", "Settings_Interface_ScaleText", "Scale text and icons to match monitor settings", "Yazı ve simgeleri monitöre göre ölçekle", "DPI"],
        ["interface", "Settings_Interface_EnableGPURendering", "Enable GPU accelerated rendering in web views", "Web sayfalarında ekran kartı hızlandırması", "Hardware acceleration", "Donanım hızlandırma"],
        ["interface", "Settings_Interface_EnableSmoothScrolling", "Enable smooth scrolling in web views", "Web sayfalarında yumuşak kaydırma"],
        ["interface", "Settings_Interface_StartInBigPicture", "Start Steam in Big Picture Mode", "Steam'i Big Picture ile başlat"],
        ["interface", "Settings_Interface_TaskbarPreferences", "Taskbar Preferences", "Görev çubuğu tercihleri", "Tray", "Sistem tepsisi"],
        ["interface", "Settings_TimeAndDate_24HourClock", "24-hour clock", "24 saat biçimi"],
        ["ingame", "Settings_InGame_EnableOverlay", "Enable the Steam Overlay while in-game", "Oyunda Steam arayüzü", "Oyun içi arayüz"],
        ["ingame", "Settings_InGame_OverlayShortcut", "Overlay shortcut key(s)", "Oyun içi arayüzün kısayolu", "Shift Tab"],
        ["ingame", "Settings_InGame_PerformanceMonitor", "Show performance monitor", "Performans göstergesi", "FPS counter", "FPS sayacı"],
        ["ingame", "Settings_InGame_ScreenshotShortcut", "Take a screenshot", "Ekran görüntüsü tuşu", "Screenshot key", "F12"],
        ["ingame", "Settings_InGame_ScreenshotUncompressed", "Save an external copy of my screenshots", "Ekran görüntülerinin bir kopyasını sakla", "Screenshot folder", "Ekran görüntüsü klasörü"],
        ["library", "Settings_Library_LowBandwidthMode", "Low Bandwidth Mode", "Düşük bant genişliği modu"],
        ["library", "Settings_Library_LowPerfMode", "Low Performance Mode", "Düşük performans modu"],
        ["library", "Settings_Library_DisableCommunityContent", "Disable Community Content", "Topluluk içeriğini kapat"],
        ["library", "Settings_Library_Activate", "Activate a Product", "Ürün etkinleştir", "Product key", "Redeem", "Ürün anahtarı", "Kod"],
        ["store", "StoreSettings_MatureContent_Label", "Mature Content", "Yetişkinlere yönelik içerik", "Adult", "18+"],
        ["store", "StoreSettings_Exclusions_Label", "Exclude from My Store", "Mağazamdan çıkar", "Tags", "Etiketler"],
        ["store", "StoreSettings_Platforms_Label", "Platform Preference", "Platform tercihi", "Linux", "Mac", "VR"],
        ["friends", "FriendSettings_SignInToFriends", "Sign in to friends when Steam starts", "Steam açılınca arkadaşlarda oturum aç"],
        ["friends", "FriendSettings_DockChats", "Dock chats to the friends list", "Sohbetleri arkadaş listesine yerleştir"],
        ["friends", "FriendSettings_ChatFontSize", "Chat Font Size", "Sohbet yazı boyutu"],
        ["friends", "Settings_InGame_ChatFiltering", "Chat Filtering", "Sohbet filtresi", "Profanity", "Küfür"],
        ["notifications", "NotificationsSettings_ShowNotifications", "Show Notification Toasts", "Bildirimleri göster"],
        ["notifications", "NotificationsSettings_PlaySoundOnToast", "Play a sound when a notification toast is displayed", "Bildirim sesi", "Notification sound"],
        ["security", "Settings_Account_ChangePassword", "Change Password", "Şifre değiştir", "Parola"],
        ["security", "Settings_Account_ManageSteamGuard", "Manage Steam Guard", "Steam Guard'ı yönet", "2FA", "Two factor", "İki aşamalı"],
        ["security", "Settings_Account_Deauthorize", "Deauthorize All Devices", "Bütün cihazlarda oturumu kapat", "Sign out everywhere"],
        ["family", "FamilySettings_FamilyView_Header", "Family View", "Aile görünümü", "Parental", "Ebeveyn"],
        ["cloud", "CloudSettings_CloudEnabled", "Enable Steam Cloud", "Steam Cloud'u aç", "Cloud saves", "Bulut kayıtları"],
        ["accessibility", "Settings_ReduceMotion", "Reduce Motion", "Hareketi azalt", "Animations", "Animasyonlar"],
        ["accessibility", "Settings_HighContrastMode", "High Contrast Mode", "Yüksek karşıtlık modu", "Kontrast"],
        ["accessibility", "", "UI Scale", "Arayüz boyutu", "Text size", "Zoom", "Yazı boyutu"],
        ["controller", "Settings_Controller_AddANewController", "Add a new controller", "Yeni kumanda ekle", "Pair", "Eşleştir"],
        ["voice", "", "Voice Input Device", "Mikrofon seçimi", "Microphone"],
        ["voice", "", "Voice Transmission Type", "Bas konuş", "Push-to-Talk", "Mute"],
        ["broadcast", "Settings_Broadcast_Privacy", "Privacy setting", "Yayın gizliliği", "Broadcast privacy"],
        ["music", "Settings_Music_PauseMusic_StartApp", "Pause music when starting an application", "Oyun açılınca müziği duraklat"],
    ];
    function setName(p) {
        const token = "#" + p[1];
        try { const n = p[1] && O.LocalizationManager.LocalizeIfToken(token); if (n && n !== token) return n.replace(/\s*\([^()]*\)\s*$|\s*(\.{3}|…|:)\s*$/, "").trim(); } catch (e) {}
        return TR ? p[3] : p[2];
    }
    let partList = null;
    const steamParts = () => partList || (partList = STEAM_PARTS.map((p) => ({ kind: "page", key: "t" + p[0], name: partName(p), names: p.slice(2).concat(p[1]), sub: T.steam, by: T.steam, path: ICON.tune, run: () => url("steam://settings/" + p[0]) }))
        .concat(STEAM_SETS.map((p, i) => ({ kind: "page", key: "u" + i, name: setName(p), names: p.slice(2), sub: T.steam + " · " + partName(STEAM_PARTS.find((x) => x[0] === p[0])), by: "Steam · " + partName(STEAM_PARTS.find((x) => x[0] === p[0])), path: ICON.tune, run: () => url("steam://settings/" + p[0]) }))));
    function randomGame() {
        const all = nav() ? nav().games() : [];
        if (all.length) go("/library/app/" + all[Math.floor(Math.random() * all.length)].appid);
    }
    function waiting() {
        try {
            const D = O.downloadsStore, list = D.m_DownloadItems.get("0") || [];
            return list.filter((i) => !i.completed && (i.active || (i.queue_index !== -1 && !i.deferred_time))).length;
        } catch (e) { return 0; }
    }
    /* "sure" asks for a second Enter. */
    const cmd = (key, en, tr, names, path, about, aboutTr, run, sure) => ({ kind: "cmd", key: "x" + key, name: TR ? tr : en, names: [TR ? en : tr].concat(names), path, sub: TR ? aboutTr : about, run, sure });
    function commands() {
        let state = -1;
        try { state = O.g_FriendsUIApp.FriendStore.self.persona.m_ePersonaState; } catch (e) {}
        return [
            cmd("restart", "Restart Steam", "Steam'i yeniden başlat", ["Reboot"], ICON.restart, "Running games and downloads stop.", "Çalışan oyunlar ve indirmeler durur.", () => O.SteamClient.User.StartRestart(true), true),
            cmd("reload", "Reload UI", "Arayüzü yenile", ["Refresh"], ICON.reload, "Steam's window loads again.", "Steam penceresi yeniden yüklenir.", () => O.location.reload()),
            cmd("big", "Big Picture", "Big Picture", ["Tam ekran", "Fullscreen"], ICON.tv, "Steam in full screen, for a controller.", "Kumandaya uygun, tam ekran Steam.", () => url("steam://open/bigpicture")),
            cmd("add", "Add a non-Steam game", "Steam dışı oyun ekle", ["Non-Steam", "Nonsteam"], ICON.add, "Puts a program from this computer in the library.", "Bilgisayarındaki bir programı kütüphaneye ekler.", () => url("steam://open/addnonsteamgame")),
            cmd("mil", "Millennium", "Millennium", ["Themes", "Plugins", "Temalar", "Eklentiler"], ICON.tune, "Themes, plugins and updates.", "Temalar, eklentiler ve güncellemeler.", () => url("steam://millennium/settings")),
            cmd("random", "Random game", "Rastgele oyun", [], ICON.dice, "Opens the page of a game from your library.", "Kütüphanenden bir oyunun sayfasını açar.", randomGame),
        ].concat(SELF.map((s) => Object.assign(cmd(s[0], "Status: " + s[1], "Durum: " + s[2], [s[1], s[2]], ICON.person, s[4], s[5], () => url("steam://friends/status/" + s[0])), { by: s[3].includes(state) ? T.now : "" })));
    }
    function shortcuts() {
        const n = waiting(), page = (key, en, tr, path, run) => ({ kind: "page", key, name: TR ? tr : en, sub: "Steam", path, run });
        return [
            Object.assign(page("qdown", "Downloads", "İndirmeler", ICON.down, () => go("/library/downloads")), { by: n ? T.waiting(n) : "" }),
            page("qshot", "Screenshots", "Ekran görüntüleri", ICON.shot, () => url("steam://open/screenshots")),
            commands().find((x) => x.key === "xrandom"),
            pageList.find((x) => x.name === T.settings),
        ].filter(Boolean);
    }
    function settings() {
        const S = window.__sdSettings;
        return S && S.rows ? S.rows().map((r) => ({ kind: "set", key: "s" + r.id, name: r.name, r, run: () => S.open(r.page, r.id) })) : [];
    }
    const valueName = (r) => { const o = (r.opts || []).find((x) => x[0] === r.value); return r.on ? (r.value === r.on ? T.on : T.off) : o ? o[1] : ""; };

    /* Spaces and marks left out, so "spiderman" finds "Spider-Man". */
    const solid = (s) => s.replace(/[^\p{L}\p{N}]+/gu, "");
    const solids = new Map();
    function solidRank(n, all) {
        let s = solids.get(n);
        if (s === undefined) solids.set(n, s = solid(n));
        const at = s.indexOf(all);
        return at < 0 ? -1 : at ? 5 : 3;
    }
    function best(list, words, max, tie, extra) {
        const out = [], all = solid(words.join(""));
        list.forEach((x) => {
            let r = rank(plainOf(x.a || x.f || x.c || x.r || x.i || x, x.name), words);
            if (x.also) {
                const o = rank(plainOf(x.f.persona, x.also), words);
                if (o >= 0 && (r < 0 || o < r)) { r = o; x.hit = true; }
            }
            if (r < 0 && all.length > 3) r = solidRank(plainOf(x.a || x.f || x.c || x.r || x.i || x, x.name), all);
            if (x.names) {
                x.names.forEach((n) => { const o = rank(plain(n), words); if (o >= 0 && (r < 0 || o < r)) r = o; });
                if (r > 3) r = -1;
            }
            if (r >= 0) out.push({ x, r });
        });
        if (extra) out.push(...extra);
        out.sort((p, q) => p.r - q.r || (tie ? tie(p.x, q.x) : 0) || (p.x.name.length - q.x.name.length));
        return { top: out.length ? out[0].r : 99, list: out.slice(0, max).map((o) => o.x), total: out.length };
    }
    /* A setting is found by its name in either language; "near" ones only by their page, description or choices. */
    function findSettings(words) {
        const S = window.__sdSettings, name = [], near = [], all = solid(words.join(""));
        const ways = words.reduce((list, w) => list.flatMap((a) => (S && S.forms ? S.forms(w) : [w]).map((f) => a.concat(f))), [[]]).slice(0, 16);
        const score = (s) => { const n = plain(s); return ways.reduce((b, w) => { const r = rank(n, w); return r >= 0 && (b < 0 || r < b) ? r : b; }, -1); };
        settings().forEach((x) => {
            const own = (all.length > 3 ? [x.r.name, x.r.other] : [x.r.name]).map((s) => { const r = score(s); return r < 0 && s && all.length > 3 ? solidRank(plain(s), all) : r; }).filter((r) => r >= 0);
            if (own.length) name.push({ x, r: Math.min(...own) });
            else if (all.length > 3 && score(x.r.name + " " + x.r.around) >= 0) near.push(x);
        });
        return { name, near };
    }
    const TOTAL = 9;
    function find(q) {
        if (scope) {
            const all = scopeStore ? (scope.shelf ? scope.shelf.items.filter((i) => !isOwned(i)).map(shop) : []) : Array.from(scope.m.apps).sort(lately).map(game);
            return [{ name: "", list: q ? best(all, plain(q).split(/\s+/).filter(Boolean), 200, scopeStore ? null : (x, y) => lately(x.a, y.a)).list : all.slice(0, 200) }];
        }
        const all = nav() ? nav().games() : [];
        if (!q) return [{ name: T.recent, list: all.filter((a) => a.rt_last_time_played).sort((x, y) => y.rt_last_time_played - x.rt_last_time_played).slice(0, 4).map(game) }, { name: T.shortcuts, list: shortcuts() }];
        const words = plain(q).split(/\s+/).filter(Boolean);
        const played = (x, y) => lately(x.a, y.a);
        const online = (x, y) => (y.f.persona.is_ingame ? 2 : y.f.persona.is_online ? 1 : 0) - (x.f.persona.is_ingame ? 2 : x.f.persona.is_online ? 1 : 0);
        const set = findSettings(words), g = best(all.map(game), words, 8, played), f = best(friends().map(friend), words, 3, online), c = best(colls().map(coll), words, 2), long = words.join("").length > 2, m = best(long ? pageList.filter((x) => !/^big picture/i.test(x.name)).concat(steamParts()) : pageList, words, 5, null, set.name), d = best(long ? commands() : [], words, 4);
        /* Studios and series: one with a single game is only a way to that game. */
        const k = best(words.join("").length > 1 ? makers : [], words, 40, (x, y) => y.m.apps.size - x.m.apps.size), near = k.list;
        k.list = near.filter((x) => x.m.apps.size > 1).slice(0, 3);
        const room = Math.max(4, TOTAL - k.list.length - f.list.length - c.list.length - m.list.length - d.list.length);
        g.list = g.list.slice(0, room);
        if (g.list.length < room && words.join("").length > 2) {
            const have = new Set(g.list.map((x) => x.a));
            if (!g.list.length) g.top = k.top + 0.5;
            near.filter((x) => words.every((w) => { const r = rank(plain(x.name), [w]); return r >= 0 && r < 3; }) || solidRank(plain(x.name), solid(words.join(""))) === 3).forEach((x) => {
                Array.from(x.m.apps).sort(lately).forEach((a) => { if (g.list.length < room && !have.has(a)) { have.add(a); const y = game(a); if (rank(plain(y.name), words) < 0) y.by = x.name; g.list.push(y); } });
            });
        }
        if (![g, k, f, c, d].some((x) => x.list.length)) m.list = m.list.concat(set.near).slice(0, 4);
        return [[T.games, g], [T.makers, k], [T.friends, f], [T.colls, c], [T.commands, d], [T.more, m]].filter((x) => x[1].list.length).sort((x, y) => x[1].top - y[1].top).map((x) => ({ name: x[0], list: x[1].list }));
    }

    /* The store: the suggestions Steam's own search gives. They stand in the same list as the library, on every page. */
    let country = "";
    const kept = new Map();
    const asking = new Map();
    function storeAsk(q) {
        if (kept.has(q)) return Promise.resolve(kept.get(q));
        if (!asking.has(q)) asking.set(q, storeGet(q).finally(() => asking.delete(q)));
        return asking.get(q);
    }
    async function place() {
        if (!country) {
            try { const c = await O.SteamClient.User.GetIPCountry(); country = /^[A-Z]{2}$/i.test(c || "") ? c.toUpperCase() : "US"; } catch (e) { country = "US"; }
        }
        return { language: TR ? "turkish" : "english", country_code: country, steam_realm: 1 };
    }
    /* What the store has of a studio, publisher or series and the library does not. */
    const shelves = new Map(), SHELF_PAGES = 3, SHELF_MAX = 100;
    const BY = { series: "franchise", dev: "developer", pub: "publisher" };
    async function shelfIds(by, name) {
        const ids = [];
        for (let n = 0; n < (by === "term" ? 1 : SHELF_PAGES); n++) {
            const r = await fetch("https://store.steampowered.com/search/results/?query&start=" + n * 100 + "&count=100&infinite=1&category1=998&" + by + "=" + encodeURIComponent(name) + "&cc=" + country + "&l=english",
                { credentials: "omit", signal: AbortSignal.timeout(10000) });
            if (!r.ok) throw new Error("HTTP " + r.status);
            const j = await r.json();
            String(j.results_html || "").replace(/<a\s[^>]*search_result_row[^>]*>/g, (tag) => {
                const key = /data-ds-itemkey="([A-Za-z]+)_/.exec(tag), id = /data-ds-appid="(\d+)"/.exec(tag);
                if (id && (!key || key[1] === "App")) ids.push(Number(id[1]));
                return tag;
            });
            if ((n + 1) * 100 >= (Number(j.total_count) || 0)) return { ids, whole: true };
        }
        return { ids, whole: false };
    }
    async function shelfGet(x) {
        const context = await place(), got = await Promise.all(Array.from(x.m.kinds).map((k) => shelfIds(BY[k], x.name)));
        const fresh = (l) => Array.from(new Set(l)).filter((id) => !owns(id)), ids = fresh(got.flatMap((g) => g.ids)), items = await shelfItems(ids.slice(0, SHELF_MAX), context);
        if (x.m.kinds.has("series")) {
            /* The store doesn't mark every new game with its series: one with the name and the same makers belongs here too. */
            const ours = new Set(), all = solid(plain(x.name)), people = (i) => [].concat((i.basic_info || {}).developers || [], (i.basic_info || {}).publishers || []).map((p) => plain(p.name));
            makers.forEach((m) => { if (!m.m.kinds.has("series") && Array.from(m.m.apps).some((a) => x.m.apps.has(a))) ours.add(plain(m.name)); });
            items.forEach((i) => people(i).forEach((p) => ours.add(p)));
            const more = await shelfIds("term", x.name).then((g) => shelfItems(fresh(g.ids).filter((id) => !ids.includes(id)), context)).catch(() => []);
            items.push(...more.filter((i) => !i.type && solid(plain(i.name)).includes(all) && people(i).some((p) => ours.has(p))));
        }
        return { items, more: ids.length > SHELF_MAX || got.some((g) => !g.whole) };
    }
    async function shelfItems(ids, context) {
        const items = [];
        for (let i = 0; i < ids.length; i += 50) {
            const r = await fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=" + encodeURIComponent(JSON.stringify({ ids: ids.slice(i, i + 50).map((id) => ({ appid: id })), context,
                data_request: { include_basic_info: true, include_assets: true, include_release: true } })), { credentials: "omit", signal: AbortSignal.timeout(10000) });
            if (!r.ok) throw new Error("HTTP " + r.status);
            const j = await r.json();
            items.push(...((j.response && j.response.store_items) || []).filter((it) => it && it.name && it.visible !== false));
        }
        return items;
    }
    function shelfOf(x) {
        const c = shelves.get(x.key);
        if (c && Date.now() - c.at < 36e5) return c.p;
        const p = shelfGet(x);
        shelves.set(x.key, { at: Date.now(), p });
        p.catch(() => shelves.delete(x.key));
        return p;
    }
    const shelfPage = (x) => web("https://store.steampowered.com/search/?" + BY[["series", "dev", "pub"].find((k) => x.m.kinds.has(k))] + "=" + encodeURIComponent(x.name) + "&category1=998");
    async function storeGet(q) {
        const body = { query_name: "storesearch", context: await place(), search_term: q, max_results: 10,
            data_request: { include_basic_info: true, include_assets: true, include_release: true } };
        const r = await fetch("https://api.steampowered.com/IStoreQueryService/SearchSuggestions/v1/?input_json=" + encodeURIComponent(JSON.stringify(body)), { credentials: "omit", signal: AbortSignal.timeout(8000) });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const j = await r.json(), items = ((j && j.response && j.response.store_items) || []).filter((i) => i && i.name && i.visible !== false);
        if (kept.size > 60) kept.delete(kept.keys().next().value);
        kept.set(q, items);
        return items;
    }
    function owns(id) { const a = appOf(id); try { return !!a && (typeof a.BIsOwned !== "function" || a.BIsOwned()); } catch (e) { return false; } }
    const storePage = (q) => web("https://store.steampowered.com/search/?term=" + encodeURIComponent(q));
    const STATIC = "https://shared.fastly.steamstatic.com/";
    const shopArt = (i, ...files) => { const as = i.assets || {}; return as.asset_url_format ? files.filter((f) => as[f]).map((f) => STATIC + "store_item_assets/" + as.asset_url_format.replace("${FILENAME}", as[f])) : []; };
    const shopIcon = (i) => (i.assets && i.assets.community_icon && i.appid ? [STATIC + "community_assets/images/apps/" + i.appid + "/" + i.assets.community_icon + ".jpg"] : []).concat(shopArt(i, "small_capsule", "header"));
    const isOwned = (i) => i.item_type !== 1 && owns(i.id);
    const shop = (i) => ({ kind: "shop", key: "i" + i.item_type + "-" + i.id, name: i.name, i, run: () => web("https://store.steampowered.com/" + (i.store_url_path || (i.item_type === 1 ? "sub/" : "app/") + i.id)) });
    function price(i, was) {
        const po = i.best_purchase_option, side = el("span", "sd-sr-price");
        if (isOwned(i)) side.append(el("em", "", T.owned));
        else if (i.is_free) side.append(T.free);
        else if (po && po.formatted_final_price) {
            const cut = Number(po.discount_pct) || 0;
            if (cut > 0 && !po.hide_discount_pct_for_compliance) side.append(el("i", "", "-" + cut + "%"));
            if (cut > 0 && was && po.formatted_original_price) side.append(el("s", "", po.formatted_original_price));
            side.append(po.formatted_final_price);
        } else if (i.release && i.release.is_coming_soon) side.append(T.soon);
        return side;
    }
    /* Steam's search wants the exact name: "spiderman" is also asked as "Spider-Man" when the library knows it. */
    function written(q, name) {
        const all = solid(plain(q)), n = plain(name);
        if (all.length < 4 || n.length !== name.length || n.indexOf(plain(q)) >= 0) return "";
        const map = [];
        let s = "";
        for (let i = 0; i < n.length; i++) if (/[\p{L}\p{N}]/u.test(n[i])) { s += n[i]; map.push(i); }
        const at = s.indexOf(all);
        return at < 0 ? "" : name.slice(map[at], map[at + all.length - 1] + 1);
    }
    async function shopFind(q, other) {
        await Promise.all([storeAsk(q), other ? storeAsk(other).catch(() => []) : null]);
        return joined(q, other);
    }
    function joined(q, other) {
        const have = new Set();
        return ((other && kept.get(other)) || []).concat(kept.get(q) || []).filter((i) => { const k = i.item_type + "-" + i.id; return !have.has(k) && have.add(k); });
    }

    let box = null, input, panel, list, view, hist = null, items = [], rows = [], sel = -1, opened = false, q = "", seq = 0, scope = null, scopeStore = false, chip;
    function build() {
        box = el("div");
        box.id = "sd-vx-search";
        const h = el("div", "sd-vx-hist"), b = [0, 1].map((i) => {
            const x = el("button", "sd-vx-hist-btn" + (i ? "" : " is-back"));
            x.type = "button";
            x.title = i ? T.fwd : T.back;
            x.setAttribute("aria-label", x.title);
            x.append(el("i", "sd-vx-ico"));
            x.addEventListener("click", () => histClick(i));
            return x;
        });
        h.append(...b);
        hist = { box: h, btns: b };
        const field = el("label", "sd-vx-field"), keys = el("span", "sd-sr-keys");
        input = el("input");
        input.id = "sd-sr-input";
        /* Without it a click beside the words goes to the first button in the label */
        field.htmlFor = input.id;
        input.type = "text";
        input.placeholder = T.hint;
        input.spellcheck = false;
        input.autocomplete = "off";
        [["role", "combobox"], ["aria-label", T.hint], ["aria-expanded", "false"], ["aria-controls", "sd-sr-list"], ["aria-autocomplete", "list"]].forEach((x) => input.setAttribute(x[0], x[1]));
        keys.setAttribute("aria-hidden", "true");
        ["Ctrl", TR ? "Boşluk" : "Space", "Esc"].forEach((k, i) => keys.append(el("kbd", i === 2 ? "is-esc" : "", k)));
        chip = el("button", "sd-sr-chip");
        chip.type = "button";
        chip.hidden = true;
        chip.title = T.undo;
        chip.addEventListener("click", (e) => { e.preventDefault(); leave(); });
        field.append(chip, input, keys);
        panel = el("div", "sd-sr");
        panel.hidden = true;
        list = el("div", "sd-sr-list");
        list.id = "sd-sr-list";
        list.setAttribute("role", "listbox");
        view = el("div", "sd-sr-view");
        panel.append(list, view);
        box.append(h, field, panel);
        box.addEventListener("contextmenu", (e) => { e.stopPropagation(); if (e.target !== input) e.preventDefault(); });
        document.body.append(box);

        let t = 0;
        input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(draw, 70); });
        input.addEventListener("focus", () => { if (!opened) open(true); });
        input.addEventListener("keydown", (e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                moved = true;
                if (rows.length) pick((sel + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length, true);
            } else if (scope && !input.value && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
                e.preventDefault();
                side(e.key === "ArrowRight");
            } else if (e.key === "Backspace" && scope && !input.value) {
                e.preventDefault();
                leave();
            } else if (e.key === "Enter" && !e.isComposing) {
                e.preventDefault();
                clearTimeout(t);
                if (input.value.trim() !== q) draw();
                /* Before the store has answered, its rows still belong to the previous words. */
                const x = pending && sel >= ours ? items[items.length - 1] : items[sel];
                if (!x || e.repeat) return;
                if (x.a && e.ctrlKey) { close(); launch(x.a); }
                else if (x.a && e.shiftKey && inShop(x.a)) { close(); shopOf(x.a); }
                else run(x);
            }
        });
        box.addEventListener("keydown", (e) => {
            if (e.key !== "Escape" || !opened) return;
            e.preventDefault();
            e.stopPropagation();
            if (scope) leave(); else close();
        });
        box.addEventListener("focusout", (e) => { if (opened && e.relatedTarget && !box.contains(e.relatedTarget)) close(); });
        list.addEventListener("pointermove", (e) => { const r = e.target.closest(".sd-sr-row"); if (r && (e.movementX || e.movementY)) { moved = true; pick(rows.indexOf(r)); } });
        list.addEventListener("pointerdown", (e) => e.preventDefault());
        list.addEventListener("click", (e) => { const i = rows.indexOf(e.target.closest(".sd-sr-row")); if (i >= 0) run(items[i]); });
        list.addEventListener("contextmenu", (e) => {
            const x = items[rows.indexOf(e.target.closest(".sd-sr-row"))];
            if (x && x.a && window.__sdAppMenu) window.__sdAppMenu(x.a.appid, e);
        });
    }
    const stateOf = (a) => (Number(a.display_status) === 4 ? "running" : a.installed ? "play" : "install");
    function launch(a) {
        const s = stateOf(a);
        if (s === "install") url("steam://install/" + a.appid);
        else if (s === "play") { try { O.SteamClient.Apps.RunGame(a.GetGameID(), "", -1, 100); } catch (e) { go("/library/app/" + a.appid); } }
        else go("/library/app/" + a.appid);
    }
    /* A shortcut the user added has no page in the store. */
    const inShop = (a) => a.appid < 2147483648;
    const shopOf = (a) => web("https://store.steampowered.com/app/" + a.appid);
    function run(x) {
        if (x.sure && !(x.asked && Date.now() - x.asked > 350)) {
            if (!x.asked) { x.asked = Date.now(); view.__key = ""; show(x); }
            return;
        }
        if (!x.stay) close();
        x.run();
    }
    /* Looking inside one studio or series: its name stands in the box, its games in the list. */
    function within(x) {
        scope = x;
        chip.hidden = !x;
        chip.textContent = x ? x.name : "";
        input.placeholder = x ? T.within : T.hint;
        scopeStore = false;
    }
    function enter(x, store) {
        x.from = input.value;
        x.shelf = null;
        x.failed = false;
        within(x);
        scopeStore = !!store;
        input.value = "";
        draw();
        input.focus();
        const done = () => { if (scope !== x) return; if (scopeStore) draw(); else tabs(); };
        shelfOf(x).then((s) => { x.shelf = s; done(); }, () => { x.failed = true; done(); });
    }
    /* Two sides of a studio or series: what the library has, and what only the store has. */
    function side(store) {
        if (scopeStore === store) return;
        scopeStore = store;
        draw();
        input.focus();
    }
    let tabBar = null;
    function tabs() {
        const s = scope.shelf, rest = s ? s.items.filter((i) => !isOwned(i)).length + (s.more ? "+" : "") : "";
        const tab = (name, n, store) => {
            const b = el("button", "sd-sr-tab" + (scopeStore === store ? " is-on" : ""), name);
            b.type = "button";
            b.setAttribute("aria-pressed", String(scopeStore === store));
            if (n !== "") b.append(el("small", "", String(n)));
            b.addEventListener("click", () => side(store));
            return b;
        };
        tabBar.replaceChildren(tab(T.games, scope.m.apps.size, false), tab(T.store, rest, true));
    }
    function leave() {
        const was = scope;
        if (!was) return;
        within(null);
        input.value = was.from;
        draw();
        const i = items.findIndex((x) => x.key === was.key);
        if (i >= 0) pick(i, true);
        input.focus();
    }
    function open(focused) {
        if (!box) return;
        opened = true;
        readPages();
        readMakers();
        box.classList.add("is-open");
        panel.hidden = false;
        input.setAttribute("aria-expanded", "true");
        under(/^\/browser/.test(path()));
        if (!focused) {
            try { if (below) below.SetFocus(false); } catch (e) {}
            try { window.SteamClient.Window.SetKeyFocus(true); } catch (e) {}
            window.focus();
            input.focus();
            input.select();
        }
        draw();
    }
    function close() {
        if (!opened) return;
        opened = false;
        seq++;
        input.value = q = "";
        within(null);
        input.setAttribute("aria-expanded", "false");
        input.blur();
        panel.hidden = true;
        box.classList.remove("is-open");
        under(false);
        items = [];
        rows = [];
        sel = -1;
        list.textContent = "";
        view.textContent = "";
        view.__key = "";
    }

    function marked(s, text, words) {
        const n = plain(text), hits = [];
        if (n.length === text.length) words.forEach((w) => { const i = n.indexOf(w); if (i >= 0) hits.push([i, i + w.length]); });
        let done = 0;
        hits.sort((p, q) => p[0] - q[0]).forEach((h) => {
            if (h[0] < done) return;
            s.append(text.slice(done, h[0]), el("mark", "", text.slice(h[0], h[1])));
            done = h[1];
        });
        s.append(text.slice(done));
        return s;
    }
    function name(x, words) {
        const s = el("span", "sd-sr-name");
        if (!x.hit) return marked(s, x.name, words);
        s.append(x.name, marked(el("span", "sd-sr-also"), x.also, words));
        return s;
    }
    function face(f, cls) {
        const s = el("span", cls + " is-" + status(f).kind);
        s.append(picture([f.persona.avatar_url_medium]));
        return s;
    }
    function mark(x) {
        const s = el("span", "sd-sr-ico");
        if (x.art) s.innerHTML = x.art;
        else s.append(svg(x.path || (x.kind === "coll" ? ICON.fold : x.kind === "store" ? ICON.bag : ICON.tune), 24, true));
        return s;
    }
    function row(x, words) {
        const r = el("div", "sd-sr-row is-" + x.kind);
        r.id = "sd-sr-" + items.length;
        r.setAttribute("role", "option");
        r.append(x.a ? picture(icon(x.a), "sd-sr-pic") : x.i ? picture(shopIcon(x.i), "sd-sr-pic") : x.f ? face(x.f, "sd-sr-face") : mark(x), name(x, words));
        let side = "", cls = "";
        if (x.f) { const s = status(x.f); side = s.text; cls = " is-" + s.kind; }
        else if (x.c) side = T.count((x.c.visibleApps || []).length);
        else if (x.m) side = x.what.split(",")[0] + " · " + T.count(x.m.apps.size);
        else if (x.by) side = x.by;
        else if (x.r) side = valueName(x.r);
        else if (x.a && !q && x.a.rt_last_time_played) side = when(x.a.rt_last_time_played);
        if (side) r.append(el("span", "sd-sr-side" + cls, side));
        if (x.a && stateOf(x.a) !== "running") {
            const k = el("span", "sd-sr-key", T[stateOf(x.a)]);
            k.prepend(el("kbd", "", T.key));
            r.append(k);
        }
        if (x.i) r.append(price(x.i));
        items.push(x);
        rows.push(r);
        return r;
    }
    function draw() {
        if (!opened) return;
        const last = items[sel] && items[sel].key, was = q;
        q = input.value.trim();
        const words = plain(q).split(/\s+/).filter(Boolean), groups = find(q);
        items = [];
        rows = [];
        const f = document.createDocumentFragment();
        if (scope) {
            tabBar = el("div", "sd-sr-tabs");
            tabs();
            f.append(tabBar);
        }
        groups.forEach((g) => { if (!g.list.length) return; if (g.name) f.append(el("div", "sd-sr-label", g.name)); g.list.forEach((x) => f.append(row(x, words))); });
        if (scope && !items.length) {
            if (scopeStore && !scope.shelf && !scope.failed) for (let i = 0; i < 5; i++) f.append(el("div", "sd-sr-wait"));
            else f.append(el("div", "sd-sr-none", q ? T.none : scope.failed ? T.err : T.nothing));
        }
        if (scope && scopeStore && !q && (scope.shelf || scope.failed)) f.append(row({ kind: "store", key: "shelf", name: T.whole, run: ((x) => () => shelfPage(x))(scope) }, []));
        ours = items.length;
        moved = false;
        shopT = clearTimeout(shopT);
        const mine = ++asked;
        if (q && !scope) {
            const near = groups.length && groups[0].name === T.games ? groups[0].list[0].name : "", other = written(q, near), text = q;
            tail = el("div", "sd-sr-shop");
            f.append(tail);
            const got = kept.has(text) && (!other || kept.has(other));
            if (!got) shopDraw(lastShop, true);
            const ask = () => shopFind(text, other).then((l) => { if (mine === asked && opened) shopDraw(lastShop = l); }, () => { if (mine === asked && opened) shopDraw(lastShop = [], false, true); });
            if (got) shopDraw(lastShop = joined(text, other)); else shopT = setTimeout(ask, 180);
        } else lastShop = [];
        list.replaceChildren(f);
        list.scrollTop = 0;
        const again = q === was ? items.findIndex((x) => x.key === last) : -1;
        sel = -1;
        view.__key = "";
        if (items.length) pick(again >= 0 ? again : 0); else view.textContent = "";
        panel.classList.toggle("is-bare", !items.length);
        panel.classList.toggle("is-people", items.some((x) => x.f));
        panel.classList.toggle("is-playing", items.some((x) => x.f && status(x.f).id));
    }
    /* The store's part of the list. What was found before stays until the new answer is here. */
    let tail = null, ours = 0, shopT = 0, asked = 0, lastShop = [], moved = false, pending = false;
    function shopDraw(found, waiting, failed) {
        pending = !!waiting;
        const was = sel >= ours ? items[sel] : null, words = plain(q).split(/\s+/).filter(Boolean), room = Math.max(3, Math.min(7, 11 - ours));
        items.length = rows.length = ours;
        const fresh = found.filter((i) => !isOwned(i) && i.type !== 1);
        const f = document.createDocumentFragment(), full = fresh.filter((i) => !i.type).slice(0, room), top = full.concat(fresh.filter((i) => i.type).slice(0, Math.max(0, 3 - full.length)));
        f.append(el("div", "sd-sr-label", T.store));
        top.forEach((i) => f.append(row(shop(i), words)));
        if (!top.length && waiting) for (let i = 0; i < 3; i++) f.append(el("div", "sd-sr-wait"));
        else if (!top.length) f.append(el("div", "sd-sr-none", failed ? T.err : T.empty));
        const text = q;
        f.append(row({ kind: "store", key: "store", name: T.inStore(text), run: () => storePage(text) }, []));
        tail.replaceChildren(f);
        if (!was) return;
        const at = moved ? items.findIndex((x) => x.key === was.key) : ours;
        sel = -1;
        pick(at < 0 ? Math.min(ours, items.length - 1) : at);
    }
    let viewT = 0;
    function pick(i, keys) {
        if (i < 0 || i === sel || !rows[i]) return;
        if (rows[sel]) { rows[sel].classList.remove("is-sel"); rows[sel].removeAttribute("aria-selected"); }
        const quick = sel < 0;
        if (items[sel]) items[sel].asked = 0;
        sel = i;
        rows[i].classList.add("is-sel");
        rows[i].setAttribute("aria-selected", "true");
        input.setAttribute("aria-activedescendant", rows[i].id);
        if (keys) rows[i].scrollIntoView({ block: "nearest" });
        clearTimeout(viewT);
        if (quick) show(items[i]); else viewT = setTimeout(() => { if (opened && items[sel]) show(items[sel]); }, 60);
    }

    function button(cls, text, act, sign) {
        const b = el("button", cls);
        b.type = "button";
        if (sign) b.append(svg(sign, 16));
        b.append(el("span", "", text));
        b.addEventListener("click", act);
        return b;
    }
    const then = (f) => () => { close(); f(); };
    function art(id, a) {
        const s = el("div", "sd-sr-art");
        s.append(picture(wide(id, a)));
        return s;
    }
    function title(text, act) {
        const b = el(act ? "button" : "div", "sd-sr-title", text);
        if (act) { b.type = "button"; b.addEventListener("click", act); }
        return b;
    }
    function fact(sign, label, value) {
        const f = el("span", "sd-sr-fact");
        f.title = label + ": " + value;
        f.append(svg(sign, 36), el("span", "", value));
        return f;
    }
    function facts(...x) { const d = el("div", "sd-sr-facts"); d.append(...x.filter(Boolean)); return d; }
    function acts(...x) { const d = el("div", "sd-sr-acts"); d.append(...x.filter(Boolean)); return d; }
    function covers(apps) {
        const row = el("div", "sd-sr-covers");
        apps.sort(lately).slice(0, 12).forEach((a) => row.append(picture(tall(a))));
        return row;
    }
    /* The numbers of the theme's card on a person (steam/Feed.js), under the name. */
    function person(x, who) {
        const more = el("div", "sd-sr-more sd-fd sd-uc"), card = window.__sdUserCard;
        let id = "";
        try { id = String(x.f.steamid64 || x.f.persona.m_steamid.ConvertTo64BitString()); } catch (e) {}
        if (!card || !id) return null;
        more.addEventListener("error", (e) => { if (e.target.tagName === "IMG") e.target.remove(); }, true);
        const put = (v) => {
            if (!more.isConnected || !v || !v.html) return;
            const d = el("div");
            d.innerHTML = v.html;
            const c = d.firstElementChild, take = (s) => { const n = c.querySelector(s); if (n) n.remove(); return n; };
            const level = take(".sd-fd-hvu-lvl"), line = take(".sd-fd-hvu-st"), text = who.querySelector(".sd-sr-text");
            take(".sd-fd-hvu-top");
            take(".sd-fd-hvu-now");
            who.querySelectorAll(".sd-sr-lvl, .sd-sr-since").forEach((n) => n.remove());
            if (level) who.append(el("span", "sd-sr-lvl", level.textContent));
            if (line && line.textContent) { const s = el("div", "sd-sr-since"); s.append(...line.childNodes); text.append(s); }
            more.replaceChildren(c);
        };
        setTimeout(async () => {
            if (!more.isConnected) return;
            try {
                const v = await card(id, "none", 0, false);
                put(v);
                if (v && v.more && more.isConnected) put(await card(id, "none", 0, true));
            } catch (e) {}
        }, 150);
        return more;
    }
    const VIEW = {
        game(x) {
            const a = x.a, s = stateOf(a), min = Number(a.minutes_playtime_forever) || 0;
            const go = button("sd-sr-go is-" + s, T[s], then(() => launch(a)), ICON[s]), store = inShop(a) ? button("sd-sr-two", T.storeOf, then(() => shopOf(a))) : null;
            if (s !== "running") go.title = T.key;
            if (store) store.title = T.storeKey;
            return [art(a.appid, a), title(x.name, then(x.run)),
                a.rt_last_time_played || min ? facts(a.rt_last_time_played ? fact(ICON.day, T.last, when(a.rt_last_time_played)) : null, min ? fact(ICON.clock, T.total, span(min)) : null) : null, acts(go, store)];
        },
        friend(x) {
            const s = status(x.f), who = el("div", "sd-sr-who"), text = el("div", "sd-sr-text");
            const name = title(x.name);
            if (x.also) name.append(el("small", "", x.also));
            text.append(name, el("div", "sd-sr-sub is-" + s.kind, s.kind === "game" ? T.playing(s.text) : s.text));
            who.append(face(x.f, "sd-sr-big"), text);
            return [s.id ? art(s.id, appOf(s.id)) : null, who, acts(button("sd-sr-go", T.msg, then(x.run)), button("sd-sr-two", T.profile, then(() => web("https://steamcommunity.com/profiles/" + x.f.steamid64)))), person(x, who)];
        },
        coll(x) {
            const apps = Array.from(x.c.visibleApps || []);
            return [covers(apps), title(x.name), el("div", "sd-sr-sub", T.count(apps.length)), acts(button("sd-sr-go", T.open, then(x.run)))];
        },
        maker(x) {
            return [covers(Array.from(x.m.apps)), title(x.name), el("div", "sd-sr-sub", x.what + " · " + T.mine(x.m.apps.size)),
                acts(button("sd-sr-go", T.list, x.run), button("sd-sr-two", T.store, () => enter(x, true)))];
        },
        page(x) {
            const m = mark(x);
            m.className = "sd-sr-mark";
            return [m, title(x.name), el("div", "sd-sr-sub", x.sub), acts(button("sd-sr-go", T.open, then(x.run)))];
        },
        cmd(x) {
            const m = mark(x);
            m.className = "sd-sr-mark";
            return [m, title(x.name), el("div", "sd-sr-sub", x.sub), x.asked ? el("div", "sd-sr-ask", T.sure) : null, acts(button("sd-sr-go", x.sure ? x.name : T.run, () => run(x)))];
        },
        set(x) {
            const S = window.__sdSettings, r = x.r, top = el("div", "sd-sr-setting"), put = (v) => { S.set(r.id, v); draw(); input.focus(); };
            top.append(title(x.name));
            if (r.on) {
                const b = el("button", "sd-sr-switch" + (r.value === r.on ? " is-on" : ""));
                b.type = "button";
                b.setAttribute("role", "switch");
                b.setAttribute("aria-checked", String(r.value === r.on));
                b.setAttribute("aria-label", x.name);
                b.addEventListener("click", () => put(r.value === r.on ? r.off : r.on));
                top.append(b);
            }
            let pickers = null;
            if (!r.on && r.opts) {
                pickers = el("div", "sd-sr-opts");
                r.opts.forEach((o) => { const b = button("sd-sr-opt" + (o[0] === r.value ? " is-on" : ""), o[1], () => put(o[0])); b.setAttribute("aria-pressed", String(o[0] === r.value)); pickers.append(b); });
            }
            return [el("div", "sd-sr-sub", T.settings + " · " + r.pageName), top, r.desc ? el("div", "sd-sr-desc", r.desc) : null, pickers, acts(button("sd-sr-two", T.change, then(x.run)))];
        },
        shop(x) {
            const i = x.i, b = i.basic_info || {}, r = i.release || {}, by = ((b.developers || [])[0] || (b.publishers || [])[0] || {}).name;
            const at = Number(r.original_release_date || r.steam_release_date) || 0, hero = el("div", "sd-sr-art");
            hero.append(picture(shopArt(i, "library_hero", "main_capsule", "header")));
            return [hero, title(x.name, then(x.run)), by ? el("div", "sd-sr-sub", by) : null, b.short_description ? el("div", "sd-sr-desc is-short", b.short_description) : null,
                acts(button("sd-sr-go", T.toStore, then(x.run)), price(i, true), at && !r.is_coming_soon ? fact(ICON.day, T.out, new Date(at * 1000).toLocaleDateString(LANG, { month: "short", year: "numeric" })) : null)];
        },
        store(x) {
            if (x.key === "shelf") return [mark(x), title(scope.name), el("div", "sd-sr-sub", scope.what), acts(button("sd-sr-two", T.toStore, then(x.run)))].map((n, i) => { if (!i) n.className = "sd-sr-mark"; return n; });
            const text = q, mine = ++seq, wrap = el("div", "sd-sr-store"), say = (t) => wrap.replaceChildren(el("div", "sd-sr-none", t));
            const fill = (found) => {
                if (mine !== seq) return;
                if (!found.length) { wrap.textContent = ""; return; }
                wrap.replaceChildren(...found.map((i) => {
                    const b = el("button", "sd-sr-item");
                    b.type = "button";
                    b.append(picture(shopArt(i, "small_capsule", "header")), el("span", "sd-sr-name", i.name), price(i));
                    b.addEventListener("click", then(shop(i).run));
                    return b;
                }));
            };
            if (kept.has(text) && lastShop.length) fill(lastShop);
            else {
                say(T.wait);
                setTimeout(() => { if (mine === seq) storeAsk(text).then(fill, () => { if (mine === seq) say(T.err); }); }, 180);
            }
            return [wrap, acts(button("sd-sr-two", T.all, then(() => storePage(text))))];
        },
    };
    function show(x) {
        if (view.__key === x.key) return;
        view.__key = x.key;
        if (x.kind !== "store") seq++;
        view.className = "sd-sr-view is-" + x.kind;
        view.replaceChildren(...VIEW[x.kind](x).filter(Boolean));
        view.classList.toggle("has-art", !!view.querySelector(".sd-sr-art"));
    }

    /* Store and community pages are drawn by another browser above this window; it goes below while the list is open. */
    let below = null, lastReal = -1e9;
    const hooked = new WeakSet(), hookedAll = [];
    function pageBrowser() {
        try { const b = O.MainWindowBrowserManager.m_browser; if (b && typeof b.AddGlass === "function") return b; } catch (e) {}
        try { const b = O.SteamUIStore.WindowStore.MainWindowInstance.GetStoreBrowser(); return b && b.GetBrowser ? b.GetBrowser() : null; } catch (e) { return null; }
    }
    function under(on) {
        const b = on ? pageBrowser() : below;
        if (on === !!below || !b) return;
        try { if (!hooked.has(b) && typeof b.on === "function") { b.on("input-blocked", blocked); hooked.add(b); hookedAll.push(b); } } catch (e) {}
        try { b.AddGlass(on, "darkblur"); } catch (e) {}
        try { b.SetWindowStackingOrder(on ? 2 : 1); } catch (e) {}
        try { b.SetBlockInput(on); } catch (e) {}
        below = on ? b : null;
        root.classList.toggle("sd-vx-under", on);
    }
    /* A click over that browser arrives without a place; it is looked up from the mouse. */
    function blocked() {
        if (!below) return;
        const t = performance.now();
        setTimeout(async () => {
            if (!below || Math.abs(lastReal - t) < 350) return;
            let str = "", me = null;
            try { str = String(await window.SteamClient.Window.GetMousePositionDetails()); me = await window.SteamClient.Window.GetWindowDimensions(); } catch (e) {}
            const m = /x=(-?[\d.]+)&y=(-?[\d.]+)/.exec(str), k = window.devicePixelRatio || 1;
            const at = m ? document.elementFromPoint(+m[1] / k - (me && typeof me.x === "number" ? me.x : window.screenX), +m[2] / k - (me && typeof me.y === "number" ? me.y : window.screenY)) : null;
            if (!at || !box.contains(at)) { close(); return; }
            const hit = at.closest(".sd-sr-row, .sd-sr button");
            if (hit) hit.click();
        }, 120);
    }
    document.addEventListener("pointerdown", (e) => {
        if (e.isTrusted) lastReal = performance.now();
        if (opened && !box.contains(e.target)) close();
    }, true);

    const HIST = "._2D64jIEK7wpUR_NlObDW76 > ._25lBLzuVeYAUG279up4xP8";
    function histClick(i) {
        const b = document.querySelectorAll(HIST)[i];
        if (b) b.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
    }
    /* Steam gives an arrow no click handler while there is nowhere to go. */
    function dead(arrow) {
        const k = Object.keys(arrow).find((x) => x.startsWith("__reactProps"));
        return !!k && !!arrow[k] && !arrow[k].onClick;
    }
    let shownAt = 0, shown = true;
    function histDraw() {
        const h = document.querySelectorAll(HIST), now = Date.now();
        if (h.length >= 2 && now - shownAt > 5000) {
            shownAt = now;
            shown = getComputedStyle(h[0]).display !== "none";
        }
        const on = h.length >= 2 && shown;
        if (hist.box.hidden === on) hist.box.hidden = !on;
        if (on) hist.btns.forEach((x, i) => { const off = dead(h[i]); if (x.disabled !== off) x.disabled = off; });
    }

    document.addEventListener("keydown", (e) => {
        if (e.code !== "Space" || !e.ctrlKey || e.shiftKey || e.altKey || e.metaKey || !box) return;
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) { if (opened) close(); else open(); }
    }, true);
    const heard = new WeakSet();
    function listen() {
        let b = null;
        try { b = O.MainWindowBrowserManager.m_browser; } catch (e) { return; }
        if (!b || heard.has(b) || typeof b.on !== "function") return;
        heard.add(b);
        b.on("message", (msg) => { if (msg === "sd-search" && box && !opened) open(); });
    }
    try { O.SteamUIStore.WindowStore.MainWindowInstance.m_history.listen(() => { if (opened) close(); }); } catch (e) {}
    window.addEventListener("unload", () => {
        under(false);
        hookedAll.forEach((b) => { try { b.off("input-blocked", blocked); } catch (e) {} });
    });

    window.__sdSearch = {
        /* The side bar calls this whenever it refreshes. */
        refresh() {
            if (!box || !box.isConnected) build();
            histDraw();
            listen();
        },
        remove() { close(); if (box) box.remove(); box = null; },
        contains: (n) => !!box && box.contains(n),
        /* The library's games for some words, best first. */
        games: (text, max) => best((nav() ? nav().games() : []).map(game), plain(text).split(/\s+/).filter(Boolean), max, (x, y) => lately(x.a, y.a)).list.map((x) => x.a),
        open,
        close,
    };
})();
