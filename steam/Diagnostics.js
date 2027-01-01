/* Diagnostics panel; loaded only when its setting is on. */
(function () {
    "use strict";
    if (window.__sdDiagnostics) return;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const lang = (function () {
        try {
            const q = new URLSearchParams(O.location.search).get("LANGUAGE");
            if (q) return q;
            const l = O.LocalizationManager && O.LocalizationManager.m_rgLocalesToUse;
            if (Array.isArray(l) && l[0]) return l[0];
        } catch (e) {}
        return document.documentElement.lang || navigator.language || "";
    })();
    const TR = /^(turkish|tr)/i.test(lang);

    const T = TR ? {
        title: "BAHADEX Tema Tanılama",
        ok: "Sağlıklı", warn: "Uyarı", fail: "Sorun Var",
        rescan: "Yeniden Tara", copy: "Raporu Kopyala", copied: "Kopyalandı ✓",
        clear: "Temizle", close: "Kapat",
        kpiMod: "Çekirdek Modüller", kpiApi: "Steam API", kpiDom: "DOM & CSS", kpiErr: "Oturum Hataları",
        tabOverview: "Genel Bakış", tabPerf: "Performans", tabModules: "Modüller", tabApiDom: "API & DOM", tabErrors: "JS Hataları",
        allGood: "Tüm temel BAHADEX modülleri, Steam iç API'leri ve CSS/DOM çapaları sağlıklı görünüyor.",
        secIssues: "Tespit Edilen Sorunlar / Uyarılar",
        secEnv: "Ortam & Tema Özeti",
        secCoreMod: "Çekirdek Modüller (Patches)",
        secCondMod: "Koşullu Modüller (Ayarlara Bağlı)",
        secApis: "Steam İç API Sözleşmeleri",
        secDom: "CSS Değişkenleri & DOM Çapaları",
        secStutters: "Son Takılma ve Gecikme Olayları (>50 ms)",
        noErrors: "Bu oturumda yakalanan JS hatası yok.",
        noStutters: "Henüz >50 ms takılma veya ana iş parçacığı gecikmesi kaydedilmedi.",
        pillTip: "BAHADEX Canlı Performans & Tanılama (tıkla veya Ctrl+Alt+Shift+D)",
        modeTip: "Görünüm modunu değiştir: Tam HUD → Kompakt → Nokta",
        footHint: "Kısayol: Ctrl+Alt+Shift+D · Kapatmak için Ayarlar → Pencere → Tema Tanılama",
        loaded: "Yüklü", missing: "Eksik", off: "Kapalı", notFound: "Yok",
        envThemeLinks: "BAHADEX CSS Dosyası", envAccent: "Vurgu Rengi", envSurface: "Yüzey Rengi",
        envVertex: "Vertex Yan Menü", envViewport: "Pencere Boyutu", envLang: "Dil",
        envStorage: "BAHADEX Depolama", envCorrupt: "Bozuk JSON Kaydı",
        perfFps: "Canlı FPS", perfAvgFt: "Ort. Frametime", perfPeak: "Pik / P99 (5sn)",
        perfStutters: "Takılmalar (>50ms)", perfHeap: "JS Bellek (RAM)", perfDom: "DOM Düğümü",
        graphTitle: "Canlı Frametime Grafiği (son 120 kare)",
        graphLegend: "Yeşil ≤18ms · Sarı ≤50ms · Kırmızı >50ms",
        peakLbl: "Pik", lagLbl: "Gecikme",
        issueMissingMods: (arr) => "Yüklenmeyen çekirdek modüller: " + arr.join(", "),
        issueMissingApis: (arr) => "Eksik Steam iç API'leri: " + arr.join(", "),
        issueMissingCss: "BAHADEX CSS enjeksiyonu eksik veya tema değişkenleri okunamadı.",
        issueVertexOff: "Vertex CSS aktif görünüyor ancak #sd-vx yan menü DOM'da oluşmadı.",
        issueMissingAnchors: (arr) => "Eşleşmeyen Steam DOM çapaları (Steam güncellemesi kaynaklı olabilir): " + arr.join(", "),
        issueCorruptLs: (arr) => "Bozuk JSON içeren localStorage kayıtları: " + arr.join(", "),
        issueErrors: (n) => "Bu oturumda " + n + " adet JS hatası yakalandı (JS Hataları sekmesine bakın).",
    } : {
        title: "BAHADEX Theme Diagnostics",
        ok: "Healthy", warn: "Warning", fail: "Issues Found",
        rescan: "Re-scan", copy: "Copy Report", copied: "Copied ✓",
        clear: "Clear", close: "Close",
        kpiMod: "Core Modules", kpiApi: "Steam APIs", kpiDom: "DOM & CSS", kpiErr: "Session Errors",
        tabOverview: "Overview", tabPerf: "Performance", tabModules: "Modules", tabApiDom: "API & DOM", tabErrors: "JS Errors",
        allGood: "All core BAHADEX modules, Steam internal APIs, and CSS/DOM anchors look healthy.",
        secIssues: "Detected Issues & Warnings",
        secEnv: "Environment & Theme Summary",
        secCoreMod: "Core Modules (Patches)",
        secCondMod: "Conditional Modules (Settings-Driven)",
        secApis: "Steam Internal API Contracts",
        secDom: "CSS Variables & DOM Anchors",
        secStutters: "Recent Stutters & Main-Thread Lag (>50 ms)",
        noErrors: "No JS errors captured during this session.",
        noStutters: "No >50 ms stutters or main-thread lag spikes recorded yet.",
        pillTip: "BAHADEX Live Performance & Diagnostics (click or Ctrl+Alt+Shift+D)",
        modeTip: "Cycle HUD mode: Full HUD → Compact → Dot",
        footHint: "Shortcut: Ctrl+Alt+Shift+D · Turn off in BAHADEX Settings → Connections & upkeep",
        loaded: "Loaded", missing: "Missing", off: "Off", notFound: "Missing",
        envThemeLinks: "BAHADEX CSS Links", envAccent: "Accent Color", envSurface: "Surface Color",
        envVertex: "Vertex Sidebar", envViewport: "Viewport", envLang: "Language",
        envStorage: "BAHADEX Storage", envCorrupt: "Corrupt JSON Keys",
        perfFps: "Live FPS", perfAvgFt: "Avg Frametime", perfPeak: "Peak / P99 (5s)",
        perfStutters: "Stutters (>50ms)", perfHeap: "JS Heap (RAM)", perfDom: "DOM Nodes",
        graphTitle: "Live Frametime Graph (last 120 frames)",
        graphLegend: "Green ≤18ms · Amber ≤50ms · Red >50ms",
        peakLbl: "Peak", lagLbl: "Lag",
        issueMissingMods: (arr) => "Core modules not loaded: " + arr.join(", "),
        issueMissingApis: (arr) => "Missing Steam internal APIs: " + arr.join(", "),
        issueMissingCss: "BAHADEX CSS injection missing or theme variables empty.",
        issueVertexOff: "Vertex CSS is enabled, but #sd-vx sidebar did not mount.",
        issueMissingAnchors: (arr) => "Missing Steam DOM anchors (possible Steam update): " + arr.join(", "),
        issueCorruptLs: (arr) => "Corrupt JSON localStorage keys: " + arr.join(", "),
        issueErrors: (n) => n + " JS error(s) captured in this session (see JS Errors tab).",
    };

    /* What a bug report needs first: versions, colours, key settings and the other plugins. */
    const env = { theme: "?", millennium: "?", steam: "?", os: "?", colors: "?", plugins: "?", price: "?", store: "?", hover: "?" };
    (function readEnv() {
        try {
            O.MILLENNIUM_API.ffi("core", "Core_GetStartConfig")().then((raw) => {
                const c = typeof raw === "string" ? JSON.parse(raw) : raw;
                const at = c.active_theme || {}, on = Array.isArray(c.enabledPlugins) ? c.enabledPlugins : [];
                const cond = (c.conditions || {})[at.native] || {};
                env.theme = String((at.data && at.data.version) || "?");
                env.millennium = String(c.millenniumVersion || "?");
                env.colors = String(cond.Theme || "?");
                env.price = String(cond["Price Conversion"] || "Off") + (cond["Target Currency"] ? " (" + String(cond["Target Currency"]).slice(0, 3) + ")" : "");
                env.store = String(cond["Store Game Page"] || "?");
                env.hover = String(cond["Cover Hover"] || "?");
                env.plugins = on.map((x) => (typeof x === "string" ? x : x && (x.name || (x.data && x.data.name)) || "")).filter((x) => x && x !== "core").join(", ") || "none";
            }).catch(() => {});
            O.SteamClient.System.GetSystemInfo().then((i) => {
                env.steam = String(i.sSteamBuildDate || "?");
                env.os = String(i.sOSName || "?");
            }).catch(() => {});
        } catch (e) {}
    })();
    /* The report is made to be posted in public. */
    const clean = (t) => String(t)
        .replace(/\b7656119\d{10}\b/g, "[steamid]")
        .replace(/(steamcommunity\.com\/(?:id|profiles)\/)[^/\s?#)]+/gi, "$1[name]")
        .replace(/(userdata[\\/])\d+/gi, "$1[account]")
        .replace(/([a-z]:[\\/]+users[\\/]+|\/home\/)[^\\/\s]+/gi, "$1[name]")
        .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[mail]")
        .replace(/([?&](?:key|token|access_token|sessionid|steamid)=)[^&\s)]+/gi, "$1[removed]");

    const MAX_ERR = 50;
    const errors = [];
    function pushErr(kind, message, source) {
        errors.unshift({
            time: new Date().toLocaleTimeString(),
            kind: kind,
            message: String(message || "Unknown error").slice(0, 400),
            source: String(source || "").slice(0, 260),
        });
        if (errors.length > MAX_ERR) errors.length = MAX_ERR;
        scheduleRefresh();
    }
    window.addEventListener("error", function (ev) {
        const src = ev.filename ? (ev.filename + (ev.lineno ? ":" + ev.lineno : "")) : "";
        pushErr("error", ev.message || (ev.error && ev.error.message), src);
    });
    window.addEventListener("unhandledrejection", function (ev) {
        const r = ev.reason;
        const msg = r && r.message ? r.message : String(r || "Unhandled rejection");
        const src = r && r.stack ? String(r.stack).split("\n")[1] || "" : "";
        pushErr("promise", msg, src.trim());
    });

    function isVisibleEl(el) {
        if (!el) return false;
        try {
            const r = el.getBoundingClientRect();
            if (r.width < 20 || r.height < 20) return false;
            const cs = getComputedStyle(el);
            return cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0";
        } catch (e) { return false; }
    }
    function detectActiveView() {
        try {
            if (isVisibleEl(document.querySelector(".MillenniumDesktopSidebar"))) return "Millennium Settings";
            if (window.__sdFeed && typeof window.__sdFeed.isOpen === "function" && window.__sdFeed.isOpen()) return "BAHADEX Feed";
            if (window.__sdYearRev && typeof window.__sdYearRev.isOpen === "function" && window.__sdYearRev.isOpen()) return "Year in Review";
            if (window.__sdCal && typeof window.__sdCal.isOpen === "function" && window.__sdCal.isOpen()) return "Release Calendar";
            if (window.__sdAchPage && typeof window.__sdAchPage.isOpen === "function" && window.__sdAchPage.isOpen()) return "Achievements Stats";
            const nav = O.SteamUIStore && O.SteamUIStore.GetFocusedWindowInstance && O.SteamUIStore.GetFocusedWindowInstance();
            const loc = nav && nav.Navigator && nav.Navigator.location && nav.Navigator.location.pathname;
            if (loc) return String(loc);
            if (isVisibleEl(document.querySelector(".Rt1W3uXgXFk-"))) return "Game Page";
            if (isVisibleEl(document.querySelector("._3Sb2o_mQ30IDRh0C72QUUu"))) return "Library Home";
        } catch (e) {}
        return document.title || "Steam";
    }

    const RING_LEN = 360;
    const GRAPH_FRAMES = 120;
    const FPS_WINDOW_MS = 1000;
    const ftRing = new Float32Array(RING_LEN);
    let ftHead = 0, ftCount = 0;
    const MAX_STUTTERS = 30;
    const stutters = [];

    const perf = {
        fps: 0,
        avgMs: 0,
        peakMs: 0,
        p99Ms: 0,
        heapUsedMB: 0,
        heapTotalMB: 0,
        domNodes: 0,
        recentStutterCount: 0,
        recentWorstMs: 0,
        totalStutters: 0,
    };

    let lastFrameTs = 0;
    let lastHudDraw = 0;
    let lastDomCountTs = 0;
    let recentSpikeTs = 0;
    let recentPeak5s = 0;
    let recentPeak5sTs = 0;
    let lastStutterRecTs = 0;

    function recordStutter(kind, durationMs) {
        const nowTs = performance.now();
        if (nowTs - lastStutterRecTs < 120 && stutters.length && stutters[0].ms >= durationMs - 10) return;
        lastStutterRecTs = nowTs;
        perf.totalStutters++;
        recentSpikeTs = nowTs;
        if (durationMs > perf.recentWorstMs) perf.recentWorstMs = Math.round(durationMs);
        stutters.unshift({
            time: new Date().toLocaleTimeString(),
            kind: kind,
            ms: Math.round(durationMs),
            view: detectActiveView(),
            heapMB: perf.heapUsedMB,
            dom: perf.domNodes,
        });
        if (stutters.length > MAX_STUTTERS) stutters.length = MAX_STUTTERS;
    }

    try {
        if (typeof PerformanceObserver === "function") {
            const po = new PerformanceObserver(function (list) {
                if (document.hidden) return;
                const entries = list.getEntries();
                for (let i = 0; i < entries.length; i++) {
                    const dur = entries[i].duration;
                    if (dur >= 50) recordStutter("LongTask", dur);
                }
            });
            po.observe({ entryTypes: ["longtask"] });
        }
    } catch (e) {}

    function samplePerfSummary(nowTs) {
        if (ftCount > 0) {
            let sum = 0, maxV = 0, n = 0;
            const tmp = [];
            for (let i = 0; i < ftCount; i++) {
                const idx = (ftHead - 1 - i + RING_LEN) % RING_LEN;
                const v = ftRing[idx];
                sum += v;
                n++;
                if (v > maxV) maxV = v;
                tmp.push(v);
                if (sum >= FPS_WINDOW_MS) break;
            }
            tmp.sort((a, b) => a - b);
            perf.avgMs = Math.round((sum / n) * 10) / 10;
            perf.fps = sum > 0 ? Math.min(999, Math.round((n * 1000) / sum)) : 0;
            perf.p99Ms = Math.round(tmp[Math.min(tmp.length - 1, Math.floor(tmp.length * 0.95))] * 10) / 10;
            if (maxV >= recentPeak5s || nowTs - recentPeak5sTs > 5000) {
                recentPeak5s = Math.round(maxV * 10) / 10;
                recentPeak5sTs = nowTs;
            }
            perf.peakMs = recentPeak5s;
        }
        try {
            if (performance.memory) {
                perf.heapUsedMB = Math.round(performance.memory.usedJSHeapSize / 1048576);
                perf.heapTotalMB = Math.round(performance.memory.totalJSHeapSize / 1048576);
            }
        } catch (e) {}
        if (nowTs - lastDomCountTs > 5000 || !perf.domNodes) {
            lastDomCountTs = nowTs;
            try { perf.domNodes = document.getElementsByTagName("*").length; } catch (e) {}
        }
        if (nowTs - recentSpikeTs > 10000) {
            perf.recentWorstMs = 0;
        }
    }

    function drawSparkline(canvas, samplesToShow, isLarge) {
        if (!canvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let cssW = isLarge ? (canvas._sdW || 0) : 72;
        let cssH = isLarge ? (canvas._sdH || 0) : 18;
        if (isLarge && (!cssW || !cssH)) {
            cssW = canvas._sdW = canvas.clientWidth || 760;
            cssH = canvas._sdH = canvas.clientHeight || 110;
        }
        const pw = Math.round(cssW * dpr);
        const ph = Math.round(cssH * dpr);
        if (canvas.width !== pw || canvas.height !== ph) {
            canvas.width = pw;
            canvas.height = ph;
        }
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.clearRect(0, 0, pw, ph);

        const maxScale = isLarge ? 80 : 36;
        if (isLarge) {
            ctx.save();
            ctx.setLineDash([4 * dpr, 4 * dpr]);
            ctx.lineWidth = 1 * dpr;
            const y16 = ph - (16.6 / maxScale) * ph;
            ctx.strokeStyle = "rgba(74, 222, 128, 0.25)";
            ctx.beginPath(); ctx.moveTo(0, y16); ctx.lineTo(pw, y16); ctx.stroke();
            const y50 = ph - (50 / maxScale) * ph;
            ctx.strokeStyle = "rgba(248, 113, 113, 0.32)";
            ctx.beginPath(); ctx.moveTo(0, y50); ctx.lineTo(pw, y50); ctx.stroke();
            ctx.restore();
        }

        const count = Math.min(ftCount, samplesToShow);
        if (count === 0) return;
        const barW = pw / samplesToShow;
        const gap = Math.max(0.5 * dpr, barW * 0.18);
        const minH = isLarge ? (3 * dpr) : (3 * dpr);

        for (let i = 0; i < count; i++) {
            const idx = (ftHead - count + i + RING_LEN) % RING_LEN;
            const ms = ftRing[idx];
            const ratio = Math.min(1, ms / maxScale);
            const h = Math.max(minH, ratio * (ph - 2 * dpr));
            const x = (samplesToShow - count + i) * barW;
            const y = ph - h;

            if (ms > 50) ctx.fillStyle = "#f87171";
            else if (ms > 20) ctx.fillStyle = "#fbbf24";
            else ctx.fillStyle = "#4ade80";

            ctx.fillRect(x, y, Math.max(1 * dpr, barW - gap), h);
        }
    }

    let stopped = false;
    function onFrame(nowTs) {
        if (stopped) return;
        if (!document.hidden) {
            if (lastFrameTs > 0) {
                const dt = nowTs - lastFrameTs;
                if (dt > 0 && dt < 2000) {
                    ftRing[ftHead] = dt;
                    ftHead = (ftHead + 1) % RING_LEN;
                    if (ftCount < RING_LEN) ftCount++;
                    if (dt >= 65) recordStutter("FrameDrop", dt);
                }
            }
            lastFrameTs = nowTs;

            if (nowTs - lastHudDraw >= 500) {
                lastHudDraw = nowTs;
                samplePerfSummary(nowTs);
                updateHudTelemetry();
                if (backdrop && backdrop.classList.contains("is-open") && activeTab === "perf") {
                    updatePerfTabLive();
                }
            }
        } else {
            lastFrameTs = 0;
        }
        requestAnimationFrame(onFrame);
    }

    document.addEventListener("visibilitychange", function () {
        if (document.hidden) lastFrameTs = 0;
    });

    const CORE_MODULES = [
        ["TimerGuard", "__sdTimerGuard"],
        ["StartupScreen", "__sdStartupScreen"],
        ["GamePageLayout", "__sdGamePageLayout"],
        ["Franchise", "__sdFranchise"],
        ["GamePageMinimal", "__sdGameMinimalOwner"],
        ["GameOverrides", "__sdGameOverrides"],
        ["Playtime", "__sdPlay"],
        ["ReleaseCalendar", "__sdCal"],
        ["YearInReview", "__sdYearRev"],
        ["FeedData", "__sdFeedData"],
        ["Feed", "__sdFeed"],
        ["SpecialOffersBlock", "__sdSpecialOffersBlock"],
        ["LibraryCapsuleTilt", "__sdCapsuleTilt"],
        ["LibraryJump", "__sdLibraryJump"],
        ["SearchPanel", "__sdSearch"],
        ["GameMakers", "__sdMakers"],
        ["CollectionFan", "__sdCollectionFan"],
        ["CollectionCoverSize", "__sdCollectionCoverSize"],
        ["LibraryToolbar", "__sdToolbar"],
        ["LibrarySortDir", "__sdSortDir"],
        ["LibrarySizes", "__sdLibSizes"],
        ["GameHoverCard", "__sdGameHoverCard"],
        ["Tooltips", "__sdTooltips"],
        ["LibrarySidebarToggle", "__sdSidebarToggle"],
        ["SettingsPanel", "__sdSettingsPanel"],
        ["BackupPanel", "__sdBackupPanel"],
        ["ThemeColorsInTheme", "__sdThemeColors"],
        ["ReviewScores", "__sdReviewScores"],
        ["AchievementSets", "__sdAchSets"],
        ["AchievementTiers", "__sdAchTiers"],
        ["AchievementStats", "__sdAchStats"],
        ["AchievementCache", "__sdAchCache"],
        ["WorkshopSubscriptions", "__sdWorkshop"],
        ["SettingsWindow", "__sdSettings"],
        ["ThemeClock", "__sdClock"],
        ["UpdateNotes", "__sdUpdates"],
        ["Welcome", "__sdWelcome"],
        ["GameColor", "__sdGameColor"],
        ["WhatsNew", "__sdWhatsNew"],
        ["ActivityNews", "__sdActivityNews"],
        ["GameNotes", "__sdGameNotes"],
        ["FriendsPlay", "__sdFriendsPlay"],
        ["LibrarySortFilter", "__sdSortFilter"],
        ["ReleaseDates", "__sdReleaseDates"],
        ["RatingFaces", "sdRating"],
        ["SteamRatings", "sdSteamScore"],
        ["EarlyAccess", "sdEarly"],
        ["DataJobs", "sdJobs"],
        ["DownloadBar", "__sdDownloadBar"],
        ["LibraryMenu", "__sdLibraryMenu"],
        ["MediaManager", "__sdMediaMgr"],
        ["DelistedGames", "__sdDelistedUI"],
        ["LibraryFilterReset", "__sdFilterReset"],
        ["StoreFriends", "__sdStoreFriends"],
        ["PageMotion", "__sdMotion"],
        ["AccentSpinner", "__sdAccentSpinner"],
    ];

    const COND_MODULES = [
        ["Vertex (Main Menu)", "__sdVertex"],
        ["PageTransition", "__sdPageTransition"],
        ["NextUp", "__sdNextUp"],
        ["CoverPlay", "__sdCoverPlay"],
        ["BlurPrivate", "__sdBlur"],
        ["ContinuePlaying", "__sdContinue"],
        ["LastTwoWeeks", "__sdTwoWeeks"],
        ["HomeTop", "__sdHomeTop"],
        ["Diagnostics", "__sdDiagnostics"],
    ];

    function hasPath(obj, parts) {
        try {
            let cur = obj;
            for (let i = 0; i < parts.length; i++) {
                if (!cur) return false;
                cur = cur[parts[i]];
            }
            return typeof cur === "function" || typeof cur === "object";
        } catch (e) { return false; }
    }

    function probeRect(sel) {
        try {
            const el = document.querySelector(sel);
            if (!el) return { ok: false, count: 0, w: 0, h: 0 };
            const r = el.getBoundingClientRect();
            return { ok: true, count: document.querySelectorAll(sel).length, w: Math.round(r.width), h: Math.round(r.height) };
        } catch (e) {
            return { ok: false, count: 0, w: 0, h: 0 };
        }
    }

    let lastReport = null;

    function runCheck() {
        const cs = getComputedStyle(document.documentElement);
        const cssVar = (n) => { try { return cs.getPropertyValue(n).trim(); } catch (e) { return ""; } };

        const links = Array.prototype.map.call(document.querySelectorAll('link[rel="stylesheet"]'), (l) => l.href || "");
        const bahadexLinks = links.filter((h) => /bahadex/i.test(h)).length;

        const css = {
            bahadexLinks: bahadexLinks,
            totalLinks: links.length,
            accent: cssVar("--accent"),
            surface1: cssVar("--surface-1"),
            white: cssVar("--bx-text"),
            vxOn: cssVar("--sd-vx"),
            vxSide: cssVar("--sd-vx-side") || "left",
        };

        const coreMods = CORE_MODULES.map((m) => ({ name: m[0], key: m[1], ok: !!window[m[1]] }));
        const condMods = COND_MODULES.map((m) => ({ name: m[0], key: m[1], ok: !!window[m[1]] }));

        const apis = [
            { name: "SteamClient", ok: hasPath(O, ["SteamClient"]) || hasPath(window, ["SteamClient"]) },
            { name: "SteamClient.URL.ExecuteSteamURL", ok: hasPath(O, ["SteamClient", "URL", "ExecuteSteamURL"]) || hasPath(window, ["SteamClient", "URL", "ExecuteSteamURL"]) },
            { name: "SteamClient.Browser", ok: hasPath(O, ["SteamClient", "Browser"]) || hasPath(window, ["SteamClient", "Browser"]) },
            { name: "SteamUIStore.Navigate", ok: hasPath(O, ["SteamUIStore", "Navigate"]) },
            { name: "LocalizationManager.LocalizeIfToken", ok: hasPath(O, ["LocalizationManager", "LocalizeIfToken"]) },
            { name: "appStore", ok: hasPath(O, ["appStore"]) },
            { name: "collectionStore", ok: hasPath(O, ["collectionStore"]) },
            { name: "appDetailsStore", ok: hasPath(O, ["appDetailsStore"]) },
            { name: "friendStore", ok: hasPath(O, ["friendStore"]) },
            { name: "uiStore", ok: hasPath(O, ["uiStore"]) },
            { name: "appActivityStore", ok: hasPath(O, ["appActivityStore"]) },
            { name: "g_FriendsUIApp", ok: hasPath(O, ["g_FriendsUIApp"]) },
        ];

        const anchors = [
            Object.assign({ name: "Vertex Sidebar (#sd-vx)", critical: css.vxOn === "on" }, probeRect("#sd-vx")),
            Object.assign({ name: "Vertex Search (#sd-vx-search)", critical: false }, probeRect("#sd-vx-search")),
            Object.assign({ name: "Steam OuterFrame", critical: true }, probeRect("._3mz8wQ6Q44B8P7pzPP4Iyw")),
            Object.assign({ name: "Steam SuperNav", critical: true }, probeRect("._2D64jIEK7wpUR_NlObDW76")),
            Object.assign({ name: "Steam URL Bar", critical: false }, probeRect(".MZPxEZcxAGtPDf1NYtouS")),
            Object.assign({ name: "Steam Bell", critical: false }, probeRect(".RtSv39ZoBOySnb8XQ5hJf")),
        ];

        let lsKeys = 0, lsBytes = 0;
        const lsCorrupt = [];
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (!k || !/^(sd-|BAHADEX\.)/.test(k)) continue;
                lsKeys++;
                const val = localStorage.getItem(k) || "";
                lsBytes += k.length + val.length;
                if (val.startsWith("{") || val.startsWith("[")) {
                    try { JSON.parse(val); } catch (e) { lsCorrupt.push(k); }
                }
            }
        } catch (e) {}

        const findings = [];
        const missMods = coreMods.filter((m) => !m.ok).map((m) => m.name);
        if (missMods.length) findings.push({ level: "fail", text: T.issueMissingMods(missMods) });

        const missApis = apis.filter((a) => !a.ok).map((a) => a.name);
        if (missApis.length) findings.push({ level: "fail", text: T.issueMissingApis(missApis) });

        if (!css.bahadexLinks || !css.accent || !css.surface1) {
            findings.push({ level: "fail", text: T.issueMissingCss });
        }

        const vxAnchor = anchors[0];
        if (css.vxOn === "on" && (!vxAnchor.ok || vxAnchor.w === 0 || vxAnchor.h === 0)) {
            findings.push({ level: "fail", text: T.issueVertexOff });
        }

        const missAnchors = anchors.slice(2).filter((a) => !a.ok).map((a) => a.name);
        if (missAnchors.length) {
            findings.push({ level: "warn", text: T.issueMissingAnchors(missAnchors) });
        }

        if (lsCorrupt.length) {
            findings.push({ level: "fail", text: T.issueCorruptLs(lsCorrupt) });
        }

        if (errors.length) {
            findings.push({ level: "warn", text: T.issueErrors(errors.length) });
        }

        const failCount = findings.filter((f) => f.level === "fail").length;
        const warnCount = findings.filter((f) => f.level === "warn").length;
        const status = failCount > 0 ? "fail" : (warnCount > 0 ? "warn" : "ok");

        lastReport = {
            checkedAt: new Date().toLocaleTimeString(),
            status: status,
            failCount: failCount,
            warnCount: warnCount,
            viewport: window.innerWidth + "×" + window.innerHeight,
            lang: lang || "unknown",
            css: css,
            coreMods: coreMods,
            condMods: condMods,
            apis: apis,
            anchors: anchors,
            storage: { keys: lsKeys, kb: Math.round(lsBytes / 102.4) / 10, corrupt: lsCorrupt },
            perf: Object.assign({}, perf),
            stutters: stutters.slice(),
            errors: errors.slice(),
            findings: findings,
        };
        return lastReport;
    }

    function formatMarkdown(r) {
        const lines = [];
        const coreOk = r.coreMods.filter((m) => m.ok).length;
        const apiOk = r.apis.filter((a) => a.ok).length;
        const domOk = r.anchors.filter((a) => a.ok).length;
        lines.push("## BAHADEX In-Theme Diagnostics & Performance Report");
        lines.push("- **Versions:** BAHADEX " + env.theme + " (" + env.colors + ") · Millennium " + env.millennium + " · Steam " + env.steam + " · " + env.os);
        lines.push("- **Key Settings:** Price=" + env.price + " · Store=" + env.store + " · CoverHover=" + env.hover);
        lines.push("- **Other plugins:** " + env.plugins);
        lines.push("- **Status:** " + r.status.toUpperCase() + " (fail: " + r.failCount + ", warn: " + r.warnCount + ") · " + r.checkedAt);
        lines.push("- **Performance:** " + perf.fps + " FPS · Avg " + perf.avgMs + " ms · 5s Peak " + perf.peakMs + " ms · Stutters(>50ms): " + perf.totalStutters + " · Heap: " + perf.heapUsedMB + "/" + perf.heapTotalMB + " MB · DOM: " + perf.domNodes);
        lines.push("- **Viewport:** " + r.viewport + " · **Lang:** " + r.lang);
        lines.push("- **CSS:** links=" + r.css.bahadexLinks + ", --accent=" + (r.css.accent || "none") + ", --surface-1=" + (r.css.surface1 || "none") + ", Vertex=" + (r.css.vxOn || "off") + " (" + r.css.vxSide + ")");
        lines.push("- **Modules:** " + coreOk + "/" + r.coreMods.length + " core loaded");
        const missM = r.coreMods.filter((m) => !m.ok).map((m) => m.name);
        if (missM.length) lines.push("  - Missing: " + missM.join(", "));
        lines.push("- **Steam APIs:** " + apiOk + "/" + r.apis.length + " intact");
        const missA = r.apis.filter((a) => !a.ok).map((a) => a.name);
        if (missA.length) lines.push("  - Missing: " + missA.join(", "));
        lines.push("- **DOM Anchors:** " + domOk + "/" + r.anchors.length + " found");
        r.anchors.forEach((a) => {
            lines.push("  - " + (a.ok ? "[OK]" : "[MISS]") + " " + a.name + (a.ok ? " (" + a.w + "x" + a.h + "px)" : ""));
        });
        lines.push("- **Storage:** " + r.storage.keys + " keys, " + r.storage.kb + " KB, corrupt=" + r.storage.corrupt.length);
        try {
            const jobs = window.sdJobs && typeof window.sdJobs.all === "function" ? window.sdJobs.all() : [];
            if (jobs.length) {
                const jTxt = jobs.map((j) => j.id + "=" + j.state + (j.at ? "(" + new Date(j.at).toISOString().slice(0, 10) + ")" : j.day ? "(d" + j.day + ")" : "(never)")).join(", ");
                lines.push("- **Library Data (DataJobs):** " + jTxt);
            }
        } catch (e) {}
        if (stutters.length) {
            lines.push("- **Recent Stutters (" + stutters.length + "):**");
            stutters.slice(0, 10).forEach((s) => {
                lines.push("  - [" + s.time + "] " + s.ms + " ms (" + s.kind + ") @ " + s.view + " (DOM=" + s.dom + ", Heap=" + s.heapMB + "MB)");
            });
        }
        if (r.errors.length) {
            lines.push("- **Captured JS Errors (" + r.errors.length + "):**");
            r.errors.slice(0, 10).forEach((e) => {
                lines.push("  - [" + e.time + "] (" + e.kind + ") " + e.message + (e.source ? " @ " + e.source : ""));
            });
        }
        return clean(lines.join("\n"));
    }

    function el(tag, cls, text) {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text !== undefined && text !== null) node.textContent = String(text);
        return node;
    }

    const MODES = ["hud", "compact", "dot"];
    function getHudMode() {
        try {
            const m = localStorage.getItem("sd-diag-mode");
            if (MODES.indexOf(m) >= 0) return m;
        } catch (e) {}
        return "hud";
    }
    function setHudMode(m) {
        try { localStorage.setItem("sd-diag-mode", m); } catch (e) {}
        if (!pill) return;
        pill.classList.remove("mode-hud", "mode-compact", "mode-dot");
        pill.classList.add("mode-" + m);
    }

    let pill = null, pillDot = null;
    let hudFpsVal = null, hudFtVal = null, hudSpark = null, hudPeakVal = null, hudRamWrap = null, hudRamVal = null;
    let backdrop = null, modal = null, activeTab = "overview";
    let kpiEls = {}, tabEls = {}, bodyEl = null, statusBadge = null, copyBtn = null;
    let perfEls = null;

    function makeHudStat(valText, unitText) {
        const wrap = el("span", "sd-diag-stat");
        const val = el("span", "sd-diag-stat-val", valText);
        wrap.appendChild(val);
        if (unitText) wrap.appendChild(el("span", "sd-diag-stat-unit", unitText));
        return { wrap: wrap, val: val };
    }

    function ensurePill() {
        if (stopped || (pill && pill.isConnected)) return;
        pill = el("div");
        pill.id = "sd-diag-pill";
        const mode = getHudMode();
        pill.classList.add("mode-" + mode);

        const mainBtn = el("button", "sd-diag-pill-main");
        mainBtn.type = "button";
        mainBtn.title = T.pillTip;

        pillDot = el("span", "sd-diag-dot");
        mainBtn.appendChild(pillDot);

        const metrics = el("span", "sd-diag-hud-metrics");
        const fpsStat = makeHudStat("--", "FPS");
        hudFpsVal = fpsStat.val;
        const ftStat = makeHudStat("--", "ms");
        hudFtVal = ftStat.val;
        metrics.appendChild(fpsStat.wrap);
        metrics.appendChild(el("span", "sd-diag-sep"));
        metrics.appendChild(ftStat.wrap);

        const ext = el("span", "sd-diag-hud-ext");
        hudSpark = el("canvas", "sd-diag-spark");
        ext.appendChild(hudSpark);
        ext.appendChild(el("span", "sd-diag-sep"));

        const peakStat = makeHudStat("--", "ms " + T.peakLbl);
        hudPeakVal = peakStat.val;
        ext.appendChild(peakStat.wrap);

        const ramStat = makeHudStat("--", "MB");
        hudRamWrap = ramStat.wrap;
        hudRamVal = ramStat.val;
        const ramSep = el("span", "sd-diag-sep");
        if (!performance.memory) {
            ramSep.style.display = "none";
            hudRamWrap.style.display = "none";
        }
        ext.appendChild(ramSep);
        ext.appendChild(hudRamWrap);

        metrics.appendChild(ext);
        mainBtn.appendChild(metrics);

        mainBtn.addEventListener("click", function () {
            if (pill.classList.contains("mode-dot")) {
                setHudMode("hud");
            }
            openModal();
        });

        const modeBtn = el("button", "sd-diag-pill-mode", "−");
        modeBtn.type = "button";
        modeBtn.title = T.modeTip;
        modeBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            const cur = getHudMode();
            const next = MODES[(MODES.indexOf(cur) + 1) % MODES.length];
            setHudMode(next);
        });

        pill.appendChild(mainBtn);
        pill.appendChild(modeBtn);
        document.body.appendChild(pill);
    }

    function updatePillStatus(r) {
        if (stopped) return;
        ensurePill();
        pillDot.className = "sd-diag-dot" + (r.status === "fail" ? " is-fail" : (r.status === "warn" ? " is-warn" : ""));
    }

    function stateClassForFps(fps) {
        if (!fps) return "";
        if (fps < 30) return " is-fail";
        if (fps < 52) return " is-warn";
        return " is-ok";
    }
    function stateClassForMs(ms) {
        if (ms > 50) return " is-fail";
        if (ms > 20) return " is-warn";
        return "";
    }

    function updateHudTelemetry() {
        ensurePill();
        if (!hudFpsVal) return;
        hudFpsVal.textContent = perf.fps ? String(perf.fps) : "--";
        hudFpsVal.className = "sd-diag-stat-val" + stateClassForFps(perf.fps);

        hudFtVal.textContent = perf.avgMs ? perf.avgMs.toFixed(1) : "--";
        hudFtVal.className = "sd-diag-stat-val" + stateClassForMs(perf.avgMs);

        if (hudPeakVal) {
            const peakShow = perf.recentWorstMs > perf.peakMs ? perf.recentWorstMs : perf.peakMs;
            hudPeakVal.textContent = peakShow ? String(Math.round(peakShow)) : "--";
            hudPeakVal.className = "sd-diag-stat-val" + stateClassForMs(peakShow);
        }
        if (hudRamVal && perf.heapUsedMB) {
            hudRamVal.textContent = String(perf.heapUsedMB);
        }
        if (hudSpark && !pill.classList.contains("mode-dot") && !pill.classList.contains("mode-compact")) {
            drawSparkline(hudSpark, 36, false);
        }
    }

    function ensureModal() {
        if (backdrop && backdrop.isConnected) return;
        backdrop = el("div");
        backdrop.id = "sd-diag-backdrop";
        backdrop.addEventListener("click", function (e) {
            if (e.target === backdrop) closeModal();
        });

        modal = el("div");
        modal.id = "sd-diag-modal";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-label", T.title);

        const head = el("div", "sd-diag-head");
        const titleWrap = el("div", "sd-diag-title-wrap");
        titleWrap.appendChild(el("h2", "sd-diag-title", T.title));
        statusBadge = el("span", "sd-diag-badge", T.ok);
        titleWrap.appendChild(statusBadge);

        const actions = el("div", "sd-diag-actions");
        const rescanBtn = el("button", "sd-diag-btn", T.rescan);
        rescanBtn.type = "button";
        rescanBtn.addEventListener("click", function () {
            const r = runCheck();
            updatePillStatus(r);
            renderModal(r);
        });

        copyBtn = el("button", "sd-diag-btn is-primary", T.copy);
        copyBtn.type = "button";
        copyBtn.addEventListener("click", copyReport);

        const closeBtn = el("button", "sd-diag-close", "×");
        closeBtn.type = "button";
        closeBtn.title = T.close;
        closeBtn.addEventListener("click", closeModal);

        actions.appendChild(rescanBtn);
        actions.appendChild(copyBtn);
        actions.appendChild(closeBtn);
        head.appendChild(titleWrap);
        head.appendChild(actions);

        const kpis = el("div", "sd-diag-kpis");
        [
            ["mod", T.kpiMod],
            ["api", T.kpiApi],
            ["dom", T.kpiDom],
            ["err", T.kpiErr],
        ].forEach(function (pair) {
            const card = el("div", "sd-diag-kpi");
            card.appendChild(el("div", "sd-diag-kpi-lbl", pair[1]));
            const val = el("div", "sd-diag-kpi-val", "—");
            card.appendChild(val);
            kpiEls[pair[0]] = val;
            kpis.appendChild(card);
        });

        const tabs = el("div", "sd-diag-tabs");
        [
            ["overview", T.tabOverview],
            ["perf", T.tabPerf],
            ["modules", T.tabModules],
            ["apidom", T.tabApiDom],
            ["errors", T.tabErrors],
        ].forEach(function (pair) {
            const btn = el("button", "sd-diag-tab" + (pair[0] === activeTab ? " is-active" : ""), pair[1]);
            btn.type = "button";
            btn.addEventListener("click", function () {
                activeTab = pair[0];
                Object.keys(tabEls).forEach((k) => tabEls[k].classList.toggle("is-active", k === activeTab));
                if (lastReport) renderBody(lastReport);
            });
            tabEls[pair[0]] = btn;
            tabs.appendChild(btn);
        });

        bodyEl = el("div", "sd-diag-body");
        const foot = el("div", "sd-diag-foot");
        foot.appendChild(el("span", "", T.footHint));

        modal.appendChild(head);
        modal.appendChild(kpis);
        modal.appendChild(tabs);
        modal.appendChild(bodyEl);
        modal.appendChild(foot);
        backdrop.appendChild(modal);
        document.body.appendChild(backdrop);
    }

    function setKpi(node, text, state) {
        node.textContent = "";
        node.appendChild(el("span", "sd-diag-dot" + (state === "fail" ? " is-fail" : (state === "warn" ? " is-warn" : ""))));
        node.appendChild(document.createTextNode(text));
    }

    function renderModal(r) {
        ensureModal();
        statusBadge.className = "sd-diag-badge is-" + r.status;
        statusBadge.textContent = (r.status === "fail" ? T.fail : (r.status === "warn" ? T.warn : T.ok)) + " · " + r.checkedAt;

        const modOk = r.coreMods.filter((m) => m.ok).length;
        const apiOk = r.apis.filter((a) => a.ok).length;
        const domOk = r.anchors.filter((a) => a.ok).length;

        setKpi(kpiEls.mod, modOk + "/" + r.coreMods.length, modOk === r.coreMods.length ? "ok" : "fail");
        setKpi(kpiEls.api, apiOk + "/" + r.apis.length, apiOk === r.apis.length ? "ok" : "fail");
        setKpi(kpiEls.dom, domOk + "/" + r.anchors.length, (r.css.bahadexLinks > 0 && domOk >= r.anchors.length - 1) ? "ok" : (r.css.bahadexLinks === 0 ? "fail" : "warn"));
        setKpi(kpiEls.err, String(r.errors.length), r.errors.length === 0 ? "ok" : "warn");

        tabEls.perf.textContent = T.tabPerf + (stutters.length ? " (" + stutters.length + ")" : "");
        tabEls.errors.textContent = T.tabErrors + (r.errors.length ? " (" + r.errors.length + ")" : "");
        renderBody(r);
    }

    function makeItem(name, meta, dotState) {
        const row = el("div", "sd-diag-item");
        const left = el("span", "sd-diag-item-name");
        left.appendChild(el("span", "sd-diag-dot" + (dotState ? " is-" + dotState : "")));
        left.appendChild(document.createTextNode(name));
        row.appendChild(left);
        if (meta) row.appendChild(el("span", "sd-diag-item-meta", meta));
        return row;
    }

    function updatePerfTabLive() {
        if (!perfEls) return;
        setKpi(perfEls.fps, (perf.fps ? perf.fps + " FPS" : "—"), perf.fps && perf.fps < 30 ? "fail" : (perf.fps && perf.fps < 52 ? "warn" : "ok"));
        setKpi(perfEls.avg, (perf.avgMs ? perf.avgMs.toFixed(1) + " ms" : "—"), perf.avgMs > 50 ? "fail" : (perf.avgMs > 20 ? "warn" : "ok"));
        setKpi(perfEls.peak, (perf.peakMs ? Math.round(perf.peakMs) : "—") + (perf.p99Ms ? " / " + perf.p99Ms.toFixed(1) + " ms" : " ms"), perf.peakMs > 50 ? "fail" : (perf.peakMs > 20 ? "warn" : "ok"));
        setKpi(perfEls.stutters, String(perf.totalStutters), perf.totalStutters === 0 ? "ok" : (perf.totalStutters > 5 ? "fail" : "warn"));
        setKpi(perfEls.heap, perf.heapUsedMB ? (perf.heapUsedMB + " / " + perf.heapTotalMB + " MB") : "N/A", perf.heapUsedMB > 900 ? "warn" : "ok");
        setKpi(perfEls.dom, perf.domNodes ? perf.domNodes.toLocaleString() : "—", perf.domNodes > 15000 ? "warn" : "ok");
        drawSparkline(perfEls.canvas, GRAPH_FRAMES, true);
    }

    function renderBody(r) {
        bodyEl.textContent = "";
        perfEls = null;

        if (activeTab === "overview") {
            const sec1 = el("div", "sd-diag-section");
            sec1.appendChild(el("h3", "sd-diag-sec-title", T.secIssues));
            if (r.findings.length === 0) {
                sec1.appendChild(el("div", "sd-diag-alert is-ok", T.allGood));
            } else {
                r.findings.forEach((f) => sec1.appendChild(el("div", "sd-diag-alert is-" + f.level, f.text)));
            }
            bodyEl.appendChild(sec1);

            const sec2 = el("div", "sd-diag-section");
            sec2.appendChild(el("h3", "sd-diag-sec-title", T.secEnv));
            const grid = el("div", "sd-diag-grid");
            grid.appendChild(makeItem(T.envThemeLinks, String(r.css.bahadexLinks), r.css.bahadexLinks > 0 ? "" : "fail"));
            grid.appendChild(makeItem(T.envAccent, r.css.accent || T.notFound, r.css.accent ? "" : "fail"));
            grid.appendChild(makeItem(T.envSurface, r.css.surface1 || T.notFound, r.css.surface1 ? "" : "fail"));
            grid.appendChild(makeItem(T.envVertex, (r.css.vxOn || "off") + " (" + r.css.vxSide + ")", r.css.vxOn === "on" ? "" : "muted"));
            grid.appendChild(makeItem(T.envViewport, r.viewport, ""));
            grid.appendChild(makeItem(T.envLang, r.lang, ""));
            grid.appendChild(makeItem(T.envStorage, r.storage.keys + " · " + r.storage.kb + " KB", r.storage.corrupt.length ? "fail" : ""));
            grid.appendChild(makeItem(T.envCorrupt, String(r.storage.corrupt.length), r.storage.corrupt.length ? "fail" : ""));
            sec2.appendChild(grid);
            bodyEl.appendChild(sec2);
            return;
        }

        if (activeTab === "perf") {
            const grid = el("div", "sd-diag-perf-grid");
            const makeCard = (lbl) => {
                const c = el("div", "sd-diag-kpi");
                c.appendChild(el("div", "sd-diag-kpi-lbl", lbl));
                const v = el("div", "sd-diag-kpi-val", "—");
                c.appendChild(v);
                grid.appendChild(c);
                return v;
            };
            const pFps = makeCard(T.perfFps);
            const pAvg = makeCard(T.perfAvgFt);
            const pPeak = makeCard(T.perfPeak);
            const pStut = makeCard(T.perfStutters);
            const pHeap = makeCard(T.perfHeap);
            const pDom = makeCard(T.perfDom);
            bodyEl.appendChild(grid);

            const gBox = el("div", "sd-diag-graph-box");
            const gHead = el("div", "sd-diag-graph-head");
            gHead.appendChild(el("span", "", T.graphTitle));
            gHead.appendChild(el("span", "sd-diag-graph-legend", T.graphLegend));
            const canvas = el("canvas", "sd-diag-graph-canvas");
            gBox.appendChild(gHead);
            gBox.appendChild(canvas);
            bodyEl.appendChild(gBox);

            perfEls = { fps: pFps, avg: pAvg, peak: pPeak, stutters: pStut, heap: pHeap, dom: pDom, canvas: canvas };
            updatePerfTabLive();

            const sec = el("div", "sd-diag-section");
            const headRow = el("div");
            headRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;";
            headRow.appendChild(el("h3", "sd-diag-sec-title", T.secStutters));
            if (stutters.length) {
                const clr = el("button", "sd-diag-btn", T.clear);
                clr.type = "button";
                clr.addEventListener("click", function () {
                    stutters.length = 0;
                    perf.totalStutters = 0;
                    perf.recentWorstMs = 0;
                    renderModal(runCheck());
                });
                headRow.appendChild(clr);
            }
            sec.appendChild(headRow);

            if (!stutters.length) {
                sec.appendChild(el("div", "sd-diag-alert is-ok", T.noStutters));
            } else {
                stutters.forEach((s) => {
                    const row = el("div", "sd-diag-stutter-row" + (s.ms >= 100 ? " is-severe" : ""));
                    const left = el("span", "sd-diag-item-name");
                    left.appendChild(el("span", "sd-diag-dot" + (s.ms >= 100 ? " is-fail" : " is-warn")));
                    left.appendChild(document.createTextNode("[" + s.time + "] " + s.ms + " ms · " + s.kind + " · " + s.view));
                    row.appendChild(left);
                    const meta = (s.heapMB ? s.heapMB + " MB · " : "") + (s.dom ? s.dom + " DOM" : "");
                    if (meta) row.appendChild(el("span", "sd-diag-item-meta", meta));
                    sec.appendChild(row);
                });
            }
            bodyEl.appendChild(sec);
            return;
        }

        if (activeTab === "modules") {
            const sec1 = el("div", "sd-diag-section");
            sec1.appendChild(el("h3", "sd-diag-sec-title", T.secCoreMod));
            const g1 = el("div", "sd-diag-grid");
            r.coreMods.forEach((m) => g1.appendChild(makeItem(m.name, m.ok ? T.loaded : T.missing, m.ok ? "" : "fail")));
            sec1.appendChild(g1);
            bodyEl.appendChild(sec1);

            const sec2 = el("div", "sd-diag-section");
            sec2.appendChild(el("h3", "sd-diag-sec-title", T.secCondMod));
            const g2 = el("div", "sd-diag-grid");
            r.condMods.forEach((m) => g2.appendChild(makeItem(m.name, m.ok ? T.loaded : T.off, m.ok ? "" : "muted")));
            sec2.appendChild(g2);
            bodyEl.appendChild(sec2);
            return;
        }

        if (activeTab === "apidom") {
            const sec1 = el("div", "sd-diag-section");
            sec1.appendChild(el("h3", "sd-diag-sec-title", T.secApis));
            const g1 = el("div", "sd-diag-grid");
            r.apis.forEach((a) => g1.appendChild(makeItem(a.name, a.ok ? "OK" : T.missing, a.ok ? "" : "fail")));
            sec1.appendChild(g1);
            bodyEl.appendChild(sec1);

            const sec2 = el("div", "sd-diag-section");
            sec2.appendChild(el("h3", "sd-diag-sec-title", T.secDom));
            const g2 = el("div", "sd-diag-grid");
            r.anchors.forEach((a) => {
                const meta = a.ok ? (a.w + "×" + a.h + "px") : T.notFound;
                g2.appendChild(makeItem(a.name, meta, a.ok ? "" : (a.critical ? "fail" : "warn")));
            });
            sec2.appendChild(g2);
            bodyEl.appendChild(sec2);
            return;
        }

        if (activeTab === "errors") {
            const sec = el("div", "sd-diag-section");
            const headRow = el("div");
            headRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;";
            headRow.appendChild(el("h3", "sd-diag-sec-title", T.tabErrors + " (" + r.errors.length + ")"));
            if (r.errors.length) {
                const clr = el("button", "sd-diag-btn", T.clear);
                clr.type = "button";
                clr.addEventListener("click", function () {
                    errors.length = 0;
                    const fresh = runCheck();
                    updatePillStatus(fresh);
                    renderModal(fresh);
                });
                headRow.appendChild(clr);
            }
            sec.appendChild(headRow);

            if (!r.errors.length) {
                sec.appendChild(el("div", "sd-diag-alert is-ok", T.noErrors));
            } else {
                r.errors.forEach((e) => {
                    const row = el("div", "sd-diag-err-row");
                    row.appendChild(el("div", "sd-diag-err-msg", "[" + e.time + "] (" + e.kind + ") " + e.message));
                    if (e.source) row.appendChild(el("div", "sd-diag-err-src", e.source));
                    sec.appendChild(row);
                });
            }
            bodyEl.appendChild(sec);
        }
    }

    function copyReport() {
        const r = lastReport || runCheck();
        const text = formatMarkdown(r);
        const done = function () {
            if (!copyBtn) return;
            copyBtn.textContent = T.copied;
            setTimeout(function () { if (copyBtn) copyBtn.textContent = T.copy; }, 1800);
        };
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            navigator.clipboard.writeText(text).then(done).catch(fallbackCopy);
        } else {
            fallbackCopy();
        }
        function fallbackCopy() {
            try {
                const ta = document.createElement("textarea");
                ta.value = text;
                ta.style.cssText = "position:fixed;opacity:0;pointer-events:none;";
                document.body.appendChild(ta);
                ta.select();
                document.execCommand("copy");
                ta.remove();
                done();
            } catch (e) {}
        }
    }

    function openModal() {
        samplePerfSummary(performance.now());
        const r = runCheck();
        updatePillStatus(r);
        renderModal(r);
        backdrop.classList.add("is-open");
    }

    function closeModal() {
        if (backdrop) backdrop.classList.remove("is-open");
    }

    function toggleModal() {
        if (backdrop && backdrop.classList.contains("is-open")) closeModal();
        else openModal();
    }

    let refreshTimer = 0;
    function scheduleRefresh() {
        if (refreshTimer || stopped) return;
        refreshTimer = setTimeout(function () {
            refreshTimer = 0;
            const r = runCheck();
            updatePillStatus(r);
            if (backdrop && backdrop.classList.contains("is-open")) renderModal(r);
        }, 400);
    }

    document.addEventListener("keydown", function (e) {
        if (stopped) return;
        if (e.key === "Escape" && backdrop && backdrop.classList.contains("is-open")) {
            e.preventDefault();
            closeModal();
            return;
        }
        if (e.ctrlKey && e.altKey && e.shiftKey && (e.key === "D" || e.key === "d")) {
            e.preventDefault();
            toggleModal();
        }
    }, true);

    window.__sdDiagnostics = {
        run: runCheck,
        open: openModal,
        close: closeModal,
        toggle: toggleModal,
        report: function () { return formatMarkdown(runCheck()); },
        getErrors: function () { return errors.slice(); },
        getPerf: function () { return Object.assign({}, perf, { stutters: stutters.slice() }); },
    };

    function boot() {
        if (!document.body) {
            setTimeout(boot, 250);
            return;
        }
        ensurePill();
        requestAnimationFrame(onFrame);
        setTimeout(function () { updatePillStatus(runCheck()); }, 1800);
        setTimeout(function () { updatePillStatus(runCheck()); }, 5000);
    }
    boot();
    document.addEventListener("sd-setting", function (e) {
        if (!e.detail || e.detail.name !== "Diagnostics") return;
        const off = e.detail.value === "Off";
        if (off === stopped) return;
        stopped = off;
        if (off) {
            closeModal();
            if (pill) pill.remove();
        } else {
            lastFrameTs = 0;
            ensurePill();
            updatePillStatus(runCheck());
            requestAnimationFrame(onFrame);
        }
    });
})();
