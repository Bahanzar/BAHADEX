/* Game page, activity: the game's own news posts. */
(function () {
    if (window.__sdActivityNews) return;
    window.__sdActivityNews = true;
    const COL = "._1sZgBDTw5NH-yuVDZK1SUU";
    const FEED = "._3yTl3RiWfo-Itg-xp967wP:not(._1_lVh3JvHLiurz1OuvfGhm)";
    const INNER = "._2EEApFUXB7aWXBtitgV5dk";
    const LABEL = "._3i0kopAostOz2IDi9HqmeN";
    const CACHE_KEY = "sd-news-v2";
    try { localStorage.removeItem("sd-news-v1"); } catch (e) {}
    const SRC_KEY = "sd-news-src";
    const MAX_APPS = 100;
    const KEEP = 20;
    const PAGE = 10;
    function step() { return document.documentElement.classList.contains("sd-gpm") ? 5 : PAGE; }
    const TTL = 15 * 60 * 1000;
    const SUMMARY = 260;

    const O = (function () { try { return window.opener || window; } catch (e) { return window; } })();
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
    const LANG = TR ? "turkish" : "english";
    const T = TR
        ? {
            more: "Daha eski haberler", loading: "Haberler yükleniyor…", none: "Bu oyunun Haber Merkezi'nde haber yok",
            err: "Haberler alınamadı", hub: "Haber Merkezi'nde aç", news: "Haber", event: "Etkinlik",
            open: "Kart içinde okumak için tıkla", title: "Haberler ve Güncellemeler",
            loadingPost: "Haber yükleniyor…", collapse: "Daralt",
            openSteam: "Steam'de aç (yorumlar ve beğeniler)", spoilerTip: "Spoiler'ı göster", watchYT: "YouTube'da izle",
            free: "Ücretsiz", soon: "Yakında", inLib: "Kütüphanede", onWish: "İstek listende",
            bundle: "Paket", pack: "Sürüm", noBuy: "Tek satılmıyor", delisted: "Mağazadan kaldırıldı",
          }
        : {
            more: "Older news", loading: "Loading news…", none: "No posts in this game's News Hub",
            err: "Couldn't load the news", hub: "Open news hub", news: "News", event: "Event",
            open: "Click to read inside card", title: "News & Updates",
            loadingPost: "Loading article…", collapse: "Collapse",
            openSteam: "Open on Steam (comments & likes)", spoilerTip: "Show spoiler", watchYT: "Watch on YouTube",
            free: "Free", soon: "Coming soon", inLib: "In library", onWish: "On wishlist",
            bundle: "Bundle", pack: "Package", noBuy: "Not sold on its own", delisted: "Removed from store",
          };

    let feedOff = false;

    function ctxs() {
        const c = [];
        try { if (window.opener) c.push(["opener", window.opener]); } catch (e) {}
        c.push(["window", window]);
        return c;
    }

    function cancelSteamActivity() {
        if (feedOff) return true;
        const c = ctxs();
        for (let i = 0; i < c.length; i++) {
            let store = null;
            try { store = c[i][1].appActivityStore; } catch (e) { store = null; }
            if (!store || typeof store.GetAppActivity !== "function") continue;
            if (!store.__sdOff) {
                const nop = function () { };
                const nopAsync = function () { return Promise.resolve(); };
                store.RequestRestoreActivity = nop;
                store.FetchLatestActivity = nop;
                store.FetchLatestActivityFromServer = nopAsync;
                store.FetchActivityHistory = nopAsync;
                try { if (store.m_mapAppActivity && store.m_mapAppActivity.clear) store.m_mapAppActivity.clear(); } catch (e) {}
                store.__sdOff = true;
            }
            feedOff = true;
            return true;
        }
        return false;
    }

    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, removeItem: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
    function lsGet(k) { try { return JSON.parse(CS().getItem(k) || "null"); } catch (e) { return null; } }
    function lsSet(k, v) { try { CS().setItem(k, JSON.stringify(v)); } catch (e) {} }

    const bodyCache = new Map();
    function rememberBody(id, data) {
        if (!id || !data || !data.body) return;
        if (bodyCache.size > 300) {
            const firstKey = bodyCache.keys().next().value;
            if (firstKey !== undefined) bodyCache.delete(firstKey);
        }
        bodyCache.set(String(id), data);
    }

    function parseEventMeta(e) {
        let sub = "", img = "";
        try {
            const jd = typeof e.jsondata === "string" ? JSON.parse(e.jsondata) : (e.jsondata || null);
            if (jd) {
                const pick = function (arr) {
                    if (!Array.isArray(arr)) return "";
                    if (TR && arr[21]) return arr[21];
                    if (arr[0]) return arr[0];
                    for (let i = 0; i < arr.length; i++) if (arr[i]) return arr[i];
                    return "";
                };
                sub = pick(jd.localized_subtitle) || "";
                const rawImg = pick(jd.localized_capsule_image) || pick(jd.localized_title_image) || "";
                if (rawImg) {
                    img = /^https?:\/\//i.test(rawImg)
                        ? rawImg
                        : (e.clan_steamid ? "https://clan.fastly.steamstatic.com/images/" + e.clan_steamid + "/" + rawImg : "");
                }
            }
        } catch (x) {}
        return { sub: sub, img: img };
    }

    function textOf(markup) {
        let s = String(markup || "");
        s = s.replace(/\[(img|previewyoutube|video|roomeffect|dynamiclink)[^\]]*\][\s\S]*?\[\/\1\]/gi, " ")
            .replace(/\[\/?[a-z0-9*_-]+(?:\s+[^\]]*|=[^\]]*)?\]/gi, " ")
            .replace(/\{STEAM_CLAN_(?:LOC_)?IMAGE\}\S*/gi, " ")
            .replace(/<(br|\/p|\/li|\/h\d)[^>]*>/gi, " ")
            .replace(/<[^>]+>/g, " ");
        if (s.indexOf("&") !== -1) {
            const t = document.createElement("textarea");
            t.innerHTML = s;
            s = t.value;
        }
        s = s.replace(/\[\/?[a-z0-9*_-]+(?:\s+[^\]]*|=[^\]]*)?\]/gi, " ")
            .replace(/https?:\/\/\S+/g, " ")
            .replace(/\s+/g, " ")
            .trim();
        return s.length > SUMMARY ? s.slice(0, SUMMARY).replace(/\s+\S*$/, "") + "…" : s;
    }

    function viewUrl(appid, gid) {
        return "https://store.steampowered.com/news/app/" + appid + "/view/" + gid;
    }

    function within(p, ms) {
        return new Promise(function (resolve, reject) {
            const t = setTimeout(function () { reject(new Error("zaman aşımı (" + ms / 1000 + " sn)")); }, ms);
            Promise.resolve(p).then(function (v) { clearTimeout(t); resolve(v); }, function (e) { clearTimeout(t); reject(e); });
        });
    }

    async function getText(url, asJson) {
        const c = ctxs();
        let last = null;
        for (let i = 0; i < c.length; i++) {
            try {
                const f = c[i][1].fetch;
                if (!f) continue;
                const AS = c[i][1].AbortSignal;
                const opts = { credentials: "omit" };
                if (AS && AS.timeout) opts.signal = AS.timeout(15000);
                const r = await within(f.call(c[i][1], url, opts), 15000);
                if (!r.ok) {
                    const err = new Error("HTTP " + r.status);
                    err.status = r.status;
                    throw err;
                }
                return await within(asJson ? r.json() : r.text(), 15000);
            } catch (e) {
                last = e;
                if (e && e.status >= 400) break;
            }
        }
        throw last || new Error("fetch yok");
    }

    const SOURCES = {
        events: async function (appid, offset, count) {
            const cnt = count || PAGE;
            const j = await getText("https://store.steampowered.com/events/ajaxgetpartnereventspageable/?clan_accountid=0&appid=" +
                appid + "&offset=" + (offset || 0) + "&count=" + cnt + "&l=" + LANG, true);
            if (!j || !Array.isArray(j.events)) throw new Error("events yok");
            const rawFull = j.events.length >= cnt;
            const list = j.events.filter(function (e) { return e && e.gid && !e.hidden; }).map(function (e) {
                const b = e.announcement_body || {};
                const id = String(e.gid);
                if (b.body) {
                    const meta = parseEventMeta(e);
                    rememberBody(id, { body: b.body, sub: meta.sub, img: meta.img });
                }
                return {
                    id: id,
                    title: e.event_name || b.headline || "",
                    date: Number(b.posttime || e.rtime32_start_time || 0),
                    type: Number(e.event_type || 0),
                    sum: textOf(b.body),
                    url: viewUrl(appid, e.gid),
                };
            });
            list._rawFull = rawFull;
            return list;
        },
        rss: async function (appid, offset) {
            if (offset) throw new Error("rss sayfalanamıyor");
            const xml = await getText("https://store.steampowered.com/feeds/news/app/" + appid + "/?l=" + LANG, false);
            const doc = new DOMParser().parseFromString(xml, "text/xml");
            const items = Array.prototype.slice.call(doc.querySelectorAll("item"));
            if (!items.length && !doc.querySelector("channel")) throw new Error("rss okunamadı");
            return items.map(function (it) {
                const get = function (n) { const x = it.querySelector(n); return x ? x.textContent.trim() : ""; };
                const link = get("link") || get("guid");
                const m = link.match(/\/view\/(\d+)/);
                const id = m ? m[1] : link;
                const desc = get("description");
                if (desc) rememberBody(id, { body: htmlToBB(desc), sub: "", img: "" });
                return {
                    id: id,
                    title: get("title"),
                    date: Math.round((Date.parse(get("pubDate")) || 0) / 1000),
                    type: 0,
                    sum: textOf(desc),
                    url: link || "https://store.steampowered.com/news/app/" + appid,
                };
            });
        },
        api: async function (appid, offset, before) {
            const j = await getText("https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=" + appid +
                "&count=" + PAGE + "&maxlength=0&feeds=steam_community_announcements&format=json" +
                (offset && before ? "&enddate=" + (before - 1) : ""), true);
            const list = (j && j.appnews && j.appnews.newsitems) || null;
            if (!list) throw new Error("appnews yok");
            return list.map(function (n) {
                const url = String(n.url || "").replace(/^https?:\/\/[^/]+\/news\/externalpost\//i, "https://store.steampowered.com/news/externalpost/");
                const id = "n" + n.gid;
                if (n.contents) rememberBody(id, { body: n.contents, sub: "", img: "" });
                return { id: id, title: n.title || "", date: Number(n.date || 0), type: 0, sum: textOf(n.contents), url: url };
            });
        },
    };

    function htmlToBB(html) {
        let s = String(html || "");
        if (!/<[a-z][^>]*>/i.test(s)) return s;
        s = s.replace(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi, "\n[img]$1[/img]\n")
            .replace(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, "[url=$1]$2[/url]")
            .replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, "\n[h$1]$2[/h$1]\n")
            .replace(/<(?:strong|b)(?:\s[^>]*)?>([\s\S]*?)<\/(?:strong|b)>/gi, "[b]$1[/b]")
            .replace(/<(?:em|i)(?:\s[^>]*)?>([\s\S]*?)<\/(?:em|i)>/gi, "[i]$1[/i]")
            .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "[*]$1\n")
            .replace(/<ul[^>]*>([\s\S]*?)<\/ul>/gi, "\n[list]$1[/list]\n")
            .replace(/<ol[^>]*>([\s\S]*?)<\/ol>/gi, "\n[olist]$1[/olist]\n")
            .replace(/<br\s*\/?>/gi, "\n")
            .replace(/<\/p>/gi, "\n\n")
            .replace(/<[^>]+>/g, "");
        if (s.indexOf("&") !== -1) {
            const t = document.createElement("textarea");
            t.innerHTML = s;
            s = t.value;
        }
        return s;
    }

    const bodyInflight = new Map();
    async function loadBody(appid, n) {
        const id = String(n.id || "");
        if (bodyCache.has(id)) return bodyCache.get(id);
        if (bodyInflight.has(id)) return bodyInflight.get(id);
        const p = (async function () {
            const numGid = /^\d+$/.test(id) ? id : ((/\/view\/(\d+)/.exec(n.url || "") || [])[1] || "");
            if (numGid) {
                try {
                    const FD = O.__sdFeedData;
                    if (FD && typeof FD.eventBody === "function") {
                        const ev = await within(FD.eventBody(numGid), 8000);
                        if (ev && ev.body) {
                            const out = { body: ev.body, sub: ev.sub || "", img: ev.img || "" };
                            rememberBody(id, out);
                            return out;
                        }
                    }
                } catch (e) {}
                try {
                    const ps = O.g_PartnerEventStore || O.partnerEventStore;
                    if (ps && typeof ps.LoadBatchPartnerEventsByEventGIDsOrAnnouncementGIDs === "function") {
                        let list = await within(ps.LoadBatchPartnerEventsByEventGIDsOrAnnouncementGIDs([numGid], undefined), 8000);
                        let ev = Array.isArray(list) ? list.find(function (x) { return x; }) : null;
                        if (!ev) {
                            list = await within(ps.LoadBatchPartnerEventsByEventGIDsOrAnnouncementGIDs(undefined, [numGid]), 8000);
                            ev = Array.isArray(list) ? list.find(function (x) { return x; }) : null;
                        }
                        if (ev) {
                            const body = (ev.announcement_body && ev.announcement_body.body) || (typeof ev.GetDescriptionWithFallback === "function" ? ev.GetDescriptionWithFallback(0) : "") || "";
                            if (body) {
                                const sub = typeof ev.GetSubTitle === "function" ? (ev.GetSubTitle(0) || "") : "";
                                const out = { body: body, sub: sub, img: "" };
                                rememberBody(id, out);
                                return out;
                            }
                        }
                    }
                } catch (e) {}
            }
            try {
                await SOURCES.events(appid, 0, 20);
                if (bodyCache.has(id)) return bodyCache.get(id);
            } catch (e) {}
            return null;
        })();
        bodyInflight.set(id, p);
        p.finally(function () { bodyInflight.delete(id); });
        return p;
    }

    function sourceOrder() {
        const rest = ["rss", "api"];
        let last = null;
        try { last = localStorage.getItem(SRC_KEY); } catch (e) { last = null; }
        if (last === "api") rest.reverse();
        return ["events"].concat(rest);
    }

    const sourceCooldown = new Map();
    const COOLDOWN_429_MS = 60 * 1000;

    async function fetchNews(appid) {
        const order = sourceOrder();
        const errs = [];
        const now = Date.now();
        for (let i = 0; i < order.length; i++) {
            const src = order[i];
            if ((sourceCooldown.get(src) || 0) > now) {
                errs.push(src + ": 429 cooldown");
                continue;
            }
            try {
                const items = await SOURCES[src](appid, 0);
                try { localStorage.setItem(SRC_KEY, src); } catch (e) {}
                return { src: src, items: items };
            } catch (e) {
                if (e && e.status === 429) sourceCooldown.set(src, Date.now() + COOLDOWN_429_MS);
                errs.push(src + ": " + String((e && e.message) || e));
            }
        }
        throw new Error(errs.join(" ; "));
    }

    async function fetchOlder(appid, have) {
        const oldest = have.reduce(function (m, n) { return n.date && n.date < m ? n.date : m; }, 4294967295);
        const order = sourceOrder().filter(function (s) { return s !== "rss"; });
        let lastErr = null;
        const now = Date.now();
        for (let i = 0; i < order.length; i++) {
            const src = order[i];
            if ((sourceCooldown.get(src) || 0) > now) continue;
            try { return await (src === "events" ? SOURCES.events(appid, have.length, PAGE) : SOURCES[src](appid, have.length, oldest)); } catch (e) {
                if (e && e.status === 429) sourceCooldown.set(src, Date.now() + COOLDOWN_429_MS);
                lastErr = e;
            }
        }
        throw lastErr || new Error("older failed");
    }

    function merge(fresh, old) {
        const out = [];
        const ids = new Set();
        const keys = new Set();
        const key = function (n) { return String(n.title).toLowerCase().replace(/\s+/g, " ").trim() + "|" + Math.floor(n.date / 86400); };
        const byKey = new Map();
        fresh.concat(old || []).forEach(function (n) {
            if (!n || !n.id) return;
            if (ids.has(n.id) || keys.has(key(n))) {
                const kept = byKey.get(n.id) || byKey.get(key(n));
                if (kept && !kept.type && n.type) kept.type = n.type;
                return;
            }
            const copy = Object.assign({}, n);
            byKey.set(n.id, copy);
            byKey.set(key(n), copy);
            n = copy;
            ids.add(n.id);
            keys.add(key(n));
            out.push(n);
        });
        out.sort(function (a, b) { return b.date - a.date; });
        return out;
    }

    function cacheGet(appid) {
        const all = lsGet(CACHE_KEY);
        return all && all[appid] ? all[appid] : null;
    }

    function cachePut(appid, items) {
        const all = lsGet(CACHE_KEY) || {};
        all[appid] = { t: Date.now(), items: items.slice(0, KEEP) };
        const keys = Object.keys(all);
        if (keys.length > MAX_APPS) {
            keys.sort(function (a, b) { return all[a].t - all[b].t; })
                .slice(0, keys.length - MAX_APPS)
                .forEach(function (k) { delete all[k]; });
        }
        lsSet(CACHE_KEY, all);
    }

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    function btn(cls, text, title, fn) {
        const b = el("button", cls, text);
        b.type = "button";
        if (title) b.title = title;
        if (fn) b.addEventListener("click", fn);
        return b;
    }

    function executeSteamUrl(url) {
        try {
            if (window.SteamClient && SteamClient.URL && typeof SteamClient.URL.ExecuteSteamURL === "function") {
                SteamClient.URL.ExecuteSteamURL(url);
                return;
            }
        } catch (e) {}
        try { window.open(url); } catch (e) {}
    }

    function openUrl(url) { if (/^https?:\/\//i.test(String(url || "").trim())) executeSteamUrl("steam://openurl/" + String(url).trim()); }
    function openApp(appid) {
        try {
            const h = O.SteamUIStore && O.SteamUIStore.WindowStore && O.SteamUIStore.WindowStore.MainWindowInstance && O.SteamUIStore.WindowStore.MainWindowInstance.m_history;
            const owned = O.appStore && O.appStore.GetAppOverviewByAppID && O.appStore.GetAppOverviewByAppID(Number(appid));
            if (owned && h) { h.push("/library/app/" + appid); return; }
        } catch (e) {}
        openUrl("https://store.steampowered.com/app/" + appid);
    }

    function storeCountry() {
        try {
            const q = new URLSearchParams(O.location.search).get("COUNTRY");
            if (q && /^[A-Z]{2}$/i.test(q)) return q.toUpperCase();
        } catch (e) {}
        return TR ? "TR" : "US";
    }
    function isAppOwned(aid) {
        try { return !!(O.appStore && O.appStore.GetAppOverviewByAppID && O.appStore.GetAppOverviewByAppID(aid)); } catch (e) { return false; }
    }
    function isAppWishlisted(aid) {
        try {
            const ds = O.dynamicStore || (O.CStoreUser && O.CStoreUser.Get && O.CStoreUser.Get());
            if (ds && ds.m_setWishlistedApps && typeof ds.m_setWishlistedApps.has === "function") return ds.m_setWishlistedApps.has(aid);
            const FD = O.__sdFeedData;
            if (FD && typeof FD.userdata === "function") {
                const ud = FD.userdata();
                if (ud && ud.wish && typeof ud.wish.has === "function") return ud.wish.has(aid);
            }
        } catch (e) {}
        return false;
    }
    const storeCache = new Map();
    const storeInflight = new Map();
    function fetchStoreItem(kind, id) {
        const key = kind + ":" + id;
        if (storeCache.has(key)) return Promise.resolve(storeCache.get(key));
        if (storeInflight.has(key)) return storeInflight.get(key);
        const idObj = kind === "app" ? { appid: id } : kind === "sub" ? { packageid: id } : { bundleid: id };
        const input = {
            ids: [idObj],
            context: { language: LANG, country_code: storeCountry() },
            data_request: { include_assets: true, include_release: true },
        };
        const u = "https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=" + encodeURIComponent(JSON.stringify(input));
        const p = getText(u, true).then(function (j) {
            const x = j && j.response && Array.isArray(j.response.store_items) ? j.response.store_items[0] : null;
            if (!x || (x.success !== undefined && x.success !== 1)) {
                storeCache.set(key, null);
                return null;
            }
            const b = x.best_purchase_option || null;
            const a = x.assets || {};
            const fmt = a.asset_url_format || "";
            const asset = function (f) { return f && fmt ? "https://shared.fastly.steamstatic.com/store_item_assets/" + fmt.replace("${FILENAME}", f) : ""; };
            const item = {
                kind: kind,
                id: id,
                name: x.name || "",
                header: asset(a.header) || asset(a.small_capsule) || asset(a.main_capsule) || "",
                price: b ? (b.formatted_final_price || "") : "",
                was: b && b.discount_pct ? (b.formatted_original_price || "") : "",
                cut: b ? (Number(b.discount_pct) || 0) : 0,
                free: !!(x.is_free || (b && b.final_price_in_cents === "0")),
                soon: !!(x.release && x.release.is_coming_soon),
                date: (x.release && Number(x.release.steam_release_date)) || 0,
                dateText: (x.release && x.release.coming_soon_display) || "",
                nobuy: !b && !x.is_free,
                delisted: !b && !x.is_free && x.unlisted === true,
            };
            if (storeCache.size > 400) {
                const firstKey = storeCache.keys().next().value;
                if (firstKey !== undefined) storeCache.delete(firstKey);
            }
            storeCache.set(key, item);
            return item;
        }).catch(function () { return null; });
        storeInflight.set(key, p);
        p.finally(function () { storeInflight.delete(key); });
        return p;
    }

    function slugName(href) {
        try {
            const m = /store\.steampowered\.com\/(?:app|sub|bundle)\/\d+\/([^/?#]+)/i.exec(href || "");
            if (!m || !m[1]) return "";
            const s = decodeURIComponent(m[1]).replace(/[_+]+/g, " ").replace(/\s+/g, " ").trim();
            return s.length > 1 ? s : "";
        } catch (e) { return ""; }
    }

    function makeStoreCard(kind, id, href) {
        const owned = kind === "app" && isAppOwned(id);
        const wish = kind === "app" && !owned && isAppWishlisted(id);
        const cardBtn = btn("sd-news-gcard" + (owned ? " is-own" : wish ? " is-wish" : ""), "", href, function (e) {
            e.stopPropagation();
            if (kind === "app") openApp(id);
            else openUrl(href);
        });
        const art = el("span", "sd-news-gcard-art");
        const im = el("img");
        im.alt = "";
        im.addEventListener("load", function () { art.classList.add("has-img"); });
        art.appendChild(im);
        if (owned) art.appendChild(el("i", "sd-news-gbadge is-own", "✓"));
        else if (wish) art.appendChild(el("i", "sd-news-gbadge is-wish", "♥"));

        const body = el("span", "sd-news-gcard-body");
        const topLine = el("span", "sd-news-gcard-top");
        if (kind === "bundle") topLine.appendChild(el("span", "sd-news-gtag", T.bundle));
        else if (kind === "sub") topLine.appendChild(el("span", "sd-news-gtag", T.pack));
        let initName = "";
        if (kind === "app") {
            try {
                const ov = O.appStore && O.appStore.GetAppOverviewByAppID && O.appStore.GetAppOverviewByAppID(id);
                if (ov && ov.display_name) initName = ov.display_name;
            } catch (e) {}
        }
        const fallbackName = initName || slugName(href) || ((kind === "bundle" ? T.bundle : kind === "sub" ? T.pack : "Steam") + " #" + id);
        const nmEl = el("b", "sd-news-gcard-name", initName || "…");
        topLine.appendChild(nmEl);
        const subLine = el("span", "sd-news-gcard-sub");
        body.append(topLine, subLine);
        const goEl = el("span", "sd-news-gcard-go", "↗");
        cardBtn.append(art, body, goEl);

        const loadImgChain = function (urls) {
            const list = urls.filter(Boolean);
            let idx = 0;
            const next = function () {
                if (idx >= list.length) {
                    if (!owned && !wish) art.classList.add("no-img");
                    return;
                }
                im.src = list[idx++];
            };
            im.addEventListener("error", next);
            next();
        };

        const applyMeta = function (m) {
            if (!m) {
                cardBtn.classList.add("is-gone");
                nmEl.textContent = fallbackName;
                subLine.textContent = "";
                subLine.appendChild(el("span", "sd-news-gmeta is-gone", T.delisted));
                if (kind === "app") {
                    loadImgChain(["https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/" + id + "/header.jpg"]);
                } else {
                    art.classList.add("no-img");
                }
                return;
            }
            if (m.name) nmEl.textContent = m.name;
            else nmEl.textContent = fallbackName;
            const imgUrls = [];
            if (m.header) imgUrls.push(m.header);
            if (kind === "app") {
                imgUrls.push("https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/" + id + "/header.jpg");
                imgUrls.push("https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/" + id + "/capsule_231x87.jpg");
            }
            if (imgUrls.length) loadImgChain(imgUrls);
            else art.classList.add("no-img");

            subLine.textContent = "";
            if (m.cut > 0) {
                subLine.appendChild(el("span", "sd-news-gcut", "-" + m.cut + "%"));
                if (m.was) subLine.appendChild(el("s", "sd-news-gwas", m.was));
            }
            if (m.free) subLine.appendChild(el("span", "sd-news-gprice", T.free));
            else if (m.price) subLine.appendChild(el("span", "sd-news-gprice", m.price));
            if (m.soon) {
                let rel = "";
                if (m.date) {
                    const dt = new Date(m.date * 1000);
                    const loc = TR ? "tr-TR" : "en-US";
                    if (m.dateText === "date_year") rel = String(dt.getFullYear());
                    else if (m.dateText === "date_month") rel = dt.toLocaleDateString(loc, { year: "numeric", month: "short" });
                    else if (m.dateText === "date_quarter") rel = "Q" + (Math.floor(dt.getMonth() / 3) + 1) + " " + dt.getFullYear();
                    else rel = dt.toLocaleDateString(loc, { year: "numeric", month: "short", day: "numeric" });
                } else if (m.dateText && !/^date_/i.test(m.dateText)) {
                    rel = m.dateText;
                }
                subLine.appendChild(el("span", "sd-news-gsoon", (m.price ? "· " : T.soon + (rel ? " · " : "")) + rel));
            } else if (!m.price && !m.free) {
                if (owned) subLine.appendChild(el("span", "sd-news-gmeta", T.inLib));
                else if (m.delisted) subLine.appendChild(el("span", "sd-news-gmeta is-gone", T.delisted));
                else if (m.nobuy) subLine.appendChild(el("span", "sd-news-gmeta", T.noBuy));
            }
            if ((m.price || m.free || m.soon) && owned) {
                subLine.appendChild(el("span", "sd-news-gmeta", "· " + T.inLib));
            } else if ((m.price || m.free || m.soon) && wish) {
                subLine.appendChild(el("span", "sd-news-gmeta is-wish", "· " + T.onWish));
            }
        };

        let hit = storeCache.get(kind + ":" + id) || null;
        if (!hit && kind === "app") {
            try {
                const FD = O.__sdFeedData;
                const g = FD && typeof FD.game === "function" ? FD.game(id) : null;
                if (g && g.name && !/^App \d+$/.test(g.name) && g.header) hit = g;
            } catch (e) {}
        }
        if (hit) applyMeta(hit);
        else fetchStoreItem(kind, id).then(applyMeta);

        return cardBtn;
    }

    function showInPage(url) {
        const m = /\/news\/app\/(\d+)\/view\/(\d+)/.exec(url || "");
        if (!m) return false;
        try {
            const h = O.SteamUIStore.WindowStore.MainWindowInstance.m_history;
            h.push(h.location.pathname, { event_to_show: { appid: Number(m[1]), eventid: m[2] } });
            return true;
        } catch (e) { return false; }
    }

    function clanImgUrl(u) {
        return String(u || "").trim().replace(/^["']|["']$/g, "")
            .replace(/\{STEAM_CLAN_(?:LOC_)?IMAGE\}/gi, "https://clan.fastly.steamstatic.com/images");
    }

    function appendBBInline(parent, text, inLink, depth) {
        const s = String(text || "");
        const unesc = function (x) { return x.replace(/\uE001/g, "[").replace(/\uE002/g, "]"); };
        if ((depth || 0) > 16) { parent.append(unesc(s)); return; }
        const re = /\[(b|i|u|strike|spoiler)\]([\s\S]*?)\[\/\1\]|\[url=(?:"([^"]+)"|'([^']+)'|([^\]]+))\]([\s\S]*?)\[\/url\]|(https?:\/\/[^\s<>"'()[\]{}]+)/gi;
        let last = 0, m;
        while ((m = re.exec(s))) {
            if (m.index > last) parent.append(unesc(s.slice(last, m.index)));
            if (m[1]) {
                const tagN = m[1].toLowerCase();
                if (tagN === "spoiler") {
                    const sp = btn("sd-news-bbsp", "", T.spoilerTip, function (e) { e.stopPropagation(); sp.classList.toggle("is-shown"); });
                    appendBBInline(sp, m[2], inLink, (depth || 0) + 1);
                    parent.append(sp);
                } else {
                    const node = el(tagN === "strike" ? "s" : tagN === "b" ? "strong" : tagN === "i" ? "em" : "span", tagN === "u" ? "sd-news-bbu" : "");
                    appendBBInline(node, m[2], inLink, (depth || 0) + 1);
                    parent.append(node);
                }
            } else if (m[3] || m[4] || m[5]) {
                const href = unesc((m[3] || m[4] || m[5]).trim());
                if (inLink || !/^https?:\/\//i.test(href)) {
                    appendBBInline(parent, m[6] || href, true, (depth || 0) + 1);
                } else {
                    const appM = /^https?:\/\/store\.steampowered\.com\/app\/(\d+)/i.exec(href);
                    const a = btn("sd-news-inlink", "", href, function (e) { e.stopPropagation(); if (appM) openApp(Number(appM[1])); else openUrl(href); });
                    appendBBInline(a, m[6] || href, true, (depth || 0) + 1);
                    parent.append(a);
                }
            } else if (m[7]) {
                let raw = unesc(m[7]), tail = "";
                while (/[.,!?;:]$/.test(raw)) { tail = raw.slice(-1) + tail; raw = raw.slice(0, -1); }
                if (inLink) {
                    parent.append(raw);
                } else {
                    const appM = /^https?:\/\/store\.steampowered\.com\/app\/(\d+)/i.exec(raw);
                    const a = btn("sd-news-inlink", raw, raw, function (e) { e.stopPropagation(); if (appM) openApp(Number(appM[1])); else openUrl(raw); });
                    parent.append(a);
                }
                if (tail) parent.append(tail);
            }
            last = re.lastIndex;
        }
        if (last < s.length) parent.append(unesc(s.slice(last)));
    }

    function renderBB(rawBB) {
        const root_ = el("div", "sd-news-bb");
        const cleanBB = String(rawBB || "")
            .replace(/\r\n?/g, "\n")
            .replace(/\\\[/g, "\uE001")
            .replace(/\\\]/g, "\uE002")
            .replace(/\[\/?noparse\]/gi, "")
            .replace(/\[p(?:\s+[^\]]*)?\]\s*/gi, "\n\n")
            .replace(/\s*\[\/p\]/gi, "\n\n")
            .replace(/\[table\]([\s\S]*?)\[\/table\]/gi, function (_, inner) { return "\n" + inner.replace(/\[\/?t[rhd]\]/gi, " ") + "\n"; });

        const BLOCK_RE = /\[(h[1-6])\]([\s\S]*?)\[\/\1\]|\[hr\](?:\s*\[\/hr\])?|\[quote(?:=[^\]]*)?\]([\s\S]*?)\[\/quote\]|\[code\]([\s\S]*?)\[\/code\]|\[(o?list)\]([\s\S]*?)\[\/\5\]|\[carousel\]([\s\S]*?)\[\/carousel\]|\[previewyoutube=(?:"([^"]+)"|'([^']+)'|([^\]]+))\](?:[\s\S]*?)\[\/previewyoutube\]|\[img([^\]]*)\]([\s\S]*?)\[\/img\]|\[dynamiclink\s+href=(?:"([^"]+)"|'([^']+)'|([^\]]+))\](?:[\s\S]*?)\[\/dynamiclink\]/gi;

        const imgAttrSrc = function (attrs, inner) {
            const sm = /\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s\]]+))/i.exec(attrs || "");
            return (sm && (sm[1] || sm[2] || sm[3])) || inner || "";
        };
        const makeImg = function (src) {
            const u = clanImgUrl(src);
            if (!u || !/^https?:\/\//i.test(u)) return null;
            const b = btn("sd-news-bbimg", "", u, function (e) { e.stopPropagation(); openUrl(u); });
            const im = el("img");
            im.alt = "";
            im.loading = "lazy";
            im.addEventListener("error", function () { b.remove(); }, { once: true });
            im.src = u;
            b.append(im);
            return b;
        };
        const pushText = function (chunk) {
            const stripped = chunk.replace(/\[\/?[a-z0-9*]+(?:[\s=][^\]]*)?\]/gi, function (tok) {
                return /^\[\/?(?:b|i|u|strike|spoiler|url(?:=[^\]]*)?)\]$/i.test(tok) ? tok : "";
            });
            const paras = stripped.split(/\n{2,}/).map(function (x) { return x.trim(); }).filter(Boolean);
            paras.forEach(function (para) {
                const lines = para.split("\n").map(function (ln) { return ln.trim(); }).filter(Boolean);
                let p = null;
                const flushP = function () { if (p && p.textContent.trim()) root_.append(p); p = null; };
                lines.forEach(function (ln) {
                    if (/^\{STEAM_CLAN_(?:LOC_)?IMAGE\}\/[^\s"'<>]+$/i.test(ln)) {
                        flushP();
                        const node = makeImg(ln);
                        if (node) root_.append(node);
                        return;
                    }
                    const bareStore = /^(?:https?:\/\/store\.steampowered\.com\/(app|sub|bundle)\/(\d+)[^\s"'<>]*|\[url=(?:"(https?:\/\/store\.steampowered\.com\/(app|sub|bundle)\/(\d+)[^"]*)"|'(https?:\/\/store\.steampowered\.com\/(app|sub|bundle)\/(\d+)[^']*)'|(https?:\/\/store\.steampowered\.com\/(app|sub|bundle)\/(\d+)[^\]]*))\]\s*(?:\3|\6|\9)?\s*\[\/url\])$/i.exec(ln);
                    if (bareStore) {
                        flushP();
                        const kind = (bareStore[1] || bareStore[4] || bareStore[7] || bareStore[10]).toLowerCase();
                        const id = Number(bareStore[2] || bareStore[5] || bareStore[8] || bareStore[11]);
                        const href = bareStore[3] || bareStore[6] || bareStore[9] || ln;
                        root_.append(makeStoreCard(kind, id, href));
                        return;
                    }
                    if (!p) p = el("p", "sd-news-bbp");
                    else p.append(document.createElement("br"));
                    appendBBInline(p, ln);
                });
                flushP();
            });
        };

        let last = 0, m;
        while ((m = BLOCK_RE.exec(cleanBB))) {
            if (m.index > last) pushText(cleanBB.slice(last, m.index));
            if (m[1]) {
                const lvl = Math.min(3, Number(m[1].slice(1)) || 2);
                const h = el("h4", "sd-news-bbh is-" + lvl);
                appendBBInline(h, m[2].replace(/\[\/?[a-z0-9]+(?:=[^\]]*)?\]/gi, "").trim());
                if (h.textContent.trim()) root_.append(h);
            } else if (/^\[hr\]/i.test(m[0])) {
                root_.append(el("hr", "sd-news-bbhr"));
            } else if (m[3] != null) {
                const q = el("blockquote", "sd-news-bbq");
                appendBBInline(q, m[3].trim());
                if (q.textContent.trim()) root_.append(q);
            } else if (m[4] != null) {
                root_.append(el("pre", "sd-news-bbcode", m[4].replace(/\uE001/g, "[").replace(/\uE002/g, "]").trim()));
            } else if (m[5]) {
                const ul = el(m[5].toLowerCase() === "olist" ? "ol" : "ul", "sd-news-bblist");
                m[6].split(/\[\*\]/i).map(function (x) { return x.replace(/\[\/?(?:\*|o?list)\]/gi, "").trim(); }).filter(Boolean).forEach(function (item) {
                    const li = el("li", "");
                    appendBBInline(li, item);
                    if (li.textContent.trim()) ul.append(li);
                });
                if (ul.children.length) root_.append(ul);
            } else if (m[7] != null) {
                const gal = el("div", "sd-news-bbgal");
                const ire = /\[img([^\]]*)\]([\s\S]*?)\[\/img\]/gi;
                let im;
                while ((im = ire.exec(m[7]))) {
                    const node = makeImg(imgAttrSrc(im[1], im[2]));
                    if (node) gal.append(node);
                }
                if (gal.children.length) root_.append(gal);
            } else if (m[8] || m[9] || m[10]) {
                const rawYt = (m[8] || m[9] || m[10]).split(";")[0].trim();
                if (/^[a-zA-Z0-9_-]{6,20}$/.test(rawYt)) {
                    const yt = btn("sd-news-bbyt", "", T.watchYT, function (e) { e.stopPropagation(); openUrl("https://www.youtube.com/watch?v=" + rawYt); });
                    const thumb = el("img");
                    thumb.alt = "";
                    thumb.loading = "lazy";
                    thumb.src = "https://i.ytimg.com/vi/" + rawYt + "/hqdefault.jpg";
                    yt.append(thumb, el("span", "sd-news-bbyt-play", "▶ " + T.watchYT));
                    root_.append(yt);
                }
            } else if (m[11] != null || m[12] != null) {
                const node = makeImg(imgAttrSrc(m[11], m[12]));
                if (node) root_.append(node);
            } else if (m[13] || m[14] || m[15]) {
                const href = (m[13] || m[14] || m[15]).trim();
                const sm = /store\.steampowered\.com\/(app|sub|bundle)\/(\d+)/i.exec(href);
                if (sm) {
                    root_.append(makeStoreCard(sm[1].toLowerCase(), Number(sm[2]), href));
                } else {
                    const p = el("p", "sd-news-bbp");
                    p.append(btn("sd-news-inlink", href, href, function (e) { e.stopPropagation(); openUrl(href); }));
                    root_.append(p);
                }
            }
            last = BLOCK_RE.lastIndex;
        }
        if (last < cleanBB.length) pushText(cleanBB.slice(last));
        return root_;
    }

    function fmtDate(sec) {
        if (!sec) return "";
        try {
            const d = new Date(sec * 1000);
            const sameYear = d.getFullYear() === new Date().getFullYear();
            return d.toLocaleDateString(TR ? "tr-TR" : "en-US", sameYear ? { day: "numeric", month: "long" } : { day: "numeric", month: "long", year: "numeric" });
        } catch (e) { return ""; }
    }

    const TYPES = {
        12: ["Small Update", "Küçük Güncelleme", "is-update"],
        13: ["Regular Update", "Normal Güncelleme", "is-update"],
        14: ["Major Update", "Büyük Güncelleme", "is-major"],
        28: ["News", "Haber", ""],
        10: ["Game Release", "Oyun Çıkışı", ""],
        15: ["DLC Release", "DLC Çıkışı", ""],
        16: ["Upcoming Release", "Yaklaşan Çıkış", ""],
        29: ["Beta Release", "Beta Sürümü", ""],
        30: ["Content Release", "Yeni İçerik", ""],
        32: ["Season Release", "Yeni Sezon", ""],
        33: ["Season Update", "Sezon Güncellemesi", "is-update"],
        20: ["Sale", "İndirim", ""],
        21: ["In-Game Sale", "Oyun İçi İndirim", ""],
        31: ["Free Trial", "Ücretsiz Deneme", ""],
        11: ["Broadcast", "Yayın", ""],
        17: ["Esports", "E-spor", ""],
        18: ["Developer Stream", "Geliştirici Yayını", ""],
        19: ["Stream", "Yayın", ""],
        22: ["In-Game Event", "Oyun İçi Etkinlik", ""],
        23: ["In-Game Event", "Oyun İçi Etkinlik", ""],
        24: ["In-Game Event", "Oyun İçi Etkinlik", ""],
        25: ["In-Game Challenge", "Oyun İçi Görev", ""],
        26: ["In-Game Contest", "Oyun İçi Yarışma", ""],
        35: ["In-Game Event", "Oyun İçi Etkinlik", ""],
        27: ["Real Life Event", "Gerçek Etkinlik", ""],
        34: ["Crosspost", "Paylaşım", ""],
    };
    function typeInfo(t) {
        const x = TYPES[t];
        if (x) return { label: TR ? x[1] : x[0], cls: x[2] };
        return { label: t ? T.event : T.news, cls: "" };
    }

    function openNative(url) {
        if (!showInPage(url)) openUrl(url);
    }

    function card(n, appid) {
        const c = el("div", "sd-news-card");
        const ti = typeInfo(n.type);
        if (ti.cls) c.classList.add(ti.cls);
        c.setAttribute("role", "button");
        c.setAttribute("aria-expanded", "false");
        c.tabIndex = 0;
        c.title = T.open;

        const meta = el("div", "sd-news-meta");
        meta.appendChild(el("span", "sd-news-type", ti.label));
        const rightMeta = el("span", "sd-news-mright");
        rightMeta.appendChild(el("span", "sd-news-date", fmtDate(n.date)));
        const chev = el("span", "sd-news-chev");
        chev.setAttribute("aria-hidden", "true");
        rightMeta.appendChild(chev);
        meta.appendChild(rightMeta);
        c.appendChild(meta);

        const titleEl = el("div", "sd-news-title", textOf(n.title));
        c.appendChild(titleEl);

        const cleanSum = n.sum ? textOf(n.sum) : "";
        if (cleanSum) c.appendChild(el("div", "sd-news-sum", cleanSum));

        let rd = null;
        const collapse = function () {
            const topBefore = c.getBoundingClientRect().top;
            c.classList.remove("is-open");
            c.setAttribute("aria-expanded", "false");
            c.title = T.open;
            if (rd) { rd.remove(); rd = null; }
            if (topBefore < 70) {
                try { c.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) {}
            }
        };
        const expand = function () {
            c.classList.add("is-open");
            c.setAttribute("aria-expanded", "true");
            c.title = "";
            if (rd) return;
            rd = el("div", "sd-news-reader");
            rd.appendChild(el("p", "sd-news-rd-load", T.loadingPost));
            c.appendChild(rd);
            loadBody(appid, n).then(function (ev) {
                if (!rd || !rd.isConnected || !c.classList.contains("is-open")) return;
                rd.textContent = "";
                const bodyTxt = (ev && ev.body) || cleanSum || "";
                let subTxt = ev && ev.sub ? textOf(ev.sub) : "";
                if (subTxt && bodyTxt) {
                    const normS = subTxt.toLowerCase().replace(/\s+/g, " ").trim().slice(0, 60);
                    const normB = textOf(bodyTxt).toLowerCase().replace(/\s+/g, " ").trim();
                    if (normS && normB.indexOf(normS) === 0) subTxt = "";
                }
                const subEl = subTxt ? el("p", "sd-news-rd-sub", subTxt) : null;
                const bbEl = bodyTxt ? renderBB(bodyTxt) : null;
                if (subEl) rd.appendChild(subEl);
                if (bbEl) rd.appendChild(bbEl);
                const foot = el("div", "sd-news-rd-foot");
                const ext = btn("sd-news-rd-steam", T.openSteam + " ↗", null, function (e) { e.stopPropagation(); openNative(n.url); });
                const col = btn("sd-news-rd-close", T.collapse, null, function (e) { e.stopPropagation(); collapse(); });
                foot.append(ext, col);
                rd.appendChild(foot);
            }).catch(function () {
                if (!rd || !rd.isConnected) return;
                rd.textContent = "";
                if (cleanSum) rd.appendChild(el("p", "sd-news-bbp", cleanSum));
                const foot = el("div", "sd-news-rd-foot");
                foot.append(
                    btn("sd-news-rd-steam", T.openSteam + " ↗", null, function (e) { e.stopPropagation(); openNative(n.url); }),
                    btn("sd-news-rd-close", T.collapse, null, function (e) { e.stopPropagation(); collapse(); })
                );
                rd.appendChild(foot);
            });
        };
        const toggle = function (e) {
            if (e.target && e.target.closest && e.target.closest(".sd-news-reader, button, a")) return;
            e.preventDefault();
            e.stopPropagation();
            if (c.classList.contains("is-open")) collapse();
            else expand();
        };
        c.addEventListener("click", toggle);
        c.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && c.classList.contains("is-open")) {
                e.preventDefault();
                e.stopPropagation();
                collapse();
                try { c.focus(); } catch (err) {}
                return;
            }
            if (e.target === c && (e.key === "Enter" || e.key === " ")) toggle(e);
        });
        return c;
    }

    function buildBox(appid) {
        const box = el("div", "sd-news");
        box.setAttribute("data-app", String(appid));
        box._nodes = new Map();
        box._shown = step();
        box._items = [];
        box.appendChild(el("div", "sd-news-list"));
        box.appendChild(el("div", "sd-news-msg"));
        const foot = el("div", "sd-news-foot");
        const more = el("div", "sd-news-more", T.more + " ↓");
        more.setAttribute("role", "button");
        more.tabIndex = 0;
        const onMore = function (e) {
            e.preventDefault();
            e.stopPropagation();
            showMore(box, appid);
        };
        more.addEventListener("click", onMore);
        more.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") onMore(e); });
        const hub = el("div", "sd-news-hub", T.hub + " ↗");
        hub.setAttribute("role", "link");
        hub.tabIndex = 0;
        const onHub = function (e) { e.preventDefault(); e.stopPropagation(); openUrl("https://store.steampowered.com/news/app/" + appid); };
        hub.addEventListener("click", onHub);
        hub.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") onHub(e); });
        foot.appendChild(more);
        foot.appendChild(hub);
        box.appendChild(foot);
        return box;
    }

    function render(box, items, fresh) {
        box._items = items;
        const appid = box.getAttribute("data-app");
        const list = box.querySelector(".sd-news-list");
        const visible = items.slice(0, box._shown);
        const keep = new Set();
        const hadCards = list.childElementCount > 0;
        let prev = null;
        visible.forEach(function (n) {
            let node = box._nodes.get(n.id);
            if (node && node._sdType !== (n.type || 0) && !node.classList.contains("is-open")) { node.remove(); node = null; }
            if (!node) {
                node = card(n, appid);
                node._sdType = n.type || 0;
                box._nodes.set(n.id, node);
                if (fresh && hadCards) node.classList.add("sd-news-fresh");
            }
            keep.add(node);
            const want = prev ? prev.nextSibling : list.firstChild;
            if (want !== node) list.insertBefore(node, want);
            prev = node;
        });
        Array.prototype.slice.call(list.children).forEach(function (ch) { if (!keep.has(ch)) ch.remove(); });
        box.querySelector(".sd-news-more").style.display = !items.length || (box._noOlder && items.length <= box._shown) ? "none" : "";
    }

    function message(box, text) {
        const m = box.querySelector(".sd-news-msg");
        if (m.textContent !== text) m.textContent = text || "";
        m.style.display = text ? "" : "none";
    }

    async function showMore(box, appid) {
        if (box._busy) return;
        box._shown += step();
        if (box._items.length >= box._shown || box._noOlder) return render(box, box._items, false);
        box._busy = true;
        try {
            const older = await fetchOlder(appid, box._items);
            if (!older._rawFull && older.length < PAGE) box._noOlder = true;
            message(box, "");
            render(box, merge(box._items, older), false);
        } catch (e) {
            box._shown -= step();
            message(box, T.err);
        } finally {
            box._busy = false;
        }
    }

    const refreshing = new Set();
    const lastFetch = new Map();

    function refresh(appid) {
        if (refreshing.has(appid)) return;
        refreshing.add(appid);
        lastFetch.set(appid, Date.now());
        fetchNews(appid).then(function (res) {
            const cached = cacheGet(appid);
            const items = merge(res.items, cached ? cached.items : []);
            cachePut(appid, items);
            const box = document.querySelector('.sd-news[data-app="' + appid + '"]');
            if (!box) return;
            render(box, items, true);
            message(box, items.length ? "" : T.none);
            box.setAttribute("data-state", "ok");
        }).catch(function () {
            const box = document.querySelector('.sd-news[data-app="' + appid + '"]');
            if (box && !box._items.length) {
                message(box, T.err);
                box.setAttribute("data-state", "error");
                const moreBtn = box.querySelector(".sd-news-more");
                if (moreBtn) moreBtn.style.display = "none";
            }
        }).finally(function () {
            refreshing.delete(appid);
        });
    }

    function appIdOf(node) {
        try {
            const p = O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || "";
            const hm = p.match(/\/app\/(\d+)/);
            if (hm) return hm[1];
        } catch (e) {}
        const m = String(location.pathname || "").match(/\/app\/(\d+)/);
        if (m) return m[1];
        const starts = [node, node.closest(COL)];
        for (let s = 0; s < starts.length; s++) {
            if (!starts[s]) continue;
            const keys = Object.keys(starts[s]);
            let f = null;
            for (let i = 0; i < keys.length; i++) if (keys[i].indexOf("__reactFiber$") === 0) { f = starts[s][keys[i]]; break; }
            for (let d = 0; f && d < 40; d++, f = f.return) {
                const p = f.memoizedProps;
                if (!p) continue;
                if (p.appid && /^\d+$/.test(String(p.appid))) return String(p.appid);
                if (p.overview && p.overview.appid) return String(p.overview.appid);
                if (p.details && p.details.unAppID) return String(p.details.unAppID);
            }
        }
        return "";
    }

    function ensure() {
        const off = cancelSteamActivity();
        const inner = document.querySelector(COL + " " + FEED + " " + INNER) || document.querySelector(FEED + " " + INNER);
        if (!inner) return;
        const appid = appIdOf(inner);
        if (!appid) return;

        let box = inner.querySelector(":scope > .sd-news");
        if (box && box.getAttribute("data-app") !== appid) { box.remove(); box = null; }
        if (!box) {
            box = buildBox(appid);
            inner.appendChild(box);
            if (Number(appid) > 2147483647) {
                box.setAttribute("data-state", "ok");
                message(box, T.none);
                box.querySelector(".sd-news-foot").style.display = "none";
            } else {
                const cached = cacheGet(appid);
                if (cached && cached.items.length) {
                    render(box, cached.items, false);
                    message(box, "");
                    box.setAttribute("data-state", "ok");
                } else {
                    message(box, T.loading);
                    box.setAttribute("data-state", "loading");
                    const moreBtn = box.querySelector(".sd-news-more");
                    if (moreBtn) moreBtn.style.display = "none";
                }
                const age = cached ? Date.now() - cached.t : Infinity;
                if (age > TTL && Date.now() - (lastFetch.get(appid) || 0) > 60000) refresh(appid);
            }
        }
        const replace = off || box.getAttribute("data-state") === "ok";
        if (replace !== inner.hasAttribute("data-sd-news")) {
            if (replace) inner.setAttribute("data-sd-news", "");
            else inner.removeAttribute("data-sd-news");
        }
        renameSection(inner, replace);
    }

    function renameSection(inner, on) {
        const feed = inner.closest("._3yTl3RiWfo-Itg-xp967wP");
        const label = feed && feed.querySelector(LABEL);
        if (!label) return;
        if (!on) {
            label.removeAttribute("data-sd-label");
            return;
        }
        if (label.getAttribute("data-sd-label") === T.title) return;
        if (!label.hasAttribute("data-sd-label")) {
            const cs = getComputedStyle(label);
            label.style.setProperty("--sd-label-fs", cs.fontSize);
            label.style.setProperty("--sd-label-ls", cs.letterSpacing);
        }
        label.setAttribute("data-sd-label", T.title);
    }

    let sdBuiltFor = "";
    function sdFreshPage() {
        let k = "";
        try { const l = (window.opener || window).SteamUIStore.WindowStore.MainWindowInstance.m_history.location; k = (l.key || "") + l.pathname; } catch (e) { return false; }
        const fresh = k !== sdBuiltFor;
        sdBuiltFor = k;
        return fresh;
    }
    let pending = false, pendingAt = 0;
    function schedule() {
        const now = performance.now();
        if (pending && now - pendingAt < 2000) return;
        pending = true;
        pendingAt = now;
        let done = false;
        const fire = function () {
            if (done) return;
            done = true;
            pending = false;
            try { ensure(); } catch (e) {}
        };
        if (sdFreshPage()) requestAnimationFrame(function () { setTimeout(fire, 0); });
        else requestAnimationFrame(fire);
        setTimeout(fire, 80);
    }

    function isOwn(n) {
        return n.nodeType !== 1 || sdOwn(n) || (n.closest && !!n.closest(".sd-news"));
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
        try { p = O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname; } catch (e) { return true; }
        if (typeof p !== "string") return true;
        if (p.indexOf("/library/app/") === 0) { sdGameAt = Date.now(); return true; }
        return Date.now() - sdGameAt < 3000;
    }
    function start() {
        if (!document.body) return setTimeout(start, 200);
        cancelSteamActivity();
        new MutationObserver(function (muts) {
            if (!sdOnGame()) return;
            for (let i = 0; i < muts.length; i++) {
                const m = muts[i];
                if (inOwn(m.target)) continue;
                for (let j = 0; j < m.addedNodes.length; j++) if (!isOwn(m.addedNodes[j])) return schedule();
                for (let j = 0; j < m.removedNodes.length; j++) if (m.removedNodes[j].nodeType === 1 && !sdHover(m.removedNodes[j])) return schedule();
            }
        }).observe(document.documentElement, { childList: true, subtree: true });
        schedule();
    }
    start();
})();
