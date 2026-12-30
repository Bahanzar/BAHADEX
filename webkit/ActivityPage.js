/* Friend Activity: finds Steam's posts for FeedWeb.js; draws the page itself where the Steam window is silent. */
(function () {
    "use strict";
    if (window.__sdActivity) return;
    window.__sdActivity = true;
    if (!/^\/(id|profiles)\/[^/]+\/home\/?$/.test(location.pathname)) return;

    const root = document.documentElement;
    const TR = /^tr/i.test(root.lang || navigator.language || "");
    const LOC = TR ? "tr-TR" : "en-US";
    const FMT_HM = new Intl.DateTimeFormat(LOC, { hour: "2-digit", minute: "2-digit" });
    const FMT_DAY = new Intl.DateTimeFormat(LOC, { weekday: "short", month: "short", day: "numeric" });
    const FMT_WD = new Intl.DateTimeFormat(LOC, { weekday: "short" });
    const T = TR ? {
        today: "Bugün",
        sources: [["friends", "Arkadaşlar"], ["groups", "Gruplar ve Küratörler"]],
        kinds: [["buy", "Satın almalar"], ["wish", "İstek listesi"], ["review", "İncelemeler"], ["status", "Durum paylaşımları"], ["first", "İlk kez oynananlar"], ["ach", "Başarımlar"], ["shot", "Ekran görüntüleri"], ["workshop", "Atölye"], ["social", "Arkadaş, grup ve takip"], ["news", "Duyurular"], ["other", "Videolar ve diğerleri"]],
        search: "Arkadaş ya da oyun ara", show: "Göster",
        menuHead: "Neler görünsün", menuView: "Nasıl görünsün", comments: "Yorumlar", screenshots: "Ekran görüntüsü resimleri", full: "Uzun gönderileri tam göster", rate: "Beğeni satırı", nick: "Önce takma ad", reset: "Hepsini aç",
        steamSettings: "Steam etkinlik ayarları",
        yesterday: "Dün", week: "Son 7 gün", loading: (d) => d + " yükleniyor…", none: "Bu filtrelere uyan bir şey yok", clear: "Filtreleri temizle",
        playing: "Şu an oynayanlar", post: "Durum paylaş",
        justNow: "Az önce", minAgo: (n) => n + " dk", hrAgo: (n) => n + " sa",
        all: "Tümü", kindsRow: "Gönderi türleri", back: "Geri", nHidden: (n) => n + " gizli", hiddenKind: "Gizli",
        settings: "Etkinlik ayarları", kindsNote: "Hiç istemediğin türleri gizleyebilirsin:", kindsLink: "Etkinlik ayarları",
        everything: "Hepsi", nPosts: (n, d) => (d === 0 ? "Bugün " : d === 1 ? "Dün " : d === "week" ? "Son 7 günde " : "") + n + " gönderi", onSteam: "Steam'de", myActivity: "Etkinliğim", moreGames: (n) => " ve " + n + " oyun daha",
        kindName: { ach: "Başarımlar", shot: "Ekran görüntüleri", other: "Videolar ve diğerleri", buy: "Satın almalar", review: "İncelemeler", wish: "İstek listesi", first: "İlk oynananlar", workshop: "Atölye", status: "Durumlar", news: "Duyurular", social: "Arkadaşlıklar ve takipler" },
        phrase: {
            ach: (n) => [n + " başarım · ", ""], shot: (n) => [n + " ekran görüntüsü · ", ""], workshop: (n) => [n + " Atölye ögesi · ", ""],
            buy: () => ["", " satın aldı"], wish: () => ["", " istek listesinde"], first: (n, g) => ["", g > 1 ? " oyunlarını ilk kez oynadı" : " oyununu ilk kez oynadı"],
        },
        bare: { buy: (n) => n + " satın alma", wish: (n) => n + " oyun istek listesinde", first: (n) => n + " oyunu ilk kez oynadı", social: (n) => n + " yeni arkadaş / takip" },
        social: { friends: (n) => n + " yeni arkadaş", groups: (n) => n + " gruba katıldı", games: (n) => n + " oyunu takip etti" },
        wrote: "inceleme yazdı", status: "bir durum paylaştı", posted: "paylaştı:", details: "ayrıntılar", less: "daha az göster", react: "Beğen ya da yorum yap", readMore: "Devamını oku",
        like: "Beğen", liked: "Bunu beğendin", close: "Kapat", prev: "Önceki", next: "Sonraki", spoil: "Sürpriz bozan içerik, görmek için tıkla", openSteam: "Steam'in görüntüleyicisinde aç",

    } : {
        today: "Today",
        sources: [["friends", "Friends"], ["groups", "Groups & Curators"]],
        kinds: [["buy", "Purchases"], ["wish", "Wishlist"], ["review", "Reviews"], ["status", "Status posts"], ["first", "First played"], ["ach", "Achievements"], ["shot", "Screenshots"], ["workshop", "Workshop"], ["social", "Friends, groups & follows"], ["news", "Announcements"], ["other", "Videos and more"]],
        search: "Search friends or games", show: "Show",
        menuHead: "What shows", menuView: "How it looks", comments: "Comments", screenshots: "Screenshot pictures", full: "Long posts in full", rate: "Rating row", nick: "Nickname first", reset: "Turn all on",
        steamSettings: "Steam activity settings",
        yesterday: "Yesterday", week: "Last 7 days", loading: (d) => "Loading " + d + "…", none: "Nothing here for these filters", clear: "Clear filters",
        playing: "Playing now", post: "Post a status",
        justNow: "Just now", minAgo: (n) => n + "m", hrAgo: (n) => n + "h",
        all: "All", kindsRow: "Kinds of posts", back: "Back", nHidden: (n) => n + " hidden", hiddenKind: "Hidden",
        settings: "Activity settings", kindsNote: "Kinds you never want can be hidden in", kindsLink: "Activity settings",
        everything: "Everything", nPosts: (n, d) => n + (n === 1 ? " post" : " posts") + (d === 0 ? " today" : d === 1 ? " yesterday" : d === "week" ? " in the last 7 days" : ""), onSteam: "On Steam", myActivity: "My Activity", moreGames: (n) => " and " + n + " more",
        kindName: { ach: "Achievements", shot: "Screenshots", other: "Videos and more", buy: "Purchases", review: "Reviews", wish: "Wishlist", first: "First played", workshop: "Workshop", status: "Status posts", news: "Announcements", social: "Friends & follows" },
        phrase: {
            ach: (n) => [n + (n === 1 ? " achievement in " : " achievements in "), ""], shot: (n) => [n + (n === 1 ? " screenshot · " : " screenshots · "), ""],
            workshop: (n) => [n + (n === 1 ? " Workshop item · " : " Workshop items · "), ""],
            buy: () => ["bought ", ""], wish: () => ["wishlisted ", ""], first: () => ["played ", " for the first time"],
        },
        bare: {
            buy: (n) => n + (n === 1 ? " purchase" : " purchases"), wish: (n) => n + " wishlisted", first: (n) => "played " + n + (n === 1 ? " game" : " games") + " for the first time",
            social: (n) => n + (n === 1 ? " new friend or follow" : " new friends & follows"),
        },
        social: { friends: (n) => n + (n === 1 ? " new friend" : " new friends"), groups: (n) => "joined " + n + (n === 1 ? " group" : " groups"), games: (n) => "followed " + n + (n === 1 ? " game" : " games") },
        wrote: "wrote a review", status: "posted a status", posted: "posted", details: "details", less: "show less", react: "Like or comment", readMore: "Read more",
        like: "Like", liked: "You liked this", close: "Close", prev: "Previous", next: "Next", spoil: "Spoiler, click to show", openSteam: "Open in Steam's viewer",

    };
    const SVG = {
        plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
        search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
        sliders: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10"/><path d="M18 7h2"/><circle cx="16" cy="7" r="2"/><path d="M4 17h4"/><path d="M12 17h8"/><circle cx="10" cy="17" r="2"/></svg>',
        chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
        back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/></svg>',
        ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
        k_all: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
        k_ach: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.7 4.2h8.6v4.7a4.3 4.3 0 0 1-8.6 0z"/><path d="M7.7 6H5.1a2.8 2.8 0 0 0 3.2 4.3M16.3 6h2.6a2.8 2.8 0 0 1-3.2 4.3M12 13.2v3.3M8.6 19.8a3.4 3.4 0 0 1 6.8 0z"/></svg>',
        k_shot: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l1.5-3h5L16 7"/><circle cx="12" cy="13.5" r="3.5"/></svg>',
        k_buy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.3 8.6h11.4l1.1 9.7a2.1 2.1 0 0 1-2.1 2.3H7.3a2.1 2.1 0 0 1-2.1-2.3z"/><path d="M8.7 11.4V7a3.3 3.3 0 0 1 6.6 0v4.4"/></svg>',
        k_wish: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
        k_first: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/></svg>',
        k_review: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>',
        k_workshop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5a4 4 0 0 0 4.8 4.8l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-1.8-1.8z"/></svg>',
        k_status: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
        k_social: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9.2" cy="8.2" r="3.4"/><path d="M2.9 19.8v-.9a4.7 4.7 0 0 1 4.7-4.7h3.2a4.7 4.7 0 0 1 4.7 4.7v.9"/><path d="M18 8v6"/><path d="M15 11h6"/></svg>',
        k_other: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 10.500l6-3v9l-6-3"/></svg>',
        k_news: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l8 4V6l-8 4z"/><path d="M18.500 9.500a4 4 0 0 1 0 5"/></svg>',
        up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11v9H4v-9z"/><path d="M7 11l4-8a2 2 0 0 1 3 2v4h5a2 2 0 0 1 2 2.3l-1.2 6.5a2 2 0 0 1-2 1.7H7"/></svg>',
        down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 13V4H4v9z"/><path d="M7 13l4 8a2 2 0 0 0 3-2v-4h5a2 2 0 0 0 2-2.3l-1.2-6.5a2 2 0 0 0-2-1.7H7"/></svg>',
        chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    };
    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    function btn(cls, text, fn) {
        const b = el("button", cls, text);
        b.type = "button";
        if (fn) b.addEventListener("click", fn);
        return b;
    }
    function icon(name) { const s = el("span", "sd-act-ic"); s.innerHTML = SVG[name]; return s; }

    const PROFILE = /^https?:\/\/steamcommunity\.com\/(id|profiles)\/[^/?#]+\/?$/;
    function kindOfBlock(b) {
        if (b.querySelector(":scope > .blotter_screenshot, :scope > .blotter_screenshot_fullscreen")) return "shot";
        if (b.querySelector(":scope > .blotter_gamepurchase")) return "buy";
        if (b.querySelector(":scope > .blotter_recommendation")) return "review";
        if (b.querySelector(".blotter_group_announcement_header, .blotter_group_announcement_header_ogg")) return "news";
        if (b.querySelector(":scope > .blotter_userstatus")) return "status";
        if (b.querySelector(':scope > [class^="blotter_workshopitem"], :scope > [class*=" blotter_workshopitem"]')) return "workshop";
        if (b.querySelector(":scope > .blotter_daily_rollup")) return "rollup";
        return "other";
    }
    function lineWords(l) {
        const s = l.querySelector(":scope > span") || l;
        let t = "";
        s.childNodes.forEach((n) => { if (n.nodeType === 3) t += n.nodeValue + " "; });
        return t.replace(/\s+/g, " ").trim();
    }
    function kindOfLine(l) {
        const t = lineWords(l);
        if (l.querySelector(":scope > img") || /\bachieved\b|başarım/i.test(t)) return "ach";
        if (/wishlist|istek listesi/i.test(t)) return "wish";
        if (/for the first time|ilk (defa|kez)/i.test(t)) return "first";
        const who = new Set();
        l.querySelectorAll("a[href]").forEach((a) => { if (PROFILE.test(a.href)) who.add(a.href.replace(/\/$/, "")); });
        if (who.size > 1 || l.querySelector('a[href*="/groups/"]')) return "social";
        if (/\bfriends\b|\bfollowing\b|\bhas joined\b|takip etmeye|arkadaş|katıldı/i.test(t)) return "social";
        return "other";
    }
    function sourceOf(b) {
        if (b.querySelector(".blotter_group_container, .blotter_group_announcement, [class*='blotter_group']")) return "groups";
        return "friends";
    }
    function friendOf(scope) {
        const links = scope.querySelectorAll("a[href]");
        for (let i = 0; i < links.length; i++) {
            const h = links[i].href;
            if (!PROFILE.test(h)) continue;
            const name = (links[i].querySelector(".nickname_name") || links[i]).textContent.trim();
            if (!name) continue;
            return { key: h.replace(/\/$/, ""), name: name };
        }
        return null;
    }
    function tagItem(n, kind, src, scope) {
        const f = friendOf(scope);
        n.classList.add("sd-act-item");
        n.dataset.sdKind = kind;
        n.dataset.sdSrc = src;
        n.dataset.sdFriend = f ? f.key : "";
    }
    function stampBlock(b) {
        if (b.querySelector(".sd-act-time")) return;
        const head = b.querySelector(".blotter_author_block, .blotter_group_announcement_header, .blotter_group_announcement_header_ogg") || (b.classList.contains("sd-act-rollup") ? b.querySelector(".blotter_daily_rollup") : null);
        if (!head) return;
        const dayEl = b.closest(".blotter_day");
        const off = !dayEl ? 0 : dayEl.__sdDayOff !== undefined ? dayEl.__sdDayOff
            : dayOffset(dayEl, Math.max(0, Array.prototype.indexOf.call(dayList, dayEl)));
        const dayLbl = dayName(off);
        let timeStr = "";
        let fullTip = dayLbl;

        const tsEl = b.querySelector("[data-timestamp]");
        const ts = tsEl ? Number(tsEl.getAttribute("data-timestamp")) : 0;
        if (ts > 1e9) {
            const dt = new Date(ts * 1000);
            fullTip = "";
            const diffMin = Math.max(0, Math.round((Date.now() - dt.getTime()) / 60000));
            if (off === 0 && diffMin < 60) timeStr = diffMin <= 1 ? T.justNow : T.minAgo(diffMin);
            else if (off === 0 && diffMin < 24 * 60) timeStr = T.hrAgo(Math.round(diffMin / 60));
            else timeStr = dayLbl + ", " + FMT_HM.format(dt);
        } else {
            const hText = head.textContent || "";
            const tm = /@\s*(\d{1,2}:\d{2}\s*(?:am|pm)?)/i.exec(hText) || /\b(\d{1,2}:\d{2}\s*(?:am|pm))\b/i.exec(hText);
            if (tm) {
                const hm = tm[1].trim();
                timeStr = off === 0 ? hm : (dayLbl + ", " + hm);
                fullTip = dayLbl + " · " + hm;
            } else {
                timeStr = dayLbl;
            }
        }
        const badge = el("span", "sd-act-time" + (timeStr === dayLbl ? " is-day" : ""), timeStr);
        if (fullTip) badge.title = fullTip; else badge.dataset.sdTs = String(ts);
        head.classList.add("sd-act-has-time");
        head.append(badge);
    }

    const tipOf = (ts) => { const dt = new Date(ts * 1000); return FMT_DAY.format(dt) + " · " + FMT_HM.format(dt); };
    document.addEventListener("pointerover", (e) => {
        const t = e.target && e.target.closest ? e.target.closest("[data-sd-ts]") : null;
        if (t && !t.title) t.title = tipOf(Number(t.dataset.sdTs));
    }, { passive: true });

    const UNTAGGED = ".blotter_block:not(.sd-act-item):not(.sd-act-rollup)";
    function tag(scope) {
        const list = scope.matches && scope.matches(UNTAGGED) ? [scope] : scope.querySelectorAll(UNTAGGED);
        list.forEach((b) => {
            const k = kindOfBlock(b);
            if (k === "rollup") {
                b.classList.add("sd-act-rollup");
                b.querySelectorAll(".blotter_daily_rollup_line").forEach((l) => tagItem(l, kindOfLine(l), "friends", l));
                stampBlock(b);
                return;
            }
            tagItem(b, k, sourceOf(b), b);
            stampBlock(b);
        });
    }

    let nickFirst = false;
    function nicks(all, scope) {
        const page = scope || document.getElementById("blotter_page") || document;
        page.querySelectorAll(all ? ".nickname_block" : ".nickname_block:not([data-sd-nn])").forEach((nb) => {
            const nn = nb.querySelector(".nickname_name");
            let prev = nb.previousSibling;
            while (prev && prev.nodeType === 3 && !prev.nodeValue.trim()) prev = prev.previousSibling;
            if (!nn || !prev || prev.nodeType !== 3) return;
            if (!nb.dataset.sdNn) {
                nb.dataset.sdNn = nn.textContent;
                nb.dataset.sdPn = prev.nodeValue.trim();
                nb.dataset.sdSw = "";
                nb.childNodes.forEach((cn) => {
                    if (cn.nodeType === 3) {
                        if (cn.nodeValue.includes("(")) cn.nodeValue = " · ";
                        else if (cn.nodeValue.includes(")")) cn.nodeValue = "";
                    }
                });
            }
            const want = nickFirst ? "1" : "0";
            if (nb.dataset.sdSw === want) return;
            const pn = nb.dataset.sdPn, nk = nb.dataset.sdNn;
            const lead = prev.nodeValue.match(/^\s*/)[0];
            prev.nodeValue = lead + (nickFirst ? nk : pn);
            nn.textContent = nickFirst ? pn : nk;
            nb.dataset.sdSw = want;
        });
    }

    const content = document.getElementById("blotter_content");
    if (!content) return;
    const days = () => Array.from(content.querySelectorAll(".blotter_day"));
    const MONTHS_EN = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    const MONTHS_TR = ["oca", "şub", "mar", "nis", "may", "haz", "tem", "ağu", "eyl", "eki", "kas", "ara"];
    function dayOffset(d, fallbackIdx) {
        if (d.__sdDayOff !== undefined) return d.__sdDayOff;
        const hdr = (d.querySelector(".blotter_day_header_date") || {}).textContent || "";
        const t = hdr.trim().toLocaleLowerCase(LOC);
        if (!t) return fallbackIdx;
        if (/today|bugün/.test(t)) return (d.__sdDayOff = 0);
        if (/yesterday|dün/.test(t)) return (d.__sdDayOff = 1);
        const dm = t.match(/(\d{1,2})/);
        if (dm) {
            const dayNum = parseInt(dm[1], 10);
            const words = t.split(/[^\p{L}]+/u).filter(Boolean);
            const findM = (list) => list.findIndex((m) => words.some((w) => w.startsWith(m)));
            let mIdx = findM(MONTHS_TR);
            if (mIdx < 0) mIdx = findM(MONTHS_EN);
            if (mIdx >= 0) {
                const now = new Date();
                const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                let cand = new Date(now.getFullYear(), mIdx, dayNum);
                if (cand - today0 > 864e5) cand = new Date(now.getFullYear() - 1, mIdx, dayNum);
                const diff = Math.round((today0 - cand) / 864e5);
                if (diff >= 0 && diff <= 365) return (d.__sdDayOff = diff);
            }
        }
        return fallbackIdx;
    }
    const dayNames = new Map();
    let dayNamesFor = "";
    function dayName(i) {
        if (i === 0) return T.today;
        if (i === 1) return T.yesterday;
        const k = new Date().toDateString();
        if (k !== dayNamesFor) { dayNames.clear(); dayNamesFor = k; }
        let v = dayNames.get(i);
        if (v === undefined) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            v = FMT_WD.format(d) + " " + d.getDate();
            dayNames.set(i, v);
        }
        return v;
    }

    let stash = window.g_BlotterNextLoadURL || null;
    window.g_BlotterNextLoadURL = null;
    let loading = false, loadT = 0;
    window.Blotter_InfiniteScrollingCheckForMoreContent = function () {
        if (window.g_BlotterNextLoadURL) { stash = window.g_BlotterNextLoadURL; window.g_BlotterNextLoadURL = null; }
        loading = false;
        clearTimeout(loadT);
        setTimeout(pump, 50);
    };
    let hosted = false, hostDays = 3;
    function wanted() { return hosted ? hostDays : st.day === "week" ? 7 : Math.max(3, st.day + 1); }
    const dayList = content.getElementsByClassName("blotter_day");
    let drawnKey = "";
    const dayCount = () => {
        let n = 0;
        const ch = content.children;
        for (let i = 0; i < ch.length; i++) {
            const c = ch[i];
            let k = c.__sdDays;
            if (k === undefined) {
                k = c.classList.contains("blotter_day") ? 1 : c.getElementsByClassName("blotter_day").length;
                if (k > 0) c.__sdDays = k;
            }
            n += k;
        }
        return n;
    };
    const loadKey = () => (loading ? 1 : 0) + "|" + (stash ? 1 : 0) + "|" + dayCount();
    function pump() {
        if (window.g_BlotterNextLoadURL) { stash = window.g_BlotterNextLoadURL; window.g_BlotterNextLoadURL = null; }
        if (loading || !stash || dayCount() >= wanted()) { if (loadKey() !== drawnKey) refresh(); return; }
        if (typeof window.StartLoadingBlotter !== "function") return;
        loading = true;
        const u = stash;
        stash = null;
        try { window.StartLoadingBlotter(u); } catch (e) { loading = false; stash = u; return; }
        loadT = setTimeout(() => { loading = false; if (!stash) stash = u; refresh(); }, 20000);
        refresh();
    }

    const st = { source: "all", day: 0, friend: null, q: "", kind: null };
    const KEY = "sd-act-v1";
    function lsGet() { try { return JSON.parse(localStorage.getItem(KEY) || "null") || {}; } catch (e) { return {}; } }
    function lsSave() {
        try {
            localStorage.setItem(KEY, JSON.stringify({
                off: Array.from(offKinds),
                comments: { hide: root.classList.contains("sd-act-nocomments") },
                shots: { hide: root.classList.contains("sd-act-noshots") },
                full: root.classList.contains("sd-act-full"),
                norate: root.classList.contains("sd-act-norate"),
                nick: nickFirst,
            }));
        } catch (e) {}
    }
    const offKinds = new Set();
    const els = {};
    function sw(label, on, fn) {
        const b = btn("sd-act-sw", "", fn);
        b.setAttribute("role", "switch");
        b.setAttribute("aria-checked", on ? "true" : "false");
        b.append(el("span", "sd-act-swl", label), el("span", "sd-act-swk"));
        return b;
    }
    const pops = [];
    function popover(cls, button, menu, onOpen) {
        const wrap = el("div", "sd-act-menuwrap " + cls);
        button.setAttribute("aria-haspopup", "true");
        button.setAttribute("aria-expanded", "false");
        menu.hidden = true;
        const place = () => {
            const r = wrap.getBoundingClientRect();
            const w = menu.offsetWidth || 260;
            const vw = document.documentElement.clientWidth;
            let x = r.right - w;
            if (x < 8) x = r.left;
            x = Math.max(8, Math.min(x, vw - w - 8));
            menu.style.left = Math.round(x - r.left) + "px";
            menu.style.right = "auto";
        };
        const set = (open) => {
            if (menu.hidden === !open) return;
            menu.hidden = !open;
            button.setAttribute("aria-expanded", open ? "true" : "false");
            if (open) { pops.forEach((p) => { if (p !== api) p.set(false); }); if (onOpen) onOpen(); place(); }
        };
        button.addEventListener("click", () => set(menu.hidden));
        wrap.append(button, menu);
        const api = { wrap, menu, button, place, set };
        pops.push(api);
        return api;
    }
    document.addEventListener("mousedown", (e) => { pops.forEach((p) => { if (!p.menu.hidden && !p.wrap.contains(e.target)) p.set(false); }); });
    document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        pops.forEach((p) => { if (!p.menu.hidden) { p.set(false); p.button.focus(); } });
    });
    window.addEventListener("resize", () => pops.forEach((p) => { if (!p.menu.hidden) p.place(); }));

    function build() {
        const top = el("div", "sd-act-top");
        const bar = el("div", "sd-act-bar");
        const src = el("div", "sd-act-tabs");
        src.setAttribute("role", "group");
        [["all", T.all]].concat(T.sources).forEach(([id, label]) => {
            const b = btn("sd-act-tab", label, () => { if (st.source === id) return; st.source = id; refresh(); });
            b.dataset.id = id;
            src.append(b);
        });
        const dbtn = btn("sd-act-pick", "");
        els.dlabel = el("span", "");
        dbtn.append(els.dlabel, icon("chev"));
        const dseg = el("div", "sd-act-menu sd-act-daymenu");
        dseg.setAttribute("role", "group");
        const dayPop = popover("sd-act-daywrap", dbtn, dseg);
        [0, 1, 2, "week"].forEach((id) => {
            const b = btn("sd-act-dayopt", "", () => {
                dayPop.set(false);
                st.day = id;
                window.scrollTo(0, Math.min(window.scrollY, top.offsetTop));
                pump(); refresh();
            });
            b.dataset.id = String(id);
            b.append(el("span", "", id === "week" ? T.week : dayName(id)), el("small", "sd-act-n"));
            dseg.append(b);
        });
        bar.append(src, dayPop.wrap);
        const lab = el("label", "sd-act-search");
        lab.hidden = true;
        const q = el("input", "sd-act-q");
        q.type = "search";
        q.placeholder = T.search;
        q.setAttribute("aria-label", T.search);
        let qT = 0;
        q.addEventListener("input", () => {
            clearTimeout(qT);
            qT = setTimeout(() => { st.q = q.value.trim().toLocaleLowerCase(LOC); refresh(); }, 120);
        });
        const sbtn = iconBtn("search", T.search, () => { sbtn.hidden = true; lab.hidden = false; q.focus(); });
        const shut = () => { if (!q.value && !lab.hidden) { lab.hidden = true; sbtn.hidden = false; } };
        q.addEventListener("blur", shut);
        q.addEventListener("keydown", (e) => {
            if (e.key !== "Escape") return;
            e.stopPropagation();
            q.value = ""; st.q = ""; refresh(); shut(); sbtn.focus();
        });
        lab.append(icon("search"), q);
        const tools = el("div", "sd-act-headtools");
        const post = iconBtn("plus", T.post, () => { if (els.postBtn) els.postBtn.click(); });
        const gbtn = iconBtn("sliders", T.settings);
        const gmenu = el("div", "sd-act-menu sd-act-gmenu");
        const gPop = popover("sd-act-gwrap", gbtn, gmenu, () => gearView(""));
        tools.append(lab, sbtn, post, gPop.wrap);
        const head = document.querySelector(".friend_activity_header");
        const title = head && head.querySelector(".blotter_page_title");
        const sub = el("div", "sd-act-sub");
        if (title) title.append(sub);
        if (head) head.append(tools); else bar.append(tools);
        top.append(bar);
        const msg = el("div", "sd-act-msg");
        const firstDay = content.querySelector(".blotter_day");
        content.before(top);
        if (firstDay) firstDay.before(msg); else content.append(msg);
        Object.assign(els, { top, src, dseg, dbtn, gmenu, msg, q, gPop, sub, lab, sbtn, postHead: post });
    }
    function iconBtn(ic, label, fn) {
        const b = btn("sd-act-ib", "", fn);
        b.title = label;
        b.setAttribute("aria-label", label);
        b.append(icon(ic));
        return b;
    }
    const msw = {};
    function setAttr(n, k, v) { if (n.getAttribute(k) !== v) n.setAttribute(k, v); }
    function setText(n, v) { if (n.textContent !== v) n.textContent = v; }
    function gearView(v) {
        if (!els.gmain) return;
        els.gmain.hidden = v === "kinds";
        els.gkinds.hidden = v !== "kinds";
        if (!els.gmenu.hidden) els.gPop.place();
    }
    function buildMenu() {
        const g = els.gmain = el("div", "sd-act-gview");
        const m = els.gkinds = el("div", "sd-act-gview");
        m.hidden = true;
        els.gmenu.append(g, m);
        g.append(el("div", "sd-act-mh", T.menuHead));
        const kr = btn("sd-act-mi", "", () => { gearView("kinds"); els.kback.focus(); });
        els.fcount = el("small", "sd-act-n");
        kr.append(el("span", "sd-act-swl", T.kindsRow), els.fcount, icon("chev"));
        g.append(kr);
        els.kback = btn("sd-act-mi sd-act-mbk", "", () => { gearView(""); kr.focus(); });
        els.kback.append(icon("back"), el("b", "sd-act-swl", T.kindsRow));
        els.mreset = btn("sd-act-link", T.reset, () => { offKinds.clear(); lsSave(); refresh(); });
        els.mreset.hidden = true;
        const kh = el("div", "sd-act-mhrow");
        kh.append(els.kback, els.mreset);
        m.append(kh);
        T.kinds.forEach(([id, label]) => {
            m.append(msw[id] = sw(label, true, () => { if (offKinds.has(id)) offKinds.delete(id); else offKinds.add(id); if (st.kind === id) st.kind = null; lsSave(); refresh(); }));
        });
        g.append(el("div", "sd-act-mh", T.menuView));
        g.append(msw.shots = sw(T.screenshots, true, () => {
            root.classList.toggle("sd-act-noshots");
            lsSave(); refresh();
        }));
        g.append(msw.comments = sw(T.comments, true, () => { root.classList.toggle("sd-act-nocomments"); lsSave(); allCards((c) => c.__sd.secs.forEach((s) => { s.open = null; Array.prototype.forEach.call(s.list.children, (n) => { n.__sdOpen = undefined; }); })); redraw(); }));
        g.append(msw.full = sw(T.full, false, () => { root.classList.toggle("sd-act-full"); lsSave(); refresh(); }));
        g.append(msw.rate = sw(T.rate, true, () => { root.classList.toggle("sd-act-norate"); lsSave(); refresh(); }));
        g.append(msw.nick = sw(T.nick, false, () => { nickFirst = !nickFirst; lsSave(); nicks(true); allCards(paintWho); redraw(); }));
        const links = [];
        const out = (label, href) => { const a = el("a", "sd-act-mi"); a.href = href; a.append(el("span", "sd-act-swl", label), icon("ext")); links.push(a); };
        const steamCfg = document.querySelector('.friend_activity_header .blotter_page_title a[href*="blotteredit"], .friend_activity_header .blotter_page_title a[href*="friendactivitysettings"]');
        if (steamCfg) out(T.steamSettings, steamCfg.href);
        const mine = Array.from(document.querySelectorAll(".friend_activity_header .blotter_page_title > span a[href]")).find((a) => a !== steamCfg && !/blotteredit|friendactivitysettings/.test(a.href));
        if (mine) out(mine.textContent.trim() || T.myActivity, mine.href);
        if (links.length) g.append(el("div", "sd-act-mh", T.onSteam), ...links);
    }
    function drawMenu() {
        if (!els.mreset) buildMenu();
        const swOn = (b, on) => setAttr(b, "aria-checked", on ? "true" : "false");
        T.kinds.forEach(([id]) => swOn(msw[id], !offKinds.has(id)));
        swOn(msw.comments, !root.classList.contains("sd-act-nocomments"));
        swOn(msw.shots, !root.classList.contains("sd-act-noshots"));
        swOn(msw.full, root.classList.contains("sd-act-full"));
        swOn(msw.rate, !root.classList.contains("sd-act-norate"));
        swOn(msw.nick, nickFirst);
        if (els.mreset.hidden !== !offKinds.size) els.mreset.hidden = !offKinds.size;
        setText(els.fcount, offKinds.size ? T.nHidden(offKinds.size) : "");
        if (!els.gmenu.hidden) els.gPop.place();
    }

    const actRows = {};
    function buildSide() {
        const rc = document.getElementById("friendactivity_right_column");
        if (!rc) return;
        const side = el("div", "sd-act-side");
        const act = el("section", "sd-act-box sd-act-kinds");
        act.append(el("h2", "", T.show));
        [["", T.everything]].concat(T.kinds).forEach(([id, label]) => {
            const r = btn("sd-act-krow", "", () => {
                if (id && offKinds.has(id)) { offKinds.delete(id); lsSave(); }
                st.kind = !id || st.kind === id ? null : id;
                refresh();
            });
            r.dataset.id = id;
            r.append(icon("k_" + (id || "all")), el("span", "sd-act-kname", label), el("small", "sd-act-n"));
            actRows[id] = r;
            act.append(r);
        });
        const note = el("p", "sd-act-note", T.kindsNote + " ");
        note.append(btn("sd-act-link", T.kindsLink, () => {
            window.scrollTo(0, 0);
            els.gPop.set(true);
            gearView("kinds");
        }));
        act.append(note);
        const play = el("section", "sd-act-box sd-act-play");
        const ph = el("h2", "", T.playing);
        const pc = el("small", "sd-act-n");
        ph.append(pc);
        const plist = el("div", "sd-act-plist");
        const ingame = rc.querySelectorAll(".friendBlock.in-game");
        ingame.forEach((f) => {
            const body = f.querySelector(".friendBlockContent") || f;
            const tw = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
            const drop = [];
            let tn;
            while ((tn = tw.nextNode())) {
                if (/^\s*(in-game|oyunda)\s*$/i.test(tn.nodeValue)) drop.push(tn);
            }
            drop.forEach((n) => {
                const next = n.nextSibling;
                const parent = n.parentNode;
                n.remove();
                if (next && next.nodeName === "BR") next.remove();
                if (parent && parent !== body && !parent.textContent.trim() && !parent.querySelector("img")) {
                    const pNext = parent.nextSibling;
                    parent.remove();
                    if (pNext && pNext.nodeName === "BR") pNext.remove();
                }
            });
            plist.append(f);
        });
        pc.textContent = ingame.length ? String(ingame.length) : "";
        play.append(ph, plist);
        if (!ingame.length) play.hidden = true;
        const form = document.getElementById("blotter_statuspost_form");
        if (form) {
            const post = el("section", "sd-act-box sd-act-post");
            const pb = btn("sd-act-postbtn", "", () => {
                const open = post.classList.toggle("is-open");
                pb.setAttribute("aria-expanded", open ? "true" : "false");
                if (els.postHead) setAttr(els.postHead, "aria-expanded", open ? "true" : "false");
                if (open) post.scrollIntoView({ block: "nearest" });
                const ta = open && document.getElementById("blotter_statuspost_textarea");
                if (ta) ta.focus();
            });
            pb.setAttribute("aria-expanded", "false");
            pb.append(icon("plus"), el("span", "", T.post));
            const pf = el("div", "sd-act-postform");
            pf.append(form);
            post.append(pb, pf);
            side.append(post);
            els.postBtn = pb;
        } else if (els.postHead) els.postHead.hidden = true;
        side.append(act, play);
        const ev = rc.querySelector(".blotter_eventsblock");
        if (ev) side.append(ev);
        rc.prepend(side);
        /* "Post a status" of the Feed comes here with ?status=1 */
        if (els.postBtn && /[?&]status=1\b/.test(location.search)) {
            try { window.history.replaceState(window.history.state, "", location.pathname + location.hash); } catch (e) {}
            setTimeout(() => { if (els.postBtn.getAttribute("aria-expanded") !== "true") els.postBtn.click(); }, 0);
        }
    }

    const KIND_ORDER = ["ach", "buy", "wish", "first", "social", "shot", "workshop", "review", "status", "other", "news"];
    /* Posts with a text of their own stand one under the other; the rest is one line per kind */
    const POSTS = { review: 1, status: 1, news: 1, other: 1 }, FILES = { shot: 1, workshop: 1 };
    let xN = 0;
    function cardKey(n) {
        if (n.dataset.sdSrc === "groups") {
            const head = n.querySelector(".blotter_group_announcement_header, .blotter_group_announcement_header_ogg, .blotter_author_block") || n;
            const a = head.querySelector("a[href]");
            return a ? "g:" + a.href.replace(/[?#].*$/, "").replace(/\/$/, "") : "x:" + (++xN);
        }
        return n.dataset.sdFriend ? "f:" + n.dataset.sdFriend : "x:" + (++xN);
    }
    function whoOf(n) {
        let img = "", href = n.dataset.sdFriend || "";
        const imgs = n.querySelectorAll('.blotter_avatar_holder img, .blotter_rollup_avatar img, [class~="playerAvatar"] img, .blotter_group_announcement_header img, .blotter_group_announcement_header_ogg img');
        for (let i = 0; i < imgs.length && !img; i++) {
            const im = imgs[i];
            if (im.closest(".profile_avatar_frame")) continue;
            const pic = im.parentElement && im.parentElement.tagName === "PICTURE" ? im.parentElement : null;
            const srcEl = pic && (pic.querySelector("source:not([media])") || pic.querySelector("source"));
            const u = im.getAttribute("src") || (im.getAttribute("srcset") || (srcEl && srcEl.getAttribute("srcset")) || "").trim().split(/\s+/)[0];
            if (u) img = u;
        }
        let name = "", nick = "";
        if (n.dataset.sdSrc === "groups") {
            const head = n.querySelector(".blotter_group_announcement_header, .blotter_group_announcement_header_ogg, .blotter_author_block") || n;
            const a = Array.from(head.querySelectorAll("a[href]")).find((x) => x.textContent.trim());
            name = a ? a.textContent.replace(/\s+/g, " ").trim() : "";
            href = a ? a.href : "";
        } else {
            const a = Array.from(n.querySelectorAll("a[href]")).find((x) => PROFILE.test(x.href) && x.textContent.trim());
            if (a) {
                const nb = a.querySelector(".nickname_block");
                if (nb) {
                    name = nb.dataset.sdPn || "";
                    nick = nb.dataset.sdNn || ((nb.querySelector(".nickname_name") || {}).textContent || "");
                    if (!name) a.childNodes.forEach((c) => { if (c.nodeType === 3) name += c.nodeValue; });
                } else name = a.textContent;
                name = name.replace(/\s+/g, " ").trim();
                nick = nick.replace(/\s+/g, " ").trim();
            }
        }
        let acc = "";
        if (n.dataset.sdFriend) {
            const m = Array.from(n.querySelectorAll("[data-miniprofile]")).find((x) => {
                const a = x.matches("a[href]") ? x : x.querySelector("a[href]");
                return a && a.href.replace(/\/$/, "") === n.dataset.sdFriend;
            });
            if (m) acc = m.dataset.miniprofile;
        }
        return { name: name, nick: nick, img: img, href: href, acc: acc };
    }
    function makeCard() {
        const c = el("article", "sd-act-card");
        const head = el("div", "sd-act-ch"), av = el("a", "sd-act-cav"), info = el("div", "sd-act-cn");
        const nm = el("a", "sd-act-cname"), nk = el("span", "sd-act-cnick"), when = el("span", "sd-act-cwhen"), body = el("div", "sd-act-cb");
        av.tabIndex = -1;
        head.append(nm, nk);
        info.append(head, body);
        c.append(av, info, when);
        c.__sd = { av: av, nm: nm, nk: nk, when: when, body: body, secs: new Map(), who: null };
        return c;
    }
    function paintWho(c) {
        const S = c.__sd, w = S.who;
        if (!w) return;
        const first = nickFirst && w.nick ? w.nick : w.name;
        const second = nickFirst && w.nick ? w.name : w.nick;
        setText(S.nm, first || "—");
        setText(S.nk, second);
        if (w.href && S.nm.href !== w.href) S.nm.href = S.av.href = w.href;
        if (w.acc && S.nm.dataset.miniprofile !== w.acc) S.nm.dataset.miniprofile = S.av.dataset.miniprofile = w.acc;
        if (w.img && !S.av.querySelector("img")) {
            S.av.textContent = "";
            const i = el("img");
            i.alt = "";
            i.loading = "lazy";
            i.src = w.img;
            S.av.append(i);
        } else if (!w.img && !S.av.textContent) S.av.textContent = (first || "?").charAt(0).toUpperCase();
    }
    function allCards(fn) { Array.prototype.forEach.call(dayList, (d) => { if (d.__sdCards) d.__sdCards.forEach(fn); }); }
    function redraw() { allCards((c) => c.__sd.secs.forEach((s) => { s.key = ""; })); dsDirty = true; refresh(); }
    function sectionOf(c, kind) {
        const S = c.__sd;
        let s = S.secs.get(kind);
        if (s) return s;
        const sec = el("section", "sd-act-sec" + (POSTS[kind] ? " is-posts" : ""));
        sec.dataset.kind = kind;
        const line = el("div", "sd-act-ln"), under = el("div", "sd-act-un"), list = el("div", "sd-act-sl");
        if (POSTS[kind]) sec.append(list); else sec.append(line, under, list);
        s = { sec: sec, line: line, under: under, list: list, key: "", open: null };
        S.secs.set(kind, s);
        const at = KIND_ORDER.indexOf(kind);
        let before = null;
        S.secs.forEach((o, k) => { if (k !== kind && KIND_ORDER.indexOf(k) > at && (!before || KIND_ORDER.indexOf(k) < KIND_ORDER.indexOf(before.sec.dataset.kind))) before = o; });
        if (before) S.body.insertBefore(sec, before.sec); else S.body.append(sec);
        return s;
    }
    function plain(n, kind) {
        if (n.dataset.sdSrc !== "groups") {
            const ab = n.querySelector(".blotter_author_block");
            const me = ab && Array.from(ab.children).find((d) => d.tagName === "DIV" && !d.classList.contains("blotter_avatar_holder") && d.querySelector("a[href]") && PROFILE.test(d.querySelector("a[href]").href));
            if (me) me.classList.add("sd-act-me");
        }
        if (kind === "wish" || kind === "first") { n.classList.add("sd-act-gline"); return; }
        if (kind !== "ach") return;
        const imgs = n.querySelectorAll(":scope > img");
        if (!imgs.length) return;
        const box = el("div", "sd-act-achs");
        imgs.forEach((im) => {
            const name = (im.title || "").split("\n")[0].trim();
            const chip = el("span", "sd-act-chip");
            chip.title = im.title;
            chip.append(im);
            if (name) chip.append(el("span", "", name));
            box.append(chip);
        });
        const plus = n.querySelector(":scope > .rollup_plus");
        if (plus) box.append(plus);
        n.append(box);
    }
    function cardify(day) {
        const items = day.querySelectorAll(".sd-act-item:not(.sd-act-carded)");
        if (!items.length) return;
        let box = day.__sdBox, fresh = false;
        if (!box) {
            box = el("div", "sd-act-cards");
            day.__sdBox = box;
            day.__sdCards = new Map();
            fresh = true;
        }
        const shells = new Set();
        items.forEach((n) => {
            n.classList.add("sd-act-carded");
            const key = cardKey(n);
            let c = day.__sdCards.get(key);
            if (!c) { c = makeCard(); day.__sdCards.set(key, c); box.append(c); }
            const S = c.__sd;
            const shell = n.classList.contains("blotter_daily_rollup_line") ? n.closest(".sd-act-rollup") : null;
            if (!S.who) { S.who = whoOf(n); paintWho(c); }
            else if (!S.who.img) { const w = whoOf(n); if (w.img) { S.who.img = w.img; paintWho(c); } }
            const kind = n.dataset.sdKind || "other";
            const s = sectionOf(c, kind);
            const t = S.when.textContent ? null : n.querySelector(".sd-act-time:not(.is-day)") || (shell && shell.querySelector(".sd-act-time:not(.is-day)"));
            if (t) {
                S.when.textContent = t.textContent.replace(/^[^,]*,\s*/, "");
                if (t.dataset.sdTs) S.when.dataset.sdTs = t.dataset.sdTs; else S.when.title = t.title || "";
            }
            plain(n, kind);
            if (POSTS[kind]) { n.__sdP = el("div", "sd-act-p"); s.list.append(n.__sdP); }
            s.list.append(n);
            if (shell) shells.add(shell);
            s.key = "";
        });
        shells.forEach((sh) => { if (!sh.querySelector(".blotter_daily_rollup_line")) sh.classList.add("sd-act-gone"); });
        if (fresh) {
            const hd = day.querySelector(":scope > .blotter_day_header");
            if (hd) hd.after(box); else day.prepend(box);
        }
    }
    function gamesOf(n, kind) {
        const out = [], seen = new Set();
        const push = (a) => {
            if (!a || a.querySelector("img") || a.closest(".commentthread_area")) return false;
            const t = a.textContent.replace(/\s+/g, " ").trim();
            if (!t || seen.has(t)) return false;
            seen.add(t);
            out.push({ t: t, h: a.href, k: a.classList.contains("sd-ds-owned") ? "own" : a.classList.contains("sd-ds-wish") ? "wish" : "" });
            return true;
        };
        if (kind === "buy") {
            n.querySelectorAll('.blotter_gamepurchase_details a[href*="/app/"], .blotter_gamepurchase_details a[href*="/sub/"]').forEach(push);
            if (!out.length) n.querySelectorAll('.blotter_author_block a[href*="/app/"], .blotter_author_block a[href*="/sub/"], .sd-ap-name[href*="/app/"], .sd-ap-name[href*="/sub/"]').forEach(push);
            return out;
        }
        const multi = kind === "wish" || kind === "first" || n.classList.contains("blotter_daily_rollup_line");
        const as = n.querySelectorAll('a[href*="/app/"], a[href*="/sub/"]');
        for (let i = 0; i < as.length; i++) {
            if (push(as[i]) && !multi) break;
        }
        return out;
    }
    function achN(it) {
        const plus = it.querySelector(".rollup_plus");
        return Math.max(1, it.querySelectorAll(".sd-act-chip, :scope > span > img").length) + (plus ? Number(plus.textContent.replace(/\D/g, "")) || 0 : 0);
    }
    const NAMES_MAX = 6, ACH_N = 6, STRIP_N = 4;
    function gameName(g) {
        const a = el("a", "sd-act-gname" + (g.k ? " is-" + g.k : ""), g.t);
        a.href = g.h;
        return a;
    }
    /* Names with a dot between them; past six, a button for the rest */
    function names(box, list, node, more) {
        const lim = list.length <= NAMES_MAX ? NAMES_MAX : NAMES_MAX - 1;
        list.slice(0, lim).forEach((x, i) => { if (i) box.append(" · "); box.append(node(x)); });
        if (list.length > lim) box.append(" ", more(T.moreGames(list.length - lim).trim()));
    }
    function countOf(n) {
        const v = n.querySelector(".blotter_voters_names, .found_helpful"), m = v && /\d[\d.,]*/.exec(v.textContent), t = n.querySelector('[id$="_totalcount"]');
        return { up: m ? Number(m[0].replace(/\D/g, "")) || 0 : 0, cm: t ? Number(t.textContent.replace(/\D/g, "")) || 0 : 0 };
    }
    function votes(x, cls) {
        const r = el("span", cls);
        [["up", x.up], ["chat", x.cm]].forEach((v) => { if (v[1]) { const s = el("span"); s.append(icon(v[0]), el("span", "", String(v[1]))); r.append(s); } });
        return r;
    }
    function filesOf(n, kind) {
        const g = gamesOf(n, kind)[0] || { t: "", h: "" }, who = n.closest(".sd-act-card").__sd.who || {};
        const base = { game: g.t, href: g.h, who: who };
        if (kind === "shot") {
            const im = n.querySelector(".blotter_screenshot_image[id]"), G = im && window.g_BlotterGalleries && window.g_BlotterGalleries[im.id];
            if (G && G.shots) return Object.values(G.shots).map((s) => Object.assign({
                id: String(s.m_publishedFileID), app: s.m_appID, url: s.m_baseurl, up: s.m_votesup || 0, cm: s.m_commentCount || 0, spoiler: !!s.m_spoiler, title: s.m_caption || "", note: "",
            }, base));
        }
        return Array.from(n.querySelectorAll("a[data-publishedfileid]")).slice(0, 1).map((a) => {
            const im = a.querySelector("img"), tx = (q) => { const e = a.querySelector(q); return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; };
            return Object.assign({
                id: a.dataset.publishedfileid, app: Number(a.dataset.appid) || 0, url: im ? im.src.replace(/\?.*$/, "") : "", spoiler: false,
                title: tx(".dynamiclink_name"), note: [tx(".dynamiclink_type"), tx(".dynamiclink_author")].filter(Boolean).join(" · "),
            }, countOf(n), base);
        });
    }
    const small = (u, w, h) => u + "?imw=" + w + "&imh=" + h + "&ima=fit&impolicy=Letterbox";
    function picture(u) {
        const i = el("img");
        i.alt = "";
        i.loading = "lazy";
        i.decoding = "async";
        i.src = u;
        return i;
    }
    const seenShots = new Set();
    function strip(files, kind) {
        const box = el("div", "sd-act-shots" + (kind === "shot" ? " is-shot" : "") + (kind === "shot" && new Set(files.map((f) => f.game)).size < 2 ? " is-one" : ""));
        const tiles = files.slice(0, STRIP_N).map((f, i) => {
            const t = btn("sd-act-shot1" + (seenShots.has(f.id) ? " is-seen" : "") + (f.spoiler ? " is-spoiler" : ""), "", () => openFiles(files, i, seen));
            const label = [f.title, f.game].filter(Boolean).join(" — "), rest = i === STRIP_N - 1 ? files.length - STRIP_N + 1 : 0;
            t.title = label;
            t.setAttribute("aria-label", label || T.kindName[kind]);
            if (f.url) t.append(picture(small(f.url, 640, 360)));
            t.append(el("span", "sd-act-shotg", kind === "shot" ? f.game : f.title || f.game));
            if (rest > 1) t.append(el("span", "sd-act-shotn", "+" + rest));
            else if (f.up || f.cm) t.append(votes(f, "sd-act-shotrc"));
            return t;
        });
        const seen = (i) => { seenShots.add(files[i].id); if (tiles[i]) tiles[i].classList.add("is-seen"); };
        box.append(...tiles);
        return box;
    }
    let view = null, viewOpener = null;
    function closeView() {
        if (!view) return;
        view.remove();
        view = null;
        if (viewOpener && viewOpener.isConnected) viewOpener.focus({ preventScroll: true });
    }
    /* Steam's own rate button does the work; it has no way back, so a second click does nothing */
    function likeBtn(f) {
        const b = btn("sd-act-vact", ""), n = el("span"), mine = () => { const v = document.getElementById("vote_up_" + f.id); return !!v && v.classList.contains("active"); };
        const draw = () => { n.textContent = f.up ? String(f.up) : T.like; b.classList.toggle("is-on", mine()); b.setAttribute("aria-pressed", mine() ? "true" : "false"); b.title = mine() ? T.liked : T.like; };
        b.append(icon("up"), n);
        draw();
        b.addEventListener("click", () => {
            if (b.disabled || mine() || typeof window.VoteUp !== "function") return;
            b.disabled = true;
            window.VoteUp(f.id);
            let left = 25;
            const t = setInterval(() => {
                if (!mine() && --left) return;
                clearInterval(t);
                b.disabled = false;
                if (mine()) { f.up = (f.up || 0) + 1; draw(); }
            }, 200);
        });
        return b;
    }
    function openFiles(files, at, seen) {
        viewOpener = document.activeElement;
        if (view) view.remove();
        const bg = el("div", "sd-act-view-bg"), sh = el("article", "sd-act-view");
        let i = at, moved = false;
        sh.tabIndex = -1;
        sh.setAttribute("role", "dialog");
        const who = el("b", "sd-act-cname"), g = el("a", "sd-act-gname"), num = el("span", "sd-act-cwhen"), x = btn("sd-act-ib sd-act-viewc", "✕", closeView);
        x.setAttribute("aria-label", T.close);
        const hd = el("header", "sd-act-viewh"), pic = el("div", "sd-act-viewp"), bar = el("div", "sd-act-viewx"), ft = el("footer", "sd-act-viewf");
        hd.append(who, g, num, x);
        const step = (d) => { i = (i + d + files.length) % files.length; draw(); };
        const nav = (d, label) => { const b = btn("sd-act-viewn " + (d < 0 ? "is-prev" : "is-next"), "", () => step(d)); b.title = label; b.setAttribute("aria-label", label); b.append(icon("chev")); return b; };
        const mini = files.length < 2 ? [] : files.map((f, k) => {
            const m = btn("sd-act-viewm" + (f.spoiler ? " is-spoiler" : ""), "", () => { i = k; draw(); });
            m.setAttribute("aria-label", (k + 1) + " / " + files.length);
            if (f.url) m.append(picture(small(f.url, 320, 180)));
            return m;
        });
        bar.append(...mini);
        bar.addEventListener("wheel", (e) => {
            if (e.ctrlKey || !e.deltaY || bar.scrollWidth <= bar.clientWidth) return;
            e.preventDefault();
            bar.scrollLeft += e.deltaY;
        }, { passive: false });
        const draw = () => {
            const f = files[i];
            seen(i);
            who.textContent = (nickFirst && f.who.nick) || f.who.name || "";
            g.textContent = f.game;
            g.href = f.href || "#";
            num.textContent = files.length > 1 ? (i + 1) + " / " + files.length : "";
            sh.setAttribute("aria-label", who.textContent + " · " + f.game);
            pic.textContent = ft.textContent = "";
            pic.classList.toggle("is-spoiler", f.spoiler);
            pic.style.backgroundImage = f.spoiler || !f.url ? "" : 'url("' + small(f.url, 640, 360) + '")';
            if (f.url) {
                const im = el("img");
                im.alt = "";
                im.src = f.url;
                if (f.spoiler) { im.title = T.spoil; im.addEventListener("click", () => { pic.classList.remove("is-spoiler"); im.title = ""; }, { once: true }); }
                pic.append(im);
            }
            if (files.length > 1) pic.append(nav(-1, T.prev), nav(1, T.next));
            mini.forEach((m, k) => { m.classList.toggle("is-on", k === i); if (k === i) m.setAttribute("aria-current", "true"); else m.removeAttribute("aria-current"); });
            if (mini.length) bar.scrollTo({ left: mini[i].offsetLeft - (bar.clientWidth - mini[i].offsetWidth) / 2, behavior: moved ? "smooth" : "auto" });
            moved = true;
            const tx = el("div", "sd-act-viewt");
            if (f.title) tx.append(el("b", "", f.title));
            if (f.note) tx.append(el("span", "", f.note));
            /* Opens Steam's own viewer, with its comments, favorites and share buttons */
            const link = el("a", "sd-act-link modalContentLink ugc");
            link.href = "https://steamcommunity.com/sharedfiles/filedetails/?id=" + f.id;
            link.dataset.publishedfileid = f.id;
            link.dataset.appid = String(f.app || "");
            link.append(el("span", "", T.openSteam), icon("ext"));
            link.addEventListener("click", () => setTimeout(closeView, 0));
            ft.append(tx);
            if (f.cm) ft.append(votes({ cm: f.cm }, "sd-act-viewv"));
            ft.append(likeBtn(f), link);
        };
        bg.addEventListener("click", (e) => { if (e.target === bg) closeView(); });
        sh.addEventListener("keydown", (e) => {
            if (e.key === "Escape") { e.stopPropagation(); closeView(); return; }
            if (files.length < 2 || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
            e.preventDefault();
            step(e.key === "ArrowLeft" ? -1 : 1);
        });
        sh.append(hd, pic);
        if (mini.length) sh.append(bar);
        sh.append(ft);
        bg.append(sh);
        document.getElementById("blotter_page").append(bg);
        view = bg;
        draw();
        sh.focus({ preventScroll: true });
    }
    function personName(a) {
        const nb = a.querySelector(".nickname_block");
        if (!nb || !nb.dataset.sdNn) return a.textContent.replace(/\s+/g, " ").trim();
        return nickFirst ? nb.dataset.sdNn : nb.dataset.sdPn;
    }
    function socialOf(items) {
        const out = { friends: new Map(), groups: new Map(), games: new Map() };
        items.forEach((n) => n.querySelectorAll(":scope > span a[href]").forEach((a) => {
            const h = a.href.replace(/\/$/, ""), t = personName(a);
            if (!t || h === n.dataset.sdFriend) return;
            const app = /\/(?:app|games)\/(\d+)/.exec(h);
            if (app) out.games.set(app[1], { t: t, h: "https://store.steampowered.com/app/" + app[1] + "/", k: a.classList.contains("sd-ds-owned") ? "own" : a.classList.contains("sd-ds-wish") ? "wish" : "" });
            else if (/\/groups\//.test(h)) out.groups.set(h, { t: t, h: a.href });
            else if (PROFILE.test(a.href)) out.friends.set(h, { t: t, h: a.href, acc: a.dataset.miniprofile || "" });
        }));
        return out;
    }
    const person = (x) => { const a = el("a", "sd-act-gname sd-act-who", x.t); a.href = x.h; if (x.acc) a.dataset.miniprofile = x.acc; return a; };
    const isOpen = (s, kind) => (s.open === null ? !!(FILES[kind] || POSTS[kind]) && !root.classList.contains("sd-act-nocomments") : s.open);
    function drawLine(c, s, kind, items) {
        const open = isOpen(s, kind), games = [], had = new Set();
        let units = 0;
        items.forEach((n) => {
            units += kind === "ach" ? achN(n) : kind === "shot" ? filesOf(n, kind).length || 1 : 1;
            if (kind !== "social") gamesOf(n, kind).forEach((g) => { if (!had.has(g.t)) { had.add(g.t); games.push(g); } });
        });
        const key = [open, units, nickFirst, games.map((g) => g.t + g.k).join(",")].join("|");
        if (key === s.key) return;
        s.key = key;
        s.sec.classList.toggle("is-open", open);
        const tx = el("div", "sd-act-ltx"), files = FILES[kind] ? items.reduce((a, n) => a.concat(filesOf(n, kind)), []) : [];
        const flip = () => { s.open = !open; s.key = ""; drawLine(c, s, kind, items); };
        const more = (label) => btn("sd-act-link", label, flip);
        if (kind === "social") {
            const x = socialOf(items);
            [["friends", x.friends, person], ["groups", x.groups, person], ["games", x.games, gameName]].forEach(([k, m, node]) => {
                if (!m.size) return;
                if (tx.childNodes.length) tx.append(" · ");
                tx.append(T.social[k](m.size) + ": ");
                names(tx, Array.from(m.values()), node, more);
            });
            if (!tx.childNodes.length) tx.append(T.bare.social(items.length));
        } else if (open && !FILES[kind]) tx.append((T.bare[kind] || ((n) => T.phrase[kind](n)[0]))(kind === "ach" ? units : games.length || units).replace(/\s*(?:\bin\b|·|:)?\s*$/, ""));
        else {
            const own = kind === "workshop" && items.length === 1 && ownWords(items[0]);
            const ph = own ? [own, ""] : T.phrase[kind](units, games.length);
            if (!games.length || own) tx.append(own || (T.bare[kind] ? T.bare[kind](units) : ph[0]).replace(/\s*(?:\bin\b|·|:)?\s*$/, ""));
            else {
                tx.append(ph[0]);
                names(tx, games, gameName, more);
                tx.append(ph[1]);
            }
        }
        if (open) tx.append(" · ", more(T.less));
        else if (kind === "ach") tx.append(" · ", more(T.details));
        s.line.textContent = s.under.textContent = "";
        s.line.append(tx);
        if (!open && (FILES[kind] || kind === "buy")) s.line.append(btn("sd-act-link sd-act-rx", T.react, flip));
        if (kind === "ach" && !open) {
            const ic = el("div", "sd-act-ali");
            const imgs = items.reduce((a, n) => a.concat(Array.from(n.querySelectorAll(".sd-act-chip"))), []);
            imgs.slice(0, ACH_N).forEach((ch) => { const im = ch.querySelector("img"); if (!im) return; const i = picture(im.src); i.title = ch.title; ic.append(i); });
            s.line.append(ic);
        }
        if (files.length) s.under.append(strip(files, kind));
    }
    /* Steam's own words for a single Workshop post, without the name */
    function ownWords(n) {
        const d = n.querySelector(".blotter_author_block > div:not(.blotter_avatar_holder):not(.sd-act-me)");
        return d ? d.textContent.replace(/\s+/g, " ").trim() : "";
    }
    function bodyOf(n, kind) {
        const src = kind === "status" ? n.querySelector(".blotter_userstatus_content")
            : kind === "review" ? n.querySelector(".apphub_CardTextContent, .blotter_recommendation_content .blotter_recommendation_content") : null;
        if (!src || !src.textContent.trim()) return null;
        const t = el("div", "sd-act-text");
        src.childNodes.forEach((x) => { if (x.nodeName !== "SCRIPT") t.append(x.cloneNode(true)); });
        t.querySelectorAll("script, [id]").forEach((x) => { if (x.nodeName === "SCRIPT") x.remove(); else x.removeAttribute("id"); });
        return t;
    }
    function drawPost(s, n, kind) {
        const open = n.__sdOpen === undefined ? isOpen(s, kind) : n.__sdOpen, g = gamesOf(n, kind)[0];
        const key = [open, g ? g.t + g.k : ""].join("|"), p = n.__sdP;
        if (p.__sdKey === key) return;
        p.__sdKey = key;
        n.classList.toggle("is-shown", open);
        const flip = () => { n.__sdOpen = !open; drawPost(s, n, kind); };
        const line = el("div", "sd-act-ln"), tx = el("div", "sd-act-ltx");
        p.textContent = "";
        if (kind === "news") {
            const hl = n.querySelector(".blotter_group_announcement_headline"), t = hl ? hl.textContent.replace(/\s+/g, " ").trim() : "";
            tx.append(T.posted + " ", btn("sd-act-gname", t ? "“" + t + "”" : T.kindName.news, flip));
        } else {
            tx.append(kind === "review" ? T.wrote : kind === "status" ? T.status : ownWords(n) || T.kindName.other);
            if (g && kind !== "other") tx.append(" · ", gameName(g));
        }
        if (kind === "review") {
            const t = n.querySelector(".vote_header .title"), h = n.querySelector(".vote_header .hours"), th = n.querySelector(".vote_header .thumb img");
            const word = t ? t.textContent.trim() : ((n.querySelector(".blotter_group_announcement_header_text") || {}).textContent || "").split(" - ").pop().trim();
            if (word && word.length < 30) {
                const v = el("span", "sd-act-verdict" + (th ? (/thumbsDown/i.test(th.src) ? " is-down" : " is-up") : ""));
                if (th) v.append(icon(/thumbsDown/i.test(th.src) ? "down" : "up"));
                v.append(word);
                tx.append(" · ", v);
            }
            if (h) tx.append(" · " + h.textContent.split("/").pop().trim());
        }
        if (open) tx.append(" · ", btn("sd-act-link", T.less, flip));
        line.append(tx);
        p.append(line);
        if (open) return;
        line.append(btn("sd-act-link sd-act-rx", T.react, flip));
        const t = bodyOf(n, kind);
        if (t) {
            t.classList.add("is-clamp");
            const rm = btn("sd-act-link sd-act-rm", T.readMore, () => { t.classList.remove("is-clamp"); rm.remove(); });
            rm.hidden = true;
            p.append(t, rm);
            requestAnimationFrame(() => { if (t.isConnected && t.scrollHeight > t.clientHeight + 2) rm.hidden = false; });
        }
        const x = countOf(n);
        if (x.up || x.cm) p.append(votes(x, "sd-act-viewv sd-act-rate"));
    }
    const visItems = (s) => Array.prototype.filter.call(s.list.children, (n) => n.classList.contains("sd-act-item") && !n.classList.contains("sd-act-off"));
    function summarize(c) {
        const S = c.__sd;
        let total = 0;
        S.secs.forEach((s, kind) => {
            const items = visItems(s);
            s.sec.classList.toggle("sd-act-off", !items.length);
            if (!items.length) return;
            total += items.length;
            if (POSTS[kind]) items.forEach((n) => { if (!s.key) n.__sdP.__sdKey = ""; drawPost(s, n, kind); }); else drawLine(c, s, kind, items);
            if (POSTS[kind]) s.key = "1";
        });
        c.classList.toggle("sd-act-off", !total);
        return total;
    }
    const inDay = (i) => (st.day === "week" ? i < 7 : i === st.day);
    function baseOk(n) {
        if (offKinds.has(n.dataset.sdKind)) return false;
        if (st.friend && n.dataset.sdFriend !== st.friend) return false;
        if (st.q && n.textContent.toLocaleLowerCase(LOC).indexOf(st.q) < 0) return false;
        return true;
    }
    const srcOk = (n) => st.source === "all" || n.dataset.sdSrc === st.source;
    const kindOk = (n) => !st.kind || n.dataset.sdKind === st.kind;
    let rq = 0;
    let isReady = false;
    function ready() { if (!isReady) { isReady = true; root.classList.add("sd-act-ready"); } }
    function refresh() {
        if (hosted) { sort(); return; }
        if (rq || !els.sub) return;
        const run = () => { rq = 0; draw(); ready(); };
        rq = document.hidden ? setTimeout(run, 30) : requestAnimationFrame(run);
    }
    const pendingRoots = [];
    let lastFk = null, dsDirty = false;
    const filterKey = () => Array.from(offKinds).sort().join(",") + "|" + st.source + "|" + (st.friend || "") + "|" + st.q + "|" + st.day + "|" + (st.kind || "");
    function draw() {
        drawnKey = loadKey();
        const fk = filterKey();
        if (lastFk === null || fk !== lastFk) {
            pendingRoots.length = 0;
            nicks(false);
            tag(content);
            Array.prototype.forEach.call(dayList, cardify);
        } else {
            const roots = pendingRoots.splice(0);
            roots.forEach((r) => {
                if (!r.isConnected) return;
                nicks(false, r);
                tag(r);
                if (r.classList.contains("blotter_day")) cardify(r);
                else r.querySelectorAll(".blotter_day").forEach(cardify);
            });
        }
        lastFk = fk;
        const ds = days();
        let shown = 0;
        const counts = [0, 0, 0, 0];
        const kindN = {};
        let kindAll = 0;
        let maxOff = -1;
        const redo = dsDirty;
        dsDirty = false;
        ds.forEach((d, i) => {
            const off = dayOffset(d, i);
            if (off > maxOff) maxOff = off;
            const on = inDay(off);
            const items = d.__sdItems || (d.__sdItems = d.getElementsByClassName("sd-act-item"));
            let c = d.__sdC;
            if (!c || c.fk !== fk || c.n !== items.length || c.off !== off || (redo && on)) {
                d.classList.toggle("sd-act-hide", !on);
                c = { fk: fk, n: items.length, off: off, ok: 0, kinds: {} };
                Array.prototype.forEach.call(d.querySelectorAll(".sd-act-item"), (n) => {
                    const b = baseOk(n), so = srcOk(n), ko = kindOk(n);
                    const ok = b && so && ko;
                    if (ok) c.ok++;
                    if (b && so) { const k = n.dataset.sdKind; c.kinds[k] = (c.kinds[k] || 0) + 1; }
                    if (!on) return;
                    n.classList.toggle("sd-act-off", !ok);
                    if (n.__sdP) n.__sdP.classList.toggle("sd-act-off", !ok);
                });
                if (on && d.__sdCards) d.__sdCards.forEach(summarize);
                d.__sdC = c;
            }
            if (off >= 0 && off < 3) counts[off] += c.ok;
            if (off >= 0 && off < 7) counts[3] += c.ok;
            if (!on) return;
            shown += c.ok;
            if (!d.__sdH) { d.__sdH = el("div", "sd-act-gh"); d.__sdH.append(el("h2", "", dayName(off))); d.prepend(d.__sdH); }
            d.__sdH.classList.toggle("sd-act-off", !c.ok);
            Object.keys(c.kinds).forEach((k) => { kindN[k] = (kindN[k] || 0) + c.kinds[k]; kindAll += c.kinds[k]; });
        });
        setText(els.sub, T.nPosts(shown, st.day));

        const setOn = (wrap, val) => wrap.querySelectorAll("button").forEach((b) => {
            const on = b.dataset.id === String(val);
            b.classList.toggle("is-on", on);
            setAttr(b, "aria-pressed", on ? "true" : "false");
        });
        setOn(els.src, st.source);
        setOn(els.dseg, st.day);
        els.dseg.querySelectorAll("button").forEach((b, i) => {
            const loaded = i < 3 ? (maxOff >= i || (!loading && !stash)) : (ds.length >= 7 || (!loading && !stash));
            setText(b.querySelector(".sd-act-n"), loaded ? String(counts[i]) : (i < 3 && (loading || stash) ? "…" : ""));
        });
        setText(els.dlabel, st.day === "week" ? T.week : dayName(st.day));
        Object.keys(actRows).forEach((id) => {
            const r = actRows[id];
            const n = id ? (kindN[id] || 0) : kindAll;
            const hid = !!id && offKinds.has(id), on = id ? st.kind === id : !st.kind;
            setText(r.querySelector(".sd-act-n"), hid ? T.hiddenKind : String(n));
            r.classList.toggle("is-on", on);
            r.classList.toggle("is-off", hid);
            if (r.hidden !== (!!id && !n && !hid && !on)) r.hidden = !r.hidden;
            setAttr(r, "aria-pressed", (id ? st.kind === id : !st.kind) ? "true" : "false");
        });
        drawMenu();

        const need = st.day === "week" ? 7 : st.day + 1;
        const waiting = ds.length < need && (loading || stash);
        const loadLabel = waiting ? (st.day === "week" ? T.week + " (" + Math.min(ds.length, 7) + "/7)" : dayName(st.day)) : "";
        const msgKey = waiting ? "w" + loadLabel + (shown ? "+" : "") : !shown ? "e" : "";
        if (els.msg.__sdKey !== msgKey) {
            els.msg.__sdKey = msgKey;
            els.msg.textContent = "";
            els.msg.className = "sd-act-msg";
            if (waiting) {
                els.msg.classList.add("is-on");
                if (shown) els.msg.classList.add("is-line");
                els.msg.append(el("span", "", T.loading(loadLabel)));
            } else if (!shown) {
                els.msg.classList.add("is-on", "is-empty");
                els.msg.append(el("span", "", T.none), btn("sd-act-btn", T.clear, () => { st.source = "all"; st.kind = null; offKinds.clear(); lsSave(); st.friend = null; st.q = ""; els.q.value = ""; refresh(); }));
            }
        }
    }

    /* Steam's posts by person, day and kind; a post keeps its day while it stands under a row */
    function sort() {
        drawnKey = loadKey();
        nicks(false);
        tag(content);
        content.querySelectorAll(".sd-act-item:not([data-sd-acc])").forEach((n) => {
            const m = n.querySelector(".blotter_avatar_holder [data-miniprofile], .blotter_rollup_avatar [data-miniprofile], [data-miniprofile]"), d = n.closest(".blotter_day");
            n.dataset.sdAcc = m ? m.dataset.miniprofile : "0";
            n.__sdOff = d ? dayOffset(d, Array.prototype.indexOf.call(dayList, d)) : 0;
            plain(n, n.dataset.sdKind);
        });
    }
    const lastDay = () => Array.prototype.reduce.call(dayList, (m, d, i) => Math.max(m, dayOffset(d, i)), -1);
    window.__sdActivitySteam = {
        content: content,
        form: document.getElementById("blotter_statuspost_form"),
        tag: sort,
        host() { hosted = true; root.classList.add("sd-act-js"); sort(); },
        find(acc, day, kind, posts) {
            const l = Array.from(content.querySelectorAll('.sd-act-item[data-sd-kind="' + kind + '"][data-sd-acc="' + acc + '"]')).filter((n) => n.__sdOff === day);
            if (kind === "review") return l.filter((n) => posts.some((p) => n.querySelector('a[href*="/app/' + p.app + '"], a[href*="/recommended/' + p.app + '"]')));
            if (kind === "status") return l.filter((n) => posts.some((p) => n.querySelector('[id*="_' + p.t + '"]')));
            return l;
        },
        /* Steam gives a few days at a time */
        async need(day) {
            const until = Date.now() + 25000;
            while (lastDay() < day && (stash || loading) && Date.now() < until) {
                hostDays = Math.max(hostDays, dayCount() + 1);
                pump();
                await new Promise((res) => setTimeout(res, 200));
            }
            sort();
        },
        links(T) {
            const head = Array.from(document.querySelectorAll(".friend_activity_header .blotter_page_title > span a[href]"));
            const cfg = head.find((a) => /blotteredit|friendactivitysettings/.test(a.href)), mine = head.find((a) => a !== cfg);
            const ev = document.querySelector("#friendactivity_right_column .blotter_eventsblock_sublinks a[href]");
            return [[T.set, cfg], [T.mine, mine], [T.events, ev]].filter((x) => x[1]).map((x) => ({ label: x[0], href: x[1].href }));
        },
    };

    async function begin() {
        /* FeedWeb.js may come a little later than this file */
        for (let i = 0; i < 20 && !window.__sdFeedWeb; i++) await new Promise((r) => setTimeout(r, 50));
        if (window.__sdFeedWeb && await window.__sdFeedWeb) return;
        hosted = false;
        start();
    }
    function start() {
        root.classList.add("sd-act-js");
        const saved = lsGet();
        const pick = (o) => (o && typeof o.hide === "boolean" ? o.hide : true);
        root.classList.toggle("sd-act-nocomments", pick(saved.comments));
        root.classList.toggle("sd-act-noshots", pick(saved.shots));
        root.classList.toggle("sd-act-full", saved.full === true);
        root.classList.toggle("sd-act-norate", saved.norate === true);
        nickFirst = saved.nick === true;
        (Array.isArray(saved.off) ? saved.off : []).forEach((k) => { if (T.kinds.some(([id]) => id === k)) offKinds.add(k); });
        try {
            build();
            buildSide();
            tag(content);
        } catch (e) { ready(); throw e; }
        new MutationObserver((muts) => {
            let any = false;
            for (const m of muts) for (const n of m.addedNodes) if (n.nodeType === 1 && !(typeof n.className === "string" && /(^| )sd-act/.test(n.className))) { pendingRoots.push(n); any = true; }
            if (any) refresh();
        }).observe(content, { childList: true });
        document.addEventListener("sd-ds", redraw);
        pump();
        refresh();
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", begin, { once: true });
    else begin();
})();
