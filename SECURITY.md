# Security & Privacy

BAHADEX is a Millennium theme that includes plain, unminified JavaScript to redesign Steam's interface. Because theme scripts run inside the Steam desktop client, this document explains exactly what the theme can and cannot touch, and how you can verify it yourself.

## Scope & Exclusions

- **No executables or binaries:** The repository and release archive contain only `.css`, `.js`, `.json`, `.svg`, `.woff2` fonts and Markdown/license text files.
- **No obfuscation or `eval()`:** All JavaScript files are plain, human-readable source code with zero `eval()`, `new Function()`, `document.write()`, `WebSocket`, `XMLHttpRequest` or `sendBeacon` calls.
- **Sensitive pages excluded from JS injection (`skin.json`):**
  - Steam's **Login window** receives CSS only (`steam/Login.css`), with no JavaScript injected.
  - Store, Community and Help pages under `/checkout`, `/login`, `/join`, `/account`, `/steamaccount` and `/digitalgiftcards` are excluded from all general BAHADEX JavaScript injections.
  - The single exception is `webkit/YearRevHistory.js`, which only matches `store.steampowered.com/account/history` or `help.steampowered.com/en/wizard/HelpWithTransaction` when the explicit `?sd_yr=1` query parameter is present — triggered only if you turn on the opt-in **Spending** section in **Year in Review**. Payment methods are never read or stored.

## Network Requests & Steam Session Usage

BAHADEX has no backend server, no analytics and no advertising.

- **Steam requests (`store.steampowered.com`, `steamcommunity.com`, `api.steampowered.com`, `help.steampowered.com`):**
  - User-initiated clicks (add to cart, add/remove wishlist, claim free license, ignore recommendation) send standard `POST` requests strictly to Steam using the current page's `sessionid` cookie or `webapi_token` from `#application_config`.
  - `steam/GamePageMinimal.js` uses JSONP to `https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=<digits>` because Valve's endpoint does not return CORS headers for `fetch()`.
  - `steam/MediaManager.js` deletes local or cloud screenshots only when you explicitly confirm deletion.
- **Third-party read-only requests (never sent with Steam credentials or account identifiers):**
  - `query.wikidata.org` and `www.pcgamingwiki.com` — OpenCritic / missing Metacritic scores (can be disabled in **BAHADEX Settings → Connections & upkeep**).
  - `api.steamcmd.net` — game last-update timestamps (off by default).
  - `cdn.jsdelivr.net` / `api.frankfurter.dev` — public exchange rates for price conversion and Year in Review currency display (off by default).
  - `i.ytimg.com` — YouTube video thumbnail images inside Steam news posts.

## Release Integrity

From `v0.7.6-beta` onward, release archives (`BAHADEX.zip`) and their `SHA256SUMS.txt` checksums are built automatically from the tagged git commit via [`.github/workflows/release.yml`](.github/workflows/release.yml), so the published ZIP always matches the public source tree.

## Quick Self-Audit

Anyone can inspect an extracted `BAHADEX` folder in a few seconds with PowerShell:

```powershell
# 1. Confirm there are no executables or unexpected file types
Get-ChildItem -Recurse -File | Group-Object Extension | Sort-Object Count -Descending

# 2. List every unique external host referenced in JS
Get-ChildItem -Recurse -Filter *.js | Select-String 'https?://[^''"`\s<>)\]]+' -AllMatches |
  ForEach-Object { $_.Matches.Value } | ForEach-Object { ([Uri]($_ -replace '\$\{.*','x')).Host } |
  Sort-Object -Unique

# 3. Check for eval / new Function / WebSocket / XMLHttpRequest
Get-ChildItem -Recurse -Filter *.js | Select-String -CaseSensitive '\b(eval\(|new Function\(|WebSocket|XMLHttpRequest|sendBeacon)'
```

## Reporting a Vulnerability

If you find a security issue (for example, an XSS vector in rendered Steam text or an unintended script injection):

- Prefer GitHub's private vulnerability reporting on the **Security → Advisories** tab if enabled, or open an [issue](https://github.com/Bahanzar/BAHADEX/issues) with minimal reproduction details (avoid posting personal Steam IDs, cookies or tokens).
- Reports in English or Turkish are welcome.
