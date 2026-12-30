/* Setting "Friends Window" = Inside Steam: Steam's own friends list and chats, drawn in a panel of the main window. */
(function () {
    "use strict";
    if (window.__sdFriendsPanel) return;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
    const lang = (() => { try { return new URLSearchParams(O.location.search).get("LANGUAGE") || ""; } catch (e) { return ""; } })() || root.lang || navigator.language || "";
    const TR = /^(turkish|tr)/i.test(lang);
    const T = TR ? { name: "Arkadaşlar", fold: "Katla", unfold: "Aç", size: "Genişliği değiştir", pin: "Sayfanın yanında sabit tut", unpin: "Sayfanın üstünde aç", chats: "Sohbetler", back: "Listeye dön", beside: "Listenin yanında göster", within: "Listenin yerinde göster", talk: (n) => n > 1 ? "Sohbetlere dön (" + n + " açık)" : "Sohbete dön", own: "Ayrı pencerede aç", close: "Sohbetleri kapat" }
        : { name: "Friends", fold: "Fold", unfold: "Unfold", size: "Change the width", pin: "Keep it beside the page", unpin: "Open it over the page", chats: "Chats", back: "Back to the list", beside: "Show beside the list", within: "Show in place of the list", talk: (n) => n > 1 ? "Back to the chats (" + n + " open)" : "Back to the chat", own: "Open in its own window", close: "Close chats" };
    const PIN = "sd-fp-pin", OPEN = "sd-fp-open", FOLD = "sd-fp-fold", WIDTH = "sd-fp-width", FOUND = "sd-fp-parts", W0 = 300, W_MIN = 240, W_MAX = 460, SNAP = 170, ROOM = 760, STRIP = 68, REST = 120000, CHAT = "sd-fp-chat-width", C0 = 420, C_MIN = 340, C_MAX = 760, BESIDE = "sd-fp-chat-beside";
    const keep = {
        get(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } },
        set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} },
    };
    const cssVar = (n) => (window.sdCssVar ? window.sdCssVar(n) : getComputedStyle(root).getPropertyValue(n)).trim();
    const app = () => { try { return O.g_FriendsUIApp || null; } catch (e) { return null; } };

    /* Unpinned, the panel stands over the page and starts closed. Pinned, the page makes room for it. */
    let pinned = keep.get(PIN) === "1", open = pinned && keep.get(OPEN) === "1", folded = keep.get(FOLD) === "1", beside = keep.get(BESIDE) === "1";
    let host = null, foldBtn, pinBtn, besideBtn, talkBtn, body, chatBox, chatBody, tree = null, starting = false, asked = false, tries = 0, rest = 0, width = Math.min(W_MAX, Math.max(W_MIN, parseInt(keep.get(WIDTH), 10) || W0)), chatWidth = Math.min(C_MAX, Math.max(C_MIN, parseInt(keep.get(CHAT), 10) || C0));

    /* Steam's pieces have no lasting names: each is known by words in its code, kept until Steam's files change. */
    const SIGNS = {
        list: (s) => s.startsWith("class") && s.includes("StartSearchOnKeyPress") && s.includes("m_animationTabLabelCollapse"),
        wrap: (s) => s.length < 1500 && s.includes("useActiveCMInterface") && s.includes("useStorage") && s.includes("IN_GAMEPADUI:!1"),
        owner: (s) => s.length < 1500 && s.includes("ownerWindow") && s.includes("dragover") && s.includes("OnWindowBecameVisible"),
        chat: (s) => s.startsWith("class") && s.includes("emptyChatDialogs") && s.includes("OnHTMLKeyEvent"),
        menu: (s) => s.startsWith("function") && s.length < 6000 && s.includes("GetSpellingSuggestions") && s.includes("ContextMenu_Copy"),
    };
    const codeOf = (f) => { try { return typeof f === "function" ? Function.prototype.toString.call(f) : ""; } catch (e) { return ""; } };
    async function pieces() {
        const load = O.Function("u", "return import(u)"), keys = Object.keys(SIGNS), out = {}, at = {};
        const files = Array.from(new Set(O.performance.getEntriesByType("resource").filter((e) => /steamloopback\.host\/.*chunk~[^/]*\.js/.test(e.name)).sort((a, b) => (b.decodedBodySize || 0) - (a.decodedBodySize || 0)).map((e) => e.name)));
        let was = {};
        try { was = JSON.parse(keep.get(FOUND)) || {}; } catch (e) {}
        const same = was.of === files[0];
        for (const k of keys) {
            const [file, name] = Array.isArray(was[k]) ? was[k] : [];
            if (!file || !files.includes(file)) continue;
            try { const f = (await load(file))[name]; if (SIGNS[k](codeOf(f))) { out[k] = f; at[k] = was[k]; } } catch (e) {}
        }
        const open = keys.filter((k) => !out[k] && !(same && was[k] === ""));
        for (const file of open.length ? files.slice(0, 16) : []) {
            if (open.every((k) => out[k])) break;
            let m = null;
            try { m = await load(file); } catch (e) { continue; }
            for (const name of Object.keys(m)) {
                const s = codeOf(m[name]);
                if (s) for (const k of open) if (!out[k] && SIGNS[k](s)) { out[k] = m[name]; at[k] = [file, name]; }
            }
        }
        if (!out.list || !out.wrap || !out.owner) return null;
        if (open.length) { keys.forEach((k) => { at[k] = at[k] || ""; }); at.of = files[0]; keep.set(FOUND, JSON.stringify(at)); }
        return out;
    }

    function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
    /* A menu that Steam draws in the page would reach under a store page: it is moved back over the panel. */
    function keepIn() {
        if (!web()) return;
        let n = 0, by = 0;
        const look = () => {
            const m = document.querySelector(".visible.ready"), a = m && m.getBoundingClientRect(), h = host.getBoundingClientRect();
            if (a && a.width) {
                const more = root.getAttribute("data-sd-fp") === "right" ? Math.max(0, h.left + 6 - a.left) : Math.min(0, h.right - 6 - a.right);
                if (Math.abs(more) >= 1) m.style.translate = (by += Math.round(more)) + "px";
            }
            if (++n < 40) requestAnimationFrame(look);
        };
        requestAnimationFrame(look);
    }
    function button(cls, path, run, text) {
        const b = el("button", cls);
        b.type = "button";
        b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>';
        b.addEventListener("click", run);
        if (text) name(b, text);
        return b;
    }
    function grip(cls, onDrag, reset) {
        const g = el("div", "sd-fp-grip " + cls);
        g.title = T.size;
        g.addEventListener("pointerdown", (e) => drag(e, onDrag));
        g.addEventListener("dblclick", reset);
        return g;
    }
    /* The chats have the list's place, and with it its width. */
    const inPlace = () => host.classList.contains("is-one") && !strip;
    function back() { talk = false; layout(); host.focus({ preventScroll: true }); }
    function build() {
        host = el("aside", "sd-fp friendsui-container client_chat_frame");
        host.id = "sd-fp";
        host.setAttribute("aria-label", T.name);
        body = el("div", "sd-fp-body");
        foldBtn = button("sd-fp-key sd-fp-fold", "M11 6l-6 6 6 6M18.5 6l-6 6 6 6", () => {
            if (tight) peek = !peek;
            else { folded = !folded; keep.set(FOLD, folded ? "1" : ""); }
            layout();
        });
        pinBtn = button("sd-fp-key sd-fp-pin", "M9 4h6l-.8 6 3.3 3.5v1.5h-11v-1.5L9.8 10zM12 15v5.5", () => {
            pinned = !pinned;
            folded = peek = false;
            keep.set(PIN, pinned ? "1" : "");
            keep.set(OPEN, pinned ? "1" : "");
            keep.set(FOLD, "");
            layout();
        });
        talkBtn = button("sd-fp-key sd-fp-talk", "M9.5 5.5L16 12l-6.5 6.5", () => front());
        const side = el("div", "sd-fp-side");
        side.append(body, talkBtn, pinBtn, foldBtn, grip("", (w) => {
            const small = w < SNAP;
            if (pinned && tight) peek = !small; else if (pinned) folded = small;
            if (!small) width = clamp(w, W_MIN, W_MAX);
        }, () => { width = W0; keep.set(WIDTH, ""); layout(); }));
        chatBox = el("section", "sd-fp-chat");
        chatBox.setAttribute("aria-label", T.chats);
        chatBody = el("div", "sd-fp-chatbody");
        chatBody.addEventListener("scroll", scrolled, { capture: true, passive: true });
        besideBtn = button("sd-fp-key sd-fp-beside", "M6 5.5h12A1.5 1.5 0 0 1 19.5 7v10a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 17V7A1.5 1.5 0 0 1 6 5.5zM10.5 5.5v13", () => {
            beside = !beside;
            keep.set(BESIDE, beside ? "1" : "");
            layout();
        });
        chatBox.append(chatBody, besideBtn,
            button("sd-fp-key sd-fp-back", "M14.5 5.5L8 12l6.5 6.5", back, T.back),
            button("sd-fp-key sd-fp-own", "M13 5h6v6M19 5l-8.5 8.5M10 6H6.5A1.5 1.5 0 0 0 5 7.5v10A1.5 1.5 0 0 0 6.5 19h10a1.5 1.5 0 0 0 1.5-1.5V14", () => release(true), T.own),
            button("sd-fp-key sd-fp-x", "M6.5 6.5l11 11M17.5 6.5l-11 11", () => { if (chats) chats.popup.Close(); }, T.close),
            grip("", (w) => { if (inPlace()) width = clamp(w, C_MIN, W_MAX); else chatWidth = clamp(w, C_MIN, C_MAX); }, () => { if (inPlace()) { width = W0; keep.set(WIDTH, ""); } else { chatWidth = C0; keep.set(CHAT, ""); } layout(); }));
        /* As when a chat window gets the focus: what is read here counts as read. */
        chatBox.addEventListener("focusin", (e) => { if (chats && !(e.relatedTarget && chatBox.contains(e.relatedTarget))) chats.tab_set.OnWindowFocus(); });
        chatBox.addEventListener("click", keepIn, true);
        chatBox.addEventListener("contextmenu", keepIn, true);
        host.tabIndex = -1;
        host.append(side, chatBox);
        /* In the strip a click opens the chat; in the open list Steam's own double click does. */
        host.addEventListener("click", (e) => {
            const row = strip && e.target.closest(".friend"), fr = row && friendOf(row);
            if (!fr) return;
            e.preventDefault();
            e.stopPropagation();
            if (e.detail < 2) try { app().UIStore.ShowFriendChatDialog(app().GetDefaultBrowserContext(), fr.accountid); } catch (x) {}
        }, true);
        host.addEventListener("dblclick", (e) => { if (strip && e.target.closest(".friend")) { e.preventDefault(); e.stopPropagation(); } }, true);
    }
    /* In a wide window Steam draws a person's card in the page, under a store page: here it is told of a narrow one. */
    const own = Object.getOwnPropertyDescriptor(window, "innerWidth");
    let narrow = false;
    const wide = () => { if (narrow) { narrow = false; Object.defineProperty(window, "innerWidth", own); } };
    const enters = (e) => {
        if (narrow || !own || !own.configurable || !(host.contains(e.target) || host.contains(e.relatedTarget))) return;
        narrow = true;
        Object.defineProperty(window, "innerWidth", { configurable: true, get: () => 400 });
        setTimeout(wide, 0);
    };
    function cards(on) {
        const f = on ? "addEventListener" : "removeEventListener";
        ["mouseover", "mouseout"].forEach((t) => { document[f](t, enters, true); window[f](t, wide); });
        if (!on) wide();
    }
    function friendOf(row) {
        const k = Object.keys(row).find((x) => x.startsWith("__reactFiber"));
        for (let f = k && row[k], i = 0; f && i < 10; f = f.return, i++) if (f.memoizedProps && f.memoizedProps.friend) return f.memoizedProps.friend;
        return null;
    }
    const clamp = (v, a, b) => Math.round(Math.min(b, Math.max(a, v)));
    function drag(e, onDrag) {
        if (e.button) return;
        e.preventDefault();
        const g = e.currentTarget, x0 = e.clientX, w0 = g.parentNode.offsetWidth, dir = root.getAttribute("data-sd-fp") === "right" ? -1 : 1;
        g.setPointerCapture(e.pointerId);
        g.classList.add("is-drag");
        let raf = 0, x = x0;
        const move = (m) => {
            x = m.clientX;
            if (!raf) raf = requestAnimationFrame(() => { raf = 0; onDrag(w0 + (x - x0) * dir); layout(); });
        };
        const end = () => {
            g.removeEventListener("pointermove", move);
            g.classList.remove("is-drag");
            keep.set(WIDTH, width === W0 ? "" : String(width));
            keep.set(CHAT, chatWidth === C0 ? "" : String(chatWidth));
            keep.set(FOLD, folded ? "1" : "");
        };
        g.addEventListener("pointermove", move);
        g.addEventListener("lostpointercapture", end, { once: true });
    }

    /* A pinned panel is a strip in a narrow window, without forgetting that it was open. */
    let tight = false, peek = false, strip = false, drawn = "";
    function path() { try { return O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || ""; } catch (e) { return ""; } }
    /* Steam draws store and community pages above everything else, so they always make room. */
    const web = () => /^\/browser/.test(path());
    function topRow() {
        for (const s of [".sd-vx-hist", "#sd-vx-search"]) {
            const e = document.querySelector(s), b = e && e.getBoundingClientRect();
            if (b && b.width && b.top < 56) return b.left;
        }
        return window.innerWidth / 2;
    }
    function layout() {
        if (!host || !tree || !open) return;
        const menu = root.getAttribute("data-sd-vx-side") === "right" ? "right" : "left", far = cssVar("--sd-fp-side") === "opposite";
        const side = far ? (menu === "left" ? "right" : "left") : menu;
        const listOpen = root.getAttribute("data-sd-lib-sidebar-collapsed") !== "1" && /^\/library/.test(path());
        const bar = document.getElementById("sd-vx"), free = window.innerWidth - (bar ? bar.offsetWidth : 0);
        tight = pinned && free - (listOpen ? 272 : 0) - width < ROOM;
        if (!tight) peek = false;
        const thin = pinned && (tight ? !peek : folded), over = !thin && (!pinned || tight);
        /* The chats replace the list, or stand beside it when that is chosen and there is room for both. */
        const both = !!chats && talk, mine = thin ? STRIP : width, fits = free - mine - chatWidth >= (web() ? 420 : 120), one = both && !(fits && (beside || thin));
        const wide1 = one ? Math.min(free, thin ? chatWidth : Math.max(C_MIN, width)) : chatWidth, all = one ? wide1 : mine + (both ? wide1 : 0);
        const room = web() ? all : thin ? STRIP : !over ? (one ? wide1 : width) : pinned ? STRIP : 0;
        /* It reaches the top of the window where it stays clear of the arrows, the search box and the window's buttons. */
        const clear = side === "left" ? topRow() - 8 - (menu === "left" && bar ? bar.offsetWidth : 0) : 0, tall = (one ? all : mine) <= clear, step = tall && all > clear;
        /* Chats that are open but not in sight. */
        const waiting = both ? [] : waits(), count = waiting.length, faces = waiting.map((t) => t.GetUniqueID()).join(" ");
        const now = [side, far, thin, over, room, width, pinned, both, one, wide1, fits, faces, tall, step].join();
        if (now === drawn) return;
        const first = !drawn, was = strip;
        drawn = now;
        strip = thin;
        root.setAttribute("data-sd-fp", side);
        root.classList.add("sd-fp-on");
        root.classList.toggle("sd-fp-far", far);
        root.classList.toggle("sd-fp-room", room > 0);
        root.style.setProperty("--sd-fp-w", mine + "px");
        root.style.setProperty("--sd-fp-cw", wide1 + "px");
        root.style.setProperty("--sd-fp-room", room + "px");
        host.classList.toggle("is-strip", strip);
        host.classList.toggle("is-over", over);
        host.classList.toggle("is-pinned", pinned);
        host.classList.toggle("is-chat", both);
        host.classList.toggle("is-one", one);
        host.classList.toggle("is-tall", tall);
        host.classList.toggle("is-step", step);
        if (both) { drawChats(); clearTimeout(settle); settle = setTimeout(settled, 120); } else { clearTimeout(settle); settle = 0; }
        name(foldBtn, strip ? T.unfold : T.fold);
        foldBtn.setAttribute("aria-expanded", String(!strip));
        foldBtn.hidden = !pinned;
        name(pinBtn, pinned ? T.unpin : T.pin);
        pinBtn.setAttribute("aria-pressed", String(pinned));
        pinBtn.hidden = strip;
        talkBtn.hidden = !count;
        host.classList.toggle("has-talk", count > 0);
        if (count) { name(talkBtn, T.talk(count)); if (faces !== shown) { shown = faces; drawFaces(waiting); } }
        name(besideBtn, one ? T.beside : T.within);
        besideBtn.hidden = strip || !fits;
        if (first || was !== strip) host.dispatchEvent(new Event("sd-fp-strip"));
    }
    /* The open chats, the one that was read last first. */
    let shown = "";
    function waits() {
        const set = chats && chats.tab_set;
        return set ? Array.from(set.tabs).sort((a, b) => (b === set.activeTab) - (a === set.activeTab)) : [];
    }
    function drawFaces(tabs) {
        const some = tabs.slice(0, tabs.length > 3 ? 2 : 3);
        talkBtn.querySelectorAll("img, b").forEach((x) => x.remove());
        some.forEach((t, i) => {
            const letter = () => el("b", "sd-fp-face", (t.GetTabName() || "?").trim().charAt(0).toUpperCase());
            let src = "";
            try { const g = t.GetGroup && t.GetGroup(); src = g ? (g.hasIcon ? g.avatar_url_medium : "") : t.chat.chat_partner.persona.avatar_url_medium; } catch (e) {}
            const face = src ? el("img", "sd-fp-face") : letter();
            if (src) { face.alt = ""; face.draggable = false; face.addEventListener("error", () => face.replaceWith(letter()), { once: true }); face.src = src; }
            face.style.zIndex = String(some.length - i);
            talkBtn.lastChild.before(face);
        });
        if (tabs.length > some.length) talkBtn.lastChild.before(el("b", "sd-fp-more", "+" + (tabs.length - some.length)));
        host.style.setProperty("--sd-fp-tw", 32 + 15 * some.length + (tabs.length > some.length ? 18 : 0) + "px");
    }
    /* Steam's chat sees nothing of what comes while it is hidden: who read to the end stays at the end. */
    let settle = 0, atEnd = true, sized = 0;
    function scrolled(e) {
        const t = e.target;
        if (!settle && t.clientHeight && t.classList && t.classList.contains("chatHistoryScroll") && performance.now() - sized > 400) atEnd = t.scrollHeight - t.scrollTop - t.clientHeight < 8;
    }
    function settled() {
        settle = 0;
        const v = chats && chats.tab_set && chats.tab_set.activeTab && chats.tab_set.activeTab.GetChatView();
        const e = Array.from(chatBody.querySelectorAll(".chatHistoryScroll")).find((x) => x.clientHeight);
        sized = performance.now();
        window.dispatchEvent(new Event("resize"));
        if (!atEnd || !e) return;
        if (v && "m_bScrolledToBottom" in v) v.m_bScrolledToBottom = true;
        e.scrollTop = e.scrollHeight;
    }
    function name(b, text) { b.title = text; b.setAttribute("aria-label", text); }
    function show(on) {
        open = on;
        keep.set(OPEN, on && pinned ? "1" : "");
        clearTimeout(rest);
        if (on) {
            if (!tree) { mount(); return; }
            drawn = "";
            host.hidden = false;
            layout();
            host.focus({ preventScroll: true });
        } else { away(); tidy(); }
        resized();
    }
    function away() {
        peek = false;
        root.classList.remove("sd-fp-on", "sd-fp-room");
        if (!host) return;
        if (host.contains(document.activeElement)) document.activeElement.blur();
        host.hidden = true;
        /* Closed for a while: Steam's list stops working here too. */
        rest = setTimeout(function sleep() { if (voice()) rest = setTimeout(sleep, REST); else unmount(); }, REST);
    }
    /* Closing the panel closes its chats, except one in a voice chat or with a message, file or broadcast unfinished. */
    function tidy() {
        if (beside || !chats || !chats.tab_set) return;
        const F = app(), ctx = F.GetDefaultBrowserContext();
        Array.from(chats.tab_set.tabs).forEach((t) => {
            try {
                const v = t.GetChatView && t.GetChatView();
                if (!v || t.IsVoiceActive() || (v.text_entry || "").trim() || v.file_upload_manager.file || v.clip_to_upload) return;
                F.UIStore.CloseTab(ctx, t);
            } catch (e) { console.warn("[BAHADEX] chats", e); }
        });
    }
    const voice = () => { try { return app().VoiceStore.IsAnyVoiceActive(); } catch (e) { return false; } };
    const typing = (e) => e && (/^(INPUT|TEXTAREA)$/.test(e.tagName) || e.isContentEditable);
    window.addEventListener("keydown", (e) => {
        if (e.key !== "Escape" || !open || !tree || !(host.classList.contains("is-over") || host.classList.contains("is-chat"))) return;
        const t = e.target;
        if (typing(t) && (!host.contains(t) || t.value) || document.querySelector(".visible.ready")) return;
        e.preventDefault();
        e.stopPropagation();
        if (host.classList.contains("is-one") || pinned && host.classList.contains("is-chat")) back(); else if (peek) { peek = false; layout(); } else show(false);
    }, true);

    /* When Steam's part fails here, its part of the panel goes away and Steam's own window works as before. */
    function guard(R, onFail) {
        return class extends R.Component {
            constructor(x) { super(x); this.state = { bad: false }; }
            static getDerivedStateFromError() { return { bad: true }; }
            componentDidCatch(e) { console.warn("[BAHADEX] friends panel", e); setTimeout(onFail, 0); }
            render() { return this.state.bad ? null : this.props.children; }
        };
    }

    /* Steam makes chat windows with CreateChatPopup; here that call gets this panel, so read marks go on working. */
    let chats = null, chatTree = null, talk = false, parts = null, hooked = null, hooking = false, letGo = false, alone = false;
    const context = (F) => F.UIStore.GetPerContextChatData(F.GetDefaultBrowserContext());
    const inSight = () => open && !!tree && talk && document.visibilityState === "visible";
    function holder(F, data, tabs) {
        const ctx = data.browser_context;
        let shut = false;
        const box = {
            BringToFront() { front(); },
            FlashWindow(on) { try { window.SteamClient.Window.SetWindowFlashing(!!on); } catch (e) {} },
            Close() { popup.Close(); },
            title: "",
            BIsClosed: () => shut,
            BIsVisible: () => !shut && inSight(),
            BIsFocused: () => !shut && inSight() && document.hasFocus() && chatBox.contains(document.activeElement),
            IsMinimized: () => Promise.resolve(!inSight()),
            OnFocus(f) { const g = () => f(); window.addEventListener("focus", g); return { unregister: () => window.removeEventListener("focus", g) }; },
            GetWindow: () => window,
        };
        const popup = {
            container: box,
            Show(active) { if (active) front(); },
            Close() {
                if (shut) return;
                shut = true;
                if (chats === me1) { chats = null; talk = false; wipe(); layout(); resized(); }
                if (me1.tab_set) me1.tab_set.OnPopupClosed(false);
            },
            GetWindowRestoreDetails: () => Promise.resolve(data.cached_popup_window_restore_details),
            IsMinimized: box.IsMinimized,
            GetBrowserContext: () => ctx,
            GetWindow: () => window,
        };
        const me1 = {
            popup, tab_set: tabs,
            Show(active) { popup.Show(active); },
            ClearTabSet() { me1.tab_set = null; },
            IsSameBrowserContext: (c) => c.m_nBrowserID === ctx.m_nBrowserID && c.m_unPID === ctx.m_unPID,
        };
        return me1;
    }
    function front() {
        const F = app();
        if (!chats || !F || F.ParentalStore.BIsFriendsBlocked() || F.SettingsStore.IsSteamInTournamentMode()) return;
        talk = asked = true;
        if (!open || !tree) show(true); else { layout(); resized(); }
        if (document.hidden) try { O.SteamClient.URL.ExecuteSteamURL("steam://open/main"); } catch (e) {}
        if (!document.hasFocus()) try { window.SteamClient.Window.BringToFront(); } catch (e) {}
        const tabs = chats.tab_set;
        setTimeout(() => { if (chats && chats.tab_set === tabs && talk) try { tabs.FocusTextInput(); } catch (e) {} }, 60);
    }
    async function hook() {
        const F = app();
        if (hooked || hooking || alone || !F || !F.m_bReadyToRender) return;
        hooking = true;
        try {
            parts = parts || await pieces();
            if (!parts || !parts.chat) { alone = true; return; }
            if (!wanted() || hooked) return;
            const steam = F.CreateChatPopup, mine = function (ctx, id, tabs) {
                try {
                    const data = F.UIStore.GetPerContextChatData(ctx);
                    if (!letGo && wanted() && !ctx.m_unPID && ctx.m_eUIMode !== 4 && tabs === data.default_tabset && !F.SettingsStore.BAlwaysShowChatsInNewWindow()) return chats = holder(F, data, tabs);
                } catch (e) { console.warn("[BAHADEX] chats", e); }
                return steam.apply(this, arguments);
            };
            F.CreateChatPopup = mine;
            hooked = () => { if (F.CreateChatPopup === mine) delete F.CreateChatPopup; hooked = null; };
            /* A chat window that is open already moves in, the way Steam itself docks its chats. */
            const data = context(F), tabs = data.default_tabset, was = data.GetPopupForTabSet(tabs);
            if (!tabs.tabCount || F.SettingsStore.BAlwaysShowChatsInNewWindow()) return;
            if (was) { data.RemovePopupForTabSet(tabs); was.ClearTabSet(); was.popup.Close(); }
            chats = holder(F, data, tabs);
            data.AddPopup(tabs, chats);
            F.UIStore.SerializePopupState();
        } catch (e) { console.warn("[BAHADEX] chats", e); } finally { hooking = false; }
    }
    /* Hands the open chats back to a window of Steam's. */
    function release(active) {
        const F = app(), c = chats;
        chats = null;
        talk = false;
        wipe();
        layout();
        if (!c || !c.tab_set || !F || F.m_bShuttingDown) return;
        const data = context(F);
        data.RemovePopupForTabSet(c.tab_set);
        letGo = true;
        newest(c.tab_set);
        setTimeout(newest, 0, c.tab_set);
        try {
            const w = F.UIStore.ConvertDefaultTabSetToPopup(F.GetDefaultBrowserContext());
            if (w && active) setTimeout(() => { try { w.popup.container.BringToFront(); } catch (e) {} }, 300);
        } catch (e) { console.warn("[BAHADEX] chats", e); }
        letGo = false;
    }
    function newest(tabs) { tabs.tabs.forEach((t) => { const v = t.GetChatView && t.GetChatView(); if (v && "m_bScrolledToBottom" in v) v.m_bScrolledToBottom = true; }); }
    function wipe() {
        const t = chatTree;
        chatTree = null;
        if (t) setTimeout(() => { try { t.root.unmount(); } catch (e) {} }, 0);
    }
    /* Steam's chats take their window and act on it as a whole; what they do to it here stays inside the panel. */
    let view = null;
    function asWindow() {
        if (view) return view;
        const own = { Close: () => chats && chats.popup.Close(), Minimize() {}, ToggleMaximize() {}, SetWindowIcon() {}, HideWindow() {}, SetMinSize() {}, ResizeTo() {}, MoveTo() {} };
        const bound = (t, k) => { const v = t[k]; return typeof v === "function" && !/^[A-Z]/.test(k) ? v.bind(t) : v; };
        const steam = new Proxy({}, { get: (x, k) => { const c = window.SteamClient; return k === "Window" ? new Proxy({}, { get: (y, n) => { const v = own[n] || c.Window[n]; return typeof v === "function" ? v.bind(c.Window) : v; }, has: (y, n) => n in c.Window }) : c[k]; }, has: (x, k) => k in window.SteamClient });
        view = new Proxy({}, {
            get(x, k) {
                if (k === "window" || k === "self") return view;
                if (k === "SteamClient") return steam;
                if (k === "close") return own.Close;
                if (k === "addEventListener" || k === "removeEventListener") return (type, f, o) => (/^key/.test(type) ? chatBox : window)[k](type, f, o);
                return typeof k === "string" ? bound(window, k) : window[k];
            },
            set(x, k, v) { window[k] = v; return true; },
            has: (x, k) => k in window,
        });
        return view;
    }
    function drawChats() {
        const R = O.SP_REACT, D = O.SP_REACTDOM, tabs = chats && chats.tab_set;
        if (!tabs || !parts || (chatTree && chatTree.tabs === tabs)) return;
        wipe();
        const h = R.createElement, F = app(), box = el("div", "sd-fp-chatroot");
        chatBody.replaceChildren(box);
        const Guard = guard(R, () => { alone = true; if (hooked) hooked(); release(true); });
        /* A chat that is drawn anew starts at its newest message. */
        newest(tabs);
        atEnd = true;
        chatTree = { tabs, root: D.createRoot(box) };
        chatTree.root.render(h(Guard, null, h(parts.wrap, null, h(parts.owner, { ownerWindow: window },
            h("div", { className: "popup_chat_frame fullheight", onContextMenu: parts.menu }, h(parts.chat, { tabs, popup: asWindow(), ResponsiveWindowState: null }))))));
    }

    async function mount() {
        if (tree || starting) return;
        const F = app(), R = O.SP_REACT, D = O.SP_REACTDOM;
        if (!F || !F.m_bReadyToRender || !R || !D || !D.createRoot) return;
        starting = true;
        try {
            const p = parts = parts || await pieces();
            if (!p) throw new Error("Steam's friends list was not found");
            if (!wanted() || !open) return;
            if (!host) build();
            /* Steam looks for this on the window that a menu or a card is opened from. */
            if (!window.__FriendsUIBrowserContext) window.__FriendsUIBrowserContext = F.GetDefaultBrowserContext();
            const h = R.createElement;
            const Guard = guard(R, fail);
            host.hidden = false;
            document.body.append(host);
            tree = D.createRoot(body);
            tree.render(h(Guard, null, h(p.wrap, null, h(p.owner, { ownerWindow: window },
                h("div", { className: "chat_main" }, h("div", { className: "chat_main_flex displayRow" }, h("div", { className: "friendsListContainer fullheight" },
                    h(p.list, { friends: F.FriendStore, chats: F.ChatStore, browserContext: F.GetDefaultBrowserContext(), collapsible: false, collapsed: false }))))))));
            drawn = "";
            layout();
            me.host = host;
            cards(true);
            if (asked) host.focus({ preventScroll: true });
            /* The friends window's scripts wait here until the panel stands. */
            (window.__sdFpJobs || []).splice(0).forEach((job) => { try { job(host); } catch (e) { console.warn("[BAHADEX] friends panel", e); } });
            once();
            resized();
        } catch (e) {
            console.warn("[BAHADEX] friends panel", e);
            if (++tries > 2 || asked) fail();
        } finally { starting = false; }
    }
    /* What is needed only when the panel was opened once. */
    let ready = false;
    function once() {
        if (ready) return;
        ready = true;
        const s = Array.from(document.scripts).find((x) => /\/friends\/FriendsPanel\.js/.test(x.src)), tabs = el("script");
        tabs.type = "module";
        tabs.src = (s ? s.src.replace(/FriendsPanel\.js.*$/, "") : "https://millennium.host/v1/themes/BAHADEX/steam/friends/") + "FriendsTabs.js";
        document.head.append(tabs);
        try { O.SteamUIStore.WindowStore.MainWindowInstance.m_history.listen(() => setTimeout(layout, 0)); } catch (e) {}
    }
    function fail() {
        const now = asked && open;
        alone = true;
        if (hooked) hooked();
        if (chats) release();
        tries = 9;
        open = false;
        unmount();
        if (now) try { O.SteamClient.URL.ExecuteSteamURL("steam://open/friends"); } catch (e) {}
    }
    function unmount() {
        const t = tree;
        clearTimeout(rest);
        wipe();
        tree = null;
        drawn = "";
        root.classList.remove("sd-fp-on", "sd-fp-room");
        cards(false);
        if (host) host.remove();
        if (t) {
            try { t.unmount(); } catch (e) {}
            /* Steam's list marks the window's icon for messages and voice, and cannot take that back once it is gone. */
            try { window.SteamClient.Window.SetWindowIcon("steam"); } catch (e) {}
        }
        resized();
    }
    function resized() { try { window.dispatchEvent(new Event("resize")); } catch (e) {} }
    const wanted = () => cssVar("--sd-fp") === "on";
    function tick() {
        if (!wanted()) { if (hooked) { hooked(); release(); } if (tree) unmount(); return; }
        if (!hooked) hook();
        if (document.hidden) return;
        if (!open) return;
        if (tree) layout(); else if (tries < 3) mount();
    }

    const me = window.__sdFriendsPanel = {
        host: null,
        /* The side bar's button opens or closes the panel. False leaves the click to Steam's friends window. */
        toggle() {
            const F = app();
            if (!wanted() || tries > 2 || !F || !F.m_bReadyToRender) return false;
            asked = true;
            /* In a voice chat the list comes first: Steam's buttons to mute and to leave are there. */
            if (!open && !beside && voice()) talk = false;
            show(!open);
            return true;
        },
        open() { return open && !!tree || me.toggle(); },
    };
    window.addEventListener("resize", () => {
        layout();
        if (host && host.classList.contains("is-chat") && !settle && performance.now() - sized > 400) { sized = performance.now(); settle = setTimeout(settled, 200); }
    }, { passive: true });
    document.addEventListener("sd-setting", () => setTimeout(tick, 60));
    window.addEventListener("unload", () => {
        /* This window goes, Steam's chats stay: the next message must find Steam's own window again. */
        if (hooked) hooked();
        if (chats && chats.tab_set) try { context(app()).RemovePopupForTabSet(chats.tab_set); } catch (e) {}
        if (tree) { try { tree.unmount(); } catch (e) {} }
    });
    setInterval(tick, 1000);
    tick();
})();
