# Contributing to BAHADEX

Thanks for taking an interest in **BAHADEX**! Bug reports, translation improvements, plugin compatibility reports, and clean pull requests are all welcome. *(Türkçe özet için aşağıya inin.)*

---

## Reporting a Bug or Requesting a Feature

Open an [issue](https://github.com/Bahanzar/BAHADEX/issues) (English or Turkish). Please include:

1. **Where it happened** — which page (Library home, Game page, Store, Profile, Friends, Achievements, Big Picture) and which theme/accent/side-menu setting you use.
2. **Diagnostics report** — enable **BAHADEX Settings → Connections & upkeep → Diagnostics**, click the small bar in the bottom-right corner of the library, and click **Copy Report**. Your name, e-mail, and Steam ID are automatically stripped; review the text before posting.
3. **Screenshot** — enable **Blur personal details** in BAHADEX Settings first so friend names and wallet balance stay hidden.

For security vulnerabilities, please follow [SECURITY.md](./SECURITY.md) instead of opening a public issue.

---

## Translations & Copy

- All user-facing UI strings are maintained in **English and Turkish** (`TR ? tr : en`).
- Any new `skin.json` condition must be localized in **both** `steam/SettingsWindow.js` and `steam/SettingsPanel.js`, and documented in `README.md`, `README.tr.md`, `docs/GUIDE.md`, and `docs/AYRINTILAR.md`.
- Keep setting descriptions short (10–15 words) and plain-language.
- If you spot a typo, awkward phrasing, or untranslated string in either language, an issue or small PR is always appreciated.

---

## Pull Request Rules

Before opening a PR, please check that your changes follow BAHADEX's core invariants:

### Security & Privacy (`SECURITY.md`)
- Plain, readable, unminified JavaScript only.
- **Zero** `eval()`, `new Function()`, `document.write()`, `WebSocket`, `XMLHttpRequest`, or `sendBeacon`.
- **Zero** inline HTML `onerror="..."` attributes (use `addEventListener("error", ...)`).
- **Never** inject theme JS into Steam's Login window or `/checkout`, `/login`, `/join`, `/account`, `/steamaccount`, or `/digitalgiftcards` pages.
- Validate numeric `appid` / 17-digit `steamid` before network requests.
- **Never** mutate Steam account state silently — cart, wishlist, claim, delete, or shelf-removal actions must start from an explicit user click.
- **Zero** personal data (real names, Steam IDs, profile URLs, local `C:\Users\...` paths) anywhere in code, comments, or screenshots.

### CSS Performance & Themes
- Always use BAHADEX palette tokens (`--bx-window`, `--bx-panel`, `--bx-sunk`, `--bx-text`, `--bx-text-2`, `--bx-text-3`, `--accent`, `--accent-light`, `--on-accent`) rather than hardcoded dark hex colors.
- Verify **WCAG AA (`>= 4.5:1`)** contrast across all 4 themes (**Dark**, **OLED**, **Deep Night**, and especially **Light**) and custom/Windows accent colors.
- **`:has()` performance rules:**
  - Never attach `:has()` directly to `:root` or `html` in desktop CSS.
  - Never use `[style*=...]` inside `:has(...)`.
  - Any selector following `:has(...)` must end with a class, ID, or attribute (never a bare tag or `*`).
- On Steam WebKit pages (`webkit/`), do not dynamically insert `<button>` elements (use `<div role="button" tabindex="0">` or `<span>` with `Enter`/`Space` handling to avoid Chromium form-scan stalls).
- Animate only `transform` and `opacity` and respect `@media (prefers-reduced-motion: reduce)`.

---

## Millennium Plugin Compatibility

BAHADEX exposes its core palette variables on `:root` (`--bx-window`, `--bx-panel`, `--bx-sunk`, `--bx-control`, `--bx-text`, `--bx-text-2`, `--bx-text-3`, `--accent`, `--accent-light`, `--on-accent`, `--bx-corner`). Plugin authors can reference these with fallbacks (e.g., `var(--bx-panel, #232323)`) to blend automatically across Light, Dark, OLED, Deep Night, and custom accent colors.

If a popular Millennium plugin conflicts visually with BAHADEX, open an issue with the plugin name, version, and a screenshot.

---

## Türkçe

**BAHADEX**'e katkıda bulunmak istediğin için teşekkürler! Hata bildirimleri, çeviri düzeltmeleri, Millennium eklenti uyumu raporları ve temiz Pull Request'ler her zaman memnuniyetle karşılanır.

### Hata Bildirimi ve Öneri
- [Issues](https://github.com/Bahanzar/BAHADEX/issues) üzerinden Türkçe veya İngilizce kayıt açabilirsin.
- Hatanın hangi sayfada, hangi tema/vurgu/yan menü ayarında çıktığını belirt; **BAHADEX Ayarları → Bağlantılar ve bakım → Tanılama** raporunu (**Raporu Kopyala**) ve **Kişisel bilgileri bulanıklaştır** açıkken alınmış bir ekran görüntüsünü ekle.
- Güvenlik açıkları için herkese açık issue yerine [SECURITY.md](./SECURITY.md) adımlarını izle.

### Çeviri ve Kod Kuralları
- Tüm kullanıcı metinleri **Türkçe ve İngilizce** çift dilli tutulur; yeni `skin.json` ayarları hem `steam/SettingsWindow.js` hem `steam/SettingsPanel.js` ve 4 belgede (`README.md`, `README.tr.md`, `docs/GUIDE.md`, `docs/AYRINTILAR.md`) güncellenmelidir.
- **Güvenlik:** Yalın, okunabilir JS; `eval()`, `new Function()`, `document.write()`, `WebSocket`, `XMLHttpRequest`, `sendBeacon` ve satır içi `onerror=` yasaktır. Giriş ve ödeme/hesap sayfalarına JS enjekte edilmez; kişisel veri veya yerel dosya yolu bırakılmaz.
- **Performans ve Tema Uyumu:** Sabit koyu renk yerine `--bx-*` / `--accent*` / `--on-accent` tokenları kullanılır; 4 temada (özellikle **Light**) `>= 4.5:1` kontrast doğrulanır. Masaüstü CSS'te `:root`/`html` üzerinde doğrudan `:has()`, `:has()` içinde `[style*=...]` ve `:has()` sonrası çıplak etiket/evrensel seçici kullanılmaz.
