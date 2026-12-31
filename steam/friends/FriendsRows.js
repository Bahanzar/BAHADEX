/* The game's icon or picture and the unread count on a friend's row, and the friend's state or game in a chat. */
(function () {
    if (window.__sdFriendsRows) return;
    window.__sdFriendsRows = true;
    /* In the main window the list is in a panel (FriendsPanel.js); the friends and chat windows are whole. */
    if (document.title !== "Steam" || document.documentElement.classList.contains("friendsui-container")) { start(document.documentElement); return; }
    const panel = window.__sdFriendsPanel && window.__sdFriendsPanel.host;
    if (panel) start(panel); else (window.__sdFpJobs = window.__sdFpJobs || []).push(start);

    function start(host) {

    const O = window.opener || window;
    const LIST = ".friendsListContainer .friendlistListContainer";
    const ROW = LIST + " .friend";
    let mode = "", drawn = "", modeAt = 0, counts = new Map(), last = "";

    function current() {
        const now = Date.now();
        if (now - modeAt > 2000) {
            modeAt = now;
            mode = (window.sdCssVar ? window.sdCssVar("--sd-flist") : getComputedStyle(document.documentElement).getPropertyValue("--sd-flist")).trim();
        }
        return mode;
    }
    function friendOf(row) {
        for (const k in row) {
            if (k.indexOf("__reactFiber") !== 0) continue;
            for (let f = row[k], i = 0; f && i < 10; f = f.return, i++) {
                if (f.memoizedProps && f.memoizedProps.friend) return f.memoizedProps.friend;
            }
        }
        return null;
    }
    const idOf = (fr) => (fr && (fr.accountid || (fr.persona && fr.persona.m_steamid && fr.persona.m_steamid.GetAccountID())) || 0);

    /* Showcase: Steam's wide library picture (about 300 KB) is shrunk once per game and kept in memory as a small copy. */
    const kept = O.__sdFriendArt || (O.__sdFriendArt = new Map());
    const urls = new Map(), asked = new Map(), line = [];
    let busy = 0;
    function feed() {
        try {
            for (const p of O.g_PopupManager.GetPopups()) {
                try { if (p.m_popup && p.m_popup.__sdFeedData) return p.m_popup.__sdFeedData; } catch (e) {}
            }
        } catch (e) {}
        return null;
    }
    async function shrink(src) {
        const r = await fetch(src, { credentials: "omit", signal: AbortSignal.timeout(15000) });
        if (!r.ok) throw new Error(String(r.status));
        const bmp = await createImageBitmap(await r.blob(), { resizeWidth: 640, resizeQuality: "medium" });
        const c = new OffscreenCanvas(bmp.width, bmp.height);
        c.getContext("2d").drawImage(bmp, 0, 0);
        bmp.close();
        return c.convertToBlob({ type: "image/webp", quality: 0.82 });
    }
    async function load(app) {
        const f = feed();
        const list = f && f.wideArt ? await f.wideArt(app) : ["https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/" + app + "/library_hero.jpg"];
        for (const src of list) {
            try {
                const small = await shrink(src);
                if (kept.size > 150) kept.delete(kept.keys().next().value);
                kept.set(app, small);
                return;
            } catch (e) {}
        }
    }
    function pump() {
        while (busy < 3 && line.length) {
            const app = line.shift();
            busy++;
            load(app).catch(() => {}).then(() => { busy--; if (kept.has(app)) { all(); chat(); } pump(); });
        }
    }
    function artOf(fr) {
        const app = Number(fr.persona.m_unGamePlayedAppID) || 0;
        if (!app) return "";
        if (urls.has(app)) return urls.get(app);
        if (kept.has(app)) { urls.set(app, URL.createObjectURL(kept.get(app))); return urls.get(app); }
        if (Date.now() - (asked.get(app) || 0) > 600000) { asked.set(app, Date.now()); line.push(app); pump(); }
        return "";
    }
    function pictureOf(fr) {
        let src = "";
        try { if (fr.persona && fr.persona.is_ingame) src = (current() === "showcase" && !host.classList.contains("is-strip") ? artOf(fr) : fr.current_game_icon_url) || ""; } catch (e) {}
        return /^(blob:)?https:\/\/[^"'()\\\s]+$/.test(src) ? src : "";
    }

    function paint(row) {
        const fr = friendOf(row);
        if (!fr) return;
        const icon = pictureOf(fr);
        if ((row.getAttribute("data-sd-game") || "") !== icon) {
            if (icon) {
                row.setAttribute("data-sd-game", icon);
                row.style.setProperty("--sd-game", 'url("' + icon + '")');
            } else {
                row.removeAttribute("data-sd-game");
                row.style.removeProperty("--sd-game");
            }
        }
        const name = row.querySelector(".labelHolder > :first-child");
        if (!name) return;
        const n = counts.get(idOf(fr)) || 0, text = n > 99 ? "99+" : n ? String(n) : "";
        if ((name.getAttribute("data-sd-new") || "") !== text) {
            if (text) name.setAttribute("data-sd-new", text); else name.removeAttribute("data-sd-new");
        }
    }

    function say(e, name, text) {
        if ((e.getAttribute(name) || "") === text) return;
        if (text) e.setAttribute(name, text); else e.removeAttribute(name);
    }
    function partnerOf(win) {
        for (const k in win) {
            if (k.indexOf("__reactFiber") !== 0) continue;
            for (let f = win[k], i = 0; f && i < 12; f = f.return, i++) {
                const v = f.memoizedProps && f.memoizedProps.chatView, c = v && v.chat;
                if (c) return c.chat_partner || null;
            }
        }
        return null;
    }
    /* Showcase: the friend's game above a chat of two, drawn on Steam's own empty header. */
    function playing(win, solo) {
        const head = win.querySelector(".chatHeader");
        if (!head) return;
        const fr = solo && current() === "showcase" ? partnerOf(win) : null;
        const on = !!(fr && fr.persona && fr.persona.is_ingame && fr.current_game_name);
        say(head, "data-sd-play", on ? fr.current_game_name : "");
        say(head, "data-sd-rich", (on && fr.current_game_rich_presence) || "");
        const src = on ? pictureOf(fr) : "", css = src ? 'url("' + src + '")' : "";
        if (head.style.getPropertyValue("--sd-game") !== css) { if (css) head.style.setProperty("--sd-game", css); else head.style.removeProperty("--sd-game"); }
    }
    function flag(e, name, on) { if (e.hasAttribute(name) !== on) e.toggleAttribute(name, on); }
    /* A friend's state or game on the tab, and which group chats still need Steam's bar, once the window has settled. */
    function chat(settled) {
        const on = !!current(), names = [];
        host.querySelectorAll(".chatTabList .no-drag").forEach((tab) => {
            const row = tab.querySelector(".friend"), fr = row && friendOf(row), label = row && row.querySelector(".labelHolder");
            if (!label || !fr || !fr.persona) { names.push(tab.textContent); return; }
            const game = fr.persona.is_ingame && fr.current_game_name;
            const text = on ? game || fr.localized_online_status || "" : "";
            say(label, "data-sd-sub", text);
        });
        host.querySelectorAll(".chatWindow").forEach((win) => {
            const head = win.querySelector(".chatRoomGroupHeaderName");
            playing(win, on && !head);
            if (settled) flag(win, "data-sd-bar", on && !!head && (!names.some((n) => n.includes(head.textContent.trim())) || !win.querySelector(".MemberListColumn") || !!win.querySelector(".broadcastInfoContainer")));
        });
    }

    const wait = new Set();
    let raf = 0;
    let newChat = false;
    function queue(row) {
        if (row) wait.add(row);
        if (!raf) raf = requestAnimationFrame(() => {
            raf = 0;
            const rows = Array.from(wait);
            wait.clear();
            if (newChat) { newChat = false; chat(); }
            if (current()) rows.forEach((r) => { if (r.isConnected) paint(r); });
        });
    }
    const all = () => host.querySelectorAll(ROW).forEach(queue);

    /* A message that is only a link, or has a card, gets the quiet look of ChatLinks.css. */
    const CARD = ":scope > :is(.ChatMessageOpenGraph, .SteamPublishedFile, .NonInlinedEmbed), :scope > .Panel > div:first-child > img + img";
    function link(text) {
        const a = text.firstElementChild;
        flag(text, "data-sd-link", !!a && ((a.localName === "a" && text.childNodes.length === 1) || !!text.querySelector(CARD)));
    }
    const links = (n) => n.querySelectorAll(".chatHistory .msgText").forEach(link);

    new MutationObserver((list) => {
        for (const m of list) {
            const at = m.target.nodeType === 1 ? m.target : m.target.parentElement;
            const row = at && at.closest(ROW);
            if (row) { queue(row); continue; }
            const text = at && at.closest(".msgText");
            if (text) link(text);
            m.addedNodes.forEach((n) => {
                if (n.nodeType !== 1) return;
                if (n.matches(".chatWindow, .chatHeader, .chatTabList *") || (n.firstElementChild && n.querySelector(".chatHeader"))) { newChat = true; queue(null); }
                if (n.matches(ROW)) queue(n);
                else if (n.firstElementChild) {
                    if (n.matches(".msgText")) link(n);
                    links(n);
                    n.querySelectorAll(".friend").forEach((r) => { if (r.matches(ROW)) queue(r); });
                }
            });
        }
    }).observe(host, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class"] });

    function tick() {
        if (document.hidden || host.hidden || !host.isConnected) return;
        const on = current(), was = drawn;
        drawn = on;
        if (on || was) chat(true);
        if (!on) return;
        if (on !== was) all();
        const next = new Map();
        try {
            const chats = O.g_FriendsUIApp.m_ChatStore.m_FriendChatStore;
            if (chats.GetUnreadFriendMessageCount()) {
                chats.GetFriendChatsByLastChatTime().forEach((c) => {
                    if (c.unread_message_count) next.set(c.accountid_partner, c.unread_message_count);
                });
            }
        } catch (e) { return; }
        const key = Array.from(next).join(";");
        if (key === last) return;
        last = key;
        counts = next;
        all();
    }
    host.addEventListener("sd-fp-strip", all);
    setInterval(tick, 2000);
    tick();
    links(host);
    }
})();
