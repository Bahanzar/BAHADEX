# Changelog

## 0.8.3 beta.1

- Fixed, Library ("What's New"): moved the `"All news"` button styles (`.sd-fd-all`) from `steam/Feed.css` to `steam/WhatsNew.css` so the button stays properly styled while `Feed.css` is disabled off-modal (#2).
- Fixed, Library (3D covers & downloads): hid Steam's flat `z = 0` download overlay layer while `.sd-box-on` is active and mirrored the live download progress bar directly onto `.sd-box-front` (`.sd-box-dl`) so it tilts cleanly with the 3D cover instead of clipping through it (#3).
- Fixed, Library (3D cover hover & memory): removed eager `.sd-box` pre-creation on all visible covers, building 3D boxes lazily on hover and destroying them on reset (`0` idle `.sd-box` DOM nodes and lower WebHelper memory/GPU usage); added a concurrent tracked-card cap (`4`), safe `box.animate()` cancellation, and automatic reset on window blur / visibility change to prevent hover lockups during rapid cursor sweeps (#4).
- Improved, Settings: renamed **Game page layout** under the **Store** tab to **Store game page layout** (`The theme's store page, or Steam's own.`) so it is not confused with the Library game page (#5).

## 0.8.3 beta

- New: **Modern Steam Profile page & `Profile Page` setting** (`webkit/ProfilePage.css`, `webkit/ProfilePage.js`, `steam/StoreFriends.js`, `skin.json`, `SettingsWindow`, `SettingsPanel`). Purchased animated and static profile backgrounds now fill the entire canvas behind frosted-glass cards (with `GameProfileTheme`, Points Shop special themes, and `Light` theme contrast protection). Added an integrated **Player Highlights** bar under the profile header (**Member Since**, **Total Playtime**, **Perfect Games**, and full-title **Most Played Top 3**), symmetrical `632 px` showcases with clickable header stats (including `Item Showcase`), bottom-right hover **Edit Showcase** pills, uniform `10 px` pure-image **Screenshot**, **Artwork**, **Featured Artwork**, and **Video** galleries, a cleaner **Favorite Game** card, and a sticky right sidebar featuring a fading cover-art **Currently In-Game** banner, `28×28` square game-icon **Recent Activity** with real 2-week playtime, and a 3-group 2-column menu (**Library**, **Content**, **Social** — including **Wishlist** count and clickable **common friends/groups** pills). Toggle between `Modern` and `Steam` under **BAHADEX Settings → Store → Profile page**.
- New: **Achievement Statistics editorial 2-column redesign & 5 expansions** (`steam/AchievementPage.js`, `steam/AchievementPage.css`, zero extra network calls). Left stage features **Achievement Timeline** (new **All time** monthly/cumulative career curve, clean dense curve with fluid hover tracking, clickable **Daily Record** and **Monthly Record**) and a frameless **Achievement Calendar** (auto-fallback to the last active year when the new year has 0 unlocks). Right `416 px` accordion rail holds 4 collapsible drawers with summary pills: **Library Progress** (open by default with its lower game list collapsed until you click a category or one of the 6 **Completion Distribution** bars), **Rarity**, **Milestones** (chronological Perfect Games + `#1`, `#42`, `#100`, `#1,000`, `#10,000…` milestones & next target), and **Franchises & Genre Profile** (SVG radar + per-genre soft palette from local library data).
- New: **Live in-page download progress indicator** (`steam/GamePageMinimal.js`, `config/GamePageMinimal.css`). Shows a compact `248 px` 3-tier progress bar beside `PAUSE` / `...` while downloading, verifying, or patching (real network transfer size, percentage, speed, ETA; clicking opens Downloads).
- New: **Game page 3D showcase box & Y-axis scroll rotation** (`steam/GamePageMinimal.js`, `config/GamePageMinimal.css`, `steam/LibraryCapsuleTilt.js`, `config/PageTransition.*`). When **Cover Hover** is set to **3D Box**, the game page cover renders as an angled `1.12×` 3D showcase box aligned with the lower cards and rotates smoothly on the Y axis as you scroll (automatically flat 2D on **Zoom** or **Off**, with `sd-press` flash removed).
- New: **Vertex side-menu right-click quick-jump menus** (`config/Vertex.js`). Right-clicking **Store**, **Library**, **Community**, or **Profile** in wide or narrow mode opens the section's subpages in a native Steam menu with keyboard focus and `Esc` restore.
- Improved, Store visual unity: **Top 100** (grid + By Year Timeline mini cards) and **Games You Missed** resting cards now match Store Home, Specials, and Wishlist — showing only title, genre, thin rating bar, price, and badges, removing the confusing extra `%` tag and revealing the weighted 10-point score (+ raw `% positive · reviews` tooltip) on hover.
- Improved, Accessibility & contrast: zero-JS mathematical WCAG contrast protection for **Custom** and **Windows** accent colors (`--on-accent` uses the exact sRGB-linear `0.1791` threshold; `--accent-light`, `--accent-lighter`, and `--sd-focus` enforce lightness floors/ceilings across Dark and Light themes).
- Improved, Settings & UI polish: added bilingual contextual dependency pills and disabled states for linked settings (`Game Colors`, `Next Up`, `Big Picture Trailer`, `Target Currency`), replaced the underlined **Last 2 Weeks** header links with soft glass hover pills, and added a bilingual `CONTRIBUTING.md` guide (including Millennium plugin token guidance).
- Performance: migrated **Critic Scores** to an unlimited per-game local IndexedDB (`sd-critics-db`) with silent migration from `sd-critics-v1`, smart tiered TTL (`30 / 10 / 3 days`), 100-game parallel `sdGameData.prefetch()` loading across all 5 store pages, and silent 100-game Library warmup; eliminated forced synchronous layout (`clientHeight`) in `config/Vertex.js` scroll handling and expanded `steam/GamePageLayout.js` off-page CSS toggling to `15` inactive/closed-panel stylesheets for higher `All Games` scroll FPS and lower p95 frame times.
- Fixed: cleared black `.profile_header_content` backgrounds and dotted outlines from special Points Shop profile themes (`Steam3000Theme`, etc.), fixed **Favorite Game** title/badge overlap caused by Steam's absolute positioning, and cleared stale `rectCache` entries in `steam/LibraryCapsuleTilt.js` after setting changes.

## 0.8.2 beta.2

- Fixed, Library (Recently Played): excluded Steam's wide horizontal **Recently Played** hero card from the vertical-cover 3D box / zoom hover and **Play from Cover** button (#1), preserving Steam's built-in `overflow: hidden` frame and playtime footer bar without clipping or overflow.
- Improved, Library: added an **`Off`** option to **Cover Hover** (`BAHADEX Settings → Library → Cover animation`) to completely disable cover zoom and 3D turn, with instant live reset when switching settings.
- Improved, Library: toned down default cover hover zoom scales (`3D Box`: `1.25×` → `1.18×`, `Zoom`: `1.30×` → `1.14×`) for a cleaner, more balanced feel alongside neighboring covers.

## 0.8.2 beta

- Improved, First-run & Welcome window: back and forward navigation buttons (`Navigation Bar`) are now enabled by default (`Address and Buttons`) on fresh installs and after **Reset everything**. The Welcome card now includes **Windows** and inline HSV/Hex **Custom** accent colors, a 4-way **Top of the library** selector (`Off`, `Continue`, `Next Up`, `Last 2 weeks`) with inline style pickers (`One line`, `Band`, `Stage` / `Detailed`), and an explicit **On hover / Replace** display selector for currency conversion.
- Improved, Feed: split the side-menu unread badge setting into separate **Library game news** and **Followed game news** toggles (defaulting to **Followed game news** only on fresh installs), and added a **Show last 30 days** button (plus a **Last 30 days** range in the date menu) on **Steam News** when no official posts were published in the last 7 days.
- Improved, Store visual unity: added matching green (In Library) and blue (Wishlist) card and list-thumbnail frames to **Games You Missed** and **Specials**, consistent with **Top 100** across all four themes including Light mode.
- Improved, Top 100: automatically preloads missing yearly charts (`2027–2004`) gently in the background on first open, morphing the Hero **Refresh** slot into a compact `Loading years · X/24` pill (with zero layout shift) and moving the **By Year** scan bar to the top of the Timeline.
- Fixed, Top 100: enforced a strict UTC release-year check on both live Steam queries and cached lists so games with secondary store/edition dates (e.g. a 2015 game appearing inside a 2020 list) no longer leak into the wrong year.
- Fixed, Reset everything: closed open store IndexedDB connections (`sd-top100`, `sd-store-hovermeta`) on `versionchange` and added a pending web-reset fallback in `themes/WebTheme.js` so **Reset everything** cleanly wipes store caches even when a Store page is open.
- Maintenance & Diagnostics: registered **Achievement history** (`achhist`) in `DataJobs.js` and **Settings → Library data**, added active key settings and `DataJobs` status summaries to **Diagnostics → Copy Report**, and moved `LibraryCapsuleTilt.js` to `window.sdCssVar()`.

## 0.8.1 beta

- Fixed, Year in Review: opening Year in Review on a fresh install (before visiting Achievement Statistics) or clicking **Refresh** now automatically scans timestamped achievements with live progress and fills in the Achievement Calendar, monthly achievement chart, and Achievement Story as soon as the scan completes. Also fixed `%100` badges showing in Turkish format under the English UI.
- Fixed, Top 100 & Price Conversion: eliminated 3–4 second page freezes when **Price Conversion → Replace Price** was active on Top 100 (and other dense store pages) by batching all `getComputedStyle` reads ahead of DOM writes in `webkit/PriceTRY.js`, skipping hidden native Steam DOMs (`#StoreTemplate` / `data-sd-*-native="1"`), and skipping unchanged price nodes.
- Improved, Top 100: waits for Steam's `/specials` React hydration before mounting, batches cover and Critic/HLTB row updates with `O(1)` lookups, updates local playtime badges in place without rebuilding all 100 rows, and throttles IndexedDB pruning.
- Performance: `steam/NextUp.js` and `steam/LibrarySortFilter.js` now read theme CSS variables through the cached `window.sdCssVar()` helper.

## 0.8.0 beta

- New: **Top 100** page (`/specials?sd=top100`, in the Store menu beside Games You Missed). Six views — **Best**, **Most Reviewed**, **Hidden Gems** (`90%+` positive, `100–2,500` reviews), **Free**, **Worst** (Hall of Shame), and **By Year** (an interactive animated **Timeline** from `2027` back to `2004` with a vertical 24-year ruler, Top 10 hover preview cards and 4 career summary cards, plus official Steam **Genres & Themes**, **Your Top Tags**, and a custom tag tracker).
- New, Top 100: live comparison against your Steam library and wishlist — hero progress bar (`X / 100`) with played/unplayed split, wishlist count and total playtime read locally from Steam with zero extra network calls; two-group combinable filter chips (`All / Owned / Unplayed / Missing` plus 3-state `+ Include / − Exclude` modifiers for `Wishlist` and `On Sale`); include & exclude bilingual multi-tag picker; 7-mode Sort menu; frameless List view with Metacritic, OpenCritic and HowLongToBeat matching Specials; 1-click Cards/List toggle; and a normalized 2-store local IndexedDB cache (`sd-top100`, also cleared by Reset Everything).
- New: **Unified Store filter system & bilingual multi-tag search** across the Store Home, Specials, Wishlist, Games You Missed and Top 100 — shared Min Score (`All / 8+ / 9+`), Min Reviews (`All / 100 / 1K / 10K` or `100–10K` on Top 100), scrollbar-free 4-column Year (`2027–2004` + Era) and 2-column Language grids, silent `+18` default, toggleable `Owned` filter on paid Specials and Store Home tabs, and instant EN/TR tag search (`sdGameData.tags()`).
- Improved: **1-click Cards/List view toggle** on pages without a Per-Page setting (Top 100 and Specials Overview tab).
- Improved: **Library & game page covers** are now sharp-cornered (`0 px`), eliminating the corner jump on 3D Box hover and aligning cleanly with gold/silver frames.
- Fixed: Store tag filtering now requests up to `20` tags per game (`include_tag_count: 20`), preventing niche tags in positions 13–20 from being dropped on the client.
- Fixed: Store Home horizontal shelf hover cards no longer clip at the bottom edge when showing multi-row player/critic/HLTB drawers.

## 0.7.9 beta

- New, off by default: **Steam Deck compatibility** on the library game page (`BAHADEX Settings → Game page → Info line`). Shows Verified, Playable or Unsupported with a handheld icon from Steam's own local data — zero network requests, updates live without restart.
- New: **Store Search (`/search/`) visual unity** (`webkit/StoreSearch.css`). Pure-CSS redesign matching Specials and Wishlist with rounded result cards, readable owned-game capsules in Light mode, a cleaner search & sort bar, rounded filter cards with crisp SVG checkboxes, and full Dark, OLED, Deep Night and Light support.
- Improved: **Library scrolling performance** — `steam/Downloads.css` and `steam/GamePageLayout.css` are now disabled off-page via `sheet.disabled`, cutting `All Games` fast-scroll `RecalcStyle` time in half (~50% lower) while keeping instant activation on Downloads and game pages.
- Improved: **BAHADEX Settings → Game page** groups `Players now`, `Last update and patch notes`, and `Steam Deck compatibility` into one expandable **Info line** row (with live updates for all three).
- Fixed: the update notification card now counts improvements (`better` entries) as well as new features and fixes.

## 0.7.8 beta

- Performance: desktop and overlay scripts (`ContinuePlaying`, `LastTwoWeeks`, `GameOverrides`, `AchievementTiers`, `CollectionFan`, `DownloadBar`, `LibraryMenu`, `LibrarySidebarToggle`, `ReleaseCalendar`, `AchievementToast`, `Notifications`, `InGameInfo`) now read theme settings through the cached `window.sdCssVar()` helper instead of forcing synchronous `getComputedStyle()` style recalculations during navigation and interactions.
- Performance: replaced remaining `:has()` selectors followed by bare tag/universal selectors (`MediaManager.css`, `InGameOverlay.css`, `ActivityPage.css`, `SitePages.css`) with `@container style(...)` rules to avoid full-window style invalidations.
- Maintenance: updated guide and issue template version strings to match the current release and removed leftover unused local files (`FeedBundles`, `FeedEvents`, `ItadKey`).

## 0.7.7 beta

- Fixed, Feed & Friend Activity: private, unlisted or deleted friend screenshots no longer appear as empty placeholder cards or ghost rows when Steam's raw activity feed still lists their event.
- Fixed, Friends window (Activity tab): inaccessible friend screenshots are now filtered out there as well.

## 0.7.6 beta

- Security & privacy: narrowed `skin.json` script rules so no BAHADEX JavaScript is injected into Steam's login window or into `/checkout`, `/login`, `/join`, `/account`, `/steamaccount` and `/digitalgiftcards` pages.
- Security & privacy: the optional Year in Review purchase-history script (`webkit/YearRevHistory.js`) now injects only when the explicit `sd_yr=1` query flag is present.
- Code hygiene: removed the only `eval()` call (`steam/AchievementToast.js`), replaced inline HTML `onerror` handlers on the store home with a delegated listener, validated the numeric `appid` before calling Valve's player-count JSONP endpoint, and standardized HTML escaping across scripts.
- Documentation & releases: expanded the privacy section in the README, added `SECURITY.md` with self-audit commands, and added a GitHub Actions release workflow (`.github/workflows/release.yml`) that builds `BAHADEX.zip` and `SHA256SUMS.txt` automatically from each git tag.

## 0.7.5 beta

- Fixed: moving the mouse from cover to cover made the library stutter, most of all in All Games.
- Fixed: game pages stuttered for more than a second while they opened.
- Fixed, 3D Box: the edge between the front and the side of a cover could look broken into pieces.
- Fixed: after the mouse left a cover, its shadow came back a moment too late. It now fades in while the cover settles, with 3D Box and with Zoom.

## 0.7.4 beta

- New, off by default: Last 2 weeks (BAHADEX Settings, Library). A card on the library home with your hours, achievements, screenshots, new games and the disk space your games take. One Line has the numbers, Band adds how your time was split between games, each in its own color, and Detailed fills the top of the library with your most played games, your achievements day by day and the rarest ones, over the picture of the game you played most. Click a day in the chart to list its achievements. With Continue playing it comes first, and a Stage below it becomes a card. Hidden games are left out. Everything comes from Steam; how rare an achievement is comes from Steam's public list.
- Side menu: while the numbers under your name are being read, a small ring turns in their place instead of a dash.
- The library home scrolls without a scrollbar, and the picture of Continue playing (Stage) reaches the right edge of the window.
- Wishlist: what the games on the page cost today, their usual price and how much you save, at the right of the line above them. It follows the category, tab, search and filters, so you can see the total of a single category. Games without a price yet are not in it.
- Wishlist: a Deck Playable filter beside Deck Verified. It lists the games that are playable or verified.
- Search (Ctrl + Space): fifty of Steam's own settings by name, such as the download limit, the language or the performance monitor. Enter opens Steam's settings at the right section. English and Turkish words work in both languages.
- Fixed, for Steam in a language other than English and Turkish: the store game page said a game did not support your language when it did, and left out its genre and series.
- Fixed: the totals the theme adds up (the wishlist plan, the missing games of a series) are written like Steam's own prices in every currency.
- Fixed: on the first start with a large library, a warning such as "Developers and series could not be updated" could appear and the number of DLC under your name could be too low for a few minutes. The theme asked Steam for too much at once; now the lists share one reading, one list is read at a time, and the theme waits when Steam is busy. The number of DLC no longer counts the few that your library already lists as games.
- Fixed: after "Reset everything", the number of DLC and wishlist games under your name could still be the old ones at the next start.
- Fixed: the card after an update left out the main news from its number of new things.

## 0.7.3 beta

- New: a welcome window on the first start of the theme. Pick a theme and a color while the library behind it changes, turn on the features that come off (Continue playing, Next Up, colors from the cover, price conversion, friends inside Steam), and read a few tips. It appears once, only for a new install; open it again from the bottom left of BAHADEX Settings.
- New: a Free tab on Discounts & Deals. Keep Forever has the paid games and DLC that are free to keep today, with the last day and the usual price. Below it are all free to play games, the most played first. Demos are not on it. Filters: release date, minimum score, minimum reviews, 18+ (hidden at first, by Steam's own marking), games you own, games with in-app purchases (hidden at first), and prologues of paid games (hidden at first).
- New: the Events tab on Discounts & Deals. On the left, everything live now by kind: what Steam features, publisher and franchise sales, festivals and broadcasts, with the publisher, the time left and how many of its games are on your wishlist. Click that number to see those games. On the right, all the sale and festival dates Valve has announced. The Featured Sale Events shelf at the end of Overview, nearly always empty, is gone; those events are the first group of this tab.
- New filter: Hide In-App Purchases, on the store home, Discounts & Deals, Games You Missed and the wishlist. Off by default, except in the Free tab.
- The icons of the side menu no longer show a card with their name; next to a store page it was cut off. The menus that open beside them are the same.
- OpenCritic scores, and Metacritic scores Steam lacks, no longer need an IsThereAnyDeal key. They come from Wikidata and PCGamingWiki, matched by the game's Steam number; point at a score to see where it is from. On by default, with a switch in BAHADEX Settings, Connections & upkeep.
- Removed: everything that needed an IsThereAnyDeal key, because it gives no new keys at the moment. The Bundles & Events page, the lowest price on store pages and the key itself are gone; what the theme had saved for them is deleted from your computer. Free games and events have their own tabs on Discounts & Deals. On the wishlist, Steam Classic is a button at the top.
- The number of players on the store game page comes from Steam and needs no key either. The all-time peak and the Metacritic user score are gone.
- Feed, Friends tab: Playing now at the end of the right column, with the number of friends in a game. Click it for their names and games; click a name for the card on that friend. Programs such as Wallpaper Engine don't count, and nobody playing means no line. Steam's Friend Activity page has it too.
- The titles of the calendar, Achievement Statistics, Year in Review, Discounts & Deals, Games You Missed and the wishlist have the size and weight of the Feed's title. There were five sizes, two of them in capitals.
- Downloads: the box at the top has round corners and lines up with the lists below, instead of touching the menu and the edges.
- Fixed: on the store home, a popular game could show no players.
- Fixed: in BAHADEX Settings, before any setting was changed, the version and What's new stood under the menu instead of at the bottom.
- Fixed: the search in Browse All on Discounts & Deals looked only at the games already loaded.
- Fixed, Light: on the Downloads page, the labels of a running download and the names of games were white on white. In all themes the speed limit and the time left are easier to read.
- Fixed, Light: on the store home, the title of the seasonal sale was dark on a dark picture.

## 0.7.2 beta

- Games You Missed goes by the score out of 10 that you see everywhere: only games with 8 or higher are on it. The filter offers 8, 8.5 and 9. The first visit reads the review history of some games once more.
- Store pages: Wishlist, In Library and your wishlist categories moved from the picture to the row under the name, so they no longer cover the game's logo. The Upcoming badge on the wishlist is gone; the release date is already on the card.
- Deep Night: the stars are much fainter, so they no longer show through cards, menus and text.
- Personal Calendar: a month with no or few games fills the page instead of shrinking to the corner.
- Fixed, Deep Night: the large card on store pages let the game below show through.
- Fixed: in a narrow window the filter menu of Games You Missed was cut off on the left.
- Fixed: a click on the empty part of the search box did not open the search, and inside a studio or series it went back to all results.

## 0.7.1 beta

- New: click a friend's name or picture anywhere in the Feed for a card on their last two weeks: games, hours, a chart of their achievements, the rarest ones and the games they played, and a button to message them. Click a day in the chart to list its achievements; point at a game's hours for its time and achievements in total. Back returns to where you were.
- Steam's Friend Activity page is the Friends tab of the Feed: the same rows, order, favorites, picture window, cards and settings. Steam's own like and comment buttons open under a row.
- Feed, Friends: a Favorites tab beside the list of friends. Click a favorite to see what they did. A + button at the top opens the box for a status post.
- Feed, Friends: point at an achievement for a card with what it is for, how many players have it, its game and when it was unlocked. Pictures come after the text of a day, ten or more games played for the first time are one short line, hidden pictures say Show, and prices are on the card of a game instead of in the row.
- One icon for settings and one for filters: two sliders open settings everywhere in Steam, in place of Steam's gears, and a funnel opens every filter.
- The same things look and read the same across pages: one name for Steam's score in the store, prices without "USD" and whole hours on the store game page, and one order of kinds in the Feed and on Friend Activity.
- Deep Night: the night sky behind the Feed, the Personal Calendar, the achievements page and Year in Review lines up with the sky behind the menu and the top bar.
- Light, game page: the game's picture ends in a clean line above Play instead of fading into the page, so dark pictures no longer turn gray.
- Fixed: Only favorite friends in the Feed's settings showed nobody.
- Fixed: with the accent color set to Windows, a blue or a purple turned gray on the store search, community and account pages.
- Fixed: hard to read or invisible text on the buttons of your screenshots, videos and artwork pages, on the open tab of publisher pages, on the picked filters of the store search and at the top of your purchase history.
- Fixed, Light: dark text on dark parts of Steam's web pages (event and category pages, Steam Replay, Steam Charts, the discovery queue, Remote Play, Steam Deck, the Workshop and curators), colors too pale to read, black lines between achievements and hard to read day names in the Personal Calendar.
- Fixed, all themes: small gray texts on community hubs, links and numbers on the community page, buttons on Steam Labs and Family View, and your own status in the friends list were hard to read.

## 0.7.0 beta

First public beta. The version number goes to 1.0 when the theme is finished and stable.

- New: Games You Missed, a store page of its own (Store menu, under Specials). New games with at least 100 reviews that 80% of players or more liked: this month, the two months before, the past year, and the ones that got there weeks after their release. New Additions keeps what you have not seen yet. The minimum score and number of reviews can be raised; adult games are hidden at first, by Steam's own marking and not by player tags.
- The first store or community page after Steam starts no longer shows Steam's own look for a moment.
- New: the large card on the home page, Specials, Games You Missed and the wishlist says who you can play with: Online Co-op, Online PvP, Local Co-op or Single-player, from Steam's own categories.
- Pages and menus of Steam could wait up to a minute while play times were being read from HowLongToBeat, and menus came up without the theme's colors. The theme now asks for one game at a time.
- Steam no longer waits half a minute when you leave a store page while it is still opening. The parts of the theme on a page now ask Millennium for its settings once, together.
- The store's home page loads much less: Steam's own page behind it went on loading hundreds of pictures nobody saw.
- The picture of newer games is back on the game card, in Continue Playing, in search, in Year in Review and in Big Picture. Steam had changed where it keeps it.
- Search: the preview is wider and shows about two thirds of the game's picture instead of one third. The game a friend is playing has its picture there again when it is a newer one.
- Store: a card near the bottom of the window moves up as it grows, so all of it stays in sight.
- Feed, Friends: no more cards to open. Each friend's day is a row like in the other tabs, one line per kind of activity, with prices next to what they bought. Screenshots and artwork open in a small window with all the pictures below, and you can like them there.
- Steam's Friend Activity page has the same rows and picture window as the Feed. Steam's own posts, with their like and comment buttons, open under the row.
- Specials, Games You Missed and the wishlist have a View button next to Filter: cards or a list, and 24, 48 or 96 games at a time. Each page remembers your choice.
- New: this PC under the system requirements of a store page (Modern). Your processor, graphics card and memory next to what the game asks for, and one line that says whether it should run. An estimate from approximate hardware strength, no guarantee. The names of your parts stay on the page and are not sent anywhere.
- New: the lowest price a game has had on Steam, with your own IsThereAnyDeal key. On the game page it stands under the name, and pointing at it shows the day; where Steam changed the currency, as in Turkey, the lowest price in the old one is there too. The same line is in the cards of the store home, Specials and the wishlist, and in lists a tag marks games at their lowest price. The wishlist now compares the prices of your own region instead of the discount in US dollars.
- New: the library's filter menu works the same way in every sort order. Last Played, Size on Disk, Friends Playing and the two dates have groups of their own now, more than one group can be picked, and Metacritic and Steam scores take a range with two ends, such as 40 to 70. Games without achievements, a date or a score, free games, games in Early Access, demos, playtests, non-Steam games and hidden games can each be shown, hidden or shown alone.
- New: Friends Playing means something. Steam only counts friends who are in the game at this moment; the theme goes on with what your friends played in the last two weeks and what they ever played, more friends first. The tag under a cover says how many and for how long, and the game card says who.
- New: sorted by achievements, the library has sections for Gold, Silver, Bronze, in progress, not started and games without achievements, and you can jump between them.
- New: What's new. After an update of the theme a small card in the corner of the library offers a short list of what changed, in English or Turkish. Click the version number in BAHADEX Settings to open it again. The text comes with the theme; nothing is downloaded.
- New: a guide in English, page by page (docs/GUIDE.md).
- Diagnostics: the copied report now starts with the versions of the theme, Millennium and Steam and your other plugins, and leaves out Steam IDs, e-mail addresses and profile names.
- Year in Review: **Hide Amounts** now also hides the total you saved.
- Side menu: only the page you are on is highlighted.
- Store game pages: How Long To Beat uses the same progress bar as the library.
- Store game pages: DLC you own has a green tick.
- Without an IsThereAnyDeal key, the OpenCritic box says "Needs a key" instead of "No Score".
- Non-Steam games: playtime is counted while you play. Hours from before can be entered in the game's Properties, and everything is part of the backup.
- New setting, off by default: Dim Uninstalled Games. Their covers are gray and faded until you point at them.
- New: Avatar (BAHADEX Settings, Side menu). Your picture in the side bar can be round or square.
- New, off by default: Blur personal details (BAHADEX Settings, Appearance). Blurs your balance, account name, e-mail and friend code, or names and avatars as well. Point at something to see it.
- Profile pages: the profile's background is a band at the top and the rest sits on the theme's own cards, readable in all four themes.
- New accent color: Windows, which follows the color you picked in Windows.
- New: Switch by time (BAHADEX Settings, Appearance). Light between the hours you pick, a dark theme for the rest of the day. Off by default.
- New: BAHADEX Settings is one list now, in the order of the places in Steam. Each setting is one line and its choices open under it. The search understands everyday words, and Changed by you shows only what differs from the default. No setting is gone.
- New: Library data in BAHADEX Settings shows when each list was last read, with a button to refresh one or all of them.
- New: a small ring beside the search box while the theme reads a lot of library data, such as achievements or Early Access. It shows what is read and how far it is, and a click opens the list. Short daily updates stay out of sight. If something still fails after a few tries, the ring says so, with a button to try again; until then the data from before stays in use.
- Game page: the search box is fainter until you point at it.
- New: games in Early Access are marked. A small flask in the corner of their covers in All Games and collections, and a label on the game page and the game card. The filter menu can show, hide or single them out. The theme asks the store itself, not the store's tags, so the mark goes away when a game is released.
- Personal Calendar: the day a game plans to leave Early Access, for your own games and your wishlist, marked "1.0 planned" and with a filter of its own. The developer enters the date, so many games have none and it can change.
- Store game pages: the Early Access box is one line now and opens with a click anywhere on it. A yellow band over it has the day of the planned full release, if the developer has given one, and a red band says when the developer has not updated the game for years. Open, it shows how long the game will stay in Early Access and whether the price will change, in the developer's words; the other answers are one more click away.
- New: when one of your games leaves Early Access, a small card in the corner of the library says so, once for each game. Click a cover to open the game's page. Hidden games are left out.
- The library's View menu lists what is drawn on the covers from top to bottom, each with a small picture of its place: New, Coming Soon (Steam's ribbon), Early Access, and Date, hours, score. Each can be switched off.
- New: Cover Position on the game page. Right or left, with the texts aligned left or right; can also be set for a single game in its Properties.
- New, off by default: Colors from the Cover. The game page takes on the main color of the game's cover, in the Light and Dark themes, including the bar that stays at the top while you scroll.
- New: Friends and Chat (BAHADEX Settings, Menu & window). Cozy (default) has taller rows and game icons, One Line has one friend per line, and Showcase draws the game's picture behind friends who are playing and sets the rest side by side; the chat window follows the same choice. All three show unread message counts. Cozy puts your friend's status or game on the chat tab; One Line leaves only the messages, with a thin bar for who wrote them; Showcase uses bubbles, with your friend's game above the chat. In group chats the bar above the messages is gone: its three buttons sit on the member panel, and the narrow panel rings who is online or in a game.
- New: the friends list and the chats can open inside the Steam window (BAHADEX Settings, Menu & window; off by default). The Friends & Chat button opens and closes a panel over the page, so nothing moves. A pin keeps it beside the page, where it can be folded to a strip of pictures. It stands next to the side menu or across from it. A chat takes the place of the list, and an arrow brings the list back; a small picture over the list shows whose chat is open and leads back to it. One click shows both side by side, another moves the chats to a window of their own. Closing the panel closes its chats, except one with something unfinished, such as a message that is being written or a voice chat.
- New: during a voice chat the Friends & Chat button in the side menu turns into a microphone, green while yours is on and red while it is off. A voice chat goes on when the friends list is closed, so it is always in sight.
- Changed: links in chats are quiet cards with the picture, the name, two lines of text and the price, instead of a bubble in the accent color. This also makes the names and prices of store games readable in Light.
- New, off by default: Continue Playing (BAHADEX Settings, Library). Your last played game at the top of the library home, as One Line, Band or Stage, with Play, your playtime and the games before it.
- New, off by default: Next Up (BAHADEX Settings, Library). The games you mean to play, in your own order, beside Continue Playing or on a shelf of their own. Right-click a game to add it; it leaves the list by itself once you have played it for 30 minutes.
- New, off by default: Play from the cover (BAHADEX Settings, Library). Point at a cover and a button starts the game or opens Steam's install window; small in the corner, or a strip at the bottom.
- The game card beside a cover now comes in three sizes (BAHADEX Settings, Library). Compact is two lines with the Steam score. Standard, the default, adds Metacritic, size on disk and your progress against the How Long To Beat times. Detailed also has OpenCritic and achievements.
- New: while a game runs (BAHADEX Settings, Achievements & notifications). The Shift + Tab overlay and the controller menu show the time of this session in hours and minutes, your achievements and what you earned since you started. Detailed adds your progress against the How Long To Beat times and the two achievements closest to you. The overlay now opens clean: Game Overview and the friends list no longer open by themselves. The controller menu and quick access now wear the theme's colors.
- New: Big Picture in the theme (BAHADEX Settings, Library). The home page and the game pages open with the art of the game you are on, its logo, your progress and achievements; game pages add the description, Steam, Metacritic and OpenCritic scores and screenshots you can enlarge with the controller. After two seconds the game's trailer from the store plays behind it, muted unless you choose otherwise; Y turns its sound on and off. Steam's own look is one setting away.
- New: Store Width (BAHADEX Settings, Store). Wide, the default, uses the room of a wide window: five or six games in a row on the store home, specials and wishlist, larger media on game pages. Standard keeps the old width.
- New: the Discovery Queue with the keyboard. Right goes to the next game, left back to the one before, W adds to the wishlist and I ignores.
- Big Picture: Steam's Game Slideshow screensaver shows a large clock, the date and the name of the game. The clock changes sides with every picture, which is kinder to OLED screens.
- Big Picture: opening its Library could freeze Steam when the library home had a cover size of its own. Fixed.
- Faster: pointing at covers costs Steam about a third to two thirds less style work, and the library no longer redraws itself on every frame while nothing moves. After some starts the side menu kept doing the same; it no longer does.
- Faster: large PNG covers you added yourself hold up fast scrolling less. While you scroll fast they can appear a moment later; other covers are not affected. JPG covers are still the better choice.
- Faster: store pages that keep Steam's own layout, such as search and statistics, no longer stay blank for about half a second before they appear.
- Light: the name on a game's library page is white with a shadow close to the letters, without the dark stain behind it. On a very bright picture, or without a picture, it is dark.
- Light: now readable: a game's achievements page, the boxes of Edit Profile, the store and market search, the filters of your screenshots page, the DLC list and Account in Steam's windows, the lower half of Steam's own store home, and the pale grey text of community pages.
- Light: the Points Shop is light too. The window buttons are easier to see and turn white over a dark game picture, and the game menu and the friends list have softer shadows.
- The side menu's shadow falls on store and community pages too, on the side where the menu is. Moving the menu to the other side while such a page is open no longer leaves the page over the menu.
- Recordings & Screenshots: when a screenshot is on this PC and in Steam Cloud, Delete asks where to delete it from: this PC, the cloud or both. One deleted from the cloud alone can be uploaded again.
- Recordings & Screenshots: a 4:3 picture no longer covers the title of the group below it.
- Game pages of non-Steam games: the number of recordings and screenshots is the one of that game. Steam counted every screenshot in your account.
- Cover Hover: Classic is now Zoom. The cover only grows and stays still, it no longer tilts.
- New: Notes on the game page. Your Steam notes at the top of the right column: the latest one, all of them with a click, and a place to write, edit and delete without another window. They stay in Steam, so notes from the in-game overlay are here too. With more than four they become a list of lines, and from eight on you can search inside them. Can be hidden in BAHADEX Settings, Library.
- New: a Screenshots button in Steam's Notes window, in the game (Shift + Tab) and in the library. Pick screenshots of the game in the order you want and they go into the note, numbered, with room for a caption. Edit lets you crop and turn them, add circles, arrows and lines, or set them side by side first; the pencil on a picture in the note opens it again. Pin the note to keep them on the screen, where only the note itself is drawn.
- Notes of a non-Steam game are kept by Steam under the game's name, so renaming the game hides them. The Notes card notices and offers to move them, pictures included.
- Backup: your notes and their pictures can be saved to the backup file and brought back; notes you have are never overwritten. The page now says that the file is not encrypted.
- Backup: the theme settings and your own accent color are in the file too, and apply right away when you import it.
- Steam's Notes window: the Delete Note button also works on notes you have just written.
- New: Players now (BAHADEX Settings, Library) hides the number of people playing on the game page.
- BAHADEX Settings opens higher, in proportion to Steam's window, and keeps the size you give it.
- Game page: every card has the same rounded corners and the same thin outline.
- Light: Steam's Notes window is readable.
- New: the card on a person now opens in the friends list and in chats too, in place of Steam's own. Recently played games each have their own row.
- New: Activity tab in the friends window. One card a day for each friend: achievements, screenshots, purchases, wishlists, first plays and reviews, each with its own filter. Games you own are green, wishlisted ones blue. Can be turned off in BAHADEX Settings, Menu & window.
- New: one search for games, studios, publishers, series, friends, collections, Steam pages, theme settings and the store. Ctrl + Space opens it on any page; a preview beside the list lets you play, message or change a setting right there. Settings are found by their name in English or Turkish, and by their page, description or choices when nothing else matches.
- New: the search box runs commands too: restart Steam (asks for a second Enter), reload the interface, Big Picture, add a non-Steam game, Millennium, a random game, and your status in Friends & Chat. The pages of Steam's own settings are in it as well ("storage"). Ctrl + Enter plays or installs the selected game, Shift + Enter or the button in the preview opens its store page. The empty box has shortcuts under the last played games.
- Fixed: Steam changed its menus, and the Sort By menu on the library home had lost the look of the theme; collections you pinned were no longer first in the menu of a shelf.
- Fixed: the back and forward arrows beside the search box did not take a click of the mouse, and they are dimmed again when there is nowhere to go.
- The search box and the arrows are on game pages and Friend Activity too. On a game page they are as faint as the window buttons until you point at them, and make room for the bar with Play when you scroll down.
- The list of collections under a shelf's name on the library home looks like the sort menu, with a tick on the current one. The line under your pinned collections no longer disappears when you point at a row.
