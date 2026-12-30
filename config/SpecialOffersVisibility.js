/* Closes Steam's Special Offers popup when Steam starts. */
(function () {
    if (window.__sdSpecialOffersVis) return;
    window.__sdSpecialOffersVis = true;
    function reportShown() {
        try {
            if (window.SteamClient && SteamClient.Apps && SteamClient.Apps.ReportMarketingMessageDialogShown) {
                SteamClient.Apps.ReportMarketingMessageDialogShown();
            }
        } catch (e) {}
    }

    function closeWindow() {
        try {
            if (window.SteamClient && SteamClient.Window && SteamClient.Window.Close) {
                SteamClient.Window.Close();
                return;
            }
        } catch (e) {}
        try {
            window.close();
        } catch (e) {}
    }

    function clickClose() {
        const nodes = document.querySelectorAll("button, .DialogButton, a, span, div");
        for (let i = 0; i < nodes.length; i++) {
            const el = nodes[i];
            const t = (el.textContent || "").replace(/\s+/g, " ").trim();
            if (/^(close|kapat)$/i.test(t) && el.childElementCount <= 1) {
                try {
                    el.click();
                    return true;
                } catch (e) {}
            }
        }
        return false;
    }

    function dismiss() {
        reportShown();
        clickClose();
        closeWindow();
    }

    dismiss();
    setTimeout(dismiss, 0);
    setTimeout(dismiss, 50);
    setTimeout(dismiss, 200);
})();
