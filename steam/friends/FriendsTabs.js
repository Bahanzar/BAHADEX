/* Friends / Chats tabs in the friends window. */
(function () {
    if (window.__sdFriendsList) return;
    window.__sdFriendsList = true;
    if (document.title !== "Steam" || document.documentElement.classList.contains("friendsui-container")) { start(document.documentElement); return; }
    const panel = window.__sdFriendsPanel && window.__sdFriendsPanel.host;
    if (panel) start(panel); else (window.__sdFpJobs = window.__sdFpJobs || []).push(start);

function start(host) {

const lang = (() => {
    try {
        const w = window.opener || window;
        const q = new URLSearchParams(w.location.search).get("LANGUAGE");
        if (q) return q;
        const l = w.LocalizationManager && w.LocalizationManager.m_rgLocalesToUse;
        if (Array.isArray(l) && l[0]) return l[0];
    } catch (e) {}
    return document.documentElement.lang || navigator.language || "";
})();
const isTr = /^(turkish|tr)/i.test(lang);
const HINT = isTr ? "Arkadaş bul" : "Find a friend";

function hintSearch() {
    const box = host.querySelector(".tabSearchTransitionGroup");
    if (box && box.getAttribute("data-bx-hint") !== HINT) box.setAttribute("data-bx-hint", HINT);
}

(function () {
    const KEY = "sd-friends-tab";
    const L = isTr
        ? { friends: "Arkadaşlar", chats: "Sohbetler" }
        : { friends: "Friends", chats: "Chats" };
    const extra = new Map();
    let tab = "friends", saved = "";
    try { saved = localStorage.getItem(KEY) || ""; } catch (e) {}
    if (saved === "chats") tab = saved;

    function setTab(root, which) {
        tab = which;
        saved = which;
        try { localStorage.setItem(KEY, which); } catch (e) {}
        apply(root);
    }

    function apply(root) {
        if (root.getAttribute("data-sd-tab") !== tab) root.setAttribute("data-sd-tab", tab);
        extra.forEach(function (x) { x.show(tab === x.id, root); });
        root.querySelectorAll(".sd-ftab").forEach(function (b) {
            const on = b.getAttribute("data-tab") === tab;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-selected", on ? "true" : "false");
        });
    }

    function button(root, which, label) {
        const b = document.createElement("div");
        b.className = "sd-ftab";
        b.setAttribute("role", "tab");
        b.setAttribute("data-tab", which);
        b.tabIndex = 0;
        b.textContent = label;
        b.addEventListener("click", function () { setTab(root, which); });
        b.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setTab(root, which); }
        });
        return b;
    }

    function ensure() {
        const root = host.querySelector(".friendsListContainer");
        if (!root) return;
        const search = root.querySelector(".socialTabSearchContainer");
        let bar = root.querySelector(".sd-ftabs");
        if (!bar) {
            bar = document.createElement("div");
            bar.className = "sd-ftabs";
            bar.setAttribute("role", "tablist");
            bar.appendChild(button(root, "friends", L.friends));
            bar.appendChild(button(root, "chats", L.chats));
        }
        extra.forEach(function (x) {
            if (!bar.querySelector('[data-tab="' + x.id + '"]')) bar.appendChild(button(root, x.id, x.label));
        });
        if (!root.sdSearch) {
            root.sdSearch = true;
            root.addEventListener("input", function (e) {
                if (tab !== "friends" && e.target.closest && e.target.closest(".socialTabSearchContainer") && e.target.value) setTab(root, "friends");
            });
        }
        if (search && search.parentNode) {
            if (search.nextElementSibling !== bar) search.parentNode.insertBefore(bar, search.nextSibling);
        } else if (!bar.isConnected) {
            const content = root.querySelector(".FriendsListContent");
            if (content && content.parentNode) content.parentNode.insertBefore(bar, content);
        }
        apply(root);
    }

    window.__sdFriendsTabs = {
        add: function (x) {
            if (extra.has(x.id)) return;
            extra.set(x.id, x);
            if (saved === x.id) tab = x.id;
            ensure();
        },
        remove: function (id) {
            const x = extra.get(id), root = host.querySelector(".friendsListContainer");
            if (!x) return;
            extra.delete(id);
            x.show(false, root);
            host.querySelectorAll('.sd-ftab[data-tab="' + id + '"]').forEach(function (b) { b.remove(); });
            if (tab === id) tab = "friends";
            if (root) apply(root);
        }
    };

    let t = 0;
    new MutationObserver(function (muts) {
        if (t) return;
        for (let i = 0; i < muts.length; i++) {
            const m = muts[i];
            for (let j = 0; j < m.addedNodes.length; j++) {
                const n = m.addedNodes[j];
                if (n.nodeType === 1 && !(n.closest && n.closest(".sd-ftabs"))) {
                    t = setTimeout(function () { t = 0; hintSearch(); ensure(); }, 60);
                    return;
                }
            }
            if (m.removedNodes && m.removedNodes.length) {
                t = setTimeout(function () { t = 0; hintSearch(); ensure(); }, 60);
                return;
            }
        }
    }).observe(host, { childList: true, subtree: true });
    hintSearch();
    ensure();
})();
}
})();
