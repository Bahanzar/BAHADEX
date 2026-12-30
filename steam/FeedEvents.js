/* Sales & events, a tab of "Bundles & Events". */
(function () {
    "use strict";
    if (window.__sdFeedEvents) return;

    const STORE = "https://store.steampowered.com/";
    const CACHE = "sd-fevents-v1";
    const TTL = 3 * 3600e3, ORG_TTL = 7 * 86400e3, RETRY = 5 * 60e3, LIMIT = 15000;
    const SOON_DAYS = 14, BANNER_DAYS = 7, FRESH_MS = 86400e3;

    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
    const csReady = () => !window.sdCache || !window.sdCache.isReady || window.sdCache.isReady();
    function cGet() { try { return JSON.parse(CS().getItem(CACHE) || "null"); } catch (e) { return null; } }
    function cSet(v) { try { CS().setItem(CACHE, JSON.stringify(v)); } catch (e) {} }

    let A = null;
    const TR = () => !!(A && A.TR);
    const NUM = () => (A && A.NUM) || "en-US";
    const LANG = () => (TR() ? 21 : 0);
    const TX = {
        tr: {
            list: "Festivaller ve yayıncı indirimleri", nLive: (n) => n + " canlı", endSoon: "Bitişi yakın", newest: "Yeni başlayan", fresh: "Yeni", daily: "Günün fırsatı",
            none: "Şu an canlı bir etkinlik yok.", noMatch: "Aramana ya da seçtiğin türe uyan etkinlik yok.",
            failed: "Steam'e ulaşılamadı. Biraz sonra yeniden dene.", retry: "Yeniden dene",
            left: (s) => s + " kaldı", ongoing: "Devam ediyor", cal: "Steam takvimi", cancelled: "İptal", now: "Şu an",
            more: (n) => n + " tane daha göster", all: "Tümü", allDates: "Tüm tarihler", less: "Daha az göster",
            src: "Valve'ın Steamworks'te duyurduğu tarihler; saatler senin saatine göre.",
            hub: "Steam'deki tüm indirim etkinlikleri", updated: "Güncellendi", refresh: "Yenile",
            ty: { pub: "Yayıncı ve geliştirici", fr: "Seri indirimi", fest: "Festival ve vitrin", stream: "Canlı yayın" },
            tyShort: { pub: "Yayıncı", fr: "Seri", fest: "Festival", stream: "Yayın" },
            soon: "Yakında başlayacak",
            startsDay: (n) => (n <= 0 ? "bugün başlıyor" : n === 1 ? "yarın başlıyor" : n + " gün sonra başlıyor"),
            official: "Steam'in kendi etkinliği", until: (d, l) => "Bitiş: " + d + ". " + l + ".", from: (d, l) => "Başlangıç: " + d + ", " + l + ".", openStore: "Mağazada aç",
            subOn: (n) => n + " şu an canlı", sub: (n) => n + " etkinlik şu an canlı",
        },
        en: {
            list: "Festivals and publisher sales", nLive: (n) => n + " live", endSoon: "Ending soon", newest: "Newest", fresh: "New", daily: "Daily deal",
            none: "No events are live right now.", noMatch: "No events match your search or the kind picked.",
            failed: "Couldn't reach Steam. Try again in a bit.", retry: "Try again",
            left: (s) => s + " left", ongoing: "Ongoing", cal: "Steam calendar", cancelled: "Cancelled", now: "Now",
            more: (n) => "Show " + n + " more", all: "All kinds", allDates: "All dates", less: "Show less",
            src: "Dates Valve announced on Steamworks, in your time.",
            hub: "All sale events on Steam", updated: "Updated", refresh: "Refresh",
            ty: { pub: "Publishers & developers", fr: "Franchise sales", fest: "Festivals & showcases", stream: "Broadcasts" },
            tyShort: { pub: "Publisher", fr: "Franchise", fest: "Festival", stream: "Broadcast" },
            soon: "Starting soon",
            startsDay: (n) => (n <= 0 ? "starts today" : n === 1 ? "starts tomorrow" : "starts in " + n + " days"),
            official: "Steam's own event", until: (d, l) => "Until " + d + ". " + l + ".", from: (d, l) => "On " + d + ", " + l + ".", openStore: "Open in the store",
            subOn: (n) => "The " + n + " is on", sub: (n) => n + (n === 1 ? " event" : " events") + " live on Steam",
        },
    };
    const T = () => (TR() ? TX.tr : TX.en);

    const pt = (s) => { const p = s.split("-").map(Number); const pdt = Date.UTC(p[0], p[1] - 1, p[2]) >= Date.UTC(2027, 2, 14); return Date.UTC(p[0], p[1] - 1, p[2], pdt ? 17 : 18); };
    const VALVE = [
        ["2026-12-17", "2027-01-04", "Steam Kış İndirimi", "Steam Winter Sale", "big"],
        ["2027-01-14", "2027-01-18", "Masaüstü Yoldaşı Festivali", "Desktop Companion Fest"],
        ["2027-01-25", "2027-02-01", "Dükkân İşletme Festivali", "Shop Keeper Fest"],
        ["2027-02-04", "2027-02-08", "Koyun Festivali", "Sheep Fest"],
        ["2027-02-08", "2027-02-15", "Yerel Eşli Oyun Festivali", "Couch Co-Op Fest"],
        ["2027-02-22", "2027-03-01", "Steam Next Fest · Şubat", "Steam Next Fest · February", "off"],
        ["2027-03-08", "2027-03-15", "Ritim Festivali", "Rhythm Fest"],
        ["2027-03-18", "2027-03-25", "Steam Bahar İndirimi", "Steam Spring Sale", "big"],
        ["2027-03-29", "2027-04-05", "Dinozorlar ve Robotlar Festivali", "Dinos vs. Robots Fest"],
        ["2027-04-12", "2027-04-19", "Yarış Festivali", "Racing Fest"],
        ["2027-04-22", "2027-04-26", "Cadı Festivali", "Witch Fest"],
        ["2027-04-26", "2027-05-03", "Dövüş Festivali", "Fighting Fest"],
        ["2027-05-10", "2027-05-17", "Gerçek Zamanlı Strateji Festivali", "Real-Time Strategy Fest"],
        ["2027-05-31", "2027-06-03", "Dağcılık Festivali", "Mountaineering Fest"],
        ["2027-06-14", "2027-06-21", "Steam Next Fest · Haziran", "Steam Next Fest · June"],
        ["2027-06-24", "2027-07-08", "Steam Yaz İndirimi", "Steam Summer Sale", "big"],
    ].map((r) => ({ s: pt(r[0]), e: pt(r[1]), tr: r[2], en: r[3], big: r[4] === "big", off: r[4] === "off",
        url: /Next Fest/.test(r[3]) ? STORE + "sale/nextfest" : STORE }));
    const vName = (v) => (TR() ? v.tr : v.en);

    let data = null, loading = null, failAt = 0, err = false, early = false;
    function blank() { return { v: 1, lang: LANG(), at: 0, docs: [], cards: {}, org: {} }; }
    function ensure() {
        if (data && data.lang === LANG() && !(early && csReady())) return data;
        early = !csReady();
        const c = cGet();
        data = c && c.v === 1 && c.lang === LANG() ? c : blank();
        if (!data.cards) data.cards = {};
        if (!data.org) data.org = {};
        return data;
    }
    function timed(url) {
        const ac = new AbortController();
        const to = setTimeout(() => ac.abort(), LIMIT);
        return fetch(url, { credentials: "omit", signal: ac.signal }).then((r) => {
            clearTimeout(to);
            if (!r.ok) throw new Error("HTTP " + r.status);
            return r.json();
        }, (e) => { clearTimeout(to); throw e; });
    }
    async function pool(items, n, fn) {
        let i = 0;
        const w = async () => { while (i < items.length) { const x = items[i++]; try { await fn(x); } catch (e) {} } };
        await Promise.all(Array.from({ length: Math.min(n, items.length) }, w));
    }
    function plain(b) {
        if (!b) return "";
        const s = String(b).replace(/\[img[^\]]*\][^\[]*(\[\/img\])?/gi, " ").replace(/\[dynamiclink[^\]]*\]\s*\[\/dynamiclink\]/gi, " ")
            .replace(/\[(previewyoutube|video)[^\]]*\][\s\S]*?\[\/\1\]/gi, " ").replace(/\{STEAM_CLAN_IMAGE\}\S*/g, " ")
            .replace(/\[\/?(h[1-6]|p|list|olist|\*|tr|td|th|table|hr)\]/gi, " · ").replace(/\[[^\]]+\]/g, "").replace(/https?:\/\/\S+/g, "")
            .replace(/\s+/g, " ").replace(/(\s*·\s*)+/g, " · ").replace(/^[\s·]+|[\s·]+$/g, "");
        return s.length > 220 ? s.slice(0, 220).replace(/\s+\S*$/, "") + "…" : s;
    }
    function toCard(e, clan) {
        let jd = {};
        try { jd = JSON.parse(e.jsondata || "{}"); } catch (x) {}
        const loc = (a) => (Array.isArray(a) ? (a[LANG()] || a[0] || "") : "");
        let name = String(e.event_name || "").trim();
        const daily = /^daily deals?\s*:\s*/i.test(name);
        name = name.replace(/^daily deals?\s*:\s*/i, "").replace(/\s*[-–|]?\s*(is\s+)?live( now)?!?\s*$/i, "").replace(/\s*başladı!?\s*$/i, "").trim();
        const img = loc(jd.localized_capsule_image) || loc(jd.localized_title_image);
        const tags = ((e.announcement_body || {}).tags) || [];
        const type = e.event_type === 11 ? "stream" : tags.indexOf("curator") < 0 ? "fest" : /franchise/i.test(e.event_name || "") ? "fr" : "pub";
        const en = (e.rtime32_end_time || 0) * 1000;
        return {
            gid: String(e.gid), clan: String(clan), type: type, daily: daily,
            name: name || String(e.event_name || ""),
            sub: (loc(jd.localized_subtitle) || loc(jd.localized_summary) || plain((e.announcement_body || {}).body)).trim(),
            img: img ? "https://clan.fastly.steamstatic.com/images/" + clan + "/" + img : "",
            s: (e.rtime32_start_time || 0) * 1000,
            e: en && en - Date.now() < 60 * 86400e3 ? en : 0,
            url: jd.sale_vanity_id ? STORE + "sale/" + encodeURIComponent(jd.sale_vanity_id) : STORE + "news/group/" + clan + "/view/" + e.gid,
        };
    }
    function load(force) {
        const d = ensure();
        if (loading) return loading;
        const now = Date.now();
        if (!force && d.at && now - d.at < TTL) return Promise.resolve(false);
        if (!force && failAt && now - failAt < RETRY) return Promise.resolve(false);
        loading = (async () => {
            try {
                const t = Math.floor(Date.now() / 1000);
                const p = new URLSearchParams({ minTime: t - 45 * 86400, maxTime: 0, ascending: "true", maxResults: 250, populateEvents: 0,
                    collectionID: "sales", l: TR() ? "turkish" : "english", origin: location.origin });
                const j = await timed(STORE + "events/ajaxgetusereventcalendarrange/?" + p);
                if (!j || j.success !== 1 || !Array.isArray(j.documents)) throw new Error("calendar");
                const docs = j.documents.filter((x) => x && x.unique_id && x.start_time <= t + SOON_DAYS * 86400)
                    .map((x) => ({ gid: String(x.unique_id), clan: String(x.clanid), s: x.start_time * 1000 }));
                const cards = {};
                const ask = [];
                docs.forEach((x) => { if (d.cards[x.gid]) cards[x.gid] = d.cards[x.gid]; else ask.push(x); });
                await pool(ask, 6, async (x) => {
                    const q = new URLSearchParams({ clan_accountid: x.clan, gidevent: x.gid, count_before: 0, count_after: 1, only_summaries: "true",
                        lang_list: TR() ? "21_0" : "0", origin: location.origin });
                    const k = await timed(STORE + "events/ajaxgetadjacentpartnerevents/?" + q);
                    const e = k && Array.isArray(k.events) ? k.events.find((y) => String(y.gid) === x.gid) : null;
                    if (e) cards[x.gid] = toCard(e, x.clan);
                });
                const show = Object.keys(cards).map((g) => cards[g]).filter((c) => !c.e || c.e > Date.now());
                const clans = Array.from(new Set(show.map((c) => c.clan))).filter((c) => !d.org[c] || Date.now() - (d.org[c].at || 0) > ORG_TTL);
                const org = Object.assign({}, d.org);
                await pool(clans, 6, async (c) => {
                    const k = await timed(STORE + "curator/" + c + "/ajaxgetcreatorhomeinfo/?origin=" + encodeURIComponent(location.origin));
                    if (k && k.success === 1) org[c] = { name: String(k.name || ""), avatar: String(k.avatar_url_full_size || ""), at: Date.now() };
                });
                const keep = new Set(show.map((c) => c.clan));
                Object.keys(org).forEach((c) => { if (!keep.has(c)) delete org[c]; });
                data = { v: 1, lang: LANG(), at: Date.now(), docs: docs, cards: cards, org: org };
                cSet(data);
                err = false; failAt = 0;
            } catch (e) {
                err = true; failAt = Date.now();
            } finally {
                loading = null;
            }
            return true;
        })();
        return loading;
    }
    function cardsNow() {
        const d = ensure(), now = Date.now();
        return d.docs.map((x) => d.cards[x.gid]).filter((c) => c && (!c.e || c.e > now));
    }

    const ui = { sort: "end", type: "", calOpen: false, n: 12 };
    let lastMain = null;
    function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    const IC = {
        tag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
        ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    };
    function svg(name) { const s = el("span", "sd-fd-ic"); s.innerHTML = IC[name]; return s; }
    function open(u) { if (A && A.web) A.web(u); }
    const fmtDay = (ms) => new Date(ms).toLocaleDateString(NUM(), { day: "numeric", month: "short" });
    const fmtAt = (ms) => new Date(ms).toLocaleString(NUM(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    const dayDiff = (ms, now) => Math.round((new Date(ms).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / 86400e3);
    function leftTxt(ms) {
        const t = T(), m = Math.max(0, Math.round(ms / 60000));
        if (m < 60) return t.left(m + (TR() ? " dk" : " min"));
        const h = Math.floor(m / 60);
        if (h < 36) return t.left(h + (TR() ? " saat" : h === 1 ? " hour" : " hours"));
        return t.left(Math.round(h / 24) + (TR() ? " gün" : " days"));
    }
    function officialNow() {
        const now = Date.now();
        const live = VALVE.filter((v) => !v.off && v.s <= now && v.e > now);
        if (live.length) return live.find((v) => v.big) || live[0];
        return VALVE.find((v) => !v.off && v.s > now && v.s - now < BANNER_DAYS * 86400e3) || null;
    }
    function banner(v) {
        const t = T(), now = Date.now(), live = v.s <= now;
        const bn = el(live ? "button" : "div", "sd-fe-official");
        if (live) { bn.type = "button"; bn.title = v.url; bn.addEventListener("click", () => open(v.url)); }
        const at = (ms) => new Date(ms).toLocaleString(NUM(), { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
        const tx = el("span", "sd-fe-otx");
        tx.append(el("span", "sd-fe-ok", t.official), el("span", "sd-fe-on", vName(v)),
            el("span", "sd-fe-od", live ? t.until(at(v.e), leftTxt(v.e - now)) : t.from(at(v.s), t.startsDay(dayDiff(v.s, now)))));
        bn.append(tx);
        if (live) bn.append(el("span", "sd-fb-go", t.openStore));
        return bn;
    }
    function cardEl(c, now, d) {
        const t = T(), o = d.org[c.clan];
        const b = el("button", "sd-fe-card");
        b.type = "button";
        b.title = [o && o.name, c.sub, c.e ? fmtAt(c.s) + " – " + fmtAt(c.e) : fmtAt(c.s)].filter(Boolean).join("\n");
        b.addEventListener("click", () => open(c.url));
        const pic = el("span", "sd-fe-pic");
        const none = () => { pic.classList.add("is-none"); pic.append(svg("tag")); };
        if (c.img) {
            const im = el("img");
            im.loading = "lazy"; im.decoding = "async"; im.alt = "";
            im.onerror = () => { im.remove(); none(); };
            im.src = c.img;
            pic.append(im);
        } else none();
        const m = el("span", "sd-fe-meta");
        if (c.s <= now && now - c.s < FRESH_MS) m.append(el("span", "sd-fd-new", t.fresh), " · ");
        m.append((c.daily ? t.daily : t.tyShort[c.type]) + " · ");
        const last = c.s <= now && c.e && c.e - now < 86400e3;
        m.append(el("span", last ? "sd-fb-left is-hot" : "", c.s > now ? t.startsDay(dayDiff(c.s, now)) : c.e ? leftTxt(c.e - now) : t.ongoing));
        const tx = el("span", "sd-fe-tx");
        tx.append(el("span", "sd-fe-tt", c.name), m);
        b.append(pic, tx);
        return b;
    }
    function section(title, right, list, now, d) {
        const g = el("section", "sd-fd-group"), h = el("div", "sd-fd-gh"), box = el("div", "sd-fe-grid");
        h.append(el("h2", "", title));
        if (right) h.append(el("span", "sd-fd-gc", right));
        list.forEach((c) => box.append(cardEl(c, now, d)));
        g.append(h, box);
        return g;
    }
    function draw(main, api) {
        A = api;
        lastMain = main;
        const t = T(), d = ensure(), now = Date.now();
        const again = () => { if (lastMain && lastMain.isConnected && A && A.render) A.render(); };
        if (!csReady()) CS().ready.then(again);
        else load().then((did) => { if (did) again(); });
        main.textContent = "";
        const ofc = officialNow();
        if (ofc) main.append(banner(ofc));
        const q = String(api.q || "").trim().toLocaleLowerCase(NUM());
        const orgName = (c) => (d.org[c.clan] && d.org[c.clan].name) || "";
        let all = cardsNow();
        if (q) all = all.filter((c) => (c.name + " " + c.sub + " " + orgName(c)).toLocaleLowerCase(NUM()).indexOf(q) >= 0);
        const nType = {};
        all.forEach((c) => { nType[c.type] = (nType[c.type] || 0) + 1; });
        if (ui.type && !nType[ui.type] && !q) ui.type = "";
        const w = el("div", "sd-fd-popwrap"), pb = el("button", "sd-fd-pick");
        pb.type = "button";
        pb.setAttribute("aria-haspopup", "true");
        pb.append((ui.sort === "end" ? t.endSoon : t.newest) + (ui.type ? " · " + t.tyShort[ui.type] : ""), A.icon("chevd", "sd-fd-dn"));
        const row = (m, on, label, n, fn) => {
            const b = el("button", "sd-fd-dayrow" + (on ? " is-on" : ""), label);
            b.type = "button";
            b.setAttribute("role", "menuitemradio");
            b.setAttribute("aria-checked", on ? "true" : "false");
            if (n != null) b.append(el("small", "sd-fd-n", String(n)));
            b.addEventListener("click", () => { fn(); ui.n = 12; A.popShut(); A.render(); });
            m.append(b);
        };
        pb.addEventListener("click", () => A.pop("fe-sort", w, pb, (m) => {
            [["end", t.endSoon], ["new", t.newest]].forEach((x) => row(m, ui.sort === x[0], x[1], null, () => { ui.sort = x[0]; }));
            m.append(el("div", "sd-fd-mdiv"));
            row(m, !ui.type, t.all, all.length, () => { ui.type = ""; });
            ["pub", "fr", "fest", "stream"].forEach((id) => { if (nType[id]) row(m, ui.type === id, t.ty[id], nType[id], () => { ui.type = id; }); });
        }));
        w.append(pb);
        A.picks.append(w);

        const typed = ui.type ? all.filter((c) => c.type === ui.type) : all;
        const live = typed.filter((c) => c.s <= now).sort(ui.sort === "end" ? (a, b) => (a.e || 9e15) - (b.e || 9e15) : (a, b) => b.s - a.s);
        const soon = typed.filter((c) => c.s > now).sort((a, b) => a.s - b.s);
        if (!d.at && (loading || !err)) {
            const sk = el("div", "sd-fe-grid");
            for (let i = 0; i < 8; i++) sk.append(el("div", "sd-fe-skel"));
            main.append(sk);
            return;
        }
        if (!d.at) {
            const e = el("p", "sd-fd-msg", t.failed + " ");
            e.append(A.btn("sd-fd-link", t.retry, null, () => { load(true).then(again, again); again(); }));
            main.append(e);
            return;
        }
        if (!live.length) main.append(el("p", "sd-fd-msg", q || ui.type ? t.noMatch : t.none));
        else {
            const g = section(t.list, t.nLive(live.length), live.slice(0, ui.n), now, d);
            if (live.length > ui.n) g.append(A.btn("sd-fd-btn", t.more(live.length - ui.n), null, () => { ui.n = 9999; A.render(); }));
            main.append(g);
        }
        if (soon.length) main.append(section(t.soon, "", soon, now, d));
    }
    function side(box, api) {
        A = api;
        const t = T(), now = Date.now(), up = VALVE.filter((v) => v.e > now);
        box.textContent = "";
        const cb = el("section", "sd-fd-sbox"), h = el("div", "sd-fd-gh");
        h.append(el("h2", "", t.cal));
        cb.append(h);
        (ui.calOpen ? up : up.slice(0, 6)).forEach((v) => {
            const live = v.s <= now && !v.off;
            const r = el("div", "sd-fe-ev" + (v.big ? " is-big" : "") + (live ? " is-live" : "") + (v.off ? " is-off" : ""));
            r.append(el("span", "", vName(v)), el("em", "", v.off ? t.cancelled : live ? t.now : fmtDay(v.s)));
            r.title = vName(v) + " · " + fmtAt(v.s) + " – " + fmtAt(v.e);
            cb.append(r);
        });
        if (up.length > 6) cb.append(A.btn("sd-fd-link", ui.calOpen ? t.less : t.allDates, null, () => { ui.calOpen = !ui.calOpen; side(box, A); }));
        cb.append(el("p", "sd-fd-snote", t.src));
        const lk = el("section", "sd-fd-sbox");
        const hub = A.btn("sd-fd-srow", "", null, () => open(STORE + "news/collection/sales/"));
        hub.append(el("span", "sd-fd-srl", t.hub), svg("ext"));
        lk.append(hub);
        if (data && data.at) {
            const u = el("p", "sd-fd-snote", t.updated + " " + new Date(data.at).toLocaleTimeString(NUM(), { hour: "2-digit", minute: "2-digit" }) + " · ");
            u.append(A.btn("sd-fd-link", t.refresh, null, () => { const re = () => A.render(); load(true).then(re, re); }));
            lk.append(u);
        }
        box.append(cb, lk);
    }

    window.__sdFeedEvents = {
        draw: draw,
        side: side,
        sub() {
            const now = Date.now(), v = officialNow();
            if (v && v.big && v.s <= now) return T().subOn(vName(v).replace(/^Steam /, ""));
            return data && data.at ? T().sub(cardsNow().filter((c) => c.s <= now).length) : "";
        },
    };
})();
