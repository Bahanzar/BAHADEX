/* Setting "Blur Personal Details" in Steam's windows: marks what BlurAccount.css and BlurPeople.css blur. */
(function () {
    "use strict";
    if (window.__sdBlur) { window.__sdBlur.look(); return; }

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const MARK = "data-sd-priv";
    const mode = () => (document.querySelector('link[href*="/config/BlurPeople.css"]') ? "people" : document.querySelector('link[href*="/config/BlurAccount.css"]') ? "account" : "");
    const safe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    let now = "", exact = new Set(), inside = null, madeAt = 0, known = "";
    const user = () => { try { return O.App.m_CurrentUser || {}; } catch (e) { return {}; } };
    function friends() {
        try { const s = O.g_FriendsUIApp.FriendStore; return [s.self].concat(Array.from(s.all_friends || [])).filter(Boolean); } catch (e) { return []; }
    }
    /* What to look for: the account's own details, and with "people" every friend's name and nickname. */
    function words() {
        const u = user(), parts = [], one = new Set();
        const put = (s, short) => {
            s = String(s || "").trim();
            if (s.length < 2) return;
            one.add(s);
            if (s.length >= (short || 4) && !(short === undefined && spoken && spoken.has(s.toLowerCase()))) parts.push(safe(s));
        };
        put(u.strAccountName);
        put(u.strAccountBalance, 2);
        put(u.strAccountBalancePending, 2);
        const all = friends();
        try { put(all[0].persona.m_steamid.GetAccountID()); } catch (e) {}
        if (now === "people") {
            const games = titles();
            for (const f of all) {
                const p = f.persona || f.m_persona || {};
                for (const n of [p.m_strPlayerName, f.nickname, f.display_name]) if (n && !games.has(String(n).trim())) put(n);
            }
        }
        const key = Array.from(one).join("\n");
        if (key === known) return false;
        known = key;
        exact = one;
        parts.sort((a, b) => b.length - a.length);
        inside = new RegExp("[^\\s@]+@[^\\s@]+\\.[a-z]{2,}" + (parts.length ? "|(?<![\\p{L}\\p{N}])(?:" + parts.join("|") + ")(?![\\p{L}\\p{N}])" : ""), "iu");
        return true;
    }
    /* A friend may be called like a game, or like a word in a game's name; games keep their names. */
    let named = null, spoken = null;
    function titles() {
        if (named) return named;
        const n = new Set(), w = new Set();
        try {
            O.appStore.m_mapApps.forEach((a) => {
                if (!a || !a.display_name) return;
                n.add(a.display_name);
                a.display_name.toLowerCase().split(/[^\p{L}\p{N}]+/u).forEach((x) => { if (x.length > 3) w.add(x); });
            });
        } catch (e) {}
        if (n.size) { named = n; spoken = w; }
        return n;
    }

    const SKIP = /^(?:SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/;
    function check(e) {
        if (!e || e.nodeType !== 1 || SKIP.test(e.tagName)) return;
        let hit = false;
        for (let n = e.firstChild; n && !hit; n = n.nextSibling) {
            if (n.nodeType !== 3) continue;
            const s = n.data.trim();
            if (s.length > 1 && s.length < 3000) hit = exact.has(s) || inside.test(s);
        }
        if (hit !== e.hasAttribute(MARK)) { if (hit) e.setAttribute(MARK, ""); else e.removeAttribute(MARK); }
    }
    function scan(root) {
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let last = null;
        for (let n = w.nextNode(); n; n = w.nextNode()) if (n.parentElement !== last) { last = n.parentElement; check(last); }
    }
    const eye = new MutationObserver((list) => {
        for (const m of list) {
            if (m.type === "characterData") { check(m.target.parentElement); continue; }
            let text = m.removedNodes.length > 0 && m.target.hasAttribute && m.target.hasAttribute(MARK);
            for (const n of m.addedNodes) { if (n.nodeType === 3) text = true; else if (n.nodeType === 1) scan(n); }
            if (text) check(m.target);
        }
    });
    function look() {
        const m = mode();
        if (!m) {
            if (!now) return;
            now = known = "";
            eye.disconnect();
            document.querySelectorAll("[" + MARK + "]").forEach((e) => e.removeAttribute(MARK));
            return;
        }
        const start = !now;
        now = m;
        madeAt = Date.now();
        if (words() || start) scan(document.body);
        if (start) eye.observe(document.body, { subtree: true, childList: true, characterData: true });
    }
    /* The setting changes by its stylesheet coming or going; in every window. */
    new MutationObserver((list) => {
        for (const m of list) for (const n of [...m.addedNodes, ...m.removedNodes]) if (n.nodeType === 1 && n.tagName === "LINK") { look(); return; }
    }).observe(document.head, { childList: true });
    /* Names and the balance change while Steam is open. */
    setInterval(() => { if (now && !document.hidden && Date.now() - madeAt > 15000) look(); }, 5000);
    window.__sdBlur = { look };
    look();
    /* Steam fills the friends list a little after its windows open. */
    let n = 0;
    (function early() { if (n++ < 20 && now !== "" && exact.size < 3) { look(); setTimeout(early, 1000); } })();
})();
