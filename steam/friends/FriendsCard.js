/* The theme's card on a person in the friends list and chats, in the place of Steam's own hover card. */
(function () {
    "use strict";
    if (window.__sdFriendsCard) return;
    window.__sdFriendsCard = true;

    const O = window.opener || window;
    const root = document.documentElement;
    const alone = root.classList.contains("HoverPopup");

    function main() {
        try {
            for (const p of O.g_PopupManager.GetPopups()) {
                try { if (p.m_popup && p.m_popup.__sdUserCard) return p.m_popup; } catch (e) {}
            }
        } catch (e) {}
        return null;
    }
    /* Steam's card knows whose it is and which element it points at. */
    function aboutCard(node) {
        const out = { id: "", target: null };
        for (const k in node) {
            if (k.indexOf("__reactFiber") !== 0) continue;
            for (let f = node[k], i = 0; f && i < 12; f = f.return, i++) {
                const p = f.memoizedProps || {};
                if (!out.id && p.persona && p.persona.m_steamid) out.id = p.persona.m_steamid.ConvertTo64BitString();
                if (!out.target && p.target && p.target.getBoundingClientRect) out.target = p.target;
            }
        }
        return out;
    }
    function make(html) {
        const d = document.createElement("div");
        d.innerHTML = html;
        return d.firstElementChild;
    }

    const GAP = 10;
    function placeInside(card, target) {
        const r = target.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
        const maxX = window.innerWidth - GAP - w, maxY = window.innerHeight - GAP - h;
        let x = r.right + GAP;
        if (x > maxX) x = r.left - GAP - w >= GAP ? r.left - GAP - w : Math.max(GAP, maxX);
        card.style.left = Math.round(x) + "px";
        card.style.top = Math.round(Math.max(GAP, Math.min(r.top - 10, maxY))) + "px";
    }
    /* Beside the list, never over the names. Returns whether it stands where it should. */
    function placeWindow(card, target) {
        const from = target.ownerDocument.defaultView, r = target.getBoundingClientRect(), s = from.screen, k = window.devicePixelRatio || 1;
        const w = card.offsetWidth, h = card.offsetHeight, left = s.availLeft || 0, top = s.availTop || 0;
        const wide = from.innerWidth > 700, a = from.screenX + (wide ? r.left : 0), b = from.screenX + (wide ? r.right : from.outerWidth);
        const before = a - w - GAP >= left ? a - w - GAP : null, after = b + GAP + w <= left + s.availWidth ? b + GAP : null;
        const x = (wide ? after ?? before : before ?? after) ?? Math.max(left, from.screenX + r.left + 60);
        const y = Math.max(top + GAP, Math.min(from.screenY + r.top - 10, top + s.availHeight - h - GAP));
        const sized = Math.abs(window.innerWidth - w) < 2 && Math.abs(window.innerHeight - h) < 2;
        const set = Math.abs(window.screenX - x) < 3 && Math.abs(window.screenY - y) < 3;
        if (!sized) window.SteamClient.Window.ResizeTo(w, h, k);
        if (!set) window.SteamClient.Window.MoveTo(Math.round(x), Math.round(y), k);
        return sized && set;
    }

    let turn = 0;
    async function swap(inner) {
        const my = ++turn, about = aboutCard(inner), home = main();
        const steams = () => inner.classList.add("sd-steams");
        if (!about.id || !about.target || !home) { steams(); return; }
        const late = new Promise((r) => setTimeout(() => r(null), 1300));
        const v = await Promise.race([home.__sdUserCard(about.id, "none", 0, false).catch(() => null), late]);
        if (my !== turn || !inner.isConnected) return;
        const card = v && v.html && make(v.html);
        if (!card) { steams(); return; }
        const host = document.createElement("div");
        host.className = "sd-fd sd-uc";
        host.addEventListener("error", (e) => { if (e.target.tagName === "IMG") e.target.remove(); }, true);
        host.append(card);
        inner.classList.add("sd-swapped");
        inner.after(host);
        const place = () => {
            if (!card.isConnected) return true;
            try { return alone ? placeWindow(card, about.target) : placeInside(card, about.target); } catch (e) { return true; }
        };
        if (alone) {
            /* Steam sizes and shows its small window once more after its own card is drawn; ours is seen when it stands still. */
            host.style.visibility = "hidden";
            const until = Date.now() + 600;
            let still = 0;
            const settle = () => {
                const over = Date.now() > until;
                still = place() ? still + 1 : 0;
                host.style.visibility = still > 4 || over ? "" : "hidden";
                if (!over) setTimeout(settle, 16);
            };
            settle();
        } else place();
        if (!v.more) return;
        const w = await home.__sdUserCard(about.id, "none", 0, true).catch(() => null);
        if (!w || !w.html || !card.isConnected) return;
        const n = make(w.html);
        [".sd-fd-hvu-id", ".sd-fd-hvu-ban"].forEach((q) => {
            const was = card.querySelector(q), now = n.querySelector(q);
            if (was && now && was.outerHTML !== now.outerHTML) was.replaceWith(now);
        });
        place();
    }
    const Q = ".miniProfileHoverInner";
    function look(n) {
        const e = n.matches(Q) ? n : n.firstElementChild && n.querySelector(Q);
        if (e) swap(e);
    }
    new MutationObserver((list) => {
        for (const m of list) m.addedNodes.forEach((n) => { if (n.nodeType === 1) look(n); });
    }).observe(root, { subtree: true, childList: true });
    look(root);
    if (alone) return;

    /* Steam waits a little before it opens the card: the person's numbers are asked for in that time. */
    let ahead = 0;
    document.addEventListener("mouseover", (e) => {
        const row = e.target.closest && e.target.closest(".friend");
        clearTimeout(ahead);
        if (!row) return;
        ahead = setTimeout(() => {
            for (const k in row) {
                if (k.indexOf("__reactFiber") !== 0) continue;
                for (let f = row[k], i = 0; f && i < 10; f = f.return, i++) {
                    const fr = f.memoizedProps && f.memoizedProps.friend, home = fr && fr.persona && fr.persona.m_steamid && main();
                    if (home && home.__sdFeedData) { home.__sdFeedData.userDetail(fr.persona.m_steamid.ConvertTo64BitString()).catch(() => {}); return; }
                }
            }
        }, 120);
    }, { passive: true });
})();
