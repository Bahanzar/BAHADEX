/* Backup and clean-up of the theme's own data. */
(function () {
    "use strict";
    if (window.__sdBackupPanel) return;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const lang = (function () {
        try { return new URLSearchParams(O.location.search).get("LANGUAGE") || ""; } catch (e) { return ""; }
    })() || document.documentElement.lang || navigator.language || "";
    const TR = /^(turkish|tr)/i.test(lang);
    const FORMAT = 1;

    const PARTS = [
        { id: "custom", keys: ["sd-game-overrides-v1"],
          name: TR ? "Özelleştirme – Çeşitli" : "Customization – Miscellaneous",
          sub: TR ? "Özel Ad, Çıkış Tarihi, Kısa Açıklama, Seri, Kapağın Yeri. Custom Sort Name'i Steam bulutunda saklar, burada gerekmez."
                  : "Custom Name, Release Date, Short Description, Franchise, Cover Position. Steam keeps Custom Sort Name in Steam Cloud, not needed here." },
        { id: "play", keys: ["sd-play-v1"],
          name: TR ? "Steam Dışı Oyun Süreleri" : "Non-Steam Playtime",
          sub: TR ? "BAHADEX'in saydığı süreler ve elle yazdığın saatler. Steam oyunlarını Steam saklar."
                  : "Time counted by BAHADEX and the hours you entered. Steam keeps this for its own games." },
        { id: "library", keys: ["sd-collection-size-v1", "sd-collection-size-mod", "sd-cf-pins", "sd-cf-card-sort",
            "sd-cf-cover-sort", "sd-cf-kind", "sd-cf-unique", "sd-allgames-hidden", "sd-allgames-kinds", "sd-sort-none", "sd-sort-rev",
            "sd-lib-sidebar-collapsed", "sd-lib-sidebar-right-width", "sd-developer-hidden", "sd-developer-missing",
            "sd-franchise-hidden", "sd-franchise-missing", "sd-franchise-sort", "sd-card-badges", "sd-cover-ribbons", "sd-cover-early", "sd-next-v1"],
          name: TR ? "Kütüphane" : "Library",
          sub: TR ? "Koleksiyon boyutları, sabitlemeler ve sıraları, Tüm Oyunlar seçimleri, sıralama yönü, yan panel, Sıradakiler listesi"
                  : "Collection sizes, pins and order, All Games choices, sort direction, side panel, the Next Up list" },
        { id: "feed", keys: ["sd-feed-v1", "sd-nw-read-v1", "sd-nw-follow-v1", "sd-fnews-follow-v1", "sd-itad-set-v1", "sd-news-src"],
          name: TR ? "Akış" : "Feed",
          sub: TR ? "Ayarlar, okundu bilgileri, takip edilen oyunlar, Paketler ayarları (IsThereAnyDeal anahtarı hariç)"
                  : "Settings, read marks, followed games, Bundles settings (without the IsThereAnyDeal key)" },
        { id: "menu", keys: ["sd-vx-width", "sd-vx-mini", "sd-vx-list-init", "sd-fp-pin", "sd-fp-open", "sd-fp-fold", "sd-fp-width", "sd-fp-chat-width", "sd-fp-chat-beside"],
          name: TR ? "Ana menü" : "Main menu",
          sub: TR ? "Genişlik, dar ya da geniş, arkadaş paneli" : "Width, compact or wide, friends panel" },
        { id: "other", keys: ["sd-cal-pre", "sd-media-v1", "sd-friends-tab", "sd-fact-v1", "sd-yearrev-pref-v1", "sd-theme-clock-v1", "sd-set-size"],
          name: TR ? "Öteki sayfalar" : "Other pages",
          sub: TR ? "Takvim, Yıllık Özet, Kayıtlar ve Ekran Görüntüleri, arkadaş listesi sekmesi, tema saatleri"
                  : "Calendar, Year in Review, Recordings & Screenshots, friends list tab, theme hours" },
    ];
    /* Steam's own notes. Not one of the PARTS: they can be saved and brought back, but Clean Up must not reach them. */
    const NOTES = { id: "notes",
        name: TR ? "Notlar" : "Notes",
        sub: TR ? "Bütün oyunlardaki Steam notların, resimleriyle. Steam bunları bulutunda da saklar."
                : "Your Steam notes for every game, with their pictures. Steam also keeps them in its cloud." };
    /* Millennium keeps these, not the theme. Clean Up leaves them alone; Reset everything puts them back. */
    const SETS = { id: "settings",
        name: TR ? "Tema ayarları" : "Theme settings",
        sub: TR ? "BAHADEX Ayarları'ndaki seçimlerin ve kendi vurgu rengin. IsThereAnyDeal anahtarı girmez."
                : "Your choices in BAHADEX Settings and your own accent color. Not the IsThereAnyDeal key." };
    const sets = () => { const s = window.__sdSettings; return s && typeof s.dump === "function" ? s : null; };
    const CACHE_LS = ["sd-fr-wish-v1", "sd-itad-app-v1", "sd-itad-free-v1", "sd-itad-cache-v1", "sd-fx-rates-v1",
        "sd-cg-stats-v4", "sd-vx-counts-v1", "sd-feed-items-v3", "sd-feed-pkgs-v1", "sd-cal-v5", "sd-news-v2",
        "sd-achpage-v1", "sd-vx-apptypes-v1", "sd-franchise-v1", "sd-ach-cache-v1", "sd-nw-v1", "sd-hltb-v1",
        "sd-reldates-v1", "sd-rvcount-v1", "sd-early-v1", "sd-friends-play", "sd-makers-v1", "sd-rs-itad-mc-v1", "sd-fnews-news-v1", "sd-fnews-apps-v1", "sd-ghc-genres-v1", "sd-gpm-upd-v1", "sd-yearrev-v1", "sd-cf-snap-v1", "sd-game-color-v1", "BAHADEX.delisted.v1"];

    const T = TR ? {
        backup: "Yedekle", backupP: "BAHADEX verini bir dosyaya kaydet; Steam'i yeniden kurunca ya da başka bir bilgisayarda geri yükle.",
        export: "Dışa aktar…", import: "İçe aktar…", nothing: "Önce bir bölüm seç.",
        saved: "Yedek hazır: Steam kaydedeceğin yeri soruyor.", games: (n) => n.toLocaleString("tr-TR") + " oyun",
        art: "Özel Görseller", artP: "Kapak ve arka plan görsellerini Steam kendi klasöründe tutar. Saklamak için o klasörü kopyala.",
        artBtn: "Görsel klasörünü aç", artFail: "Klasör açılamadı.",
        clean: "Temizle", cleanP: "Seçilen verileri siler. Önce yedek almak isteyip istemediğin sorulur.",
        cleanBtn: "Temizle…", cache: "İndirilen veriler", cacheSub: "Fiyatlar, haberler, başarımlar, istek listesi ve temanın yeniden indirdiği öteki veriler",
        askBk: "Silmeden önce yedek alınsın mı?", bkAndClean: "Yedekle ve temizle", cleanOnly: "Yedeklemeden temizle", cancel: "Vazgeç",
        cleaned: "Temizlendi.", reload: "Değişikliklerin görünmesi için Steam'in arayüzü yeniden yüklenmeli.",
        reloadNow: "Şimdi yeniden yükle", later: "Sonra",
        badFile: "Bu bir BAHADEX yedeği değil ya da dosya bozuk.", newer: "Bu yedek temanın daha yeni bir sürümünden; tanınan bölümler yüklenebilir.",
        from: (d, v) => "Yedek: " + d + (v ? " · BAHADEX " + v : ""),
        warn: "Seçilen bölümlerdeki mevcut kayıtlarının üzerine yazılır. Yedekte olmayan kayıtlar yerinde kalır.",
        doImport: "İçe aktar", imported: (n) => n + " kayıt yüklendi.", changed: (n) => (n ? n + " değişiklik" : "hepsi varsayılan"),
        applied: (n) => (n ? n + " ayar uygulandı." : "Ayarların zaten aynı."), applyFail: "Ayarların bir kısmı kaydedilemedi; yeniden deneyebilirsin.", empty: "boş",
        open: "Dosya şifreli değil: açan herkes notlarını, oyun listelerini ve Steam kimliğini görebilir.",
        collect: "Notların toplanıyor…", collectFail: "Notlar okunamadı. Biraz sonra yeniden dene ya da Notlar'ın işaretini kaldır.",
        keep: "Notların üzerine yazılmaz: eksik olanlar eklenir, farklı olanların ikisi de kalır.", loading: "Yükleniyor…",
        added: (n) => (n ? n + " not eklendi." : "Notların zaten hepsi burada."), addFail: "Notların bir kısmı yüklenemedi. Var olan notların değişmedi; yeniden deneyebilirsin.",
    } : {
        backup: "Back Up", backupP: "Save your BAHADEX data to a file, to restore it after a Steam reinstall or on another PC.",
        export: "Export…", import: "Import…", nothing: "Pick a part first.",
        saved: "Backup ready: Steam asks where to save it.", games: (n) => n.toLocaleString("en-US") + (n === 1 ? " game" : " games"),
        art: "Custom Artwork", artP: "Steam keeps your cover and background images in its own folder. Copy that folder to keep them.",
        artBtn: "Open artwork folder", artFail: "The folder couldn't be opened.",
        clean: "Clean Up", cleanP: "Remove the selected data. You'll be asked to back up first.",
        cleanBtn: "Clean up…", cache: "Downloaded data", cacheSub: "Prices, news, achievements, wishlist and other data the theme downloads again",
        askBk: "Back up before removing?", bkAndClean: "Back up and clean", cleanOnly: "Clean without backup", cancel: "Cancel",
        cleaned: "Cleaned up.", reload: "Steam's window has to reload to show the changes.",
        reloadNow: "Reload now", later: "Later",
        badFile: "This isn't a BAHADEX backup, or the file is damaged.", newer: "This backup is from a newer theme version; the parts known here can be loaded.",
        from: (d, v) => "Backup: " + d + (v ? " · BAHADEX " + v : ""),
        warn: "Your current records in the chosen parts are overwritten. Records not in the backup stay.",
        doImport: "Import", imported: (n) => n + " records loaded.", changed: (n) => (n ? n + " changed" : "all default"),
        applied: (n) => (n ? n + (n === 1 ? " setting applied." : " settings applied.") : "Your settings were already the same."), applyFail: "Some settings could not be saved; you can try again.", empty: "empty",
        open: "The file is not encrypted: anyone who opens it can see your notes, game lists and Steam ID.",
        collect: "Collecting your notes…", collectFail: "Your notes could not be read. Try again in a moment, or untick Notes.",
        keep: "Notes are never overwritten: missing ones are added, and where two differ both stay.", loading: "Loading…",
        added: (n) => (n ? n + (n === 1 ? " note added." : " notes added.") : "All of the notes were already here."), addFail: "Some notes could not be loaded. The notes you had are unchanged; you can try again.",
    };

    const PLAY = "sd-play-v1";
    const play = () => { try { return O.__sdPlay || null; } catch (e) { return null; } };
    function lsGet(k) {
        if (k === PLAY) { const p = play(), v = p ? p.dump() : "{}"; return v === "{}" ? null : v; }
        try { return localStorage.getItem(k); } catch (e) { return null; }
    }
    function lsSet(k, v) { if (k === PLAY) { const p = play(); return !!p && p.restore(v); } try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
    function lsDel(k) { if (k === PLAY) { const p = play(); if (p) p.clear(); return; } try { localStorage.removeItem(k); } catch (e) {} }
    const BY_GAME = { custom: "sd-game-overrides-v1", play: PLAY };
    function partCount(p) {
        if (BY_GAME[p.id]) {
            try { return Object.keys(JSON.parse(lsGet(BY_GAME[p.id]) || "{}") || {}).length; } catch (e) { return 0; }
        }
        return p.keys.filter((k) => lsGet(k) != null).length;
    }
    function partNote(p, n) {
        if (BY_GAME[p.id]) return n ? T.games(n) : T.empty;
        return n ? "" : T.empty;
    }
    function idbOpen(name) {
        return new Promise((res) => {
            let q;
            try { q = indexedDB.open(name); } catch (e) { res(null); return; }
            q.onsuccess = () => res(q.result);
            q.onerror = () => res(null);
            q.onblocked = () => res(null);
            q.onupgradeneeded = () => { try { q.transaction.abort(); } catch (e) {} res(null); };
        });
    }
    /* A game's notes: one file, notes_<appid> or notes_shortcut_<name>; pictures in the folder <file>_images. */
    const NONE = 9;
    const gameNotes = () => { try { return O.SteamClient.GameNotes || null; } catch (e) { return null; } };
    const isNoteFile = (f) => typeof f === "string" && f.length < 300 && /^notes_[^\\/]+$/.test(f);
    const picturesIn = (file, text) => [...new Set((String(text).match(/notes_[^"\]\s/]+_images\/[a-f0-9]+\.[a-z]+/gi) || []).filter((p) => p.startsWith(file + "_images/")))];
    const rest = (ms) => new Promise((go) => setTimeout(go, ms));
    /* Steam refuses a file for a moment while it copies it to the cloud. */
    async function patient(fn) {
        for (let n = 0; ; n++) {
            try { return await fn(); } catch (e) { if (n >= 4) throw e; }
            await rest(400 * (n + 1));
        }
    }
    function readNotes(file) {
        return patient(async () => {
            const r = await gameNotes().GetNotes(file, file + "_images/");
            if (r.result === NONE) return { data: { notes: [] }, pictures: [] };
            if (r.result !== 1) throw new Error("GetNotes " + r.result);
            const data = JSON.parse(r.notes) || {};
            if (!Array.isArray(data.notes)) data.notes = [];
            return { data: data, pictures: r.images || [] };
        });
    }
    async function noteFiles() {
        const out = new Map(), G = gameNotes();
        for (let at = 0; at < 20000; at += 50) {
            const all = Array.from(await G.IterateNotes(at, 50)).filter((x) => x && x.filename);
            all.forEach((x) => out.set(x.filename, x.filesize || 0));
            if (all.length < 50) break;
        }
        return out;
    }
    /* Steam also keeps notes nobody has written in. */
    const written = (n) => !!n && typeof n.id === "string" && typeof n.content === "string" && (/\[(img|cloudimg|video)[\s=\]]/i.test(n.content) || !!n.content.replace(/\[[^\]]*\]/g, "").trim());
    async function notesSize() {
        let games = 0, bytes = 0;
        const all = await noteFiles();
        for (const [f, size] of all) {
            bytes += size;
            if (isNoteFile(f) && (await readNotes(f)).data.notes.some(written)) games++;
        }
        return { games: games, bytes: bytes };
    }
    async function collectNotes() {
        const out = { files: {}, pictures: {} };
        for (const f of (await noteFiles()).keys()) {
            if (!isNoteFile(f)) continue;
            const d = (await readNotes(f)).data, notes = d.notes.filter(written);
            if (!notes.length) continue;
            out.files[f] = { notes: notes };
            if (typeof d.shortcut_name === "string") out.files[f].shortcut_name = d.shortcut_name;
            for (const p of picturesIn(f, notes.map((n) => n.content).join("\n"))) {
                const r = await fetch("https://steamloopback.host/gamenotes/" + encodeURI(p), { signal: AbortSignal.timeout(10000) });
                /* A picture Steam no longer has does not hold the rest back. */
                if (!r.ok) continue;
                const blob = await r.blob();
                out.pictures[p] = await new Promise((ok, no) => { const q = new FileReader(); q.onload = () => ok(String(q.result).split(",")[1] || ""); q.onerror = () => no(q.error); q.readAsDataURL(blob); });
            }
        }
        return out;
    }
    const MIME = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp" };
    /* Nothing that is there is changed: a note with the same text is skipped, every other one is added. */
    async function addNotes(rec) {
        const G = gameNotes(), pictures = rec.pictures && typeof rec.pictures === "object" ? rec.pictures : {};
        let added = 0, failed = false;
        try { await G.SyncToClient(); } catch (e) {}
        for (const f of Object.keys(rec.files)) {
            try {
                const src = rec.files[f];
                if (!isNoteFile(f) || !src || !Array.isArray(src.notes)) continue;
                const now = await readNotes(f), app = /^notes_(\d+)$/.exec(f), name = typeof now.data.shortcut_name === "string" ? now.data.shortcut_name : typeof src.shortcut_name === "string" ? src.shortcut_name : null;
                if (!app && name == null) continue;
                const ids = new Set(now.data.notes.map((n) => n.id)), texts = new Set(now.data.notes.map((n) => n.content)), more = [];
                for (const n of src.notes) {
                    if (!written(n) || texts.has(n.content)) continue;
                    texts.add(n.content);
                    const x = { id: n.id.replace(/[^\w-]/g, "").slice(0, 40) || "bx" }, num = (v) => (Number(v) > 0 ? Math.floor(Number(v)) : 0);
                    while (ids.has(x.id)) x.id += "0";
                    ids.add(x.id);
                    if (app) x.appid = Number(app[1]); else x.shortcut_name = name;
                    x.ordinal = num(n.ordinal);
                    x.time_created = num(n.time_created);
                    x.time_modified = num(n.time_modified);
                    x.title = typeof n.title === "string" ? n.title : "";
                    x.content = n.content;
                    more.push(x);
                }
                if (!more.length) continue;
                for (const p of picturesIn(f, more.map((n) => n.content).join("\n"))) {
                    const type = MIME[p.split(".").pop().toLowerCase()];
                    if (now.pictures.includes(p) || !type || !Object.prototype.hasOwnProperty.call(pictures, p) || typeof pictures[p] !== "string") continue;
                    const to = await G.UploadImage(f + "_images/", type, pictures[p]);
                    if (!to) throw new Error("UploadImage");
                    if (to !== p) more.forEach((n) => { n.content = n.content.split(p).join(to); });
                }
                const data = Object.assign({}, now.data, { notes: now.data.notes.concat(more) });
                if (!app) data.shortcut_name = name;
                await patient(async () => { const r = await G.SaveNotes(f, JSON.stringify(data)); if (r !== 1) throw new Error("SaveNotes " + r); });
                const back = (await readNotes(f)).data.notes;
                if (!data.notes.every((n) => back.some((x) => x.id === n.id && x.content === n.content))) throw new Error("not all there");
                added += more.length;
            } catch (e) {
                console.error("[BAHADEX BackupPanel]", e);
                failed = true;
            }
        }
        try { await G.SyncToServer(); } catch (e) {}
        return { added: added, failed: failed };
    }
    async function cacheSize() {
        let n = 0;
        CACHE_LS.forEach((k) => { const v = lsGet(k); if (v) n += v.length; });
        for (const [db, store] of [["sd-cache", "kv"], ["sd-media", "thumbs"], ["sd-cf-thumbs", "t"]]) {
            const d = await idbOpen(db);
            if (!d) continue;
            try {
                if (d.objectStoreNames.contains(store)) {
                    n += await new Promise((res) => {
                        let s = 0;
                        const c = d.transaction(store, "readonly").objectStore(store).openCursor();
                        c.onsuccess = () => {
                            const cur = c.result;
                            if (!cur) { res(s); return; }
                            const v = cur.value;
                            s += typeof v === "string" ? v.length : (v && typeof v.d === "string" ? v.d.length : 0) || (v && v.size) || (v && v.blob && v.blob.size) || 0;
                            cur.continue();
                        };
                        c.onerror = () => res(s);
                    });
                }
            } catch (e) {}
            d.close();
        }
        return n;
    }
    function mb(n) {
        const v = n / 1048576;
        return (v < 0.1 ? "<0.1" : v.toLocaleString(TR ? "tr-TR" : "en-US", { maximumFractionDigits: 1 })) + " MB";
    }
    async function clearCaches() {
        const C = window.sdCache;
        CACHE_LS.forEach((k) => {
            lsDel(k);
            if (C && C.keys && C.keys.indexOf(k) >= 0) { try { C.removeItem(k); } catch (e) {} }
        });
        for (const [db, store] of [["sd-cache", "kv"], ["sd-media", "thumbs"], ["sd-cf-thumbs", "t"]]) {
            const d = await idbOpen(db);
            if (!d) continue;
            try {
                if (d.objectStoreNames.contains(store)) {
                    await new Promise((res) => {
                        const tx = d.transaction(store, "readwrite");
                        tx.objectStore(store).clear();
                        tx.oncomplete = res; tx.onerror = res; tx.onabort = res;
                    });
                }
            } catch (e) {}
            d.close();
        }
    }

    let version = "";
    function readVersion() {
        if (version) return;
        try {
            const link = Array.prototype.find.call(document.querySelectorAll('link[rel="stylesheet"]'), (l) => /\/Steam\.css(\?|$)/.test(l.href || ""));
            if (!link) return;
            const url = link.href.replace(/Steam\.css(\?.*)?$/, "skin.json");
            fetch(url, { cache: "no-store", signal: AbortSignal.timeout(3000) })
                .then((r) => (r.ok ? r.json() : null))
                .then((j) => { if (j && typeof j.version === "string") version = j.version; })
                .catch(() => {});
        } catch (e) {}
    }
    function themeVersion() { return version; }
    function exportFile(ids, notes) {
        const parts = {};
        PARTS.forEach((p) => {
            if (ids.indexOf(p.id) < 0) return;
            const rec = {};
            p.keys.forEach((k) => { const v = lsGet(k); if (v != null) rec[k] = v; });
            parts[p.id] = rec;
        });
        if (notes) parts[NOTES.id] = notes;
        const mine = ids.indexOf(SETS.id) >= 0 && sets() ? sets().dump() : null;
        if (mine) parts[SETS.id] = mine;
        const now = new Date();
        const data = { app: "BAHADEX", format: FORMAT, version: themeVersion(), created: now.toISOString(), parts: parts };
        const blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        const d = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
        a.href = url;
        a.download = (TR ? "BAHADEX-yedek-" : "BAHADEX-backup-") + d + ".json";
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
    function readBackup(text) {
        let j;
        try { j = JSON.parse(text); } catch (e) { return null; }
        if (!j || j.app !== "BAHADEX" || typeof j.format !== "number" || !j.parts || typeof j.parts !== "object") return null;
        const parts = [];
        PARTS.forEach((p) => {
            const rec = j.parts[p.id];
            if (!rec || typeof rec !== "object") return;
            const keys = p.keys.filter((k) => typeof rec[k] === "string");
            if (keys.length) parts.push({ part: p, rec: rec, keys: keys });
        });
        const notes = j.parts[NOTES.id], some = notes && notes.files && typeof notes.files === "object" && Object.keys(notes.files).length && gameNotes() ? notes : null;
        const st = j.parts[SETS.id], mine = st && st.values && typeof st.values === "object" && sets() ? st : null;
        return { created: j.created, version: j.version, newer: j.format > FORMAT, parts: parts, notes: some, settings: mine };
    }
    function importParts(items) {
        let n = 0;
        items.forEach((it) => it.keys.forEach((k) => { if (lsSet(k, it.rec[k])) n++; }));
        return n;
    }

    async function artFolder() {
        const SC = O.SteamClient;
        const u = O.App && O.App.m_CurrentUser;
        if (!SC || !u || !u.strSteamID) return null;
        let base = "";
        try {
            const f = await SC.InstallFolder.GetInstallFolders();
            const main = (f || []).find((x) => x.bIsFixed) || (f || []).find((x) => x.nFolderIndex === 0);
            base = main && main.strFolderPath;
        } catch (e) { return null; }
        if (!base) return null;
        const acc = (BigInt(u.strSteamID) - 76561197960265728n).toString();
        return base.replace(/[\\/]+$/, "") + "\\userdata\\" + acc + "\\config\\grid";
    }

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    function btn(text, cls, fn) {
        const b = el("button", "sd-bk-btn" + (cls ? " " + cls : ""), text);
        b.type = "button";
        b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); fn(b); });
        return b;
    }
    const TICK = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function checklist(rows) {
        const box = el("div", "sd-bk-list");
        const state = new Map();
        rows.forEach((r) => {
            const row = el("div", "sd-bk-row" + (r.on ? "" : " is-off"));
            row.setAttribute("role", "checkbox");
            row.setAttribute("aria-checked", r.on ? "true" : "false");
            row.tabIndex = 0;
            const tick = el("span", "sd-bk-box");
            tick.innerHTML = TICK;
            const txt = el("span", "sd-bk-txt");
            txt.append(el("span", "sd-bk-name", r.name));
            if (r.sub) txt.append(el("span", "sd-bk-sub", r.sub));
            const note = el("span", "sd-bk-n", r.note || "");
            row.append(tick, txt, note);
            state.set(r.id, !!r.on);
            const flip = () => {
                const on = !state.get(r.id);
                state.set(r.id, on);
                row.classList.toggle("is-off", !on);
                row.setAttribute("aria-checked", on ? "true" : "false");
            };
            row.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); flip(); });
            row.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); e.stopPropagation(); flip(); } });
            r.rowEl = row; r.noteEl = note;
            box.append(row);
        });
        return { box: box, chosen: () => rows.filter((r) => state.get(r.id)).map((r) => r.id) };
    }
    function msg(host, text, kind) {
        let m = host.querySelector(":scope > .sd-bk-msg");
        if (!text) { if (m) m.remove(); return null; }
        if (!m) { m = el("div", "sd-bk-msg"); host.append(m); }
        m.className = "sd-bk-msg" + (kind ? " is-" + kind : "");
        m.textContent = text;
        return m;
    }
    function reloadOffer(host) {
        const w = el("div", "sd-bk-msg is-ok");
        w.append(el("div", "", T.reload));
        const row = el("div", "sd-bk-btns");
        row.append(btn(T.reloadNow, "is-main", () => {
            try { O.SteamClient.Browser.RestartJSContext(); } catch (e) { try { location.reload(); } catch (x) {} }
        }), btn(T.later, "", () => w.remove()));
        w.append(row);
        host.querySelectorAll(":scope > .sd-bk-msg").forEach((m) => m.remove());
        host.append(w);
    }

    function build(parts) {
        readVersion();
        const root = el("div", "sd-bk");

        const sBk = el("div", "sd-bk-sec");
        const sIm = parts ? el("div", "sd-bk-sec") : sBk;
        if (!parts) sBk.append(el("h3", "", T.backup), el("p", "", T.backupP));
        const bkRows = PARTS.map((p) => { const n = partCount(p); return { id: p.id, name: p.name, sub: p.sub, note: partNote(p, n), on: true }; });
        const noteRow = gameNotes() ? { id: NOTES.id, name: NOTES.name, sub: NOTES.sub, note: "…", on: true } : null;
        const showNotes = () => {
            if (noteRow) notesSize().then((s) => { noteRow.noteEl.textContent = s.games ? T.games(s.games) + " · " + mb(s.bytes) : T.empty; }).catch(() => { noteRow.noteEl.textContent = ""; });
        };
        if (noteRow) bkRows.splice(2, 0, noteRow);
        const setNote = () => { const s = sets(), x = s && s.dump(); return x ? T.changed(s.changed(x)) : ""; };
        const setRow = sets() && sets().dump() ? { id: SETS.id, name: SETS.name, sub: SETS.sub, note: setNote(), on: true } : null;
        if (setRow) bkRows.unshift(setRow);
        const recount = () => bkRows.forEach((r) => {
            if (r === noteRow) return;
            if (r === setRow) { r.noteEl.textContent = setNote(); return; }
            const p = PARTS.find((x) => x.id === r.id);
            r.noteEl.textContent = partNote(p, partCount(p));
        });
        const bkList = checklist(bkRows);
        const bkBtns = el("div", "sd-bk-btns");
        const file = el("input");
        file.type = "file";
        file.accept = ".json,application/json";
        file.hidden = true;
        bkBtns.append(
            btn(T.export, "is-main", async (b) => {
                const ids = bkList.chosen();
                if (!ids.length) { msg(sBk, T.nothing, "warn"); return; }
                let notes = null;
                if (ids.includes(NOTES.id)) {
                    msg(sBk, T.collect);
                    b.disabled = true;
                    try { notes = await collectNotes(); } catch (e) { console.error("[BAHADEX BackupPanel]", e); msg(sBk, T.collectFail, "warn"); return; } finally { b.disabled = false; }
                }
                exportFile(ids, notes);
                msg(sBk, T.saved, "ok");
            }),
            ...(parts ? [] : [btn(T.import, "", pick)])
        );
        function pick() { msg(sIm, ""); file.value = ""; file.click(); }
        const review = el("div", "sd-bk-review");
        file.addEventListener("change", () => {
            const f = file.files && file.files[0];
            review.textContent = "";
            if (!f) return;
            f.text().then((text) => {
                const b = readBackup(text);
                if (!b || (!b.parts.length && !b.notes && !b.settings)) { msg(sIm, T.badFile, "warn"); return; }
                msg(sIm, "");
                let when = "";
                try { when = new Date(b.created).toLocaleString(TR ? "tr-TR" : "en-US", { dateStyle: "medium", timeStyle: "short" }); } catch (e) {}
                review.append(el("div", "sd-bk-from", T.from(when, b.version)));
                if (b.newer) review.append(el("p", "", T.newer));
                const rows = b.parts.map((it) => {
                    let note = "";
                    if (BY_GAME[it.part.id]) {
                        try { note = T.games(Object.keys(JSON.parse(it.rec[BY_GAME[it.part.id]]) || {}).length); } catch (e) {}
                    }
                    return { id: it.part.id, name: it.part.name, note: note, on: true };
                });
                if (b.settings) rows.unshift({ id: SETS.id, name: SETS.name, note: T.changed(sets().changed(b.settings)), on: true });
                if (b.notes) rows.push({ id: NOTES.id, name: NOTES.name, note: T.games(Object.keys(b.notes.files).length), on: true });
                const list = checklist(rows);
                const warn = el("p", "sd-bk-warn", [b.parts.length || b.settings ? T.warn : "", b.notes ? T.keep : ""].filter(Boolean).join(" "));
                const row = el("div", "sd-bk-btns");
                row.append(
                    btn(T.doImport, "is-main", async (go) => {
                        const ids = list.chosen();
                        if (!ids.length) { msg(sIm, T.nothing, "warn"); return; }
                        const said = [];
                        let failed = false, added = 0;
                        if (b.notes && ids.includes(NOTES.id)) {
                            row.querySelectorAll("button").forEach((x) => { x.disabled = true; });
                            go.textContent = T.loading;
                            const r = await addNotes(b.notes);
                            failed = r.failed;
                            added = r.added;
                            if (r.added || !failed) said.push(T.added(r.added));
                            if (failed) said.push(T.addFail);
                        }
                        const picked = b.parts.filter((it) => ids.indexOf(it.part.id) >= 0);
                        if (picked.length) said.unshift(T.imported(importParts(picked)));
                        if (b.settings && ids.includes(SETS.id)) {
                            row.querySelectorAll("button").forEach((x) => { x.disabled = true; });
                            const r = await sets().restore(b.settings);
                            if (r.done || !r.failed) said.push(T.applied(r.done));
                            if (r.failed) { failed = true; said.push(T.applyFail); }
                        }
                        review.textContent = "";
                        showNotes();
                        recount();
                        if (!picked.length && !added) { msg(sIm, said.join(" "), failed ? "warn" : "ok"); return; }
                        reloadOffer(sIm);
                        sIm.querySelector(".sd-bk-msg div").textContent = said.concat(T.reload).join(" ");
                        if (failed) sIm.querySelector(".sd-bk-msg").classList.replace("is-ok", "is-warn");
                    }),
                    btn(T.cancel, "", () => { review.textContent = ""; })
                );
                review.append(list.box, warn, row);
            }).catch(() => msg(sIm, T.badFile, "warn"));
        });
        sBk.append(bkList.box, el("p", "sd-bk-warn", T.open), bkBtns);
        showNotes();
        sIm.append(file, review);

        const sArt = el("div", "sd-bk-sec");
        sArt.append(el("h3", "", T.art), el("p", "", T.artP));
        const artBtns = el("div", "sd-bk-btns");
        const showArt = async () => {
            msg(sArt, "");
            const p = await artFolder();
            try {
                if (!p) throw new Error("no path");
                O.SteamClient.System.OpenLocalDirectoryInSystemExplorer(p);
            } catch (e) { msg(sArt, T.artFail, "warn"); }
        };
        artBtns.append(btn(T.artBtn, "", showArt));
        if (parts) sArt.textContent = ""; else sArt.append(artBtns);

        const sCl = el("div", "sd-bk-sec");
        if (!parts) sCl.append(el("h3", "", T.clean), el("p", "", T.cleanP));
        const clRows = [{ id: "cache", name: T.cache, sub: T.cacheSub, note: "…", on: true }]
            .concat(PARTS.map((p) => ({ id: p.id, name: p.name, note: partNote(p, partCount(p)), on: false })));
        const clList = checklist(clRows);
        cacheSize().then((n) => { clRows[0].noteEl.textContent = mb(n); }).catch(() => { clRows[0].noteEl.textContent = ""; });
        const ask = el("div", "sd-bk-ask");
        const clBtns = el("div", "sd-bk-btns");
        const doClean = async (ids, withBackup) => {
            ask.textContent = "";
            if (withBackup) {
                const user = PARTS.map((p) => p.id).filter((id) => partCount(PARTS.find((p) => p.id === id)) > 0);
                if (user.length) exportFile(user);
            }
            if (ids.indexOf("cache") >= 0) await clearCaches();
            PARTS.forEach((p) => { if (ids.indexOf(p.id) >= 0) p.keys.forEach(lsDel); });
            clRows.forEach((r) => {
                if (r.id === "cache") return;
                const p = PARTS.find((x) => x.id === r.id);
                r.noteEl.textContent = partNote(p, partCount(p));
            });
            recount();
            cacheSize().then((n) => { clRows[0].noteEl.textContent = mb(n); }).catch(() => {});
            reloadOffer(sCl);
            sCl.querySelector(".sd-bk-msg div").textContent = T.cleaned + " " + T.reload;
        };
        clBtns.append(btn(T.cleanBtn, "is-danger", () => {
            const ids = clList.chosen();
            msg(sCl, "");
            if (!ids.length) { msg(sCl, T.nothing, "warn"); return; }
            ask.textContent = "";
            ask.append(el("div", "sd-bk-q", T.askBk));
            const row = el("div", "sd-bk-btns");
            row.append(
                btn(T.bkAndClean, "is-main", () => doClean(ids, true)),
                btn(T.cleanOnly, "is-danger", () => doClean(ids, false)),
                btn(T.cancel, "", () => { ask.textContent = ""; })
            );
            ask.append(row);
        }));
        sCl.append(clList.box, clBtns, ask);

        if (parts) return { backup: sBk, restore: sIm, pick: pick, art: showArt, artMsg: sArt, clean: sCl };
        root.append(sBk, el("div", "sd-bk-sep"), sArt, el("div", "sd-bk-sep"), sCl);
        return root;
    }

    window.__sdBackupParts = () => build(true);
    window.__sdBackupPanel = function (side) {
        const f = side && side.querySelector('[data-condition="Backup"]');
        if (!f || f.querySelector(":scope > .sd-bk")) return;
        f.classList.add("sd-bk-field");
        try { f.append(build()); } catch (e) {}
    };
})();
