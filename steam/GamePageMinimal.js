/* Library game page: header, status line, cover and system requirements. */
(function () {
    "use strict";
    const ME = {};
    window.__sdGameMinimalOwner = ME;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
    const lang = (function () {
        try {
            const q = new URLSearchParams(O.location.search).get("LANGUAGE");
            if (q) return q;
            const l = O.LocalizationManager && O.LocalizationManager.m_rgLocalesToUse;
            if (Array.isArray(l) && l[0]) return l[0];
        } catch (e) {}
        return root.lang || navigator.language || "";
    })();
    const TR = /^(turkish|tr)/i.test(lang);
    const NUM = TR ? "tr-TR" : "en-US";
    const T = TR ? {
        dev: "geliştiren", devTip: "Bu geliştiricinin oyunları", hours: (h) => h + " saat",
        last: "Son Oynama", bought: "Satın Alma", today: "Bugün", yesterday: "Dün", never: "Hiç",
        game: "Oyun", dlc: "DLC", shaders: "Gölgelendiriciler", workshop: "Atölye",
        cloud: { 3: "Eşitlendi", 4: "Denetleniyor", 5: "Eşitlenmedi", 6: "Yükleniyor", 7: "İndiriliyor", 8: "Eşitleme başarısız", 9: "Çakışma", 10: "Başka yerde bekliyor" },
        store: { 1: "Mağazadan Kaldırıldı", 2: "Satışa Kapalı", 3: "Bölge Kilitli" },
        pad: { full: "Tam Kumanda Desteği", partial: "Kısmi Kumanda Desteği", yours: "Kumandanı Destekliyor", yoursPartial: "Kumandanı Kısmen Destekliyor", settings: "Kumanda ayarları" },
        deck: { 3: "Deck Onaylı", 2: "Deck'te Oynanır", 1: "Deck Desteklemiyor" },
        players: (n) => "Şu an " + n + " oyuncu", noPlayers: "Şu an oynayan yok", playersTip: "Steam'de şu an bu oyunu oynayanlar",
        updated: (rel) => "Güncelleme: " + rel, updKey: "Son Güncelleme", updPatch: "Yama", updBuild: "Build ID",
        updSilent: "Sessiz build güncellemesi", updDays: (n) => n + " gün önce", updMo: (n) => n + " ay önce", updYr: (n) => n + " yıl önce",
        dlOpen: "İndirmeler sayfasını aç", dlPaused: "Duraklatıldı", dlQueued: "Sırada", dlLeft: "kaldı",
        dlSec: "sn", dlMin: "dk", dlHr: "sa", dlPerSec: "/sn",
        dlStates: { Downloading: "İndiriliyor", Staging: "Hazırlanıyor", Committing: "Kaydediliyor", Verifying: "Doğrulanıyor",
            Validating: "Doğrulanıyor", Preallocating: "Yer ayrılıyor", Installing: "Kuruluyor", Unpacking: "Açılıyor",
            Patching: "Yamanıyor", Updating: "Güncelleniyor", Finalizing: "Tamamlanıyor", Preloading: "Ön yükleniyor",
            Transferring: "Aktarılıyor", Reconfiguring: "Yapılandırılıyor", None: "Bekliyor" },
    } : {
        dev: "developed by", devTip: "This developer's games", hours: (h) => h + " hours",
        last: "Last Played", bought: "Purchased", today: "Today", yesterday: "Yesterday", never: "Never",
        game: "Game", dlc: "DLC", shaders: "Shaders", workshop: "Workshop",
        cloud: { 3: "Synced", 4: "Checking", 5: "Out of sync", 6: "Uploading", 7: "Downloading", 8: "Sync failed", 9: "Conflict", 10: "Pending elsewhere" },
        store: { 1: "Removed from Store", 2: "Not for Sale", 3: "Region Locked" },
        pad: { full: "Full Controller Support", partial: "Partial Controller Support", yours: "Supports Your Controller", yoursPartial: "Partly Supports Your Controller", settings: "Controller settings" },
        deck: { 3: "Deck Verified", 2: "Deck Playable", 1: "Deck Unsupported" },
        players: (n) => n + (n === "1" ? " player" : " players") + " now", noPlayers: "No one playing now", playersTip: "Playing this game on Steam right now",
        updated: (rel) => "Updated " + rel, updKey: "Last Updated", updPatch: "Patch", updBuild: "Build ID",
        updSilent: "Silent build update", updDays: (n) => n + "d ago", updMo: (n) => n + "mo ago", updYr: (n) => n + "y ago",
        dlOpen: "Open the Downloads page", dlPaused: "Paused", dlQueued: "Queued", dlLeft: "left",
        dlSec: "s", dlMin: "min", dlHr: "h", dlPerSec: "/s",
        dlStates: { Downloading: "Downloading", Staging: "Staging", Committing: "Committing", Verifying: "Verifying",
            Validating: "Validating", Preallocating: "Allocating", Installing: "Installing", Unpacking: "Unpacking",
            Patching: "Patching", Updating: "Updating", Finalizing: "Finalizing", Preloading: "Preloading",
            Transferring: "Transferring", Reconfiguring: "Reconfiguring", None: "Waiting" },
    };

    const HEADER = "._2gZXhRmKUk68pA28-5ZmGQ";
    const HERO = ".NZMJ6g2iVnFsOOp-lDmIP";
    const COLUMNS = ".OhSdLYuggDtBcWjYP0j_9";
    const CAPSULE_CLASS = "WYgDg9NyCcMIVuMyZ_NBC";
    const SHORTCUT_MIN = 2147483648;

    const sdVars = new Map(), sdVarsT0 = Date.now();
    function sdVar(name) {
        if (window.sdCssVar) return window.sdCssVar(name);
        const now = Date.now(), e = sdVars.get(name);
        if (e && now - e.t < (now - sdVarsT0 < 15000 ? 1500 : 5000)) return e.v;
        let v = e ? e.v : "";
        try { v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); } catch (x) {}
        sdVars.set(name, { v: v, t: now });
        return v;
    }
    function on() { return sdVar("--sd-gp-layout") === "minimal"; }

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }

    function appId() {
        const m = /\/library\/app\/(\d+)/.exec(String(location.pathname) + String(location.hash));
        if (m) return Number(m[1]);
        try {
            const p = O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || "";
            const n = /\/library\/app\/(\d+)/.exec(p);
            return n ? Number(n[1]) : 0;
        } catch (e) { return 0; }
    }
    function overview(id) { try { return O.appStore.GetAppOverviewByAppID(id); } catch (e) { return null; } }
    function details(id) { try { return O.appDetailsStore.GetAppDetails(id) || null; } catch (e) { return null; } }
    function appData(id) { try { return O.appDetailsStore.GetAppData(id) || null; } catch (e) { return null; } }
    const isShortcut = (id) => id >= SHORTCUT_MIN || id < 0;

    const decoder = document.createElement("textarea");
    function decode(s) { decoder.innerHTML = String(s || ""); return decoder.value; }

    function description(id) {
        try { const ov = O.__sdOverride && O.__sdOverride(id); if (ov && ov.s) return ov.s; } catch (e) {}
        const ad = appData(id);
        let d = ad && ad.descriptionsData;
        if (!d) {
            try { O.appDetailsStore.RequestDescriptionsData(id); } catch (e) {}
            return "";
        }
        return decode(d.strSnippet || "").replace(/\s+/g, " ").trim();
    }
    function developer(id) {
        const ad = appData(id);
        const a = ad && ad.associationData;
        if (a && Array.isArray(a.rgDevelopers) && a.rgDevelopers.length) return a.rgDevelopers.map((x) => x.strName).filter(Boolean).join(", ");
        if (!a) { try { O.appDetailsStore.RequestAssociationData(id); } catch (e) {} }
        const d = details(id);
        return (d && d.strDeveloperName) || "";
    }
    function developers(id) {
        const ad = appData(id);
        const a = ad && ad.associationData;
        if (a && Array.isArray(a.rgDevelopers) && a.rgDevelopers.length) return a.rgDevelopers.map((x) => (x.strName || "").trim()).filter(Boolean);
        const one = developer(id);
        return one ? [one] : [];
    }
    function year(o) {
        const t = (o && (o.rt_original_release_date || o.rt_steam_release_date)) || 0;
        return t > 0 ? new Date(t * 1000).getFullYear() : 0;
    }
    function hoursText(o) {
        const m = (o && Number(o.minutes_playtime_forever)) || 0;
        if (!(m > 0)) return "";
        const h = Math.round((m / 60) * 10) / 10;
        return T.hours(h.toLocaleString(NUM, { maximumFractionDigits: 1 }));
    }
    function sizeText(o, d) {
        const b = Number((d && d.lDiskUsageBytes) || (o && o.size_on_disk) || 0);
        if (!(b > 0)) return "";
        const u = ["B", "KB", "MB", "GB", "TB"];
        let v = b, i = 0;
        while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
        return v.toLocaleString(NUM, { minimumFractionDigits: i > 2 ? 1 : 0, maximumFractionDigits: i > 2 ? 1 : 0 }) + " " + u[i];
    }
    function cloudText(d) {
        if (!d || !d.bCloudAvailable || !d.bCloudEnabledForApp || !d.bCloudEnabledForAccount) return "";
        return T.cloud[d.eCloudStatus] || "";
    }
    /* "Player Count": the style that says "off" may come a moment after the click, so the click counts until then. */
    let playersPick = null;
    const playersOn = () => (playersPick != null ? playersPick : sdVar("--sd-players") !== "off");
    const PLAYERS_TTL = 5 * 60 * 1000;
    const players = new Map();
    const playersAsking = new Map();
    function playersText(n) {
        if (!(n >= 0)) return "";
        return n === 0 ? T.noPlayers : T.players(n.toLocaleString(NUM));
    }
    function askPlayers(id) {
        const appId = String(id || "");
        if (!/^\d+$/.test(appId)) return Promise.resolve(-1);
        const c = players.get(id);
        if (c && Date.now() - c.t < PLAYERS_TTL) return Promise.resolve(c.n);
        if (playersAsking.has(id)) return playersAsking.get(id);
        /* Valve's GetNumberOfCurrentPlayers endpoint sends no CORS headers, so JSONP to api.steampowered.com is required. */
        const q = jsonp("https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=" + appId)
            .then((j) => {
                const r = j && j.response;
                const n = r && r.result === 1 && typeof r.player_count === "number" ? r.player_count : (c ? c.n : -1);
                players.set(id, { n, t: Date.now() });
                return n;
            })
            .finally(() => playersAsking.delete(id));
        playersAsking.set(id, q);
        return q;
    }
    let jsonpN = 0;
    function jsonp(url) {
        return new Promise((done) => {
            const name = "__sdGpmP" + Date.now().toString(36) + (++jsonpN);
            const s = document.createElement("script");
            let t = 0;
            const end = (v) => {
                clearTimeout(t);
                try { delete window[name]; } catch (e) { window[name] = undefined; }
                s.remove();
                done(v);
            };
            window[name] = (d) => end(d && typeof d === "object" ? d : null);
            s.async = true;
            s.src = url + "&jsonp=" + name;
            s.onerror = () => end(null);
            s.onload = () => setTimeout(() => { if (window[name]) end(null); }, 50);
            t = setTimeout(() => end(null), 10000);
            (document.head || document.documentElement).append(s);
        });
    }
    function fillPlayers(id) {
        askPlayers(id).then((n) => {
            const ps = info && info.querySelector('.sd-gpm-stat[data-k="players"]');
            if (!ps || cur.id !== id) return;
            const t = playersText(n);
            const sp = ps.lastElementChild;
            if (sp && sp.textContent !== t) sp.textContent = t;
            if (ps.hidden !== !t) ps.hidden = !t;
        });
    }
    setInterval(() => {
        if (document.hidden || !info || !cur.id || !info.querySelector('.sd-gpm-stat[data-k="players"]')) return;
        const c = players.get(cur.id);
        if (!c || Date.now() - c.t >= PLAYERS_TTL) fillPlayers(cur.id);
    }, 60 * 1000);

    const UPD_LS = "sd-gpm-upd-v1";
    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, removeItem: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
    const UPD_TTL = 4 * 3600 * 1000;
    const updates = new Map();
    const updatesAsking = new Map();
    let updPick = null;
    const updOn = () => (updPick != null ? updPick : sdVar("--sd-last-update") !== "off");
    let deckPick = null;
    const deckOn = () => (deckPick != null ? deckPick : sdVar("--sd-deck") !== "off");
    function deckCategory(o) {
        const c = Number(o && o.steam_deck_compat_category) || ((Number(o && o.steam_hw_compat_category_packed) || 0) & 0xf);
        return c === 1 || c === 2 || c === 3 ? c : 0;
    }
    function readUpdLs() {
        try {
            const p = JSON.parse(CS().getItem(UPD_LS) || "{}");
            return p && typeof p === "object" && !Array.isArray(p) ? p : {};
        } catch (e) { return {}; }
    }
    function saveUpdLs(id, d) {
        try {
            const m = readUpdLs();
            m[String(id)] = { t: Date.now(), d };
            const ks = Object.keys(m);
            if (ks.length > 80) ks.sort((a, b) => m[a].t - m[b].t).slice(0, ks.length - 80).forEach((k) => delete m[k]);
            CS().setItem(UPD_LS, JSON.stringify(m));
        } catch (e) {}
    }
    function updRelText(sec) {
        const days = Math.max(0, Math.floor((Date.now() / 1000 - sec) / 86400));
        if (days === 0) return T.today.toLowerCase();
        if (days === 1) return T.yesterday.toLowerCase();
        if (days < 30) return T.updDays(days);
        if (days < 365) return T.updMo(Math.floor(days / 30));
        return T.updYr(Math.floor(days / 365));
    }
    function updLabel(d) {
        if (!d || !(d.time > 31536000)) return "";
        return T.updated(updRelText(d.time));
    }
    function updFullDate(sec) {
        if (!(sec > 31536000)) return "";
        const dt = new Date(sec * 1000);
        try { return dt.toLocaleDateString(NUM, { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return dt.toDateString(); }
    }
    function updRows(d) {
        if (!d || !(d.time > 31536000)) return [];
        const name = d.matched && d.patchName
            ? (d.patchName.length > 44 ? d.patchName.slice(0, 43) + "…" : d.patchName)
            : T.updSilent;
        return [
            [T.updKey, updFullDate(d.time)],
            [T.updPatch, name],
            [T.updBuild, d.buildId ? "#" + d.buildId : ""]
        ];
    }
    function openUpdUrl(id, d) {
        const steamDbUrl = "https://steamdb.info/app/" + id + "/patchnotes/";
        const isPatch = !!(d && d.matched && d.patchGid);
        const url = isPatch ? ("https://store.steampowered.com/news/app/" + id + "/view/" + d.patchGid) : steamDbUrl;
        try {
            const SC = (O && O.SteamClient) || window.SteamClient;
            if (isPatch && SC && SC.URL && typeof SC.URL.ExecuteSteamURL === "function") {
                SC.URL.ExecuteSteamURL("steam://openurl/" + url);
                return;
            }
            if (SC && SC.System && typeof SC.System.OpenInSystemBrowser === "function") {
                SC.System.OpenInSystemBrowser(url);
                return;
            }
            if (SC && SC.URL && typeof SC.URL.ExecuteSteamURL === "function") {
                SC.URL.ExecuteSteamURL("steam://openurl/" + url);
                return;
            }
        } catch (e) {}
        try { window.open(url, "_blank", "noopener,noreferrer"); } catch (e) {}
    }
    function cachedUpdate(id) {
        const mem = updates.get(id);
        if (mem && Date.now() - mem.t < UPD_TTL) return mem.d;
        const ls = readUpdLs()[String(id)];
        if (ls && Date.now() - ls.t < UPD_TTL) {
            updates.set(id, ls);
            return ls.d;
        }
        return null;
    }
    function askUpdate(id) {
        const hit = cachedUpdate(id);
        if (hit !== null) return Promise.resolve(hit);
        if (updatesAsking.has(id)) return updatesAsking.get(id);
        const fnFetch = (O && typeof O.fetch === "function") ? O.fetch.bind(O) : fetch;
        const getJ = (url) => {
            const ctl = new AbortController();
            const to = setTimeout(() => ctl.abort(), 7000);
            return fnFetch(url, { signal: ctl.signal }).then((r) => (r.ok ? r.json() : null)).catch(() => null).finally(() => clearTimeout(to));
        };
        const langP = TR ? "turkish" : "english";
        const q = Promise.all([
            getJ("https://api.steamcmd.net/v1/info/" + id),
            getJ("https://store.steampowered.com/events/ajaxgetpartnereventspageable/?appid=" + id + "&count=25&l=" + langP)
        ]).then(([cmd, ev]) => {
            const pub = cmd && cmd.data && cmd.data[String(id)] && cmd.data[String(id)].depots && cmd.data[String(id)].depots.branches && cmd.data[String(id)].depots.branches.public;
            const buildTime = pub && Number(pub.timeupdated) > 31536000 ? Number(pub.timeupdated) : 0;
            const buildId = pub && pub.buildid ? String(pub.buildid) : "";
            const evs = (ev && Array.isArray(ev.events)) ? ev.events : [];
            const patch = evs.find((e) => {
                if (!e) return false;
                const tp = e.event_type;
                const tags = (e.announcement_body && Array.isArray(e.announcement_body.tags)) ? e.announcement_body.tags : [];
                if (tp === 12 || tp === 13 || tp === 14 || tags.indexOf("patchnotes") >= 0) return true;
                if (tp === 28 && buildTime) {
                    const pt = Number((e.announcement_body && e.announcement_body.posttime) || e.rtime32_start_time || 0);
                    if (Math.abs(pt - buildTime) <= 36 * 3600 && !/sale|discount|award|nomination|soundtrack|bundle|merch|giveaway|indirim|ödül|aday/i.test(e.event_name || "")) return true;
                }
                return false;
            }) || null;
            const patchTime = patch ? Number((patch.announcement_body && patch.announcement_body.posttime) || patch.rtime32_start_time || 0) : 0;
            const bestTime = buildTime || patchTime;
            const d = bestTime ? {
                time: bestTime,
                buildId,
                matched: !!(patch && (!buildTime || Math.abs(buildTime - patchTime) <= 7 * 86400)),
                patchGid: patch ? String(patch.gid || "") : "",
                patchName: patch ? String(patch.event_name || "").trim() : ""
            } : { time: 0 };
            if (cmd) {
                updates.set(id, { t: Date.now(), d });
                saveUpdLs(id, d);
            } else updates.set(id, { t: Date.now() - UPD_TTL + 10 * 60 * 1000, d });
            return d;
        }).finally(() => updatesAsking.delete(id));
        updatesAsking.set(id, q);
        return q;
    }
    function fillUpdate(id) {
        askUpdate(id).then((d) => {
            const us = info && info.querySelector('.sd-gpm-stat[data-k="updated"]');
            if (!us || cur.id !== id) return;
            const t = updLabel(d);
            const sp = us.lastElementChild;
            if (sp && sp.textContent !== t) sp.textContent = t;
            if (us.hidden !== !t) us.hidden = !t;
            us.__sdUpd = d;
            if (t) us.classList.add("has-card");
        });
    }

    function storeState(id) {
        try { const E = O.__sdDelisted; const c = E && E.codes && E.codes[id]; return c === 1 || c === 2 || c === 3 ? c : 0; } catch (e) { return 0; }
    }
    const PAD_TYPES = { xbox: [31, 32, 46], ps4: [34, 47], ps5: [45, 48] };
    const PAD_BODY = "._2aor4XVOYzN1PBSREk0UbO .bG5F-o9ZUikaoNCIniMEa";
    function padSection() {
        const b = document.querySelector(PAD_BODY);
        const body = b && b.closest("._5uvIN6jXDXzzck59F-nhv");
        const btn = body && body.querySelector("button");
        const head = b && b.querySelector("._2L06P_EWxoS_20kC2eNCQl");
        return { btn: btn || null, head: head ? head.textContent.trim() : "" };
    }
    function padInfo(o) {
        const lv = Number(o && o.xbox_controller_support) || 0;
        if (lv < 1) {
            const sec = padSection();
            if (sec.head) return { text: sec.head, ic: "generic", partial: false, type: "" };
            return sec.btn ? { text: T.pad.settings, ic: "generic", partial: false, type: "" } : null;
        }
        let type = "";
        try {
            const list = O.ControllerStore && typeof O.ControllerStore.GetControllers === "function" ? O.ControllerStore.GetControllers() : [];
            const c = (list || []).find((x) => x && x.eControllerType != null);
            if (c) {
                const t = Number(c.eControllerType);
                type = Object.keys(PAD_TYPES).find((k) => PAD_TYPES[k].indexOf(t) >= 0) || "generic";
            }
        } catch (e) {}
        const partial = lv < 2;
        const text = type ? (partial ? T.pad.yoursPartial : T.pad.yours) : (partial ? T.pad.partial : T.pad.full);
        const ic = !type || type === "xbox" ? (partial ? "xboxPartial" : "xbox") : type;
        return { text, ic, partial: partial && ic !== "xboxPartial", type };
    }
    function coverUrls(id, o) {
        const out = [];
        const add = (v) => { (Array.isArray(v) ? v : [v]).forEach((u) => { if (u && out.indexOf(u) < 0) out.push(u); }); };
        try { add(O.appStore.GetCustomVerticalCapsuleURLs(o)); } catch (e) {}
        try { add(O.appStore.GetCachedVerticalCapsuleURL(o)); } catch (e) {}
        try { add(O.appStore.GetVerticalCapsuleURLForApp(o)); } catch (e) {}
        try { add(O.appStore.GetPregeneratedVerticalCapsuleForApp(o)); } catch (e) {}
        return out.map((u) => (u[0] === "/" ? "https://steamloopback.host" + u : u));
    }

    const ICONS = {
        cloudSync: '<path fill="currentColor" fill-rule="evenodd" d="M10 29.5A7.5 7.5 0 0 1 7.9 14.8A5.6 5.6 0 0 1 13.2 11.2A8.6 8.6 0 0 1 28.9 14.9A7.4 7.4 0 0 1 27 29.5ZM14 20.15L16.56 22.56L22.16 16.79A1.45 1.45 0 0 1 24.24 18.81L17.64 25.61A1.45 1.45 0 0 1 15.6 25.65L12 22.25A1.45 1.45 0 0 1 14 20.15Z"/>',
        cloudUp: '<path fill="currentColor" fill-rule="evenodd" d="M10 29.5A7.5 7.5 0 0 1 7.9 14.8A5.6 5.6 0 0 1 13.2 11.2A8.6 8.6 0 0 1 28.9 14.9A7.4 7.4 0 0 1 27 29.5ZM17.17 14.17A1.45 1.45 0 0 1 19.23 14.17L23.53 18.47A1.45 1.45 0 0 1 21.47 20.53L19.65 18.7L19.65 25.6A1.45 1.45 0 0 1 16.75 25.6L16.75 18.7L14.93 20.53A1.45 1.45 0 0 1 12.87 18.47Z"/>',
        cloudDown: '<path fill="currentColor" fill-rule="evenodd" d="M10 29.5A7.5 7.5 0 0 1 7.9 14.8A5.6 5.6 0 0 1 13.2 11.2A8.6 8.6 0 0 1 28.9 14.9A7.4 7.4 0 0 1 27 29.5ZM17.17 27.03A1.45 1.45 0 0 0 19.23 27.03L23.53 22.73A1.45 1.45 0 0 0 21.47 20.67L19.65 22.5L19.65 15.6A1.45 1.45 0 0 0 16.75 15.6L16.75 22.5L14.93 20.67A1.45 1.45 0 0 0 12.87 22.73Z"/>',
        clock: '<path fill="currentColor" fill-rule="evenodd" d="M3.4 18a14.6 14.6 0 1 1 29.2 0a14.6 14.6 0 1 1 -29.2 0ZM19.55 9.6L19.55 17.63L24.88 20.2A1.55 1.55 0 0 1 23.52 23L17.32 20A1.55 1.55 0 0 1 16.45 18.6L16.45 9.6A1.55 1.55 0 0 1 19.55 9.6Z"/>',
        drive: '<path fill="currentColor" fill-rule="evenodd" d="M10 3.5h16a4.5 4.5 0 0 1 4.5 4.5v20a4.5 4.5 0 0 1 -4.5 4.5h-16a4.5 4.5 0 0 1 -4.5 -4.5v-20a4.5 4.5 0 0 1 4.5 -4.5ZM10.6 14.8a7.4 7.4 0 1 1 14.8 0a7.4 7.4 0 1 1 -14.8 0ZM15.7 14.8a2.3 2.3 0 1 1 4.6 0a2.3 2.3 0 1 1 -4.6 0ZM11.3 26.4h6.4a1.3 1.3 0 0 1 1.3 1.3v0a1.3 1.3 0 0 1 -1.3 1.3h-6.4a1.3 1.3 0 0 1 -1.3 -1.3v-0a1.3 1.3 0 0 1 1.3 -1.3ZM23.7 27.7a1.5 1.5 0 1 1 3 0a1.5 1.5 0 1 1 -3 0Z"/>',
        store: '<path fill="currentColor" fill-rule="evenodd" d="M12 11.5V10a6 6 0 0 1 12 0v1.5h3.2a3 3 0 0 1 3 2.75l1.2 14.9a3 3 0 0 1-3 3.25H7.6a3 3 0 0 1-3-3.25l1.2-14.9a3 3 0 0 1 3-2.75ZM14.7 11.5h6.6V10a3.3 3.3 0 0 0-6.6 0ZM18 19.95L20.67 17.27A1.45 1.45 0 0 1 22.73 19.33L20.05 22L22.73 24.67A1.45 1.45 0 0 1 20.67 26.73L18 24.05L15.33 26.73A1.45 1.45 0 0 1 13.27 24.67L15.95 22L13.27 19.33A1.45 1.45 0 0 1 15.33 17.27Z"/>',
        people: '<path fill="currentColor" d="M14 5.5a6 6 0 1 1 0 12a6 6 0 1 1 0-12ZM2 31c0-6.6 5.4-11 12-11s12 4.4 12 11v1.5H2Z"/><path fill="currentColor" opacity="0.6" d="M25 6.5a5 5 0 1 1 0 10a5 5 0 0 1-3.2-1.2a8.4 8.4 0 0 0 0-7.6A5 5 0 0 1 25 6.5ZM27.6 20.3C31.6 21.3 34.5 24.6 34.5 29.5v3h-6.1V31c0-4.3-1.7-8-4.6-10.4c1.2-.3 2.5-.4 3.8-.3Z"/>',
        update: '<path fill="currentColor" d="M18 4C11.4 4 5.9 8.6 4.4 14.8H8.6C9.9 10.9 13.6 8 18 8C21 8 23.7 9.3 25.5 11.4L21.5 15.4H32V4.9L28.4 8.5C25.8 5.7 22.1 4 18 4ZM27.4 21.2C26.1 25.1 22.4 28 18 28C15 28 12.3 26.7 10.5 24.6L14.5 20.6H4V31.1L7.6 27.5C10.2 30.3 13.9 32 18 32C24.6 32 30.1 27.4 31.6 21.2H27.4Z"/>',
        globe: '<g stroke="currentColor" stroke-width="2.7" fill="none"><circle cx="18" cy="18" r="13.2"/><path d="M5.6 13.6h24.8M5.6 22.4h24.8"/><ellipse cx="18" cy="18" rx="6.2" ry="13.2"/></g>',
        xbox: '<path fill="currentColor" fill-rule="evenodd" d="M18 9.6C19.53 9.6 21.07 9.6 22.6 9.6C23.6 8.2 25 7.5 26.6 7.7C29.8 8.1 31.2 10.4 32.2 13.4C33.5 17.3 34.6 21.6 34.6 25.2C34.6 28.4 33.2 30.3 30.9 30.3C28.6 30.3 27.4 28.7 26.1 26.9C25 25.3 24 24.5 22.3 24.5C20.87 24.5 19.43 24.5 18 24.5C16.57 24.5 15.13 24.5 13.7 24.5C12 24.5 11 25.3 9.9 26.9C8.6 28.7 7.4 30.3 5.1 30.3C2.8 30.3 1.4 28.4 1.4 25.2C1.4 21.6 2.5 17.3 3.8 13.4C4.8 10.4 6.2 8.1 9.4 7.7C11 7.5 12.4 8.2 13.4 9.6C14.93 9.6 16.47 9.6 18 9.6ZM8.25 14.2a2.35 2.35 0 1 1 4.7 0a2.35 2.35 0 1 1 -4.7 0ZM13.35 18.15a0.95 0.95 0 0 1 1.9 0v0.8h0.8a0.95 0.95 0 0 1 0 1.9h-0.8v0.8a0.95 0.95 0 0 1 -1.9 0v-0.8h-0.8a0.95 0.95 0 0 1 0 -1.9h0.8ZM19.45 19.9a2.35 2.35 0 1 1 4.7 0a2.35 2.35 0 1 1 -4.7 0ZM24.8 11.8a1.2 1.2 0 1 1 2.4 0a1.2 1.2 0 1 1 -2.4 0ZM27.4 14.4a1.2 1.2 0 1 1 2.4 0a1.2 1.2 0 1 1 -2.4 0ZM24.8 17a1.2 1.2 0 1 1 2.4 0a1.2 1.2 0 1 1 -2.4 0ZM22.2 14.4a1.2 1.2 0 1 1 2.4 0a1.2 1.2 0 1 1 -2.4 0Z"/>',
        xboxPartial: '<path fill="currentColor" fill-rule="evenodd" opacity=".45" d="M18 9.6C16.47 9.6 14.93 9.6 13.4 9.6C12.4 8.2 11 7.5 9.4 7.7C6.2 8.1 4.8 10.4 3.8 13.4C2.5 17.3 1.4 21.6 1.4 25.2C1.4 28.4 2.8 30.3 5.1 30.3C7.4 30.3 8.6 28.7 9.9 26.9C11 25.3 12 24.5 13.7 24.5C15.13 24.5 16.57 24.5 18 24.5ZM8.25 14.2a2.35 2.35 0 1 1 4.7 0a2.35 2.35 0 1 1 -4.7 0ZM13.35 18.15a0.95 0.95 0 0 1 1.9 0v0.8h0.8a0.95 0.95 0 0 1 0 1.9h-0.8v0.8a0.95 0.95 0 0 1 -1.9 0v-0.8h-0.8a0.95 0.95 0 0 1 0 -1.9h0.8Z"/><path fill="currentColor" fill-rule="evenodd" d="M18 9.6C19.53 9.6 21.07 9.6 22.6 9.6C23.6 8.2 25 7.5 26.6 7.7C29.8 8.1 31.2 10.4 32.2 13.4C33.5 17.3 34.6 21.6 34.6 25.2C34.6 28.4 33.2 30.3 30.9 30.3C28.6 30.3 27.4 28.7 26.1 26.9C25 25.3 24 24.5 22.3 24.5C20.87 24.5 19.43 24.5 18 24.5ZM19.45 19.9a2.35 2.35 0 1 1 4.7 0a2.35 2.35 0 1 1 -4.7 0ZM24.8 11.8a1.2 1.2 0 1 1 2.4 0a1.2 1.2 0 1 1 -2.4 0ZM27.4 14.4a1.2 1.2 0 1 1 2.4 0a1.2 1.2 0 1 1 -2.4 0ZM24.8 17a1.2 1.2 0 1 1 2.4 0a1.2 1.2 0 1 1 -2.4 0ZM22.2 14.4a1.2 1.2 0 1 1 2.4 0a1.2 1.2 0 1 1 -2.4 0Z"/>',
        ps4: '<path fill="currentColor" fill-rule="evenodd" d="M18 9C20.27 9 22.53 9 24.8 9C28.6 9 30.5 10.4 31.5 13.6C32.9 18 34.4 22.8 34.4 26.4C34.4 29.2 33.2 30.8 31.2 30.8C29.2 30.8 28.3 29.2 27.4 26.9C26.6 24.8 25.6 23.7 23.6 23.7C21.73 23.7 19.87 23.7 18 23.7C16.13 23.7 14.27 23.7 12.4 23.7C10.4 23.7 9.4 24.8 8.6 26.9C7.7 29.2 6.8 30.8 4.8 30.8C2.8 30.8 1.6 29.2 1.6 26.4C1.6 22.8 3.1 18 4.5 13.6C5.5 10.4 7.4 9 11.2 9C13.47 9 15.73 9 18 9ZM14.9 11.4h6.2a1.3 1.3 0 0 1 1.3 1.3v2a1.3 1.3 0 0 1 -1.3 1.3h-6.2a1.3 1.3 0 0 1 -1.3 -1.3v-2a1.3 1.3 0 0 1 1.3 -1.3ZM8.5 13.3a0.9 0.9 0 0 1 1.8 0v0.8h0.8a0.9 0.9 0 0 1 0 1.8h-0.8v0.8a0.9 0.9 0 0 1 -1.8 0v-0.8h-0.8a0.9 0.9 0 0 1 0 -1.8h0.8ZM25.5 12.5a1.1 1.1 0 1 1 2.2 0a1.1 1.1 0 1 1 -2.2 0ZM28 15a1.1 1.1 0 1 1 2.2 0a1.1 1.1 0 1 1 -2.2 0ZM25.5 17.5a1.1 1.1 0 1 1 2.2 0a1.1 1.1 0 1 1 -2.2 0ZM23 15a1.1 1.1 0 1 1 2.2 0a1.1 1.1 0 1 1 -2.2 0ZM11.2 20.4a2.2 2.2 0 1 1 4.4 0a2.2 2.2 0 1 1 -4.4 0ZM20.4 20.4a2.2 2.2 0 1 1 4.4 0a2.2 2.2 0 1 1 -4.4 0Z"/>',
        ps5: '<path fill="currentColor" fill-rule="evenodd" d="M25.6 9C28.9 9.1 30.6 10.7 31.5 13.7C32.9 18.2 34.4 22.8 34.4 26.4C34.4 29.2 33.2 30.8 31.2 30.8C29.3 30.8 28.3 29.3 27.5 27.1C26.5 24.3 25 21.6 24.5 18.6C24 15.4 24.8 12 25.6 9ZM26.95 12.6a1.05 1.05 0 1 1 2.1 0a1.05 1.05 0 1 1 -2.1 0ZM29.25 14.9a1.05 1.05 0 1 1 2.1 0a1.05 1.05 0 1 1 -2.1 0ZM26.95 17.2a1.05 1.05 0 1 1 2.1 0a1.05 1.05 0 1 1 -2.1 0ZM24.65 14.9a1.05 1.05 0 1 1 2.1 0a1.05 1.05 0 1 1 -2.1 0Z"/><path fill="currentColor" fill-rule="evenodd" d="M10.4 9C7.1 9.1 5.4 10.7 4.5 13.7C3.1 18.2 1.6 22.8 1.6 26.4C1.6 29.2 2.8 30.8 4.8 30.8C6.7 30.8 7.7 29.3 8.5 27.1C9.5 24.3 11 21.6 11.5 18.6C12 15.4 11.2 12 10.4 9ZM7.1 13.3a0.9 0.9 0 0 1 1.8 0v0.7h0.7a0.9 0.9 0 0 1 0 1.8h-0.7v0.7a0.9 0.9 0 0 1 -1.8 0v-0.7h-0.7a0.9 0.9 0 0 1 0 -1.8h0.7Z"/><path fill="currentColor" fill-rule="evenodd" d="M12.1 9H23.9C23.3 11.2 22.9 13 22.9 14.2C22.9 15.6 22.1 16.3 20.8 16.3H15.2C13.9 16.3 13.1 15.6 13.1 14.2C13.1 13 12.7 11.2 12.1 9Z"/><path fill="currentColor" fill-rule="evenodd" opacity=".7" d="M18 17.5C19.73 17.5 21.47 17.5 23.2 17.5C23.3 20.2 24.2 22.4 25.2 24.6C22.8 24.6 20.4 24.6 18 24.6C15.6 24.6 13.2 24.6 10.8 24.6C11.8 22.4 12.7 20.2 12.8 17.5C14.53 17.5 16.27 17.5 18 17.5ZM12.95 21a1.75 1.75 0 1 1 3.5 0a1.75 1.75 0 1 1 -3.5 0ZM19.55 21a1.75 1.75 0 1 1 3.5 0a1.75 1.75 0 1 1 -3.5 0Z"/>',
        generic: '<path fill="currentColor" fill-rule="evenodd" d="M11.8 9h12.4a9.3 9.3 0 0 1 9.3 9.3v0a9.3 9.3 0 0 1 -9.3 9.3h-12.4a9.3 9.3 0 0 1 -9.3 -9.3v-0a9.3 9.3 0 0 1 9.3 -9.3ZM9.85 15.95a1.35 1.35 0 0 1 2.7 0v1h1a1.35 1.35 0 0 1 0 2.7h-1v1a1.35 1.35 0 0 1 -2.7 0v-1h-1a1.35 1.35 0 0 1 0 -2.7h1ZM20.45 20.6a1.95 1.95 0 1 1 3.9 0a1.95 1.95 0 1 1 -3.9 0ZM24.85 16.2a1.95 1.95 0 1 1 3.9 0a1.95 1.95 0 1 1 -3.9 0Z"/>',
        deck3: '<path fill="currentColor" fill-rule="evenodd" d="M6.8 8.5H29.2A5.8 5.8 0 0 1 35 14.3V21.7A5.8 5.8 0 0 1 29.2 27.5H6.8A5.8 5.8 0 0 1 1 21.7V14.3A5.8 5.8 0 0 1 6.8 8.5ZM10.4 11.4A1.5 1.5 0 0 0 8.9 12.9V23.1A1.5 1.5 0 0 0 10.4 24.6H25.6A1.5 1.5 0 0 0 27.1 23.1V12.9A1.5 1.5 0 0 0 25.6 11.4ZM5 14.2a1.75 1.75 0 1 0 0 3.5a1.75 1.75 0 1 0 0-3.5ZM31 14.2a1.75 1.75 0 1 0 0 3.5a1.75 1.75 0 1 0 0-3.5ZM4.1 20.4h1.8v2.2h-1.8ZM30.1 20.4h1.8v2.2h-1.8Z"/><path class="sd-deck-mark" fill="none" stroke="currentColor" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round" d="M13.2 18.2L16.5 21.4L23 14.7"/>',
        deck2: '<path fill="currentColor" fill-rule="evenodd" d="M6.8 8.5H29.2A5.8 5.8 0 0 1 35 14.3V21.7A5.8 5.8 0 0 1 29.2 27.5H6.8A5.8 5.8 0 0 1 1 21.7V14.3A5.8 5.8 0 0 1 6.8 8.5ZM10.4 11.4A1.5 1.5 0 0 0 8.9 12.9V23.1A1.5 1.5 0 0 0 10.4 24.6H25.6A1.5 1.5 0 0 0 27.1 23.1V12.9A1.5 1.5 0 0 0 25.6 11.4ZM5 14.2a1.75 1.75 0 1 0 0 3.5a1.75 1.75 0 1 0 0-3.5ZM31 14.2a1.75 1.75 0 1 0 0 3.5a1.75 1.75 0 1 0 0-3.5ZM4.1 20.4h1.8v2.2h-1.8ZM30.1 20.4h1.8v2.2h-1.8Z"/><g class="sd-deck-mark" fill="currentColor"><circle cx="18" cy="14.5" r="1.45"/><rect x="16.75" y="17.3" width="2.5" height="5.4" rx="1.1"/></g>',
        deck1: '<path fill="currentColor" fill-rule="evenodd" d="M6.8 8.5H29.2A5.8 5.8 0 0 1 35 14.3V21.7A5.8 5.8 0 0 1 29.2 27.5H6.8A5.8 5.8 0 0 1 1 21.7V14.3A5.8 5.8 0 0 1 6.8 8.5ZM10.4 11.4A1.5 1.5 0 0 0 8.9 12.9V23.1A1.5 1.5 0 0 0 10.4 24.6H25.6A1.5 1.5 0 0 0 27.1 23.1V12.9A1.5 1.5 0 0 0 25.6 11.4ZM5 14.2a1.75 1.75 0 1 0 0 3.5a1.75 1.75 0 1 0 0-3.5ZM31 14.2a1.75 1.75 0 1 0 0 3.5a1.75 1.75 0 1 0 0-3.5ZM4.1 20.4h1.8v2.2h-1.8ZM30.1 20.4h1.8v2.2h-1.8Z"/><path class="sd-deck-mark" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" d="M14.3 14.3L21.7 21.7M21.7 14.3L14.3 21.7"/>'
    };
    function icon(name) {
        const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        s.setAttribute("viewBox", "0 0 36 36");
        s.setAttribute("class", "sd-gpm-ico");
        s.setAttribute("aria-hidden", "true");
        s.setAttribute("data-ic", name || "");
        s.innerHTML = ICONS[name] || "";
        return s;
    }
    const CLOUD_ICON = { 6: "cloudUp", 7: "cloudDown" };

    let head = null, info = null, cur = { id: 0, hSig: "", iStruct: "", iLive: "", coverMtime: 0, measuredCol: null };

    function buildHead(id, o) {
        const box = el("div", "sd-gpm-head");
        box.append(el("h1", "sd-gpm-title", (o && o.display_name) || ""));
        const devs = developers(id), y = year(o), E = window.sdEarly, early = !!E && E.is(id);
        if (E) E.need(id);
        if (devs.length || y || early) {
            const p = el("p", "sd-gpm-dev");
            if (devs.length) {
                p.append(el("span", "sd-gpm-by", T.dev + " "));
                const fr = (() => { try { return window.__sdFranchise || O.__sdFranchise; } catch (e) { return null; } })();
                devs.forEach((nm, i) => {
                    if (i) p.append(el("span", "sd-gpm-sep", ", "));
                    if (!fr || !fr.dev || isShortcut(id)) { p.append(el("b", "", nm)); return; }
                    const b = el("button", "sd-gpm-devlink", nm);
                    b.type = "button";
                    b.title = T.devTip;
                    b.setAttribute("aria-haspopup", "dialog");
                    b.addEventListener("click", (e) => { e.stopPropagation(); fr.dev(id, b, nm); });
                    p.append(b);
                });
            }
            if (y) p.append(el("span", "sd-gpm-year", (devs.length ? " " : "") + "(" + y + ")"));
            if (early) p.append(E.pill());
            box.append(p);
        }
        return box;
    }

    function buildInfo(id, o) {
        const d = details(id);
        const box = el("div", "sd-gpm-info");
        box.setAttribute("data-sd-app", String(id));
        const text = el("div", "sd-gpm-text");

        const desc = description(id);
        const descPending = !desc && !isShortcut(id) && !(appData(id) && appData(id).descriptionsData);
        if (desc) {
            const p = el("p", "sd-gpm-desc", desc);
            p.title = desc;
            text.append(p);
        } else if (descPending) {
            box.setAttribute("data-sd-desc-wait", "1");
            const ph = el("p", "sd-gpm-desc is-wait", "");
            ph.setAttribute("aria-hidden", "true");
            text.append(ph);
            watchDesc(id);
        }

        const stats = el("div", "sd-gpm-stats");
        const st = storeState(id), pad = padInfo(o);
        const askP = !isShortcut(id) && playersOn();
        const pc = askP ? players.get(id) : null;
        const askU = !isShortcut(id) && updOn();
        const uc = askU ? cachedUpdate(id) : null;
        const dk = !isShortcut(id) && deckOn() ? deckCategory(o) : 0;
        [["cloud", cloudText(d), CLOUD_ICON[d && d.eCloudStatus] || "cloudSync"],
            ["clock", hoursText(o), "clock"],
            ["drive", sizeText(o, d), "drive"],
            ["store", st ? T.store[st] : "", st === 3 ? "globe" : "store"],
            ["pad", pad ? pad.text : "", pad ? pad.ic : ""],
            ["deck", dk ? T.deck[dk] : "", dk ? "deck" + dk : ""],
            ["updated", askU ? (uc ? updLabel(uc) : "") || " " : "", "update"],
            ["players", askP ? (pc ? playersText(pc.n) : "") || " " : "", "people"]].forEach(([k, v, ic]) => {
            if (!v) return;
            const s = el("span", "sd-gpm-stat");
            s.setAttribute("data-k", k);
            if (k === "deck") s.setAttribute("data-deck", String(dk));
            if (k === "players") { s.title = T.playersTip; if (!v.trim()) s.hidden = true; }
            if (k === "updated") {
                if (!v.trim()) s.hidden = true;
                if (uc && uc.time) { s.__sdUpd = uc; s.classList.add("has-card"); }
                s.addEventListener("mouseenter", () => {
                    const ud = s.__sdUpd || cachedUpdate(id);
                    if (ud && ud.time) showCard(s, updRows(ud));
                });
                s.addEventListener("mouseleave", hideCard);
                s.addEventListener("click", (e) => {
                    const ud = s.__sdUpd || cachedUpdate(id);
                    if (!ud || !ud.time) return;
                    e.stopPropagation();
                    openUpdUrl(id, ud);
                });
            }
            if (k === "pad" && pad.partial) s.classList.add("is-partial");
            if (k === "pad") {
                s.addEventListener("click", (e) => {
                    const b = padSection().btn;
                    if (!b) return;
                    e.stopPropagation();
                    b.click();
                });
            }
            s.append(icon(ic), el("span", "", v));
            if (k === "clock") {
                s.classList.add("has-card");
                s.addEventListener("mouseenter", () => {
                    const curO = overview(id) || o;
                    showCard(s, [[T.last, lastPlayed(curO)], [T.bought, dateText(curO && curO.rt_purchased_time)]]);
                });
                s.addEventListener("mouseleave", hideCard);
            }
            if (k === "drive") {
                sizeParts().then((m) => { if (partRows(m && m.get(id)).length) s.classList.add("has-card"); });
                s.addEventListener("mouseenter", () => {
                    hovering = s;
                    sizeParts().then((m) => {
                        const rows = partRows(m && m.get(id));
                        if (hovering === s && s.isConnected && rows.length) showCard(s, rows);
                    });
                });
                s.addEventListener("mouseleave", () => { hovering = null; hideCard(); });
            }
            stats.append(s);
        });
        try { const fr = window.__sdFranchise || O.__sdFranchise; if (fr && !isShortcut(id)) fr.stat(id, stats); } catch (e) {}
        if (stats.children.length) text.append(stats);
        if (askP) setTimeout(() => fillPlayers(id), 0);
        if (askU && !uc) setTimeout(() => fillUpdate(id), 0);
        box.append(text);

        const urls = coverUrls(id, o);
        if (urls.length) {
            const cell = el("div", "sd-gpm-cover-cell");
            cell.setAttribute("data-sd-src", urls[0]);
            const card = el("div", CAPSULE_CLASS + " sd-gpm-cover");
            card.setAttribute("data-sd-cover-hover", "box");
            const img = el("img");
            img.alt = "";
            img.draggable = false;
            let n = 0;
            img.addEventListener("error", () => { n++; if (n < urls.length) img.src = urls[n]; else { cell.remove(); queue(); } });
            img.addEventListener("load", () => {
                cell.classList.add("is-loaded");
                if (info && info.contains(cell)) { colour(id); syncCoverBox(cell, false); }
            });
            img.src = urls[0];
            card.append(img);
            cell.append(card);
            cell.addEventListener("contextmenu", (e) => { if (appMenu(id, e)) { e.preventDefault(); e.stopPropagation(); } });
            box.append(cell);
        }
        return box;
    }

    const GPM_SCALE = 1.12;
    const GPM_DEPTH = 0.12;
    const edgeColors = new Map();
    let edgeCv = null, edgeCtx = null, coverRaf = 0, coverScrollTop = 0;

    function sampleEdge(img, box, src) {
        if (!src || box.dataset.edgeSrc === src) return;
        const hit = edgeColors.get(src);
        if (hit) { box.style.setProperty("--sd-gc", hit); box.dataset.edgeSrc = src; return; }
        if (!img || !img.complete || !img.naturalWidth) return;
        try {
            const CW = 16, CH = 24;
            if (!edgeCv) {
                edgeCv = document.createElement("canvas");
                edgeCv.width = CW; edgeCv.height = CH;
                edgeCtx = edgeCv.getContext("2d", { willReadFrequently: true });
            }
            if (!edgeCtx) return;
            edgeCtx.clearRect(0, 0, CW, CH);
            edgeCtx.drawImage(img, 0, 0, CW, CH);
            const d = edgeCtx.getImageData(0, 0, CW, CH).data;
            let r = 0, g = 0, b = 0, n = 0;
            for (let y = 0; y < CH; y++) {
                for (let x = 0; x < CW; x++) {
                    if (x > 1 && x < CW - 2 && y > 1 && y < CH - 2) continue;
                    const i = (y * CW + x) * 4;
                    r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
                }
            }
            if (!n) return;
            r = Math.max(24, Math.min(255, Math.round(r / n)));
            g = Math.max(24, Math.min(255, Math.round(g / n)));
            b = Math.max(28, Math.min(255, Math.round(b / n)));
            const hex = "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
            const css = "linear-gradient(" + hex + "," + hex + ")";
            if (edgeColors.size >= 200) edgeColors.delete(edgeColors.keys().next().value);
            edgeColors.set(src, css);
            box.style.setProperty("--sd-gc", css);
            box.dataset.edgeSrc = src;
        } catch (e) {}
    }

    function cover3dOn() { const v = sdVar("--sd-cover-hover"); return v !== "off" && v !== "zoom"; }

    function syncCoverBox(cell, fromScroll, scTop) {
        const c = cell || (info && info.querySelector(".sd-gpm-cover-cell"));
        if (!c || !c.isConnected) return;
        const card = c.querySelector(":scope > .sd-gpm-cover");
        if (!card) return;
        if (!cover3dOn()) {
            card.classList.remove("is-3d");
            return;
        }
        const img = card.querySelector(":scope > img");
        const src = (img && (img.currentSrc || img.src)) || "";
        let box = card.querySelector(":scope > .sd-gpm-box");
        if (!box) {
            box = el("div", "sd-gpm-box");
            box.append(el("div", "sd-gpm-face sd-gpm-front"));
            ["left", "right", "top", "bottom"].forEach((s) => box.append(el("div", "sd-gpm-face sd-gpm-" + s)));
            card.prepend(box);
        }
        if (src && box.dataset.src !== src) {
            box.dataset.src = src;
            box.dataset.edgeSrc = "";
            const front = box.querySelector(":scope > .sd-gpm-front");
            if (front) front.style.backgroundImage = 'url("' + src.replace(/"/g, '\\"') + '")';
        }
        sampleEdge(img, box, src);
        const w = c.offsetWidth || card.offsetWidth || 240;
        const dpx = Math.max(18, Math.round(w * GPM_DEPTH * GPM_SCALE)) + "px";
        if (box._sdGd !== dpx) {
            box._sdGd = dpx;
            box.style.setProperty("--sd-gk", String(GPM_SCALE));
            box.style.setProperty("--sd-gd", dpx);
        }
        card.classList.add("is-3d");
        const pos = root.getAttribute("data-sd-cover") || "";
        const dir = (pos === "left" || pos === "split") ? 1 : -1;
        const reduced = root.dataset.sdMotion === "off" || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
        let st = scTop;
        if (st == null) {
            const sc = info && info.closest(SCROLLER);
            st = sc ? sc.scrollTop : 0;
        }
        const p = reduced ? 0 : Math.max(0, Math.min(1, st / 360));
        const ry = (24 * dir) - dir * (p * 20);
        if (box.classList.contains("is-scroll") !== !!fromScroll) box.classList.toggle("is-scroll", !!fromScroll);
        const tf = "perspective(900px) rotateY(" + ry.toFixed(2) + "deg)";
        if (box.style.transform !== tf) box.style.transform = tf;
    }

    function coverTurn(scTop) {
        coverScrollTop = scTop;
        if (coverRaf) return;
        coverRaf = requestAnimationFrame(() => {
            coverRaf = 0;
            syncCoverBox(null, true, coverScrollTop);
        });
    }

    let menuFns;
    function menuParts() {
        if (menuFns) return menuFns;
        try {
            if (typeof window.sdGetAppMenu === "function") {
                const p = window.sdGetAppMenu();
                if (p && p.Menu && typeof p.show === "function" && typeof p.jsx === "function") {
                    menuFns = p;
                    return menuFns;
                }
            }
        } catch (e) {}
        if (menuFns === null) return null;
        menuFns = null;
        try {
            let req;
            O.webpackChunksteamui.push([[Symbol("sd-gpm")], {}, (r) => { req = r; }]);
            for (const k in req.m) {
                const src = Function.prototype.toString.call(req.m[k]);
                const i = src.indexOf('client:"mostavailable",launchSource');
                if (i < 0 || src.indexOf("hasCustomArtwork") < 0) continue;
                const seg = src.slice(Math.max(0, i - 400), i + 400);
                const m = seg.match(/\(0,([\w$]+)\.([\w$]+)\)\(\(0,([\w$]+)\.([\w$]+)\)\(([\w$]+)\.([\w$]+),\{overview:[\w$]+,client:"mostavailable",launchSource:([\w$]+)\.([\w$]+),/);
                const m2 = m && seg.slice(m.index).match(/\(0,([\w$]+)\.([\w$]+)\)\(\)\)/);
                if (!m || !m2) continue;
                const mod = (v) => { const r = src.match(new RegExp("(?:^|[,{;\\s])" + v.replace(/\$/g, "\\$") + "=[\\w$]+\\((\\d+)\\)")); return r ? req(r[1]) : null; };
                const show = mod(m[1]), jsx = mod(m[3]), menu = mod(m[5]), ls = mod(m[7]), opts = mod(m2[1]);
                if (!show || !jsx || !menu || !ls || !opts) continue;
                menuFns = { show: show[m[2]], jsx: jsx[m[4]], Menu: menu[m[6]], launchSource: ls[m[8]], options: opts[m2[2]] };
                if (typeof menuFns.show !== "function" || typeof menuFns.jsx !== "function" || !menuFns.Menu) menuFns = null;
                break;
            }
        } catch (e) { menuFns = null; }
        return menuFns;
    }
    const CAPSULE_ASSET = 0;
    function pickArtwork(id) {
        const SC = (O && O.SteamClient) || window.SteamClient;
        const inp = document.createElement("input");
        inp.type = "file";
        inp.accept = "image/png,image/jpeg";
        inp.style.display = "none";
        const rmInp = () => { if (inp.isConnected) inp.remove(); };
        inp.addEventListener("cancel", rmInp, { once: true });
        window.addEventListener("focus", () => setTimeout(rmInp, 500), { once: true });
        inp.addEventListener("change", () => {
            const f = inp.files && inp.files[0];
            rmInp();
            if (!f) return;
            let ext = (/image\/(.+)/.exec(f.type) || [])[1];
            if (ext === "jpeg") ext = "jpg";
            if (ext !== "jpg" && ext !== "png") return;
            const rd = new FileReader();
            rd.onload = () => {
                const s = String(rd.result);
                try { SC.Apps.SetCustomArtworkForApp(Number(id), s.slice(s.indexOf("base64,") + 7), ext, CAPSULE_ASSET); } catch (e) {}
            };
            rd.readAsDataURL(f);
        });
        document.body.appendChild(inp);
        inp.click();
    }
    function appMenu(id, e) {
        const f = menuParts();
        if (!f) return false;
        try {
            const overview = O.appStore.GetAppOverviewByAppID(Number(id));
            if (!overview) return false;
            const im = e && e.currentTarget && e.currentTarget.querySelector ? e.currentTarget.querySelector("img") : null;
            const custom = !!(im && /\/customimages\//i.test(im.currentSrc || im.src || ""));
            const onChangeArtwork = () => {
                if (custom) { try { ((O && O.SteamClient) || window.SteamClient).Apps.ClearCustomArtworkForApp(Number(id), CAPSULE_ASSET); } catch (err) {} }
                else pickArtwork(id);
            };
            f.show(f.jsx(f.Menu, { overview, client: "mostavailable", launchSource: f.launchSource, bInGamepadUI: false, hasCustomArtwork: custom, onChangeArtwork, ownerWindow: window }), e, f.options());
            return true;
        } catch (err) { return false; }
    }
    window.__sdAppMenu = appMenu;

    function dateText(sec) {
        const t = Number(sec);
        if (!(t > 31536000)) return "";
        const d = new Date(t * 1000);
        const same = d.getFullYear() === new Date().getFullYear();
        try { return d.toLocaleDateString(NUM, same ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return d.toDateString(); }
    }
    function lastPlayed(o) {
        const t = Number(o && o.rt_last_time_played) || 0;
        if (!(t > 31536000)) return (o && Number(o.minutes_playtime_forever) > 0) ? "" : T.never;
        const day = (x) => { const d = new Date(x); d.setHours(0, 0, 0, 0); return d.getTime(); };
        const diff = Math.round((day(Date.now()) - day(t * 1000)) / 864e5);
        return diff === 0 ? T.today : diff === 1 ? T.yesterday : dateText(t);
    }
    let parts = { at: 0, map: null, p: null };
    function sizeParts() {
        if (parts.map && Date.now() - parts.at < 60000) return Promise.resolve(parts.map);
        if (parts.p) return parts.p;
        let SC = null;
        try { SC = (O && O.SteamClient) || window.SteamClient; } catch (e) {}
        if (!SC || !SC.InstallFolder || typeof SC.InstallFolder.GetInstallFolders !== "function") return Promise.resolve(null);
        parts.p = Promise.resolve(SC.InstallFolder.GetInstallFolders()).then((f) => {
            const m = new Map();
            (f || []).forEach((x) => (x.vecApps || []).forEach((a) => m.set(Number(a.nAppID), a)));
            parts = { at: Date.now(), map: m, p: null };
            return m;
        }, () => { parts.p = null; return null; });
        return parts.p;
    }
    function bytesText(b) {
        const u = ["B", "KB", "MB", "GB", "TB"];
        let v = b, i = 0;
        while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
        const f = i === 0 ? 0 : v >= 100 ? 1 : 2;
        return v.toLocaleString(NUM, { minimumFractionDigits: f, maximumFractionDigits: f }) + " " + u[i];
    }
    function partRows(a) {
        if (!a) return [];
        const dlc = Number(a.nDLCSize) || 0, sh = Number(a.nShaderSize) || 0, ws = Number(a.nWorkshopSize) || 0, st = Number(a.nStagedSize) || 0;
        if (!(dlc > 0 || sh > 0 || ws > 0)) return [];
        const game = Math.max(0, (Number(a.nUsedSize) || 0) - dlc - sh - ws - st);
        return [[T.game, game > 0 ? bytesText(game) : ""], [T.dlc, dlc > 0 ? bytesText(dlc) : ""],
            [T.shaders, sh > 0 ? bytesText(sh) : ""], [T.workshop, ws > 0 ? bytesText(ws) : ""]];
    }
    let hovering = null;

    let card = null;
    function showCard(anchor, rows) {
        rows = rows.filter((r) => r && r[1]);
        if (!rows.length) return;
        if (!card || !card.isConnected) {
            card = el("div", "sd-stat-card sd-gpm-card");
            document.body.append(card);
        }
        card.textContent = "";
        rows.forEach((r) => {
            const row = el("div", "sd-stat-card-row");
            row.append(el("span", "sd-stat-card-key", r[0]), el("span", "sd-stat-card-val", r[1]));
            card.append(row);
        });
        const a = anchor.getBoundingClientRect();
        const cw = card.offsetWidth, ch = card.offsetHeight;
        const left = Math.max(8, Math.min(Math.round(a.left), window.innerWidth - cw - 8));
        const top = a.top - ch - 8 >= 8 ? Math.round(a.top - ch - 8) : Math.round(a.bottom + 8);
        card.style.left = left + "px";
        card.style.top = top + "px";
        card.classList.add("is-on");
    }
    function hideCard() { if (card) card.classList.remove("is-on"); }
    document.addEventListener("scroll", hideCard, { capture: true, passive: true });

    try { localStorage.removeItem("sd-sysreq-v1"); } catch (e) {}

    try { localStorage.removeItem("sd-creators-v1"); } catch (e) {}

    function headSig(id) {
        const o = overview(id), d = details(id);
        return [id, o && o.display_name, developers(id).join(","), year(o), d && d.strDeveloperName, window.sdEarly && window.sdEarly.is(id) ? 1 : 0].join("|");
    }
    function infoStructSig(id) {
        const o = overview(id), d = details(id), ad = appData(id);
        const pad = padInfo(o);
        return [
            id,
            ad && ad.descriptionsData ? 1 : 0,
            description(id),
            cloudText(d) ? 1 : 0,
            hoursText(o) ? 1 : 0,
            sizeText(o, d) ? 1 : 0,
            storeState(id),
            playersOn() ? 1 : 0,
            updOn() ? 1 : 0,
            deckOn() ? deckCategory(o) : 0,
            pad ? pad.text + pad.ic : "",
            (() => { try { const v = O.__sdOverride && O.__sdOverride(id); return v ? JSON.stringify(v) : ""; } catch (e) { return ""; } })(),
            o && o.rt_custom_image_mtime,
        ].join("|");
    }
    function infoLiveSig(id) {
        const o = overview(id), d = details(id);
        return [
            cloudText(d),
            CLOUD_ICON[d && d.eCloudStatus] || "cloudSync",
            hoursText(o),
            sizeText(o, d),
        ].join("|");
    }
    function patchLiveStats(box, id, o, d) {
        const setStat = (k, text, icName) => {
            const s = box.querySelector('.sd-gpm-stat[data-k="' + k + '"]');
            if (!s) return;
            const sp = s.lastElementChild;
            if (sp && sp.textContent !== text) sp.textContent = text;
            if (icName) {
                const svg = s.firstElementChild;
                if (svg && svg.getAttribute("data-ic") !== icName) {
                    svg.setAttribute("data-ic", icName);
                    svg.innerHTML = ICONS[icName] || "";
                }
            }
        };
        setStat("cloud", cloudText(d), CLOUD_ICON[d && d.eCloudStatus] || "cloudSync");
        setStat("clock", hoursText(o), "");
        setStat("drive", sizeText(o, d), "");
    }
    function syncInfoInPlace(target, fresh, sameMtime) {
        const shownKeys = new Set();
        target.querySelectorAll('.sd-gpm-stat[data-k="updated"], .sd-gpm-stat[data-k="players"]').forEach((el) => {
            if (!el.hidden) shownKeys.add(el.getAttribute("data-k"));
        });
        if (fresh.hasAttribute("data-sd-desc-wait")) target.setAttribute("data-sd-desc-wait", "1");
        else target.removeAttribute("data-sd-desc-wait");
        const oldText = target.querySelector(":scope > .sd-gpm-text");
        const newText = fresh.querySelector(":scope > .sd-gpm-text");
        if (newText) {
            shownKeys.forEach((k) => {
                const st = newText.querySelector('.sd-gpm-stat[data-k="' + k + '"]');
                if (st && !st.hidden) st.setAttribute("data-sd-shown", "1");
            });
            if (oldText) oldText.replaceWith(newText);
            else target.prepend(newText);
        } else if (oldText) {
            oldText.remove();
        }
        const oldCell = target.querySelector(":scope > .sd-gpm-cover-cell");
        const newCell = fresh.querySelector(":scope > .sd-gpm-cover-cell");
        if (newCell) {
            const keep = sameMtime && oldCell && oldCell.classList.contains("is-loaded") &&
                oldCell.getAttribute("data-sd-src") === newCell.getAttribute("data-sd-src");
            if (!keep) {
                if (oldCell) oldCell.replaceWith(newCell);
                else target.append(newCell);
            }
        } else if (oldCell) {
            oldCell.remove();
        }
    }
    function padLink() {
        const ps = info && info.querySelector('.sd-gpm-stat[data-k="pad"]');
        if (!ps) return;
        const b = padSection().btn;
        const t = b ? b.textContent.trim() : "";
        if (ps.classList.contains("is-link") !== !!b) ps.classList.toggle("is-link", !!b);
        if (ps.title !== t) ps.title = t;
    }

    function remove() {
        if (head) { head.remove(); head = null; }
        if (info) { info.remove(); info = null; }
        clearDl();
        cur = { id: 0, hSig: "", iStruct: "", iLive: "", coverMtime: 0, measuredCol: null };
        root.classList.remove("sd-gpm", "sd-gpm-logoedit");
        pageMode(false);
    }

    const PLAYBAR_ROW = "._1U7LKpx70kEsz3jJwAFOi- ._3fLo166MlaNqP8r8tTyRz ._9EHg918wH6CQCQlD5PWOO";
    let dlEl = null, dlSig = "", dlTick = 0;

    function fmtBytes(b) {
        if (!(b > 0)) return "";
        const u = ["B", "KB", "MB", "GB", "TB"];
        let i = 0;
        while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
        return b.toLocaleString(NUM, { minimumFractionDigits: i >= 3 ? 1 : 0, maximumFractionDigits: i >= 3 ? 1 : 0 }) + " " + u[i];
    }
    function fmtEta(s) {
        if (!(s > 0)) return "";
        if (s < 60) return Math.ceil(s) + " " + T.dlSec;
        if (s < 3600) return Math.ceil(s / 60) + " " + T.dlMin;
        const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60);
        return h + " " + T.dlHr + (m ? " " + m + " " + T.dlMin : "");
    }
    function readDownload(id) {
        if (!id || isShortcut(id)) return null;
        const store = O.downloadsStore;
        if (!store) return null;
        let ov = null;
        try { ov = (store.m_DownloadOverview && store.m_DownloadOverview.get("0")) || store.LocalDownloadOverview || null; } catch (e) {}
        let items = [];
        try { items = store.m_DownloadItems && store.m_DownloadItems.get("0") || []; } catch (e) {}
        const item = items.find((x) => x && x.appid === id && !x.completed) || null;
        const isCurrent = !!(ov && ov.update_appid === id);
        if (!isCurrent && !item) return null;

        const paused = isCurrent ? !!ov.paused : (!!(ov && ov.paused) || (item && item.queue_index === -1));
        const active = isCurrent && !paused;
        const queued = !isCurrent && !!item && !paused;

        let done = 0, total = 0;
        const pArr = (isCurrent && ov && ov.progress) || (item && item.update_type_info && item.update_type_info[0] && item.update_type_info[0].progress) || [];
        const dlRow = pArr[2];
        if (dlRow && dlRow.bytes_total > 0) {
            done = dlRow.bytes_in_progress || 0;
            total = dlRow.bytes_total;
        } else {
            for (let i = 0; i < pArr.length; i++) {
                const p = pArr[i];
                if (p && p.bytes_total > 0 && p.bytes_in_progress < p.bytes_total) { done = p.bytes_in_progress || 0; total = p.bytes_total; break; }
            }
        }

        const fin = (n) => typeof n === "number" && isFinite(n);
        let pct = NaN;
        if (active && fin(ov.overall_percent_complete)) pct = ov.overall_percent_complete;
        else if (item && fin(item.overall_percent_complete) && item.overall_percent_complete > 0) pct = item.overall_percent_complete;
        else if (total > 0) pct = (100 * done) / total;
        else {
            const o = overview(id);
            const sp = o && o.local_per_client_data && Number(o.local_per_client_data.status_percentage);
            if (fin(sp) && sp > 0) pct = sp;
        }
        pct = fin(pct) ? Math.max(0, Math.min(100, pct)) : 0;

        const stRaw = (isCurrent && ov.update_state) || "None";
        const label = paused ? T.dlPaused : queued ? T.dlQueued : (T.dlStates[stRaw] || stRaw);
        return {
            active, paused, queued, label, pct, done, total,
            speed: active && ov ? (ov.update_network_bytes_per_second || 0) : 0,
            eta: active && ov ? (ov.overall_estimated_time_remaining_sec || 0) : 0,
        };
    }
    function clearDl() {
        if (dlTick) { clearInterval(dlTick); dlTick = 0; }
        if (dlEl) { dlEl.remove(); dlEl = null; }
        dlSig = "";
    }
    function syncDownload(id) {
        if (!id || !sdOnGame() || !root.classList.contains("sd-gpm-page")) { clearDl(); return; }
        const d = readDownload(id);
        if (!d) { clearDl(); return; }
        const row = document.querySelector(PLAYBAR_ROW);
        if (!row) return;

        if (!dlEl || !dlEl.isConnected || dlEl.parentElement !== row) {
            if (dlEl) dlEl.remove();
            dlEl = el("div", "sd-gpm-dl");
            dlEl.setAttribute("role", "button");
            dlEl.tabIndex = 0;
            dlEl.title = T.dlOpen;
            dlEl.setAttribute("aria-label", T.dlOpen);
            const top = el("div", "sd-gpm-dl-top");
            const st = el("span", "sd-gpm-dl-st");
            st.append(el("i", "sd-gpm-dl-dot"), el("b", "sd-gpm-dl-lbl"));
            const pctEl = el("span", "sd-gpm-dl-pct");
            top.append(st, pctEl);
            const track = el("div", "sd-gpm-dl-track");
            track.append(el("i", "sd-gpm-dl-fill"));
            const sub = el("div", "sd-gpm-dl-sub");
            dlEl.append(top, track, sub);
            const openDl = () => { try { O.SteamClient.URL.ExecuteSteamURL("steam://open/downloads"); } catch (e) {} };
            dlEl.addEventListener("click", openDl);
            dlEl.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDl(); } });
            row.append(dlEl);
            dlSig = "";
        }

        const pctInt = Math.floor(d.pct);
        const pctStr = d.queued && !pctInt ? "" : (TR ? "%" + pctInt : pctInt + "%");
        const sizeStr = d.total > 0 ? (fmtBytes(d.done) || "0 B") + " / " + fmtBytes(d.total) : "";
        const subParts = [];
        if (d.active && d.speed > 0) subParts.push(fmtBytes(d.speed) + T.dlPerSec);
        if (d.active && d.eta > 0) subParts.push(fmtEta(d.eta) + " " + T.dlLeft);
        const subTxt = subParts.length ? subParts.join(" · ") : (sizeStr || T.dlOpen);
        const tipParts = [d.label + (pctStr ? " · " + pctStr : "")];
        if (sizeStr) tipParts.push(sizeStr);
        if (subParts.length) tipParts.push(subParts.join(" · "));
        const sig = [d.active ? 1 : 0, d.paused ? 1 : 0, d.label, pctStr, subTxt, sizeStr, d.pct.toFixed(1)].join("|");
        if (sig !== dlSig) {
            dlSig = sig;
            dlEl.classList.toggle("is-paused", d.paused || d.queued);
            dlEl.title = tipParts.join(" · ") + "\n" + T.dlOpen;
            dlEl.querySelector(".sd-gpm-dl-lbl").textContent = d.label;
            dlEl.querySelector(".sd-gpm-dl-pct").textContent = pctStr;
            dlEl.querySelector(".sd-gpm-dl-sub").textContent = subTxt;
            dlEl.querySelector(".sd-gpm-dl-fill").style.transform = "scaleX(" + (d.pct / 100).toFixed(4) + ")";
        }
        if (!dlTick) {
            dlTick = setInterval(() => {
                if (document.hidden || !sdOnGame() || !cur.id) return;
                try { syncDownload(cur.id); } catch (e) {}
            }, 1000);
        }
    }

    const SCROLLER = ".xOfwJtO8ewM-";
    function pageOf() {
        let p = info;
        while (p && p.parentElement && !p.parentElement.matches(SCROLLER)) p = p.parentElement;
        return p && p.parentElement ? p : null;
    }
    function colour(id) {
        if (!window.__sdGameColor || !info) return;
        const cell = info.querySelector(".sd-gpm-cover-cell");
        window.__sdGameColor.sync(pageOf(), id, cell && cell.querySelector("img"), !!cell && cell.classList.contains("is-loaded"));
    }
    /* Where the cover stands: this game's own choice first, then the setting. */
    function coverSide(id) {
        let v = "";
        try { v = (O.__sdOverride && (O.__sdOverride(id) || {}).c) || sdVar("--sd-cover-pos"); } catch (e) {}
        const now = root.getAttribute("data-sd-cover") || "";
        if ((v !== "left" && v !== "split" && v !== "end") || (cur.id === id && info && !info.querySelector(".sd-gpm-cover-cell"))) v = "";
        if (now === v) return false;
        if (v) root.setAttribute("data-sd-cover", v); else root.removeAttribute("data-sd-cover");
        return true;
    }
    function setClass(c, on) { if (root.classList.contains(c) !== !!on) root.classList.toggle(c, !!on); }
    function pageMode(onPage) {
        setClass("sd-gpm-page", onPage);
        if (!onPage) { clearDl(); setClass("sd-gpm-scrolled", false); setClass("sd-gpm-low", false); strip = null; caption(0); }
    }
    let descWatchTimer = 0, descWatchId = 0;
    function stopDescWatch() {
        if (descWatchTimer) { clearInterval(descWatchTimer); descWatchTimer = 0; }
        descWatchId = 0;
    }
    function watchDesc(id) {
        if (descWatchId === id && descWatchTimer) return;
        stopDescWatch();
        descWatchId = id;
        let tries = 0;
        descWatchTimer = setInterval(() => {
            if (cur.id !== id || ++tries > 40) {
                stopDescWatch();
                if (info && info.hasAttribute("data-sd-desc-wait")) {
                    info.removeAttribute("data-sd-desc-wait");
                    const ph = info.querySelector(".sd-gpm-desc.is-wait");
                    if (ph) ph.remove();
                }
                return;
            }
            const ad = appData(id);
            if (ad && ad.descriptionsData) {
                stopDescWatch();
                try { place(); } catch (e) {}
            }
        }, 40);
    }
    function away() {
        let p = "";
        try { p = O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || ""; } catch (e) { return; }
        const a = !/^\/library(\/|$)/.test(p);
        if (root.classList.contains("sd-gpm-away") !== a) root.classList.toggle("sd-gpm-away", a);
        const am = /^\/library\/app\/(\d+)/.exec(p);
        if (am) {
            const aid = Number(am[1]);
            if (aid && !isShortcut(aid)) {
                try {
                    const ad = appData(aid);
                    if (!ad || !ad.descriptionsData) O.appDetailsStore.RequestDescriptionsData(aid);
                    if (!ad || !ad.associationData) O.appDetailsStore.RequestAssociationData(aid);
                } catch (e) {}
            }
        } else {
            stopDescWatch();
            pageMode(false);
        }
        overlay = /^\/library\/app\/\d+\/achievements/.test(p);
        if (am && Number(am[1]) !== cur.id) strip = null;
        caption();
    }
    /* Whether the game's name has reached the top row, where the search box is. */
    function low() { setClass("sd-gpm-low", !!head && head.isConnected && head.getBoundingClientRect().top < TOP_BAR); }
    let awayHooked = false, unlistenAway = null;
    function hookAway() {
        if (awayHooked) return;
        try {
            const h = O.SteamUIStore.WindowStore.MainWindowInstance.m_history;
            if (h && typeof h.listen === "function") { unlistenAway = h.listen(away); awayHooked = true; }
        } catch (e) {}
    }
    window.addEventListener("unload", () => { if (unlistenAway) { try { unlistenAway(); } catch (e) {} unlistenAway = null; } });
    document.addEventListener("scroll", (e) => {
        const t = e.target;
        if (!t || !t.matches || !root.classList.contains("sd-gpm-page") || !t.matches(SCROLLER)) return;
        root.classList.toggle("sd-gpm-scrolled", t.scrollTop > 8);
        low();
        caption(t.scrollTop);
        coverTurn(t.scrollTop);
    }, { capture: true, passive: true });

    function place() {
        if (window.__sdGameMinimalOwner !== ME) { if (head || info) remove(); return; }
        hookAway();
        away();
        if (!on()) { if (head || info || root.classList.contains("sd-gpm")) remove(); return; }
        setClass("sd-gpm", true);
        const id = appId();
        const header = document.querySelector(HEADER);
        const columns = document.querySelector(COLUMNS);
        setClass("sd-gpm-logoedit", !!(header && header.querySelector(".ExitEditModeButton")));
        if (!id || !header || !header.querySelector(HERO)) {
            if (head || info) { if (head) head.remove(); if (info) info.remove(); head = info = null; cur = { id: 0, hSig: "", iStruct: "", iLive: "", coverMtime: 0, measuredCol: null }; }
            pageMode(false);
            return;
        }
        if (!root.classList.contains("sd-gpm-page")) pageMode(true);
        if (root.classList.contains("sd-gpm-scrolled")) {
            const sc = header.closest(SCROLLER);
            setClass("sd-gpm-scrolled", !!sc && sc.scrollTop > 8);
        }
        const hSig = headSig(id);
        const iStruct = infoStructSig(id);
        const iLive = infoLiveSig(id);
        const sameGame = cur.id === id && !!head && !!info;
        let dirty = coverSide(id);
        if (!sameGame) {
            const o = overview(id);
            const h2 = buildHead(id, o), i2 = buildInfo(id, o);
            const oldCell = info && info.querySelector(".sd-gpm-cover-cell.is-loaded");
            const newCell = i2.querySelector(".sd-gpm-cover-cell");
            if (oldCell && newCell && oldCell.getAttribute("data-sd-src") === newCell.getAttribute("data-sd-src")) newCell.replaceWith(oldCell);
            if (head) head.replaceWith(h2);
            if (info) info.replaceWith(i2);
            head = h2; info = i2;
            cur = { id, hSig, iStruct, iLive, coverMtime: o && o.rt_custom_image_mtime, measuredCol: null };
            dirty = true;
        } else {
            if (hSig !== cur.hSig) {
                const h2 = buildHead(id, overview(id));
                head.replaceChildren(...h2.childNodes);
                cur.hSig = hSig;
                dirty = true;
            }
            if (iStruct !== cur.iStruct) {
                const o = overview(id);
                const i2 = buildInfo(id, o);
                syncInfoInPlace(info, i2, cur.coverMtime === (o && o.rt_custom_image_mtime));
                cur.iStruct = iStruct;
                cur.iLive = iLive;
                cur.coverMtime = o && o.rt_custom_image_mtime;
                dirty = true;
            } else if (iLive !== cur.iLive) {
                patchLiveStats(info, id, overview(id), details(id));
                cur.iLive = iLive;
            }
        }
        if (head.parentElement !== header) { header.append(head); dirty = true; }
        if (!sameGame) missing = 0;
        if (dirty || root.classList.contains("sd-gpm-low")) low();
        try { tone(id); } catch (e) {}
        if (!columns) return;
        if (info.nextElementSibling !== columns) { columns.before(info); dirty = true; }
        try { padLink(); } catch (e) {}
        const rCol = document.querySelector(RIGHT_COL);
        if (dirty || cur.measuredCol !== rCol) {
            cur.measuredCol = rCol;
            measure();
        }
        colour(id);
        syncCoverBox(null, false);
        syncDownload(id);
    }

    /* Light: the name is white on the picture, dark without one or on a clearly bright one. */
    const tones = new Map(), sampling = new Set();
    let missing = 0;
    function tone(id) {
        if (!head) return;
        let dark = false;
        const light = sdVar("--sd-light") === "1";
        if (!light) strip = null;
        if (light) {
            const hero = document.querySelector(HEADER + " " + HERO), wide = hero ? hero.clientWidth / 2 : 0;
            const img = hero && Array.from(hero.querySelectorAll("img")).find((i) => i.clientWidth > wide);
            if (img) {
                missing = 0;
                const key = img.src + "|" + window.innerWidth, ready = img.complete && img.naturalWidth;
                if (ready) measureStrip(id, img, hero);
                if (tones.has(key)) dark = tones.get(key);
                else if (!ready) img.addEventListener("load", () => { try { tone(id); } catch (e) {} }, { once: true });
                else if (!sampling.has(key)) {
                    sampling.add(key);
                    bright(img, hero).then((v) => { if (tones.size > 60) tones.clear(); tones.set(key, v); sampling.delete(key); if (cur.id === id) tone(id); }, () => { tones.set(key, false); sampling.delete(key); });
                }
            } else {
                let has = true;
                try { has = !!O.appDetailsStore.BHasHeroImage(overview(id)) || !(isShortcut(id) || details(id)); } catch (e) {}
                strip = null;
                if (!missing) missing = Date.now();
                dark = !has || Date.now() - missing > 2500;
            }
        }
        if (head.hasAttribute("data-sd-dark") !== dark) head.toggleAttribute("data-sd-dark", dark);
        if (!light) caption();
    }
    /* Light: the window buttons and the search box are white where the picture under them is dark. */
    const STEP = 16, strips = new Map();
    let strip = null, overlay = false, topNow = 0;
    function caption(top) {
        if (top != null) topNow = top;
        const lit = (part) => sdVar("--sd-light") === "1" && root.classList.contains("sd-gpm-page") && (overlay || (!!strip && !!strip[part][Math.floor(topNow / STEP)]));
        setClass("sd-gpm-capwhite", lit("rows"));
        setClass("sd-gpm-midwhite", lit("mid"));
    }
    function measureStrip(id, img, hero) {
        const bar = document.querySelector(".title-bar-actions"), wide = hero.clientWidth, tall = hero.clientHeight;
        if (!bar || !(wide > 0) || !(tall > 96)) return;
        const key = img.src + "|" + wide + "x" + tall + "|" + (root.getAttribute("data-sd-vx-side") || "");
        const sc = root.classList.contains("sd-gpm-scrolled") ? hero.closest(SCROLLER) : null;
        if (strips.has(key)) { strip = strips.get(key); caption(sc ? sc.scrollTop : 0); return; }
        if (sampling.has("s" + key)) return;
        const b = bar.getBoundingClientRect(), box = hero.getBoundingClientRect(), W = 12, H = Math.ceil(tall / STEP);
        if (!(b.width > 0) || b.left < box.left || b.right > box.right + 2) return;
        sampling.add("s" + key);
        const under = (r) => (r && r.width > 0 ? sample(img, { left: r.left, top: box.top, width: r.width, height: H * STEP }, W, H) : Promise.resolve([])).then((l) => {
            const rows = [];
            for (let i = 0; l.length && i < (tall - 64) / STEP; i++) {
                const part = l.slice(i * W, (i + 2) * W).sort((p, q) => p - q);
                rows.push(part[part.length >> 1] < 0.3);
            }
            return rows;
        });
        const find = document.getElementById("sd-vx-search");
        Promise.all([under(b), under(find && find.getBoundingClientRect())]).then((l) => {
            if (strips.size > 60) strips.clear();
            strips.set(key, { rows: l[0], mid: l[1] });
            sampling.delete("s" + key);
            if (cur.id === id) tone(id);
        }, () => { strips.set(key, null); sampling.delete("s" + key); });
    }
    function lettersRect() {
        const all = [], r = document.createRange(), walk = document.createTreeWalker(head, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) { r.selectNodeContents(walk.currentNode); all.push(...r.getClientRects()); }
        const at = all.filter((x) => x.width > 0);
        if (!at.length) return null;
        const left = Math.min(...at.map((x) => x.left)), top = Math.min(...at.map((x) => x.top));
        return { left: left, top: top, width: Math.max(...at.map((x) => x.right)) - left, height: Math.max(...at.map((x) => x.bottom)) - top };
    }
    /* Whether the part of the picture behind the name is clearly bright; in between, the name stays white. */
    async function bright(img, hero) {
        const t = lettersRect();
        if (!t) return false;
        const lit = (await sample(img, t, 48, 16)).sort((p, q) => p - q);
        return lit[Math.floor(lit.length * 0.12)] > 0.55;
    }
    /* Luminance of the screen on the picture, row by row. The picture ends 18 px under the name (Light.css). */
    async function sample(img, t, W, H) {
        const pic = img.getBoundingClientRect(), cut = head.getBoundingClientRect().bottom + 18;
        const k = Math.max(pic.width / img.naturalWidth, pic.height / img.naturalHeight);
        const x = (img.naturalWidth - pic.width / k) / 2 + (t.left - pic.left) / k, y = (img.naturalHeight - pic.height / k) / 2 + (t.top - pic.top) / k;
        const c = new OffscreenCanvas(W, H).getContext("2d", { willReadFrequently: true });
        c.drawImage(await createImageBitmap(img), x, y, t.width / k, t.height / k, 0, 0, W, H);
        const d = c.getImageData(0, 0, W, H).data, lit = [], lin = (v) => (v <= 10 ? v / 3295 : Math.pow((v / 255 + 0.055) / 1.055, 2.4));
        for (let i = 0; i < d.length; i += 4) {
            const a = t.top + (Math.floor(i / 4 / W) + 0.5) / H * t.height < cut ? d[i + 3] / 255 : 0;
            const on = (v) => lin(v * a + 233 * (1 - a));
            lit.push(0.2126 * on(d[i]) + 0.7152 * on(d[i + 1]) + 0.0722 * on(d[i + 2]));
        }
        return lit;
    }

    const RIGHT_COL = "._1sZgBDTw5NH-yuVDZK1SUU";
    const TOP_BAR = 64;
    function measure() {
        if (!info || !head || !info.isConnected) return;
        const ir = info.getBoundingClientRect();
        if (!(ir.width > 0)) return;
        const col = document.querySelector(RIGHT_COL);
        let right = null;
        if (col) {
            const cr = col.getBoundingClientRect();
            const pad = parseFloat(getComputedStyle(col).paddingRight) || 0;
            if (cr.width > 0 && cr.left > ir.left + ir.width / 3) right = Math.round(ir.right - (cr.right - pad));
        }
        setVar("--sd-gpm-r", right != null && right >= 0 ? right + "px" : "");
        const cell = info.querySelector(".sd-gpm-cover-cell");
        const sc = info.closest(SCROLLER);
        if (cell && sc) {
            const foot = cell.getBoundingClientRect().bottom - sc.getBoundingClientRect().top + sc.scrollTop;
            const w = Math.floor((foot - TOP_BAR) / 1.5);
            setVar("--sd-gpm-cover-max", w > 0 ? w + "px" : "");
        }
        syncCoverBox(cell, false);
    }
    function setVar(name, v) {
        const at = pageOf() || info;
        if (at.style.getPropertyValue(name) === v) return;
        if (v) at.style.setProperty(name, v); else at.style.removeProperty(name);
    }
    window.addEventListener("resize", () => { try { measure(); } catch (e) {} }, { passive: true });

    let timer = 0;
    function queue() {
        if (timer) return;
        timer = setTimeout(() => { timer = 0; try { place(); } catch (e) {} }, 150);
    }
    let sdGameAt = Date.now();
    function sdOnGame() {
        let p;
        try { p = (window.opener || window).SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname; } catch (e) { return true; }
        if (typeof p !== "string") return true;
        if (p.indexOf("/library/app/") === 0) { sdGameAt = Date.now(); return true; }
        return Date.now() - sdGameAt < 3000;
    }
    let seenHero = null;
    function fresh() {
        if (head && head.isConnected && info && info.isConnected) return false;
        const hero = document.querySelector(HEADER + " " + HERO);
        if (!hero) return false;
        if (hero !== seenHero) { seenHero = hero; return true; }
        return !!head && head.isConnected && !!document.querySelector(COLUMNS);
    }
    new MutationObserver((list) => {
        if (!sdOnGame()) return;
        for (const m of list) {
            for (const n of m.addedNodes) if (n.nodeType === 1 && !(n.classList && (n.classList.contains("sd-gpm-head") || n.classList.contains("sd-gpm-info") || n.classList.contains("sd-gpm-dl") || n.classList.contains("sd-gpm-box")))) {
                if (fresh()) { try { place(); return; } catch (e) {} }
                queue(); return;
            }
            for (const n of m.removedNodes) if (n.nodeType === 1 && (n === head || n === info || (root.classList.contains("sd-gpm-logoedit") && n.matches && (n.matches(".ExitEditModeButton") || n.querySelector(".ExitEditModeButton"))))) { queue(); return; }
        }
    }).observe(document.documentElement, { childList: true, subtree: true });
    setInterval(() => { if (document.hidden || !sdOnGame()) return; try { place(); } catch (e) {} }, 1500);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { try { place(); } catch (e) {} } });
    window.addEventListener("sd-overrides", () => { if (sdOnGame()) queue(); });
    document.addEventListener("sd-early", () => { if (sdOnGame()) queue(); });
    document.addEventListener("sd-setting", (e) => {
        if (!e.detail || !/^(Game Colors|Cover Position|Cover Hover|Theme|Player Count|Last Update|Steam Deck Badge)$/.test(e.detail.name)) return;
        if (e.detail.name === "Player Count") playersPick = e.detail.value !== "Hide";
        if (e.detail.name === "Last Update") updPick = e.detail.value !== "Hide";
        if (e.detail.name === "Steam Deck Badge") deckPick = e.detail.value !== "Hide";
        [60, 400, 1200].forEach((ms) => setTimeout(() => { if (sdOnGame()) { try { place(); } catch (x) {} } }, ms));
    });
    queue();
})();
