/* "Restart Steam" and "Reload UI" in the Steam menu. */
(function () {
    if (window.__sdRootMenuRestart) return;
    window.__sdRootMenuRestart = true;
    const MARK = "data-sd-rootmenu";
    const ITEM_SEL = "div[role='menuitem']";

    function host() {
        const cands = [];
        try { if (window.opener) cands.push(window.opener); } catch (e) {}
        cands.push(window);
        return cands;
    }

    function steamClient() {
        const h = host();
        for (let i = 0; i < h.length; i++) {
            try { if (h[i].SteamClient && h[i].SteamClient.User) return h[i].SteamClient; } catch (e) {}
        }
        return null;
    }

    function restartSteam() {
        const sc = steamClient();
        try {
            if (sc && typeof sc.User.StartRestart === "function") {
                sc.User.StartRestart(true);
                return;
            }
        } catch (e) {}
        try { console.warn("[BAHADEX RootMenu] SteamClient.User.StartRestart not available"); } catch (x) {}
    }

    function reloadUi() {
        const h = host();
        try {
            h[0].location.reload();
        } catch (e) {
            try { window.location.reload(); } catch (x) {}
        }
    }

    function labels(quitText) {
        const tr = /çıkış|çık\b/i.test(quitText || "") ||
            /^tr/i.test(document.documentElement.lang || navigator.language || "");
        return tr
            ? { restart: "Steam'i Yeniden Başlat", reload: "Arayüzü Yenile" }
            : { restart: "Restart Steam", reload: "Reload UI" };
    }

    function inject() {
        if (document.querySelector("[" + MARK + "]")) return;
        const items = document.querySelectorAll(ITEM_SEL);
        if (items.length < 2) return;
        const quit = items[items.length - 1];
        const parent = quit.parentNode;
        if (!parent) return;
        const L = labels(quit.textContent);

        const make = function (text, key, action) {
            const it = quit.cloneNode(true);
            it.setAttribute(MARK, key);
            it.textContent = text;
            it.addEventListener("click", function (e) {
                e.preventDefault();
                e.stopPropagation();
                action();
            });
            return it;
        };
        parent.insertBefore(make(L.restart, "restart", restartSteam), quit);
        parent.insertBefore(make(L.reload, "reload", reloadUi), quit);

        const sep = document.createElement("div");
        sep.setAttribute(MARK, "separator");
        sep.className = "sd-rootmenu-sep";
        sep.style.cssText = "height:1px;margin:2px 0;background:color-mix(in srgb,currentColor 12%,transparent);pointer-events:none;";
        parent.insertBefore(sep, quit);
    }

    let pending = false;
    function schedule() {
        if (pending) return;
        pending = true;
        setTimeout(function () {
            pending = false;
            try { inject(); } catch (e) {}
        }, 0);
    }

    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
    schedule();
})();
