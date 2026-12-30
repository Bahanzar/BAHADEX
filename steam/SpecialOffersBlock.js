/* Closes the Special Offers popup in the main window too. */
(function () {
    if (window.__sdSpecialOffersBlock) return;
    window.__sdSpecialOffersBlock = true;
    const DIALOG = ".OHqriWEZ3J0-";
    const DEBOUNCE_MS = 500;
    let scheduled = false;
    let reportedFor = null;

    function reportShown() {
        try {
            if (window.SteamClient && SteamClient.Apps && SteamClient.Apps.ReportMarketingMessageDialogShown) {
                SteamClient.Apps.ReportMarketingMessageDialogShown();
            }
        } catch (e) {}
    }

    function clickClose(root) {
        if (!root) return false;
        const nodes = root.querySelectorAll("button, .DialogButton, a, span, div");
        for (let i = 0; i < nodes.length; i++) {
            const el = nodes[i];
            const t = (el.textContent || "").replace(/\s+/g, " ").trim();
            if (/^(close|kapat)$/i.test(t) && el.childElementCount <= 1) {
                try {
                    el.click();
                    return true;
                } catch (err) {}
            }
        }
        return false;
    }

    function dismissMarketing() {
        const dialog = document.querySelector(DIALOG);
        if (!dialog) return;

        dialog.style.setProperty("display", "none", "important");
        dialog.style.setProperty("visibility", "hidden", "important");
        clickClose(dialog);

        if (reportedFor !== dialog) {
            reportedFor = dialog;
            reportShown();
            if (mo) { mo.disconnect(); mo = null; }
        }
    }

    function schedule() {
        if (scheduled) return;
        scheduled = true;
        setTimeout(function () {
            scheduled = false;
            dismissMarketing();
        }, DEBOUNCE_MS);
    }

    dismissMarketing();
    function sdOwn(n) { return n.nodeType === 1 && typeof n.className === "string" && /(^| )sd-/.test(n.className); }
    const OWN_SEL = '#sd-vx, #sd-vx-search, [class^="sd-"]:not(html):not(body)';
    function inOwn(t) { return !!(t && t.closest && t.closest(OWN_SEL)); }
    function sdHover(n) {
        return n.nodeType === 1 && ((typeof n.className === "string" && /(^| )sd-box/.test(n.className)) ||
            (n.hasAttribute && n.hasAttribute("data-sd-store-tip")));
    }
    function sdHasElementChanges(mutations) {
        for (let i = 0; i < mutations.length; i++) {
            const m = mutations[i];
            if (inOwn(m.target)) continue;
            for (let j = 0; j < m.addedNodes.length; j++) if (m.addedNodes[j].nodeType === 1 && !sdOwn(m.addedNodes[j])) return true;
            for (let j = 0; j < m.removedNodes.length; j++) if (m.removedNodes[j].nodeType === 1 && !sdHover(m.removedNodes[j])) return true;
        }
        return false;
    }

    let mo = new MutationObserver(function (m) { if (sdHasElementChanges(m)) schedule(); });
    mo.observe(document.documentElement, {
        childList: true,
        subtree: true,
    });
    setTimeout(function () { if (mo) { mo.disconnect(); mo = null; } }, 180000);
})();
