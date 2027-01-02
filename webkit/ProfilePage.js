/* BAHADEX Modern Steam Profile helper
   - Lifts showcase stat rows into clickable top-right header pills
   - Upgrades Screenshot Showcase to a pure HiDPI gallery (1–4 screenshots)
   - Moves Recent Activity into a minimal section right under Status / Last Online in the sticky sidebar
   - Adds Wishlist + live count to the right sidebar (DOM-first, public Steam API fallback)
   - Builds the Player Highlights strip below the Hero card (Member Since, Total Playtime, Perfect Games, Top 3 Most Played)
     using desktop Steam RAM (0 ms on own profile) and native CM protobuf (public profiles) via StoreFriends.js. */
(function () {
  "use strict";
  if (window.__sdProfilePageInit) return;
  window.__sdProfilePageInit = true;

  function isTurkish() {
    try {
      const htmlLang = (document.documentElement.lang || "").toLowerCase();
      if (htmlLang) return htmlLang.startsWith("tr");
      return (navigator.language || "").toLowerCase().startsWith("tr");
    } catch (e) { return false; }
  }

  function bvBus() {
    if (window.__sdBV) return window.__sdBV;
    const bv = window.SteamClient && window.SteamClient.BrowserView;
    if (!bv || typeof bv.PostMessageToParent !== "function" || typeof bv.RegisterForMessageFromParent !== "function") return null;
    const subs = new Set();
    bv.RegisterForMessageFromParent((m, d) => subs.forEach((f) => { try { f(m, d); } catch (e) {} }));
    return (window.__sdBV = {
      on(f) { subs.add(f); return () => subs.delete(f); },
      post(m, d) { bv.PostMessageToParent(m, d); },
    });
  }

  function requestProfileStats(steamid, recentIds) {
    return new Promise((resolve) => {
      if (!/^\d{17}$/.test(steamid)) { resolve(null); return; }
      const bus = bvBus();
      if (!bus) { resolve(null); return; }
      const reqId = "pf-st-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
      let done = false;
      const off = bus.on((msg, raw) => {
        if (done || msg !== "sd-sf-res") return;
        let j = null;
        try { j = JSON.parse(raw); } catch (e) { return; }
        if (!j || j.reqId !== reqId) return;
        done = true;
        off();
        resolve(j.ok ? j : null);
      });
      setTimeout(() => { if (!done) { done = true; off(); resolve(null); } }, 4500);
      try { bus.post("sd-sf-req", JSON.stringify({ reqId, op: "profileStats", steamid, recentIds: recentIds || [] })); }
      catch (e) { done = true; off(); resolve(null); }
    });
  }

  function getProfileMeta() {
    const pd = (typeof window.g_rgProfileData === "object" && window.g_rgProfileData) || {};
    const rawId = pd.steamid ? String(pd.steamid) : "";
    const steamid = /^\d{17}$/.test(rawId) ? rawId : "";
    const baseUrl = String(pd.url || (location.origin + location.pathname)).replace(/\/+$/, "");
    const wlUrl = steamid
      ? "https://store.steampowered.com/wishlist/profiles/" + steamid + "/"
      : baseUrl + "/wishlist/";
    return { steamid, baseUrl, wlUrl };
  }

  function shortStatLabel(lbl, TR) {
    const l = lbl.toLowerCase();
    if (/avg\.?\s*game\s*completion|ortalama\s*oyun\s*tamamlama/i.test(l)) return TR ? "Ort. Tamamlama" : "Avg. Completion";
    if (/completed\s*games|tamamlanan\s*oyun/i.test(l)) return TR ? "Tamamlanan" : "Completed";
    if (/completed\s*sets|tamamlanan\s*set/i.test(l)) return TR ? "Set" : "Sets";
    if (/rare\s*achievements|nadir\s*başarım/i.test(l)) return TR ? "Nadir" : "Rare";
    if (/on\s*wishlist|istek\s*listesinde/i.test(l)) return TR ? "İstek Listesi" : "Wishlist";
    if (/total\s*badges\s*earned|toplam\s*rozet/i.test(l)) return TR ? "Rozet" : "Badges";
    if (/hours\s*played|saat\s*oynandı/i.test(l)) return TR ? "Saat" : "Hours";
    if (/awards\s*received|alınan\s*ödül/i.test(l)) return TR ? "Alınan" : "Received";
    if (/awards\s*given|verilen\s*ödül/i.test(l)) return TR ? "Verilen" : "Given";
    return lbl;
  }

  function liftShowcaseStats(meta, TR) {
    document.querySelectorAll(".profile_customization").forEach((card) => {
      if (card.classList.contains("has-sd-hstats")) return;
      const hd = card.querySelector(".profile_customization_header");
      if (!hd) return;
      const row = card.querySelector(".showcase_stats_row");
      const stats = row
        ? Array.from(row.querySelectorAll(".showcase_stat"))
        : Array.from(card.querySelectorAll(".showcase_stat.item_count_stat, .showcase_slot_row .showcase_stat"));
      if (!stats.length) return;

      const isGuide = !!card.querySelector(".myguide_showcase");
      const isAch = !!card.querySelector(".achievement_showcase");
      const isBadge = !!card.querySelector(".badge_showcase");
      const isWorkshop = !!card.querySelector(".myworkshop_showcase");

      const wrap = document.createElement("span");
      wrap.className = "sd-pf-hstats";
      stats.forEach((s) => {
        const valEl = s.querySelector(".value");
        const lblEl = s.querySelector(".label");
        const val = valEl ? valEl.textContent.trim() : "";
        const origLbl = lblEl ? lblEl.textContent.trim() : "";
        if (!val && !origLbl) return;
        const lbl = shortStatLabel(origLbl, TR);

        let href = s.tagName === "A" ? (s.getAttribute("href") || "") : "";
        if (!href) {
          const innerA = s.querySelector("a");
          if (innerA) href = innerA.getAttribute("href") || "";
        }
        if (href && /\/wishlist/i.test(href)) href = meta.wlUrl;
        if (!href) {
          const lower = origLbl.toLowerCase();
          if (isGuide) href = meta.baseUrl + "/myworkshopfiles/?section=guides";
          else if (isWorkshop) href = meta.baseUrl + "/myworkshopfiles/";
          else if (isBadge) href = meta.baseUrl + "/badges/";
          else if (/items?\s*owned|sahip\s*olunan\s*öğe/i.test(lower)) href = meta.baseUrl + "/inventory/";
          else if (isAch || /completion|tamamlama|perfect|mükemmel|completed|tamamlanan/i.test(lower)) {
            href = /perfect|mükemmel|completed|tamamlanan/i.test(lower)
              ? meta.baseUrl + "/games/?tab=perfect"
              : meta.baseUrl + "/games/?tab=all";
          }
        }

        const item = document.createElement(href ? "a" : "span");
        item.className = "sd-pf-hstat";
        if (href) item.href = href;
        if (lbl !== origLbl) item.title = val + " " + origLbl;
        const b = document.createElement("b");
        b.textContent = val;
        item.append(b, document.createTextNode(" " + lbl));
        wrap.append(item);
        if (!row) s.classList.add("sd-pf-stat-lifted");
      });

      if (wrap.childNodes.length) {
        hd.appendChild(wrap);
        card.classList.add("has-sd-hstats");
      }
    });
  }

  function enhanceScreenshotsAndArt() {
    document.querySelectorAll(".profile_customization.myscreenshots, .profile_customization.myvideos").forEach((card) => {
      const isVid = card.classList.contains("myvideos");
      const capEl = card.querySelector(".screenshot_showcase_itemname");
      const cap = capEl ? capEl.textContent.trim() : "";
      const prim = card.querySelector(".screenshot_showcase_primary .screenshot_showcase_screenshot");
      if (prim && cap && !prim.title) prim.title = cap;

      const rightCol = card.querySelector(".screenshot_showcase_rightcol");
      const smalls = rightCol
        ? Array.from(rightCol.querySelectorAll(".screenshot_showcase_smallscreenshot:not(.screenshot_count)"))
        : [];
      if (smalls.length > 0) {
        card.classList.add("sd-pf-sc-multi");
        rightCol.style.setProperty("--sc-rows", String(Math.min(3, smalls.length)));
      }
      if (!isVid) {
        smalls.forEach((slot) => {
          const im = slot.querySelector("img");
          if (im && im.src && im.src.indexOf("images.steamusercontent.com") !== -1 && im.src.indexOf("imw=100") !== -1) {
            im.src = im.src.replace(/imw=\d+/, "imw=320").replace(/imh=\d+/, "imh=180");
          }
        });
      }
    });

    document.querySelectorAll(".profile_customization.myart").forEach((card) => {
      const capEl = card.querySelector(".screenshot_showcase_itemname");
      const cap = capEl ? capEl.textContent.trim() : "";
      const prim = card.querySelector(".screenshot_showcase_primary .screenshot_showcase_screenshot");
      if (prim && cap && !prim.title) prim.title = cap;
      const rightCol = card.querySelector(".screenshot_showcase_rightcol");
      const smalls = rightCol
        ? Array.from(rightCol.querySelectorAll(".screenshot_showcase_smallscreenshot:not(.screenshot_count)"))
        : [];
      if (smalls.length > 0) {
        card.classList.add("sd-pf-art-multi");
      } else {
        card.classList.add("sd-pf-art-single");
      }
    });
  }

  function classifySidebarLink(href, label) {
    const h = (href || "").toLowerCase();
    const l = (label || "").toLowerCase();
    if (h.indexOf("/games") !== -1 || h.indexOf("/wishlist") !== -1 || h.indexOf("/inventory") !== -1 || h.indexOf("/badges") !== -1) return "lib";
    if (h.indexOf("/friends") !== -1 || h.indexOf("/groups") !== -1 || h.indexOf("/awards") !== -1) return "social";
    if (h.indexOf("/screenshots") !== -1 || h.indexOf("/videos") !== -1 || h.indexOf("/recommended") !== -1 || h.indexOf("/myworkshopfiles") !== -1 || h.indexOf("/images") !== -1) return "content";
    if (l.indexOf("friend") !== -1 || l.indexOf("arkadaş") !== -1 || l.indexOf("group") !== -1 || l.indexOf("grup") !== -1 || l.indexOf("award") !== -1 || l.indexOf("ödül") !== -1) return "social";
    return "content";
  }

  function sidebarLinkOrder(href) {
    const h = (href || "").toLowerCase();
    if (h.indexOf("/games") !== -1) return 10;
    if (h.indexOf("/wishlist") !== -1) return 20;
    if (h.indexOf("/badges") !== -1) return 30;
    if (h.indexOf("/inventory") !== -1) return 40;
    if (h.indexOf("/screenshots") !== -1) return 110;
    if (h.indexOf("/images") !== -1) return 120;
    if (h.indexOf("/recommended") !== -1) return 130;
    if (h.indexOf("/videos") !== -1) return 140;
    if (h.indexOf("section=guides") !== -1) return 150;
    if (h.indexOf("/myworkshopfiles") !== -1) return 160;
    if (h.indexOf("/friends") !== -1) return 210;
    if (h.indexOf("/groups") !== -1) return 220;
    if (h.indexOf("/awards") !== -1) return 230;
    return 190;
  }

  function buildGroupedSidebarMenu(TR) {
    const rightCol = document.querySelector(".profile_rightcol");
    if (!rightCol || rightCol.querySelector(".sd-pf-smenu")) return;

    const commonFrdA = rightCol.querySelector(".profile_friend_links .profile_in_common a");
    const commonGrpA = rightCol.querySelector(".profile_group_links .profile_in_common a");
    const extractNum = (a) => {
      if (!a) return "";
      const m = (a.textContent || "").match(/\d[\d.,]*/);
      return m ? m[0] : "";
    };
    const commonFrdNum = extractNum(commonFrdA);
    const commonGrpNum = extractNum(commonGrpA);

    const groups = { lib: [], content: [], social: [] };
    const seen = Object.create(null);
    rightCol.querySelectorAll(".profile_count_link:not(.sd-pf-common-link) > a").forEach((a) => {
      const lblEl = a.querySelector(".count_link_label");
      if (!lblEl) return;
      const label = lblEl.textContent.trim();
      const totEl = a.querySelector(".profile_count_link_total");
      const count = totEl ? totEl.textContent.trim() : "";
      const href = a.getAttribute("href") || "";
      if (!label || !href) return;
      const key = href + "|" + label;
      if (seen[key]) return;
      seen[key] = true;

      const grp = classifySidebarLink(href, label);
      const lower = href.toLowerCase();
      let common = null;
      if (lower.indexOf("/friends") !== -1 && commonFrdNum && commonFrdA) {
        common = { num: commonFrdNum, origA: commonFrdA };
      } else if (lower.indexOf("/groups") !== -1 && commonGrpNum && commonGrpA) {
        common = { num: commonGrpNum, origA: commonGrpA };
      }
      groups[grp].push({
        label,
        count,
        href,
        order: sidebarLinkOrder(href),
        isWishlist: lower.indexOf("/wishlist") !== -1,
        common,
      });
    });

    const totalItems = groups.lib.length + groups.content.length + groups.social.length;
    if (!totalItems) return;

    ["lib", "content", "social"].forEach((k) => {
      groups[k].sort((a, b) => a.order - b.order);
    });

    const menu = document.createElement("div");
    menu.className = "sd-pf-smenu";

    const defs = [
      { key: "lib", title: TR ? "Kütüphane" : "Library" },
      { key: "content", title: TR ? "İçerik" : "Content" },
      { key: "social", title: TR ? "Sosyal" : "Social" },
    ];
    const commonWord = TR ? "ortak" : "common";

    defs.forEach((def) => {
      const list = groups[def.key];
      if (!list.length) return;
      const sec = document.createElement("div");
      sec.className = "sd-pf-mg";

      const hd = document.createElement("div");
      hd.className = "sd-pf-mg-title";
      hd.textContent = def.title;
      sec.append(hd);

      const itemsWrap = document.createElement("div");
      itemsWrap.className = "sd-pf-mg-items";

      list.forEach((item, idx) => {
        const isOddLast = def.key !== "social" && list.length % 2 === 1 && idx === list.length - 1;
        const isWide = def.key === "social" || isOddLast;

        const row = document.createElement("div");
        row.className = "sd-pf-mi" + (item.count ? "" : " is-nocount") + (isWide ? " is-wide" : "");
        if (item.isWishlist) row.dataset.kind = "wishlist";

        const hit = document.createElement("a");
        hit.className = "sd-pf-mi-hit";
        hit.href = item.href;
        hit.setAttribute("aria-label", item.label + (item.count ? " " + item.count : ""));
        row.append(hit);

        const lbl = document.createElement("span");
        lbl.className = "sd-pf-mi-lbl";
        lbl.textContent = item.label;
        row.append(lbl);

        if (item.common) {
          const pill = document.createElement("span");
          pill.className = "sd-pf-common-pill";
          pill.setAttribute("role", "button");
          pill.setAttribute("tabindex", "0");
          pill.textContent = item.common.num + " " + commonWord;
          if (item.common.origA.parentElement) {
            pill.title = item.common.origA.parentElement.textContent.replace(/\s+/g, " ").trim();
          }
          const origA = item.common.origA;
          const activate = (e) => {
            e.preventDefault();
            e.stopPropagation();
            const h = origA.getAttribute("href") || "";
            if (h.indexOf("javascript:") === 0) {
              try { origA.click(); } catch (err) {}
            } else if (h) {
              window.location.href = h;
            }
          };
          pill.addEventListener("click", activate);
          pill.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") activate(e);
          });
          row.append(pill);
        }

        if (item.count) {
          const val = document.createElement("span");
          val.className = "sd-pf-mi-val";
          val.textContent = item.count;
          row.append(val);
        }

        itemsWrap.append(row);
      });

      sec.append(itemsWrap);
      menu.append(sec);
    });

    rightCol.classList.add("sd-pf-has-smenu");
    rightCol.appendChild(menu);
  }

  function syncSidebarWishlistCount(countTxt) {
    if (!countTxt) return;
    const tile = document.querySelector('.sd-pf-smenu .sd-pf-mi[data-kind="wishlist"]');
    if (!tile) return;
    let val = tile.querySelector(".sd-pf-mi-val");
    if (!val) {
      val = document.createElement("span");
      val.className = "sd-pf-mi-val";
      tile.append(val);
    }
    val.textContent = countTxt;
    tile.classList.remove("is-nocount");
    const hit = tile.querySelector(".sd-pf-mi-hit");
    const lbl = tile.querySelector(".sd-pf-mi-lbl");
    if (hit && lbl) hit.setAttribute("aria-label", lbl.textContent + " " + countTxt);
  }

  function makeSteamFallbackSvg() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "sd-pf-sr-fb");
    svg.setAttribute("aria-hidden", "true");
    const p = document.createElementNS(ns, "path");
    p.setAttribute("fill", "currentColor");
    p.setAttribute("d", "M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658a3.387 3.387 0 0 1 1.912-.588c.064 0 .127.003.19.008l2.861-4.142V8.91a4.528 4.528 0 0 1 4.524-4.524 4.528 4.528 0 0 1 4.524 4.524 4.528 4.528 0 0 1-4.524 4.524h-.105l-4.076 2.911c0 .052.004.105.004.159a3.392 3.392 0 0 1-3.39 3.39 3.398 3.398 0 0 1-3.32-2.725L.459 15.26C1.816 20.305 6.428 24 11.979 24 18.627 24 24 18.627 24 12S18.627 0 11.979 0zM7.54 18.21l-1.473-.61a2.54 2.54 0 0 0 4.847-.987 2.54 2.54 0 0 0-2.54-2.54c-.106 0-.21.007-.312.02l1.522.63a1.869 1.869 0 0 1-1.504 3.487zm11.415-9.3a3.018 3.018 0 0 0-3.015-3.015 3.018 3.018 0 0 0-3.015 3.015 3.018 3.018 0 0 0 3.015 3.015 3.018 3.018 0 0 0 3.015-3.015zm-5.273-.005a2.264 2.264 0 0 1 2.262-2.262 2.264 2.264 0 0 1 2.262 2.262 2.264 2.264 0 0 1-2.262 2.262 2.264 2.264 0 0 1-2.262-2.262z");
    svg.append(p);
    return svg;
  }

  function moveRecentToSidebar(meta, TR) {
    const recentWrap = document.querySelector(".recent_games");
    const recentCard = recentWrap ? recentWrap.closest(".profile_customization") : null;
    const rightCol = document.querySelector(".profile_rightcol");
    if (!recentCard || !rightCol || rightCol.querySelector(".sd-pf-srecent")) return [];

    const games = Array.from(recentWrap.querySelectorAll(".recent_game"));
    if (!games.length) return [];

    recentCard.classList.add("sd-pf-recent-src");
    const recentIds = [];

    const sec = document.createElement("div");
    sec.className = "sd-pf-srecent";

    const hd = document.createElement("a");
    hd.className = "sd-pf-srecent-hd";
    hd.href = meta.baseUrl + "/games/?tab=recent";
    const hb = document.createElement("b");
    hb.textContent = TR ? "Son Aktiviteler" : "Recent Activity";
    const hs = document.createElement("span");
    const raw2wEl = recentCard.querySelector(".recentgame_recentplaytime");
    const raw2w = raw2wEl ? raw2wEl.textContent.trim() : "";
    const hrsM = raw2w.match(/([\d.,]+)/);
    hs.textContent = hrsM ? (hrsM[1] + (TR ? " sa / 2 hf" : " h / 2w")) : raw2w;
    hd.append(hb, hs);
    sec.append(hd);

    const list = document.createElement("div");
    list.className = "sd-pf-srecent-list";
    games.slice(0, 3).forEach((g) => {
      const aSrc = g.querySelector(".game_name a");
      const detEl = g.querySelector(".game_info_details");
      const det = detEl ? detEl.textContent.replace(/\s+/g, " ").trim() : "";
      const achEl = g.querySelector(".game_info_achievement_summary");
      const achTxt = achEl ? achEl.textContent.replace(/\s+/g, " ").trim() : "";
      const achM = achTxt.match(/(\d+)\s*(?:of|\/)\s*(\d+)/i);
      const href = aSrc ? aSrc.href : (meta.baseUrl + "/games/?tab=recent");
      const appM = href.match(/\/app\/(\d+)/);
      const appid = appM ? Number(appM[1]) : 0;
      if (appid > 0) recentIds.push(appid);

      const row = document.createElement("a");
      row.className = "sd-pf-sr-row";
      row.href = href;
      if (appid) row.dataset.appid = String(appid);
      const tipParts = [aSrc ? aSrc.textContent.trim() : ""];
      if (det) tipParts.push(det);
      if (achM) tipParts.push(achM[1] + "/" + achM[2] + (TR ? " başarım" : " achievements"));
      row.title = tipParts.filter(Boolean).join(" · ");

      const ico = document.createElement("span");
      ico.className = "sd-pf-sr-ico";
      ico.append(makeSteamFallbackSvg());
      row.append(ico);

      const info = document.createElement("div");
      info.className = "sd-pf-sr-info";
      const top = document.createElement("div");
      top.className = "sd-pf-sr-top";
      const nm = document.createElement("b");
      nm.textContent = aSrc ? aSrc.textContent.trim() : "";
      const hm = document.createElement("small");
      hm.className = "sd-pf-sr-hrs";
      top.append(nm, hm);
      info.append(top);

      if (achM) {
        const got = Number(achM[1]) || 0;
        const tot = Number(achM[2]) || 0;
        if (tot > 0) {
          const pct = Math.min(100, Math.round((got / tot) * 100));
          const aw = document.createElement("div");
          aw.className = "sd-pf-sr-ach";
          const bar = document.createElement("span");
          bar.className = "sd-pf-sr-bar" + (got >= tot ? " is-done" : "");
          const fi = document.createElement("i");
          fi.style.width = Math.max(pct > 0 ? 4 : 0, pct) + "%";
          bar.append(fi);
          aw.append(bar);
          info.append(aw);
        }
      }

      row.append(info);
      list.append(row);
    });
    sec.append(list);

    const statusInfo = rightCol.querySelector(".responsive_status_info");
    if (statusInfo && statusInfo.nextSibling) rightCol.insertBefore(sec, statusInfo.nextSibling);
    else if (statusInfo) rightCol.appendChild(sec);
    else rightCol.insertBefore(sec, rightCol.firstChild);

    return recentIds;
  }

  function fillRecentIcons(iconMap) {
    if (!iconMap || typeof iconMap !== "object") return;
    document.querySelectorAll(".sd-pf-sr-row[data-appid]").forEach((row) => {
      const id = row.dataset.appid;
      const ico = row.querySelector(".sd-pf-sr-ico");
      if (!ico || ico.classList.contains("has-img")) return;
      const raw = iconMap[id];
      if (!raw) return;
      let src = "";
      if (/^[0-9a-f]{32,64}$/i.test(raw)) {
        src = "https://shared.fastly.steamstatic.com/community_assets/images/apps/" + Number(id) + "/" + raw + ".jpg";
      } else if (/^https:\/\/(?:shared|cdn|media)\.[a-z0-9.-]+\.(?:steamstatic|steampowered)\.com\//i.test(raw)) {
        src = raw;
      }
      if (!src) return;
      const im = document.createElement("img");
      im.alt = "";
      im.loading = "eager";
      im.addEventListener("load", () => {
        if (im.naturalWidth > 0) ico.classList.add("has-img");
      });
      im.addEventListener("error", () => {
        im.remove();
      });
      im.src = src;
      ico.append(im);
    });
  }

  function addSidebarWishlist(meta, TR) {
    const linksWrap = document.querySelector(".profile_rightcol .profile_item_links");
    if (!linksWrap || linksWrap.querySelector(".sd-pf-wishlist-link") || linksWrap.querySelector('a[href*="/wishlist"]')) return;

    const domStat = document.querySelector('.showcase_stat[href*="/wishlist"]');
    const domVal = domStat ? domStat.querySelector(".value") : null;
    const domCount = domVal ? domVal.textContent.trim() : "";

    const row = document.createElement("div");
    row.className = "profile_count_link ellipsis sd-pf-wishlist-link";
    const a = document.createElement("a");
    a.href = meta.wlUrl;
    const lbl = document.createElement("span");
    lbl.className = "count_link_label";
    lbl.textContent = TR ? "İstek Listesi" : "Wishlist";
    const tot = document.createElement("span");
    tot.className = "profile_count_link_total";
    tot.textContent = domCount;
    a.append(lbl, tot);
    row.append(a);

    const gamesAnchor = linksWrap.querySelector('a[href*="/games"]');
    const gamesRow = gamesAnchor ? gamesAnchor.closest(".profile_count_link") : null;
    if (gamesRow && gamesRow.nextSibling) linksWrap.insertBefore(row, gamesRow.nextSibling);
    else if (gamesRow) linksWrap.appendChild(row);
    else linksWrap.insertBefore(row, linksWrap.firstChild);

    if (!domCount && meta.steamid) {
      const opts = { credentials: "omit" };
      if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) opts.signal = AbortSignal.timeout(8000);
      fetch("https://api.steampowered.com/IWishlistService/GetWishlistItemCount/v1/?steamid=" + meta.steamid, opts)
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          const n = j && j.response ? Number(j.response.count) : 0;
          if (n > 0) {
            const txt = n.toLocaleString(TR ? "tr-TR" : "en-US");
            if (tot.isConnected) tot.textContent = txt;
            syncSidebarWishlistCount(txt);
          }
        })
        .catch(() => {});
    }
  }

  function parseMemberDate(raw) {
    if (!raw) return null;
    const clean = String(raw).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const trMonths = {
      oca: 0, ocak: 0, şub: 1, şubat: 1, sub: 1, subat: 1, mar: 2, mart: 2, nis: 3, nisan: 3,
      may: 4, mayıs: 4, mayis: 4, haz: 5, haziran: 5, tem: 6, temmuz: 6, ağu: 7, ağustos: 7, agu: 7, agustos: 7,
      eyl: 8, eylül: 8, eylul: 8, eki: 9, ekim: 9, kas: 10, kasım: 10, kasim: 10, ara: 11, aralık: 11, aralik: 11,
    };
    const enMonths = {
      jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2, apr: 3, april: 3,
      may: 4, jun: 5, june: 5, jul: 6, july: 6, aug: 7, august: 7,
      sep: 8, sept: 8, september: 8, oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11,
    };
    let m = clean.match(/(\d{1,2})\s+([A-Za-zÇĞİÖŞÜçğıöşü]+)[,.]?\s+(\d{4})/);
    if (m) {
      const k = m[2].toLowerCase();
      const mon = k in enMonths ? enMonths[k] : (k in trMonths ? trMonths[k] : -1);
      if (mon >= 0) return new Date(Number(m[3]), mon, Number(m[1]));
    }
    m = clean.match(/([A-Za-zÇĞİÖŞÜçğıöşü]+)\s+(\d{1,2})[,.]?\s+(\d{4})/);
    if (m) {
      const k = m[1].toLowerCase();
      const mon = k in enMonths ? enMonths[k] : (k in trMonths ? trMonths[k] : -1);
      if (mon >= 0) return new Date(Number(m[3]), mon, Number(m[2]));
    }
    return null;
  }

  async function resolveMemberSince(meta) {
    /* 1. Try DOM tooltips first (0 network requests) */
    const tips = [];
    document.querySelectorAll('.favorite_badge_icon[data-tooltip-html], .profile_badges_badge [data-tooltip-html], a[href*="/badges/1"] [data-tooltip-html]').forEach((el) => {
      const t = el.getAttribute("data-tooltip-html");
      if (t) tips.push(t);
    });
    for (let i = 0; i < tips.length; i++) {
      if (/member since|üyelik|service|hizmet/i.test(tips[i])) {
        const d = parseMemberDate(tips[i]);
        if (d && !isNaN(d.getTime())) return d;
      }
    }
    /* 2. Lightweight 5 KB profile XML fallback */
    try {
      const opts = { credentials: "same-origin" };
      if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) opts.signal = AbortSignal.timeout(8000);
      const r = await fetch(meta.baseUrl + "/?xml=1", opts);
      if (!r.ok) return null;
      const xml = await r.text();
      const m = xml.match(/<memberSince>([^<]+)<\/memberSince>/);
      if (m) {
        const d = parseMemberDate(m[1]);
        if (d && !isNaN(d.getTime())) return d;
      }
    } catch (e) {}
    return null;
  }

  function fillRecent2wHours(stats, TR) {
    const map = stats && stats.recent2w;
    if (!map || typeof map !== "object") return;
    const NUM = TR ? "tr-TR" : "en-US";
    document.querySelectorAll(".sd-pf-sr-row[data-appid]").forEach((row) => {
      const id = row.dataset.appid;
      const mins = Number(map[id]) || 0;
      const el = row.querySelector(".sd-pf-sr-hrs");
      if (!el || !(mins > 0)) return;
      if (mins >= 60) {
        const hrs = Math.round((mins / 60) * 10) / 10;
        el.textContent = hrs.toLocaleString(NUM, { maximumFractionDigits: 1 }) + (TR ? " sa" : " h");
      } else {
        el.textContent = mins + (TR ? " dk" : " m");
      }
    });
  }

  function renderHighlights(meta, TR, sinceDate, stats) {
    const hdr = document.querySelector(".profile_header");
    if (!hdr) return;

    const NUM = TR ? "tr-TR" : "en-US";
    const facts = [];

    if (sinceDate && !isNaN(sinceDate.getTime())) {
      const now = new Date();
      let yrs = now.getFullYear() - sinceDate.getFullYear();
      const mDiff = now.getMonth() - sinceDate.getMonth();
      if (mDiff < 0 || (mDiff === 0 && now.getDate() < sinceDate.getDate())) yrs--;
      yrs = Math.max(0, yrs);
      const sinceLbl = sinceDate.toLocaleDateString(NUM, { month: "short", year: "numeric" });
      const valTxt = yrs >= 1
        ? (TR ? yrs + " Yıl" : yrs + (yrs === 1 ? " Year" : " Years"))
        : (TR ? "< 1 Yıl" : "< 1 Year");
      facts.push({
        k: TR ? "Steam Üyeliği" : "Member Since",
        v: valTxt,
        sub: sinceLbl,
        href: meta.baseUrl + "/badges/1",
        cls: "",
      });
    }

    if (stats && stats.totalHours > 0) {
      facts.push({
        k: TR ? "Toplam Süre" : "Total Playtime",
        v: stats.totalHours.toLocaleString(NUM) + (TR ? " sa" : " h"),
        sub: "",
        href: meta.baseUrl + "/games/?tab=all",
        cls: "",
      });
    }

    let perfectCnt = (stats && stats.perfectGames > 0) ? stats.perfectGames : 0;
    if (!perfectCnt) {
      document.querySelectorAll(".showcase_stat").forEach((s) => {
        if (perfectCnt) return;
        const l = (s.querySelector(".label") && s.querySelector(".label").textContent) || "";
        if (/perfect|mükemmel|completed\s*games|tamamlanan\s*oyun/i.test(l)) {
          const v = (s.querySelector(".value") && s.querySelector(".value").textContent) || "";
          const n = Number(v.replace(/[^\d]/g, ""));
          if (n > 0) perfectCnt = n;
        }
      });
    }
    if (perfectCnt > 0) {
      facts.push({
        k: TR ? "Mükemmel Oyun" : "Perfect Games",
        v: "★ " + perfectCnt.toLocaleString(NUM),
        sub: "",
        href: meta.baseUrl + "/games/?tab=perfect",
        cls: "is-gold",
      });
    }

    const top3 = (stats && Array.isArray(stats.top3)) ? stats.top3.filter((g) => g && g.hrs > 0).slice(0, 3) : [];
    if (!facts.length && !top3.length) return;

    let hl = hdr.querySelector(".sd-pf-highlights");
    if (hl) hl.remove();
    hl = document.createElement("div");
    hl.className = "sd-pf-highlights" + (!top3.length ? " is-facts-only" : !facts.length ? " is-top-only" : "");

    if (facts.length) {
      const fw = document.createElement("div");
      fw.className = "sd-pf-hl-facts";
      facts.forEach((f) => {
        const box = document.createElement(f.href ? "a" : "div");
        box.className = "sd-pf-hl-fact" + (f.cls ? " " + f.cls : "");
        if (f.href) box.href = f.href;
        const ke = document.createElement("span");
        ke.className = "sd-pf-hl-k";
        ke.textContent = f.k;
        const ve = document.createElement("span");
        ve.className = "sd-pf-hl-v";
        ve.textContent = f.v;
        if (f.sub) {
          const sm = document.createElement("small");
          sm.textContent = f.sub;
          ve.append(sm);
        }
        box.append(ke, ve);
        fw.append(box);
      });
      hl.append(fw);
    }

    if (top3.length) {
      const topWrap = document.createElement("div");
      topWrap.className = "sd-pf-hl-top";
      const topK = document.createElement("span");
      topK.className = "sd-pf-hl-k";
      topK.textContent = TR ? "En Çok Oynanan" : "Most Played";
      const topGrid = document.createElement("div");
      topGrid.className = "sd-pf-hl-games";
      top3.forEach((g, idx) => {
        const a = document.createElement("a");
        a.className = "sd-pf-hl-game is-r" + (idx + 1);
        a.href = "https://store.steampowered.com/app/" + Number(g.appid) + "/";
        a.title = g.name + " · " + g.hrs.toLocaleString(NUM) + (TR ? " saat" : " hrs");
        const rk = document.createElement("em");
        rk.className = "sd-pf-hl-rk";
        rk.textContent = String(idx + 1);
        const b = document.createElement("b");
        b.textContent = g.name;
        const sm = document.createElement("small");
        sm.textContent = g.hrs.toLocaleString(NUM) + (TR ? " sa" : " h");
        a.append(rk, b, sm);
        topGrid.append(a);
      });
      topWrap.append(topK, topGrid);
      hl.append(topWrap);
    }

    hdr.appendChild(hl);
  }

  async function enhanceInGameStatus(meta) {
    const box = document.querySelector(".responsive_status_info");
    const ig = box ? box.querySelector(".profile_in_game.in-game") : null;
    if (!box || !ig || box.querySelector(".sd-pf-ig-art")) return;
    const nameEl = ig.querySelector(".profile_in_game_name");
    const gameName = nameEl ? nameEl.textContent.trim().toLowerCase() : "";

    let appid = 0;
    let fallbackSrc = "";
    /* 1. Try matching currently played game against Recent Activity already in DOM (0 requests) */
    if (gameName) {
      document.querySelectorAll(".recent_game").forEach((g) => {
        if (appid) return;
        const a = g.querySelector(".game_name a");
        if (!a || a.textContent.trim().toLowerCase() !== gameName) return;
        const m = (a.href || "").match(/\/app\/(\d+)/);
        if (m) appid = Number(m[1]);
        const cap = g.querySelector(".game_capsule");
        if (cap && cap.src) fallbackSrc = cap.src;
      });
    }
    /* 2. Fallback: lightweight Steam miniprofile JSON (~500 bytes) */
    if (!appid && meta.steamid) {
      try {
        const acct = String(BigInt(meta.steamid) - 76561197960265728n);
        const opts = { credentials: "same-origin" };
        if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) opts.signal = AbortSignal.timeout(6000);
        const r = await fetch("https://steamcommunity.com/miniprofile/" + acct + "/json", opts);
        if (r.ok) {
          const j = await r.json();
          const gid = j && j.in_game && Number(j.in_game.game_id);
          if (gid > 0) appid = gid;
        }
      } catch (e) {}
    }

    const primarySrc = appid > 0
      ? "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/" + appid + "/header.jpg"
      : fallbackSrc;
    if (!primarySrc) return;

    const art = document.createElement("img");
    art.className = "sd-pf-ig-art";
    art.alt = "";
    art.loading = "eager";
    let triedFallback = false;
    art.addEventListener("error", () => {
      if (!triedFallback && fallbackSrc && art.src !== fallbackSrc) {
        triedFallback = true;
        art.src = fallbackSrc;
      } else {
        art.remove();
        box.classList.remove("is-ingame-art");
      }
    });
    art.src = primarySrc;
    box.insertBefore(art, box.firstChild);
    box.classList.add("is-ingame-art");
  }

  function boot() {
    if (!document.querySelector(".no_header.profile_page")) return;
    const TR = isTurkish();
    const meta = getProfileMeta();

    liftShowcaseStats(meta, TR);
    enhanceScreenshotsAndArt();
    const recentIds = moveRecentToSidebar(meta, TR);
    addSidebarWishlist(meta, TR);
    buildGroupedSidebarMenu(TR);
    enhanceInGameStatus(meta);

    /* Populate Player Highlights footer, 2-week Recent Activity hours & square game icons */
    Promise.all([
      resolveMemberSince(meta),
      requestProfileStats(meta.steamid, recentIds),
    ]).then(([sinceDate, stats]) => {
      fillRecent2wHours(stats, TR);
      if (stats && stats.recentIcons) fillRecentIcons(stats.recentIcons);
      renderHighlights(meta, TR, sinceDate, stats);
    }).catch(() => {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
