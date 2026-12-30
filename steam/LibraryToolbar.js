/* Library toolbar: search, sort, filter, random game and view on one row. */
(function () {
    "use strict";
    if (window.__sdToolbar) return;
    window.__sdToolbar = true;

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
    const NUM = TR ? "tr-TR" : "en-US";
    const fmt = (n) => (n == null ? "–" : Number(n).toLocaleString(NUM));
    const T = TR ? {
        search: "Bu listede ara…", searchTip: "Ara (/)", sort: "Sıralama", asc: "Artan", desc: "Azalan",
        filter: "Filtre", filters: "Filtreler", reset: "Sıfırla", clear: "Temizle",
        state: "Yalnız bunlar", installed: "Yüklü", unplayed: "Oynanmamış", pad: "Kumanda",
        types: "Oyun türleri", seg: { "": "Göster", hide: "Gizle", only: "Yalnız" },
        k: { f2p: "Ücretsiz (F2P)", ea: "Erken Erişim", unplayed: "Yalnız hiç oynamadıklarım", demo: "Demolar", playtest: "Playtest'ler", nonsteam: "Steam dışı", hidden: "Gizli oyunlar" },
        out: (n) => n + ": gizli", alone: (n) => "Yalnız: " + n, hiddenChip: "Gizliler dahil",
        all: "Tümü", from: (v) => v + " ve üzeri", to: (v) => "En çok " + v, lowest: "En düşük puan", highest: "En yüksek puan",
        own: {
            2: ["Başarımlar", "Başarımı olmayan"], 4: ["Oynama süresi", "Hiç oynanmamış"], 5: ["Son oynama", "Hiç oynanmamış"],
            6: ["Çıkış tarihi", "Tarihi olmayan"], 7: ["Eklenme tarihi", "Tarihi olmayan"], 8: ["Diskteki boyut", "Boyutu bilinmeyen"],
            9: ["Metacritic puanı", "Puanı olmayan"], 10: ["Arkadaşlar", "Oynayan yok"], 11: ["Steam puanı", "Puanı olmayan"]
        },
        dice: "Rastgele oyun", pick: "Öneri", pickTip: "Sayfasını aç",
        view: "Görünüm", size: "Kart boyutu", sizes: ["Küçük", "Orta", "Büyük"], nothing: "Bu listede oyun yok",
        onCovers: "Kapakların üstünde",
        ribbons: "Yeni, Yakında", ribbonsTip: "Kapağın üst kenarında Steam'in şeridi: New to Library, Coming Soon, Pre-Load",
        early: "Erken Erişim", earlyTip: "Erken erişimdeki oyunların köşesindeki işaret",
        badges: "Tarih, süre, puan", badgesTip: "Kapağın alt kenarındaki etiket; sıralamaya göre değişir",
        homeTitle: "Kütüphane", addShelf: "Raf ekle",
        shelfUp: "Rafı yukarı taşı", shelfDown: "Rafı aşağı taşı",
        shelfDel: "Rafı kaldır", shelfDelConfirm: "Kaldır?",
        homeStats: (inst, total) => fmt(inst) + " yüklü · " + fmt(total) + " oyun",
        homeStatsTip: "Tüm Oyunlar'ı aç",
        dlStatus: "Mağaza durumu", dlAll: "Tümü",
        dlRemoved: "Mağazadan Kaldırıldı", dlNosale: "Satışa Kapalı", dlRegion: "Bölge Kilitli"
    } : {
        search: "Search this view…", searchTip: "Search (/)", sort: "Sort", asc: "Ascending", desc: "Descending",
        filter: "Filter", filters: "Filters", reset: "Reset", clear: "Clear",
        state: "Show only", installed: "Installed", unplayed: "Unplayed", pad: "Controller",
        types: "Game types", seg: { "": "Show", hide: "Hide", only: "Only" },
        k: { f2p: "Free to play", ea: "Early Access", unplayed: "Just the ones I never played", demo: "Demos", playtest: "Playtests", nonsteam: "Non-Steam", hidden: "Hidden games" },
        out: (n) => n + ": hidden", alone: (n) => "Only: " + n, hiddenChip: "Hidden included",
        all: "All", from: (v) => v + " and up", to: (v) => "Up to " + v, lowest: "Lowest score", highest: "Highest score",
        own: {
            2: ["Achievements", "Without achievements"], 4: ["Playtime", "Never played"], 5: ["Last played", "Never played"],
            6: ["Release date", "Without a date"], 7: ["Date added", "Without a date"], 8: ["Size on disk", "Size unknown"],
            9: ["Metacritic score", "Without a score"], 10: ["Friends", "No friends played"], 11: ["Steam score", "Without a score"]
        },
        dice: "Random game", pick: "Pick", pickTip: "Open its page",
        view: "View", size: "Cover size", sizes: ["Small", "Medium", "Large"], nothing: "No games in this list",
        onCovers: "On the covers",
        ribbons: "New, Coming Soon", ribbonsTip: "Steam's ribbon at the top of a cover: New to Library, Coming Soon, Pre-Load",
        early: "Early Access", earlyTip: "The mark in the corner of games in Early Access",
        badges: "Date, hours, score", badgesTip: "The tag at the bottom of a cover; it follows the sort order",
        homeTitle: "Library", addShelf: "Add shelf",
        shelfUp: "Move shelf up", shelfDown: "Move shelf down",
        shelfDel: "Remove shelf", shelfDelConfirm: "Remove?",
        homeStats: (inst, total) => fmt(inst) + " installed · " + fmt(total) + " games",
        homeStatsTip: "Open All Games",
        dlStatus: "Store status", dlAll: "All",
        dlRemoved: "Removed from Store", dlNosale: "Not for Sale", dlRegion: "Region Locked"
    };
    const ROUTE = /^\/library\/collection\/([^/]+)\/?$/;
    const HOME_ROUTE = /^\/library\/home\/?$/;
    const HOME = "._3Sb2o_mQ30IDRh0C72QUUu";
    const TITLE_ROW = "._2rqTSCLSSEycEiuCS_OkpX";
    const KIND_KEYS = ["f2p", "ea", "demo", "playtest", "nonsteam"];
    const STEAM = [
        { g: 1, o: 1, key: "installed", ico: "inst" },
        { g: 1, o: 4, key: "unplayed", ico: "new" },
        { g: 2, o: 1, key: "pad", ico: "pad" }
    ];

    const ICON = {
        search: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M15 15l5 5"/></svg>',
        funnel: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/></svg>',
        dice: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.5" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.5" fill="currentColor"/></svg>',
        grid: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
        chev: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M6 9l6 6 6-6"/></svg>',
        down: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M12 5v14m0 0l-5-5m5 5l5-5"/></svg>',
        up: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M12 19V5m0 0l-5 5m5-5l5 5"/></svg>',
        x: '<svg viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M7 7l10 10M17 7L7 17"/></svg>',
        check: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
        inst: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 4v10m-4.5-4.5L12 14l4.5-4.5M5 19h14"/></svg>',
        "new": '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>',
        pad: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M7.5 7h9a4.5 4.5 0 0 1 4.4 3.6l.9 4.6a2.6 2.6 0 0 1-4.5 2.2L15.6 16H8.4l-1.7 1.4a2.6 2.6 0 0 1-4.5-2.2l.9-4.6A4.5 4.5 0 0 1 7.5 7z"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M8 10.5v3M6.5 12h3"/><circle cx="15.5" cy="11" r="1" fill="currentColor"/><circle cx="17" cy="13" r="1" fill="currentColor"/></svg>',
        plus: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M12 5v14M5 12h14"/></svg>',
        trash: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d="M4.8 6.7h14.4M8.8 6.7l.8-2.2a1.4 1.4 0 0 1 1.3-.9h2.2a1.4 1.4 0 0 1 1.3.9l.8 2.2M6.5 6.7l.7 11.3a2.5 2.5 0 0 0 2.5 2.3h4.6a2.5 2.5 0 0 0 2.5-2.3l.7-11.3M10.3 10.7l.3 5.5M13.7 10.7l-.3 5.5"/></svg>'
    };

    function history() { try { return O.SteamUIStore.WindowStore.MainWindowInstance.m_history; } catch (e) { return null; } }
    function path() { const h = history(); return (h && h.location && h.location.pathname) || ""; }
    function onHome() { return HOME_ROUTE.test(path()); }
    function onCollection() { return ROUTE.test(path()); }
    function isDelisted() { const m = ROUTE.exec(path()); return !!(m && decodeURIComponent(m[1]).toLowerCase() === "sd-delisted"); }
    function onPage() { return onCollection() || onHome(); }
    function nativeAddShelf() {
        const home = document.querySelector(HOME);
        return home ? home.querySelector(".AddShowcaseRow .AddShowcase") : null;
    }
    function homeCounts() {
        try {
            const cs = O && O.collectionStore;
            if (!cs) return { installed: 0, total: 0 };
            const c = cs.__sdOrigGetCollection ? cs.__sdOrigGetCollection.call(cs, "type-games") : cs.GetCollection("type-games");
            const apps = (c && (c.visibleApps || c.allApps)) || [];
            let inst = 0;
            for (let i = 0; i < apps.length; i++) {
                if (apps[i] && apps[i].installed) inst++;
            }
            return { installed: inst, total: apps.length };
        } catch (e) { return { installed: 0, total: 0 }; }
    }
    function shelfList() {
        try { const ss = O && O.showcaseStore; return (ss && Array.isArray(ss.showcases)) ? ss.showcases : []; } catch (e) { return []; }
    }
    function showcaseIdOf(header) {
        for (let f = liveFiber(header), d = 0; f && d < 12; d++, f = f.return) {
            const p = f.memoizedProps;
            if (p && p.showcase && p.showcase.nShowcaseId != null) return p.showcase.nShowcaseId;
        }
        return null;
    }
    function moveShelf(id, delta) {
        try {
            const ss = O && O.showcaseStore;
            if (!ss || !Array.isArray(ss.showcases)) return;
            const list = ss.showcases.slice();
            const idx = list.findIndex((s) => s && s.nShowcaseId === id);
            const to = idx + delta;
            if (idx < 0 || to < 0 || to >= list.length) return;
            const tmp = list[idx];
            list[idx] = list[to];
            list[to] = tmp;
            for (let i = 0; i < list.length; i++) ss.SetOrder(list[i].nShowcaseId, list.length - i);
            setTimeout(() => paint(true), 80);
        } catch (e) {}
    }
    function deleteShelf(id) {
        try {
            const ss = O && O.showcaseStore;
            if (ss && typeof ss.DeleteShowcase === "function") ss.DeleteShowcase(id);
            setTimeout(() => paint(true), 100);
        } catch (e) {}
    }
    function makeShelfActs() {
        const box = el("div", "sd-sh-acts");
        box.addEventListener("pointerdown", (e) => e.stopPropagation());
        box.addEventListener("mousedown", (e) => e.stopPropagation());
        const up = button("sd-sh-btn sd-sh-up", ICON.up, T.shelfUp);
        const dn = button("sd-sh-btn sd-sh-dn", ICON.down, T.shelfDown);
        const del = button("sd-sh-btn sd-sh-del", ICON.trash + '<span class="sd-sh-dlbl"></span>', T.shelfDel);
        const dlbl = del.querySelector(".sd-sh-dlbl");
        let tmr = 0;
        const resetDel = () => {
            if (tmr) { clearTimeout(tmr); tmr = 0; }
            del.classList.remove("is-confirm");
            box.classList.remove("is-confirm");
            txt(dlbl, "");
        };
        up.addEventListener("click", (e) => {
            e.stopPropagation();
            resetDel();
            const id = Number(box.dataset.sdShelfId);
            if (!Number.isNaN(id)) moveShelf(id, -1);
        });
        dn.addEventListener("click", (e) => {
            e.stopPropagation();
            resetDel();
            const id = Number(box.dataset.sdShelfId);
            if (!Number.isNaN(id)) moveShelf(id, 1);
        });
        del.addEventListener("click", (e) => {
            e.stopPropagation();
            const id = Number(box.dataset.sdShelfId);
            if (Number.isNaN(id)) return;
            if (!del.classList.contains("is-confirm")) {
                del.classList.add("is-confirm");
                box.classList.add("is-confirm");
                txt(dlbl, T.shelfDelConfirm);
                if (tmr) clearTimeout(tmr);
                tmr = setTimeout(resetDel, 3500);
                return;
            }
            resetDel();
            deleteShelf(id);
        });
        box.append(up, dn, del);
        return box;
    }
    function syncShelfActions() {
        const home = document.querySelector(HOME);
        if (!home) return;
        const list = shelfList();
        const multi = list.length > 1;
        home.querySelectorAll(".ShowcaseHeader").forEach((hdr) => {
            const id = showcaseIdOf(hdr);
            if (id == null) return;
            let box = hdr.querySelector(":scope > .sd-sh-acts");
            if (!box) {
                box = makeShelfActs();
                const col = hdr.querySelector(":scope > .Collapser");
                if (col) col.before(box); else hdr.append(box);
            }
            box.dataset.sdShelfId = String(id);
            const idx = list.findIndex((s) => s && s.nShowcaseId === id);
            const up = box.querySelector(".sd-sh-up");
            const dn = box.querySelector(".sd-sh-dn");
            if (up) { up.hidden = !multi; up.disabled = idx <= 0; }
            if (dn) { dn.hidden = !multi; dn.disabled = idx < 0 || idx >= list.length - 1; }
        });
    }
    function dlEngine() { try { return (O && O.__sdDelisted) || null; } catch (e) { return null; } }
    const DL_OPTS = [
        { key: "all", label: () => T.dlAll },
        { key: "removed", label: () => T.dlRemoved, dot: "removed" },
        { key: "nosale", label: () => T.dlNosale, dot: "nosale" },
        { key: "region", label: () => T.dlRegion, dot: "region" }
    ];
    function fiberOf(el) {
        if (!el) return null;
        const k = Object.keys(el).find((x) => x.startsWith("__reactFiber"));
        return k ? el[k] : null;
    }
    const ccs = () => window.__sdCCSAPI || null;
    const sfl = () => window.__sdSortFilterAPI || null;
    const sdir = () => window.__sdSortDirAPI || null;
    function ui() { try { return O.uiStore || null; } catch (e) { return null; } }
    function flt() { const u = ui(); try { return (u && u.collectionsAppFilter) || null; } catch (e) { return null; } }
    function isOn(g, o) { const f = flt(); try { return !!f && f.BIsSelected(g, o); } catch (e) { return false; } }
    function pick(g, o, on) { const u = ui(); try { if (u) u.SelectCollectionsAppFilterOption(g, o, on); } catch (e) {} }
    function saveFilter() { const u = ui(); try { if (u && typeof u.SaveLocalState === "function") u.SaveLocalState(); } catch (e) {} }
    function searchText() { const f = flt(); try { return (f && f.searchText) || ""; } catch (e) { return ""; } }
    function setSearch(v) { const f = flt(); try { if (f) { f.SetSearchText(v); if (!v) saveFilter(); } } catch (e) {} }
    function steamSelected() {
        const f = flt();
        try { return f ? f.GetAllSelectedOptions().filter((x) => x && x.eGroup !== 0) : []; } catch (e) { return []; }
    }
    function cheapFilterSig(f) {
        if (!f) return "";
        try {
            const s = f.m_filterSpec;
            if (!s) return "";
            let out = String(s.strSearchText || "");
            const gs = s.filterGroups;
            if (Array.isArray(gs)) {
                for (let i = 0; i < gs.length; i++) {
                    const g = gs[i], o = g && g.rgOptions;
                    if (o && o.length) out += "|" + i + (g.bAcceptUnion ? "u:" : ":") + o.join(",");
                }
            }
            if (Array.isArray(s.setSuggestions) && s.setSuggestions.length) out += "|s:" + s.setSuggestions.length;
            return out;
        } catch (e) { return ""; }
    }
    function steamSort() {
        if (onHome()) return null;
        let dd = null;
        document.querySelectorAll(".CollectionOptions .SortingDropDown .DialogDropDown").forEach((x) => { if (!dd && !x.closest(HOME)) dd = x; });
        if (!dd) return null;
        let opts = null, set = null, cur = null;
        for (let f = liveFiber(dd), d = 0; f && d < 16; d++, f = f.return) {
            const p = f.memoizedProps;
            if (!p || typeof p !== "object") continue;
            if (!opts && Array.isArray(p.rgOptions)) { opts = p.rgOptions; cur = p.selectedOption; }
            if (typeof p.onChange === "function" && "sortBy" in p) { set = p.onChange; cur = p.sortBy; break; }
        }
        if (!opts || !set) return null;
        sortDd = dd;
        lastSortCur = Number(cur);
        return { opts: opts, set: set, cur: Number(cur) };
    }
    function holder(elm) {
        let e = elm;
        for (let d = 0; e && d < 6; d++) {
            const p = e.props;
            if (!p) return null;
            if (p.app && p.app.appid) return p.app;
            e = Array.isArray(p.children) ? p.children[0] : p.children;
        }
        return null;
    }
    function liveFiber(node) {
        const f = fiberOf(node);
        if (!f || !f.alternate) return f;
        const k = Object.keys(node).find((x) => x.startsWith("__reactProps"));
        return k && node[k] === f.alternate.memoizedProps ? f.alternate : f;
    }
    function gridLists() {
        const out = [];
        const inHome = onHome();
        document.querySelectorAll(".CSSGrid_Measure").forEach((m) => {
            const inside = !!m.closest(HOME);
            if (inHome ? !inside : inside) return;
            if (!inHome && m.parentElement && m.parentElement.hasAttribute("data-sd-sortf-empty")) return;
            for (let f = liveFiber(m), d = 0; f && d < 8; d++, f = f.return) {
                const p = f.memoizedProps;
                if (p && Array.isArray(p.childElements)) { out.push(p.childElements); return; }
            }
        });
        return out;
    }
    function shownCount() { let n = 0; gridLists().forEach((l) => { n += l.length; }); return n; }

    function el(tag, cls, html) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (html != null) e.innerHTML = html;
        return e;
    }
    function txt(e, t) { if (e.textContent !== t) e.textContent = t; }
    function button(cls, html, tip) {
        const b = el("button", cls, html);
        b.type = "button";
        if (tip) { b.title = tip; b.setAttribute("aria-label", tip); }
        b.addEventListener("pointerdown", (e) => e.stopPropagation());
        return b;
    }

    let openPop = null, openBtn = null, openOpener = null;
    function closePop(restore) {
        if (!openPop) return;
        const prev = openOpener || openBtn;
        openPop.hidden = true;
        if (openBtn) openBtn.setAttribute("aria-expanded", "false");
        openPop = openBtn = openOpener = null;
        if (restore) { try { if (prev && prev.isConnected && typeof prev.focus === "function") prev.focus(); } catch (e) {} }
    }
    function togglePop(btn, pop, fill) {
        if (openPop === pop) { closePop(); return; }
        closePop();
        fill();
        pop.hidden = false;
        btn.setAttribute("aria-expanded", "true");
        openPop = pop; openBtn = btn; openOpener = document.activeElement || btn;
    }
    document.addEventListener("pointerdown", (e) => {
        if (openPop && !openPop.contains(e.target) && !(openBtn && openBtn.contains(e.target))) closePop();
    }, true);

    let bar = null, line = null, sBox = null, sInput = null, sortBtn = null, sortPop = null,
        fBtn = null, fPop = null, dBtn = null, vBtn = null, vPop = null, addBtn = null, picked = null, typing = 0;

    function makeSearch() {
        sBox = el("div", "sd-tb-search");
        const ico = button("sd-tb-btn sd-tb-sbtn", ICON.search, T.searchTip);
        sInput = el("input");
        sInput.type = "text";
        sInput.spellcheck = false;
        sInput.placeholder = T.search;
        sInput.setAttribute("aria-label", T.search);
        const clr = button("sd-tb-sclr", ICON.x, T.clear);
        ico.addEventListener("click", (e) => { e.stopPropagation(); openSearch(); });
        clr.addEventListener("click", (e) => { e.stopPropagation(); sInput.value = ""; setSearch(""); paint(true); sInput.focus(); });
        sInput.addEventListener("input", () => {
            clearTimeout(typing);
            typing = setTimeout(() => { typing = 0; setSearch(sInput.value); paint(true); }, 160);
        });
        sInput.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Escape") {
                e.preventDefault();
                if (sInput.value) { sInput.value = ""; setSearch(""); paint(true); } else { sInput.blur(); sBox.classList.remove("is-open"); }
            }
        });
        ["keyup", "keypress"].forEach((ev) => sInput.addEventListener(ev, (e) => e.stopPropagation()));
        sInput.addEventListener("blur", () => { if (!sInput.value) sBox.classList.remove("is-open"); });
        sBox.append(ico, sInput, clr);
        return sBox;
    }
    function openSearch() { if (!sBox) return; sBox.classList.add("is-open"); setTimeout(() => sInput.focus(), 0); }

    function makeSort() {
        const wrap = el("div", "sd-tb-wrap");
        sortBtn = button("sd-tb-btn sd-tb-sort", '<span class="sd-tb-dir"></span><span class="sd-tb-lbl"></span><span class="sd-tb-chev">' + ICON.chev + "</span>");
        sortBtn.setAttribute("aria-haspopup", "true");
        sortBtn.setAttribute("aria-expanded", "false");
        sortPop = el("div", "sd-tb-pop sd-tb-sortpop");
        sortPop.hidden = true;
        sortPop.setAttribute("role", "menu");
        sortBtn.addEventListener("click", (e) => { e.stopPropagation(); togglePop(sortBtn, sortPop, fillSort); });
        wrap.append(sortBtn, sortPop);
        return wrap;
    }
    const ascByDefault = (sort) => sort === 1;
    function isAsc(sort) { const d = sdir(); const r = !!(d && d.reversed(sort)); return ascByDefault(sort) ? !r : r; }
    function fillSort() {
        const s = steamSort();
        sortPop.textContent = "";
        if (!s) return;
        const head = el("div", "sd-tb-head");
        head.append(el("span", "sd-tb-htitle"));
        head.firstChild.textContent = T.sort;
        const seg = el("div", "sd-tb-seg");
        const asc = isAsc(s.cur);
        [[true, ICON.up, T.asc], [false, ICON.down, T.desc]].forEach(([a, ico, label]) => {
            const b = button("sd-tb-segb" + (asc === a ? " is-on" : ""), ico + "<span></span>");
            b.lastChild.textContent = label;
            b.addEventListener("click", (e) => {
                e.stopPropagation();
                const d = sdir();
                if (!d || isAsc(s.cur) === a) return;
                d.set(s.cur, ascByDefault(s.cur) ? !a : a);
                fillSort();
                paint(true);
            });
            seg.append(b);
        });
        head.append(seg);
        sortPop.append(head);
        s.opts.forEach((o) => {
            const b = button("sd-tb-item" + (Number(o.data) === s.cur ? " is-cur" : ""), '<span class="sd-tb-iico"></span><span class="sd-tb-iname"></span><span class="sd-tb-icheck">' + ICON.check + "</span>");
            b.setAttribute("data-sd-sort", String(o.data));
            b.setAttribute("role", "menuitemradio");
            b.querySelector(".sd-tb-iname").textContent = o.label;
            b.addEventListener("click", (e) => {
                e.stopPropagation();
                closePop();
                const cur = steamSort();
                if (cur && Number(o.data) !== cur.cur) { try { cur.set(o.data); } catch (err) {} }
                setTimeout(() => paint(true), 120);
            });
            sortPop.append(b);
        });
    }

    function makeFilter() {
        const wrap = el("div", "sd-tb-wrap");
        fBtn = button("sd-tb-btn sd-tb-filter", ICON.funnel + '<span class="sd-tb-lbl"></span><b class="sd-tb-badge"></b>');
        fBtn.querySelector(".sd-tb-lbl").textContent = T.filter;
        fBtn.setAttribute("aria-haspopup", "true");
        fBtn.setAttribute("aria-expanded", "false");
        fPop = el("div", "sd-tb-pop sd-tb-fpop");
        fPop.hidden = true;
        fBtn.addEventListener("click", (e) => { e.stopPropagation(); togglePop(fBtn, fPop, fillFilter); });
        wrap.append(fBtn, fPop);
        return wrap;
    }
    function section(title, extra) {
        const s = el("div", "sd-tb-sec");
        const h = el("div", "sd-tb-stitle");
        h.append(el("span"));
        h.firstChild.textContent = title;
        if (extra) h.append(extra);
        s.append(h);
        return s;
    }
    function toggle(label, ico, on, fn) {
        const b = button("sd-tb-tog" + (on ? " is-on" : ""), (ico ? ICON[ico] : "") + "<span></span>");
        b.lastChild.textContent = label;
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.addEventListener("click", (e) => { e.stopPropagation(); fn(); again(); });
        return b;
    }
    function check(label, n, on, fn) {
        const b = button("sd-tb-check is-sub" + (on ? " is-on" : ""), '<span class="sd-tb-box">' + ICON.check + '</span><span class="sd-tb-cname"></span><span class="sd-tb-cn"></span>');
        b.querySelector(".sd-tb-cname").textContent = label;
        b.querySelector(".sd-tb-cn").textContent = n == null ? "" : fmt(n);
        b.setAttribute("aria-checked", on ? "true" : "false");
        b.setAttribute("role", "checkbox");
        b.addEventListener("click", (e) => { e.stopPropagation(); fn(); again(); });
        return b;
    }
    const again = () => setTimeout(() => { if (openPop === fPop) fillFilter(); paint(true); }, 60);
    /* One question on every line of the menu: show these games, hide them, or show nothing else. */
    function line3(label, n, value, usual, set) {
        const r = el("div", "sd-tb-line3");
        r.setAttribute("role", "group");
        r.setAttribute("aria-label", label);
        r.append(el("span", "sd-tb-cname"), el("span", "sd-tb-cn"));
        r.firstChild.textContent = label;
        r.lastChild.textContent = n == null ? "" : fmt(n);
        const seg = el("div", "sd-tb-seg sd-tb-seg-s");
        ["", "hide", "only"].forEach((v) => {
            const on = v === value, b = button("sd-tb-segb" + (on ? (v === usual ? " is-usual" : " is-on") : ""));
            b.textContent = T.seg[v];
            b.setAttribute("aria-pressed", on ? "true" : "false");
            b.addEventListener("click", (e) => { e.stopPropagation(); if (on) return; set(v); again(); });
            seg.append(b);
        });
        r.append(seg);
        return r;
    }
    const rangeText = (m, lo, hi) => (lo <= 0 && hi >= 100 ? T.all : hi >= 100 ? T.from(m.say(lo)) : lo <= 0 ? T.to(m.say(hi)) : m.say(lo) + "–" + m.say(hi));
    /* A score range with two ends. The list follows when an end is let go. */
    function scoreRange(m, val, set) {
        const at = { lo: m.lo, hi: m.hi }, box = el("div", "sd-tb-range"), fill = el("i"), ends = {};
        box.append(fill);
        const draw = () => {
            fill.style.left = at.lo + "%";
            fill.style.right = (100 - at.hi) + "%";
            ["lo", "hi"].forEach((k) => {
                ends[k].style.left = at[k] + "%";
                ends[k].setAttribute("aria-valuenow", String(at[k]));
                ends[k].setAttribute("aria-valuetext", m.say(at[k]));
            });
            txt(val, rangeText(m, at.lo, at.hi));
        };
        const move = (k, v) => {
            v = Math.max(0, Math.min(100, Math.round(v)));
            at[k] = k === "lo" ? Math.min(v, at.hi) : Math.max(v, at.lo);
            draw();
        };
        const done = () => { if (at.lo !== m.lo || at.hi !== m.hi) { m.lo = at.lo; m.hi = at.hi; set(at.lo, at.hi); } };
        ["lo", "hi"].forEach((k) => {
            const b = button("sd-tb-end", "");
            b.setAttribute("aria-label", k === "lo" ? T.lowest : T.highest);
            b.setAttribute("role", "slider");
            b.setAttribute("aria-valuemin", "0");
            b.setAttribute("aria-valuemax", "100");
            let tmr = 0;
            b.addEventListener("keydown", (e) => {
                const by = e.shiftKey ? 10 : 1, v = { ArrowLeft: at[k] - by, ArrowDown: at[k] - by, ArrowRight: at[k] + by, ArrowUp: at[k] + by, PageDown: at[k] - 10, PageUp: at[k] + 10, Home: 0, End: 100 }[e.key];
                if (v == null) return;
                e.preventDefault();
                e.stopPropagation();
                move(k, v);
                clearTimeout(tmr);
                tmr = setTimeout(done, 400);
            });
            ends[k] = b;
            box.append(b);
        });
        let drag = "";
        const valueAt = (x) => { const q = box.getBoundingClientRect(); return (x - q.left) / Math.max(1, q.width) * 100; };
        box.addEventListener("pointerdown", (e) => {
            if (e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            const v = valueAt(e.clientX), a = Math.abs(v - at.lo), b = Math.abs(v - at.hi);
            drag = a < b || (a === b && v < at.lo) ? "lo" : "hi";
            try { box.setPointerCapture(e.pointerId); } catch (x) {}
            ends[drag].focus({ preventScroll: true });
            move(drag, v);
        }, true);
        box.addEventListener("pointermove", (e) => { if (drag) move(drag, valueAt(e.clientX)); });
        ["pointerup", "pointercancel", "lostpointercapture"].forEach((t) => box.addEventListener(t, () => { if (drag) { drag = ""; done(); } }));
        draw();
        return box;
    }
    const UNPLAYED = [1, 4];
    const byPlay = (sort) => sort === 4 || sort === 5;
    const playedOnly = (sort) => { if (byPlay(sort) && isOn(UNPLAYED[0], UNPLAYED[1])) pick(UNPLAYED[0], UNPLAYED[1], false); };
    function fillFilter() {
        const was = fPop.contains(document.activeElement) ? [...fPop.querySelectorAll("button, input")].indexOf(document.activeElement) : -1;
        if (was >= 0) setTimeout(() => { const all = fPop.querySelectorAll("button, input"); if (all[was] && !fPop.hidden) all[was].focus({ preventScroll: true }); }, 0);
        fPop.textContent = "";
        const top = el("div", "sd-tb-ftop");
        top.append(el("span", "sd-tb-ftitle"));
        top.firstChild.textContent = T.filters;
        const rs = button("sd-tb-reset");
        rs.textContent = T.reset;
        rs.addEventListener("click", (e) => { e.stopPropagation(); clearAll(); fillFilter(); });
        top.append(rs);
        fPop.append(top);
        const en = isDelisted() ? dlEngine() : null;
        if (en) {
            let counts = null;
            try { counts = en.Counts(); } catch (e) { counts = null; }
            const sec = section(T.dlStatus);
            const pills = el("div", "sd-tb-pills");
            DL_OPTS.forEach((opt) => {
                const n = counts ? counts[opt.key] : null;
                const on = (en.filter || "all") === opt.key;
                const b = button("sd-tb-pill" + (on ? " is-on" : ""), (opt.dot ? '<i class="sd-tb-dldot is-' + opt.dot + '"></i>' : "") + "<span></span><b></b>");
                b.querySelector("span").textContent = opt.label();
                b.querySelector("b").textContent = n == null ? "–" : fmt(n);
                if (n === 0 && !on && opt.key !== "all") b.disabled = true;
                b.addEventListener("click", (e) => {
                    e.stopPropagation();
                    if (b.disabled) return;
                    try { en.SetFilter(opt.key); } catch (err) {}
                    setTimeout(() => { fillFilter(); paint(true); }, 60);
                });
                pills.append(b);
            });
            sec.append(pills);
            fPop.append(sec);
        }
        const S = onHome() ? null : sfl(), m = S ? S.mode() : null, sort = S ? S.sort() : -1, own = m && T.own[sort];
        const st = section(T.state);
        const g = el("div", "sd-tb-grid3");
        STEAM.forEach((c) => g.append(toggle(T[c.key], c.ico, isOn(c.g, c.o), () => {
            const on = !isOn(c.g, c.o);
            /* "Unplayed" and a time played cannot both be true. */
            if (on && c.key === "unplayed" && own && byPlay(sort)) { if (m.any) S.toggle(""); if (m.none === "hide") S.setNone("show"); }
            pick(c.g, c.o, on);
        })));
        st.append(g);
        fPop.append(st);
        if (own) {
            const val = el("b", "sd-tb-sval"), sec = section(own[0], m.kind === "range" ? val : null);
            if (m.kind === "range") sec.append(scoreRange(m, val, (lo, hi) => { S.setRange(lo, hi); again(); }));
            else {
                const pills = el("div", "sd-tb-pills");
                [{ key: "", label: T.all, on: !m.any }].concat(m.groups).forEach((gr) => {
                    const b = button("sd-tb-pill" + (gr.on ? " is-on" : ""), "<span></span><b></b>");
                    if (gr.key) { b.setAttribute("data-group", gr.key); b.lastChild.textContent = fmt(gr.n); } else b.lastChild.remove();
                    b.firstChild.textContent = gr.label;
                    b.setAttribute("aria-pressed", gr.on ? "true" : "false");
                    if (gr.tip) b.title = gr.tip;
                    if (gr.key && !gr.n && !gr.on) b.disabled = true;
                    b.addEventListener("click", (e) => { e.stopPropagation(); if (b.disabled) return; if (gr.key) playedOnly(sort); S.toggle(gr.key); again(); });
                    pills.append(b);
                });
                sec.append(pills);
            }
            sec.append(line3(own[1], m.noneCount, m.none === "show" ? "" : m.none, "", (v) => { if (v === "hide") playedOnly(sort); S.setNone(v || "show"); }));
            fPop.append(sec);
        }
        const C = ccs() && ccs().here() ? ccs() : null;
        if (C) {
            const kd = C.kinds(), n = C.kindCounts(), sec = section(T.types);
            KIND_KEYS.forEach((k) => {
                sec.append(line3(T.k[k], n[k], kd[k], "", (v) => C.setKind(k, v)));
                if (k === "f2p" && kd.f2p) sec.append(check(T.k.unplayed, n.unplayedF2p, kd.unplayed, () => C.setKind("unplayed", !C.kinds().unplayed)));
            });
            sec.append(line3(T.k.hidden, n.hidden, C.hidden(), "hide", (v) => C.setHidden(v)));
            fPop.append(sec);
        }
    }

    ["sd-friends-play", "sd-early"].forEach((n) => document.addEventListener(n, () => { if (openPop === fPop && fPop) fillFilter(); }));
    function makeView() {
        const wrap = el("div", "sd-tb-wrap");
        vBtn = button("sd-tb-btn sd-tb-icon", ICON.grid, T.view);
        vBtn.setAttribute("aria-haspopup", "true");
        vBtn.setAttribute("aria-expanded", "false");
        vPop = el("div", "sd-tb-pop sd-tb-vpop");
        vPop.hidden = true;
        vBtn.addEventListener("click", (e) => { e.stopPropagation(); togglePop(vBtn, vPop, fillView); });
        wrap.append(vBtn, vPop);
        return wrap;
    }
    function fillView() {
        vPop.textContent = "";
        const C = ccs();
        const h = el("div", "sd-tb-stitle");
        h.textContent = T.size;
        const seg = el("div", "sd-tb-seg sd-tb-seg-w");
        const cur = C ? C.size() : 0;
        T.sizes.forEach((label, i) => {
            const b = button("sd-tb-segb" + (cur === i + 1 ? " is-on" : ""));
            b.textContent = label;
            b.addEventListener("click", (e) => { e.stopPropagation(); if (C) C.setSize(i + 1); setTimeout(fillView, 80); });
            seg.append(b);
        });
        vPop.append(h, seg);
        const bs = el("div", "sd-tb-sec sd-tb-vsec"), bh = el("div", "sd-tb-stitle");
        bh.textContent = T.onCovers;
        bs.append(bh);
        /* In the order of the cover, from its top to its bottom; the small cover shows the place. */
        [[T.ribbons, T.ribbonsTip, RIBBONS, "M4.5 0h6v4.6h-6z"], [T.early, T.earlyTip, EARLY, "M2.6 2.8h4.4v4.4H2.6z"], [T.badges, T.badgesTip, BADGES, "M3.4 14.6h8.2v3.4H3.4z"]].forEach((x) => {
            const on = shown(x[2]);
            const b = button("sd-tb-check sd-tb-switch" + (on ? " is-on" : ""), '<svg class="sd-tb-where" viewBox="0 0 15 21" aria-hidden="true"><rect x=".75" y=".75" width="13.5" height="19.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="' + x[3] + '"/></svg><span class="sd-tb-cname"></span><span class="sd-tb-sw"></span>', x[1]);
            b.setAttribute("aria-label", x[0] + ". " + x[1]);
            b.querySelector(".sd-tb-cname").textContent = x[0];
            b.setAttribute("role", "switch");
            b.setAttribute("aria-checked", on ? "true" : "false");
            b.addEventListener("click", (e) => { e.stopPropagation(); setShown(x[2], !shown(x[2])); fillView(); });
            bs.append(b);
        });
        vPop.append(bs);
    }
    const BADGES = { key: "sd-card-badges", attr: "data-sd-badges" };
    const RIBBONS = { key: "sd-cover-ribbons", attr: "data-sd-ribbons" };
    const EARLY = { key: "sd-cover-early", attr: "data-sd-early" };
    function shown(x) { try { return localStorage.getItem(x.key) !== "off"; } catch (e) { return true; } }
    function applyShown(x) {
        const off = !shown(x), r = document.documentElement;
        if (off !== (r.getAttribute(x.attr) === "off")) { if (off) r.setAttribute(x.attr, "off"); else r.removeAttribute(x.attr); }
    }
    function setShown(x, on) {
        try { if (on) localStorage.removeItem(x.key); else localStorage.setItem(x.key, "off"); } catch (e) {}
        applyShown(x);
    }
    applyShown(BADGES);
    applyShown(RIBBONS);
    applyShown(EARLY);

    const filtersNow = (list) => (list || activeFilters()).map((x) => x.label).join("|");
    function makeDice() {
        dBtn = button("sd-tb-btn sd-tb-icon sd-tb-dice", ICON.dice, T.dice);
        dBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const games = [];
            gridLists().forEach((l) => l.forEach((x) => { const a = holder(x); if (a) games.push(a); }));
            dBtn.classList.remove("is-roll");
            void dBtn.offsetWidth;
            dBtn.classList.add("is-roll");
            if (!games.length) { picked = { appid: 0, name: T.nothing, at: path(), by: filtersNow() }; paint(true); return; }
            let a = games[Math.floor(Math.random() * games.length)];
            if (picked && games.length > 1 && a.appid === picked.appid) a = games[(games.indexOf(a) + 1) % games.length];
            picked = { appid: a.appid, name: a.display_name || String(a.appid), at: path(), by: filtersNow() };
            paint(true);
        });
        return dBtn;
    }

    function makeAddShelf() {
        addBtn = button("sd-tb-btn sd-tb-icon sd-tb-add", ICON.plus, T.addShelf);
        addBtn.hidden = true;
        addBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const target = nativeAddShelf();
            if (!target || target.classList.contains("Disabled")) return;
            try { target.click(); } catch (err) {}
            setTimeout(() => paint(true), 120);
        });
        return addBtn;
    }

    function makeBar() {
        const b = el("div", "sd-tb");
        b.setAttribute("role", "toolbar");
        b.append(makeSearch(), makeSort(), makeFilter(), makeDice(), makeView(), makeAddShelf());
        return b;
    }
    function makeLine() { const l = el("div", "sd-tb-line"); l.hidden = true; return l; }

    function activeFilters() {
        const out = [];
        const en = isDelisted() ? dlEngine() : null;
        if (en && en.filter && en.filter !== "all") {
            const opt = DL_OPTS.find((x) => x.key === en.filter);
            out.push({ label: opt ? opt.label() : en.filter, off: () => { try { en.SetFilter("all"); } catch (e) {} } });
        }
        const S = onHome() ? null : sfl(), C = ccs() && ccs().here() ? ccs() : null;
        steamSelected().forEach((x) => out.push({ label: x.name || String(x.option), off: () => pick(x.eGroup, x.option, false) }));
        const q = searchText();
        if (q) out.push({ label: "“" + q + "”", off: () => { setSearch(""); if (sInput) sInput.value = ""; } });
        const m = S ? S.mode() : null, own = m && T.own[S.sort()];
        if (own) {
            if (m.kind === "groups" && m.any) out.push({ label: own[0] + ": " + m.groups.filter((x) => x.on).map((x) => x.label).join(", "), off: () => S.toggle("") });
            if (m.kind === "range" && (m.lo > 0 || m.hi < 100)) out.push({ label: own[0] + ": " + rangeText(m, m.lo, m.hi), off: () => S.setRange(0, 100) });
            if (m.noneSet) out.push({ label: (m.none === "only" ? T.alone : T.out)(own[1]), off: () => S.setNone("show") });
        }
        if (C) {
            const kd = C.kinds(), hid = C.hidden();
            KIND_KEYS.filter((k) => kd[k]).forEach((k) => {
                const name = k === "f2p" && kd.unplayed ? T.k.f2p + " · " + T.unplayed.toLocaleLowerCase(NUM) : T.k[k];
                out.push({ label: (kd[k] === "only" ? T.alone : T.out)(name), off: () => C.setKind(k, "") });
            });
            if (hid !== "hide") out.push({ label: hid === "only" ? T.alone(T.k.hidden) : T.hiddenChip, off: () => C.setHidden("hide"), soft: hid === "" });
        }
        return out;
    }
    function clearAll() {
        const S = onHome() ? null : sfl(), C = ccs();
        const en = isDelisted() ? dlEngine() : null;
        if (en && en.filter !== "all") { try { en.SetFilter("all"); } catch (e) {} }
        setSearch("");
        if (sInput) sInput.value = "";
        steamSelected().forEach((x) => pick(x.eGroup, x.option, false));
        saveFilter();
        if (S) S.reset();
        if (C && C.here()) { KIND_KEYS.forEach((k) => C.setKind(k, "")); C.setKind("unplayed", false); C.setHidden("hide"); }
        picked = null;
        setTimeout(() => paint(true), 60);
    }
    function fillLine(list) {
        line.textContent = "";
        const chips = el("div", "sd-tb-chips");
        list.forEach((f) => {
            const c = button("sd-tb-chip" + (f.soft ? " is-soft" : ""), "<span></span>" + ICON.x);
            c.firstChild.textContent = f.label;
            c.addEventListener("click", (e) => { e.stopPropagation(); f.off(); setTimeout(() => paint(true), 60); });
            chips.append(c);
        });
        if (list.length) {
            const cl = button("sd-tb-clear");
            cl.textContent = T.clear;
            cl.addEventListener("click", (e) => { e.stopPropagation(); clearAll(); });
            chips.append(cl);
        }
        line.append(chips);
        if (pickHere()) {
            const p = button("sd-tb-pick", ICON.dice + "<span></span>", picked.appid ? T.pickTip : "");
            p.lastChild.textContent = picked.appid ? T.pick + ": " + picked.name : picked.name;
            if (!picked.appid) p.disabled = true;
            p.addEventListener("click", (e) => {
                e.stopPropagation();
                const h = history();
                if (h && picked && picked.appid) { try { h.push("/library/app/" + picked.appid); } catch (err) {} }
            });
            line.append(p);
        }
    }

    let lastSig = "";
    function paint(force) {
        if (!bar) return;
        if (force) { dirty = true; lastIdleSig = ""; }
        const C = ccs();
        const inHome = onHome();
        const s = steamSort();
        const list = activeFilters();
        /* A game picked for other filters may not be in the list any more. */
        if (picked && picked.by !== filtersNow(list)) picked = null;
        const shown = shownCount();
        const total = C ? C.total() : 0;
        const natAdd = inHome ? nativeAddShelf() : null;
        const canAdd = !!(natAdd && !natAdd.classList.contains("Disabled"));
        const hc = inHome ? homeCounts() : null;
        const shSig = inHome ? shelfList().map((x) => x.nShowcaseId).join(",") : "";
        const sig = [s ? s.cur : -1, s && sdir() ? sdir().reversed(s.cur) : 0, list.map((x) => x.label).join("|"), shown, total, pickHere() ? picked.appid : "", searchText(), inHome ? (canAdd ? "1" : "0") + ":" + (hc ? hc.installed + "/" + hc.total : "") + ":" + shSig : ""].join("§");
        if (!force && sig === lastSig) return;
        lastSig = sig;
        if (s) {
            const o = s.opts.find((x) => Number(x.data) === s.cur);
            txt(sortBtn.querySelector(".sd-tb-lbl"), o ? o.label : "");
            const asc = isAsc(s.cur);
            const dir = sortBtn.querySelector(".sd-tb-dir");
            if (dir.getAttribute("data-a") !== String(asc)) { dir.innerHTML = asc ? ICON.up : ICON.down; dir.setAttribute("data-a", String(asc)); }
            sortBtn.setAttribute("data-sd-sort", String(s.cur));
            sortBtn.hidden = false;
        } else sortBtn.hidden = true;
        const n = list.filter((x) => !x.soft).length;
        txt(fBtn.querySelector(".sd-tb-badge"), n ? String(n) : "");
        fBtn.classList.toggle("is-on", n > 0);
        const q = searchText();
        if (document.activeElement !== sInput && !typing && sInput.value !== q) sInput.value = q;
        sBox.classList.toggle("has-text", !!sInput.value);
        if (sInput.value) sBox.classList.add("is-open");
        const any = list.length > 0 || !!pickHere();
        if (any) fillLine(list);
        if (line.hidden === any) line.hidden = !any;
        const lp = line.parentElement;
        if (lp && lp.hasAttribute("data-sd-has-line") !== any) {
            if (any) lp.setAttribute("data-sd-has-line", "");
            else lp.removeAttribute("data-sd-has-line");
        }
        if (addBtn) {
            addBtn.hidden = !inHome;
            if (inHome) addBtn.disabled = !canAdd;
        }
        if (homeStatsBtn && inHome) {
            if (hc && hc.total > 0) {
                txt(homeStatsBtn, T.homeStats(hc.installed, hc.total));
                homeStatsBtn.hidden = false;
            } else {
                homeStatsBtn.hidden = true;
            }
        }
        if (inHome) syncShelfActions();
        if (!inHome) countTo(shown, total, list.some((x) => !x.soft) || shown !== total);
    }
    function countTo(shown, total, filtered) {
        const row = document.querySelector(TITLE_ROW);
        if (!row) return;
        const cnt = row.querySelector(".SectionCount, ._3Xgxj6vaGiKSEal2iaSrYl");
        if (!cnt) return;
        cntEl = cnt;
        const want = !total ? "" : filtered ? fmt(shown) + " / " + fmt(total) : fmt(total);
        if (!want) { if (cnt.hasAttribute("data-sd-cnt")) cnt.removeAttribute("data-sd-cnt"); return; }
        if (cnt.getAttribute("data-sd-cnt") !== want) cnt.setAttribute("data-sd-cnt", want);
    }

    let sortDd = null, gridEl = null, cntEl = null, lastSortCur = -1, lastIdleSig = "", dirty = false;
    function colLenSig(p) {
        try {
            const m = ROUTE.exec(p);
            if (!m) return "";
            let id = m[1];
            try { id = decodeURIComponent(id); } catch (e) {}
            const low = id.toLowerCase();
            const cid = (low === "type-games" || low === "all-games" || low === "all") ? "type-games" : id;
            const cs = O && O.collectionStore;
            if (!cs) return "";
            const c = cs.__sdOrigGetCollection ? cs.__sdOrigGetCollection.call(cs, cid) : cs.GetCollection(cid);
            return c ? (c.visibleApps ? c.visibleApps.length : 0) + ":" + (c.allApps ? c.allApps.length : 0) : "";
        } catch (e) { return ""; }
    }
    function idleSig(p) {
        const C = ccs(), S = sfl(), D = sdir();
        const kd = C ? C.kinds() : null;
        const kSig = kd ? KIND_KEYS.map((k) => kd[k]).join() + (kd.unplayed ? "u" : "") : "";
        const sCur = S ? S.sort() : lastSortCur;
        const sortText = sortDd && sortDd.isConnected ? sortDd.textContent : "";
        const cntText = cntEl && cntEl.isConnected ? cntEl.textContent : "";
        const en = isDelisted() ? dlEngine() : null;
        const pk = pickHere();
        const inHome = HOME_ROUTE.test(p);
        const na = inHome ? nativeAddShelf() : null;
        const shSig = inHome ? shelfList().map((x) => x.nShowcaseId).join(",") : "";
        const shMissing = inHome ? Array.prototype.some.call(document.querySelectorAll(HOME + " .ShowcaseHeader"), (el) => !el.querySelector(":scope > .sd-sh-acts")) : false;
        const shDrawn = inHome ? document.querySelectorAll(HOME + " > div > .QzNIceCdOwI- > .ShowcaseOuter").length : 0;
        return [
            p,
            cheapFilterSig(flt()),
            en ? en.filter : "",
            sCur,
            D ? (D.reversed(sCur) ? 1 : 0) : 0,
            sortText,
            cntText,
            inHome ? (na && !na.classList.contains("Disabled") ? "a1:" : "a0:") + colLenSig("/library/collection/type-games") + ":" + shSig + (shMissing ? "!" : "") + ":" + shDrawn : colLenSig(p),
            C ? C.hidden() : 0,
            kSig,
            C ? C.size() : 0,
            pk ? pk.appid : ""
        ].join("§");
    }
    function pickHere() { return picked && picked.at === path() ? picked : null; }
    function dropSearch() { if (searchText()) setSearch(""); if (sInput && sInput.value) sInput.value = ""; }
    let homeRow = null, homeStatsBtn = null, homeScroller = null;
    let soloHdr = null, soloHome = null, soloWrap = null, stuckEl = null;
    function soloHeader(home) {
        const host = home && home.firstElementChild;
        if (!host) return null;
        const shelves = host.querySelectorAll(":scope > .QzNIceCdOwI- > .ShowcaseOuter");
        return shelves.length === 1 ? shelves[0].querySelector(".ShowcaseHeader") : null;
    }
    function dropSolo() {
        if (soloHdr) { soloHdr.removeAttribute("data-sd-tb"); soloHdr.removeAttribute("data-sd-stuck"); soloHdr.removeAttribute("data-sd-has-line"); soloHdr = null; }
        if (soloWrap) { soloWrap.removeAttribute("data-sd-solo-wrap"); soloWrap = null; }
        if (soloHome) { soloHome.removeAttribute("data-sd-solo"); soloHome = null; }
    }
    const skyRows = new WeakSet();
    function scrollerOf(n) {
        for (let e = n; e && e !== document.body; e = e.parentElement) {
            const ov = getComputedStyle(e).overflowY;
            if (ov === "auto" || ov === "scroll") return e;
        }
        return null;
    }
    function barSky(row) {
        if (!row || skyRows.has(row)) return;
        const sc = scrollerOf(row);
        if (!sc) return;
        skyRows.add(row);
        let far = false, x0 = null, y0 = null;
        const measure = () => {
            if (!row.isConnected) { sc.removeEventListener("scroll", moved); ro.disconnect(); skyRows.delete(row); return; }
            far = sc.scrollTop > 24;
            let x = 0, y = -sc.scrollTop;
            for (let e = row; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
            if (x !== x0) row.style.setProperty("--sd-tb-x", (x0 = x) + "px");
            if (y !== y0) row.style.setProperty("--sd-tb-y", (y0 = y) + "px");
        };
        const moved = () => { if (!far || sc.scrollTop <= 24) measure(); };
        const ro = new ResizeObserver(measure);
        sc.addEventListener("scroll", moved, { passive: true });
        ro.observe(row);
    }
    function syncHomeStuck() {
        if (!stuckEl || !stuckEl.isConnected || !homeScroller) return;
        const on = homeScroller.scrollTop > 4;
        if (stuckEl.hasAttribute("data-sd-stuck") !== on) {
            if (on) stuckEl.setAttribute("data-sd-stuck", "");
            else stuckEl.removeAttribute("data-sd-stuck");
        }
    }
    function bindHomeScroll(home) {
        let sc = home;
        while (sc && sc !== document.body) {
            const ov = getComputedStyle(sc).overflowY;
            if (ov === "auto" || ov === "scroll") break;
            sc = sc.parentElement;
        }
        if (!sc || sc === document.body) sc = null;
        if (homeScroller === sc) { syncHomeStuck(); return; }
        if (homeScroller) homeScroller.removeEventListener("scroll", syncHomeStuck);
        homeScroller = sc;
        if (homeScroller) homeScroller.addEventListener("scroll", syncHomeStuck, { passive: true });
        syncHomeStuck();
    }
    function removeHomeRow() {
        if (homeScroller) { homeScroller.removeEventListener("scroll", syncHomeStuck); homeScroller = null; }
        if (homeRow) { homeRow.remove(); homeRow = null; }
        homeStatsBtn = null;
        dropSolo();
        stuckEl = null;
    }
    function place() {
        if (!onPage()) {
            dropSearch();
            removeHomeRow();
            if (bar) {
                closePop();
                bar.remove(); line.remove();
                bar = line = addBtn = null;
                lastSig = "";
                document.querySelectorAll("[data-sd-tb]").forEach((x) => x.removeAttribute("data-sd-tb"));
                document.querySelectorAll("[data-sd-has-line]").forEach((x) => x.removeAttribute("data-sd-has-line"));
                document.querySelectorAll("[data-sd-solo]").forEach((x) => x.removeAttribute("data-sd-solo"));
                document.querySelectorAll("[data-sd-solo-wrap]").forEach((x) => x.removeAttribute("data-sd-solo-wrap"));
            }
            sortDd = gridEl = cntEl = null;
            lastIdleSig = "";
            dirty = false;
            return;
        }
        if (onHome()) {
            const home = document.querySelector(HOME);
            const host = home && home.firstElementChild;
            if (!host) return;
            if (!bar) { bar = makeBar(); line = makeLine(); }
            const solo = soloHeader(home);
            if (solo) {
                if (homeRow) { homeRow.remove(); homeRow = null; homeStatsBtn = null; }
                if (soloHdr !== solo) { dropSolo(); soloHdr = solo; }
                if (soloHome !== home) {
                    if (soloHome) soloHome.removeAttribute("data-sd-solo");
                    soloHome = home;
                }
                if (!home.hasAttribute("data-sd-solo")) home.setAttribute("data-sd-solo", "");
                const wrap = solo.parentElement;
                if (soloWrap !== wrap) {
                    if (soloWrap) soloWrap.removeAttribute("data-sd-solo-wrap");
                    soloWrap = wrap || null;
                }
                if (soloWrap && !soloWrap.hasAttribute("data-sd-solo-wrap")) soloWrap.setAttribute("data-sd-solo-wrap", "");
                if (!solo.hasAttribute("data-sd-tb")) solo.setAttribute("data-sd-tb", "");
                if (bar.parentElement !== solo || line.parentElement !== solo) {
                    const rule = solo.querySelector(":scope > .Rule");
                    if (rule) rule.after(bar, line); else solo.append(bar, line);
                }
                if (solo.hasAttribute("data-sd-has-line") !== !line.hidden) {
                    if (!line.hidden) solo.setAttribute("data-sd-has-line", "");
                    else solo.removeAttribute("data-sd-has-line");
                }
                if (stuckEl !== solo) { if (stuckEl) stuckEl.removeAttribute("data-sd-stuck"); stuckEl = solo; }
                sortDd = gridEl = cntEl = null;
                bindHomeScroll(home);
                barSky(solo);
                paint(false);
                lastIdleSig = idleSig(path());
                return;
            }
            dropSolo();
            if (home.hasAttribute("data-sd-solo")) home.removeAttribute("data-sd-solo");
            if (!homeRow) {
                homeRow = el("div", "sd-tb-homerow");
                homeRow.setAttribute("data-sd-tb", "");
                const nm = el("span", "sd-tb-homename");
                nm.textContent = T.homeTitle;
                homeStatsBtn = button("sd-tb-homestats", "", T.homeStatsTip);
                homeStatsBtn.hidden = true;
                homeStatsBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    const h = history();
                    if (h) { try { h.push("/library/collection/type-games"); } catch (err) {} }
                });
                homeRow.append(nm, homeStatsBtn, el("span", "sd-tb-homerule"));
                lastSig = "";
            }
            if (homeRow.parentElement !== host || host.firstElementChild !== homeRow) host.prepend(homeRow);
            if (bar.parentElement !== homeRow || line.parentElement !== homeRow) homeRow.append(bar, line);
            stuckEl = homeRow;
            sortDd = gridEl = cntEl = null;
            bindHomeScroll(home);
            barSky(homeRow);
            paint(false);
            lastIdleSig = idleSig(path());
            return;
        }
        removeHomeRow();
        const row = document.querySelector(TITLE_ROW);
        if (!row) return;
        if (!bar) { bar = makeBar(); line = makeLine(); }
        const anchor = row.querySelector(":scope > .sd-refresh");
        if (anchor) {
            if (bar.parentElement !== row || bar.nextElementSibling !== line || line.nextElementSibling !== anchor) { anchor.before(bar); bar.after(line); }
        } else if (bar.parentElement !== row || line.parentElement !== row) {
            row.append(bar, line);
        }
        if (!row.hasAttribute("data-sd-tb")) row.setAttribute("data-sd-tb", "");
        barSky(row);
        if (row.hasAttribute("data-sd-has-line") !== !line.hidden) {
            if (!line.hidden) row.setAttribute("data-sd-has-line", "");
            else row.removeAttribute("data-sd-has-line");
        }
        const grid = row.parentElement && row.parentElement.querySelector(":scope > .GridWithControls");
        if (grid) {
            gridEl = grid;
            if (!grid.hasAttribute("data-sd-tb")) grid.setAttribute("data-sd-tb", "");
            calmGrid(grid);
        }
        paint(false);
        lastIdleSig = idleSig(path());
    }
    const calmed = new Set();
    let calmObs = null, calmGridEl = null;
    function headerInst(h) {
        const k = Object.keys(h).find((x) => x.startsWith("__reactFiber"));
        let f = k ? h[k] : null;
        for (let i = 0; i < 6 && f; i++, f = f.return) {
            const s = f.stateNode;
            if (s && typeof s.stopScrollListening === "function" && typeof s.setHeaderElement === "function") return s;
        }
        return null;
    }
    function calmIn(n) {
        if (!calmGridEl || !calmGridEl.hasAttribute("data-sd-tb")) return;
        const hs = n.matches && n.matches(".AppGridSectionHeader") ? [n] : n.querySelectorAll(".AppGridSectionHeader");
        for (let i = 0; i < hs.length; i++) {
            const inst = headerInst(hs[i]);
            if (!inst || calmed.has(inst) || !inst.m_elemScrollableAncestor) continue;
            try { inst.stopScrollListening(); calmed.add(inst); } catch (e) {}
        }
    }
    function uncalm() {
        calmed.forEach((inst) => {
            try {
                if (inst.m_elemHeader && inst.m_elemHeader.isConnected && !inst.m_elemScrollableAncestor) inst.setHeaderElement(inst.m_elemHeader);
            } catch (e) {}
        });
        calmed.clear();
    }
    function calmGrid(grid) {
        if (calmGridEl === grid) return;
        if (calmObs) { calmObs.disconnect(); calmObs = null; }
        calmed.clear();
        calmGridEl = grid;
        calmIn(grid);
        calmObs = new MutationObserver((ms) => {
            if (!grid.isConnected) { calmObs.disconnect(); calmObs = null; calmGridEl = null; calmed.clear(); return; }
            if (!grid.hasAttribute("data-sd-tb")) { if (calmed.size) uncalm(); return; }
            for (const m of ms) {
                if (m.type === "attributes") { if (m.target === grid) calmIn(grid); continue; }
                for (const n of m.addedNodes) if (n.nodeType === 1) calmIn(n);
            }
            if (calmed.size > 300) calmed.forEach((i) => { if (!i.m_elemHeader || !i.m_elemHeader.isConnected) calmed.delete(i); });
        });
        calmObs.observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-sd-tb"] });
    }
    let queued = 0, unlisten = null, mountObs = null, mountTmr = 0;
    function stopWatchMount() {
        if (mountObs) { try { mountObs.disconnect(); } catch (e) {} mountObs = null; }
        if (mountTmr) { clearTimeout(mountTmr); mountTmr = 0; }
    }
    function isMountedNow() {
        if (onHome()) return !!(bar && bar.isConnected && ((homeRow && homeRow.isConnected && bar.parentElement === homeRow) || (soloHdr && soloHdr.isConnected && bar.parentElement === soloHdr)));
        if (onCollection()) return !!(bar && bar.isConnected && bar.parentElement && bar.parentElement.hasAttribute("data-sd-tb"));
        return true;
    }
    function watchMount() {
        stopWatchMount();
        try { place(); } catch (e) {}
        if (!onPage() || isMountedNow()) return;
        mountObs = new MutationObserver(() => {
            if (!onPage()) { stopWatchMount(); return; }
            const ready = onHome()
                ? !!(document.querySelector(HOME) && document.querySelector(HOME).firstElementChild)
                : !!document.querySelector(TITLE_ROW);
            if (!ready) return;
            stopWatchMount();
            try { place(); } catch (e) {}
        });
        mountObs.observe(document.body || document.documentElement, { childList: true, subtree: true });
        mountTmr = setTimeout(stopWatchMount, 3000);
    }
    function queue() {
        if (queued) return;
        queued = setTimeout(() => { queued = 0; try { place(); } catch (e) {} }, 80);
    }
    (function listen() {
        const h = history();
        if (!h || typeof h.listen !== "function") { setTimeout(listen, 1000); return; }
        unlisten = h.listen(() => { closePop(); lastSig = ""; lastIdleSig = ""; dirty = true; watchMount(); setTimeout(queue, 400); });
    })();
    function onKey(e) {
        if (e.key === "Escape" && openPop) { closePop(true); return; }
        if (e.key !== "/" || !bar || e.ctrlKey || e.altKey || e.metaKey) return;
        const t = e.target;
        if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
        e.preventDefault();
        e.stopPropagation();
        openSearch();
    }
    document.addEventListener("keydown", onKey, true);
    window.addEventListener("unload", () => {
        stopWatchMount();
        if (unlisten) { try { unlisten(); } catch (e) {} unlisten = null; }
        document.removeEventListener("keydown", onKey, true);
    });
    setInterval(() => {
        if (document.hidden) return;
        const on = onPage();
        if (!on) { if (bar) queue(); return; }
        if (dirty) { dirty = false; queue(); return; }
        const mounted = !!(
            bar && bar.isConnected &&
            line && line.isConnected &&
            bar.parentElement && bar.parentElement.hasAttribute("data-sd-tb") &&
            (!gridEl || (gridEl.isConnected && gridEl.hasAttribute("data-sd-tb"))) &&
            (!sortDd || sortDd.isConnected) &&
            (!cntEl || cntEl.isConnected)
        );
        if (mounted) {
            const sig = idleSig(path());
            if (sig === lastIdleSig) return;
            dirty = true;
        }
        queue();
    }, 1000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { lastIdleSig = ""; queue(); } });
    queue();
})();
