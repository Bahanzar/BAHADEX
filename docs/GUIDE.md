# BAHADEX guide (0.8.3 beta.1)

What the theme does, page by page, and where to change it. For a short introduction and the installation, see the [README](../README.md). A longer version of this guide is available [in Turkish](AYRINTILAR.md).

**Contents:** [Settings](#settings) · [Side menu and search](#side-menu-and-search) · [Library](#library) · [Game page](#game-page) · [Achievements](#achievements) · [Store](#store) · [Feed](#feed) · [Friends and chat](#friends-and-chat) · [Year in Review](#year-in-review) · [Screenshots](#screenshots) · [While you play](#while-you-play) · [Big Picture](#big-picture) · [Themes and colors](#themes-and-colors) · [Backup and reset](#backup-and-reset) · [Your account and your data](#your-account-and-your-data) · [When something looks wrong](#when-something-looks-wrong)

## Settings

Open the Steam menu at the bottom of the side bar and choose **BAHADEX Settings**. Everything is in one list, in the order of the places in Steam: Appearance, Side menu, Library, Game page, Store, Friends, While playing, and Connections & upkeep. The menu on the left jumps to a place.

Each setting is one line. A switch turns on or off right there; any other line shows what is chosen now, and a click opens the choices under it. Type into **What do you want to change?** (Ctrl + K) and the list shrinks to what fits, with everyday words too: "dollar" finds the prices, "controller" finds Big Picture. A dot in front of a line means you changed it; point at it to go back to the default. **Changed by you** at the bottom left shows only those. Changes apply right away, without a restart.

**Library data**, under Connections & upkeep, shows when each list the theme keeps was last read (Early Access, scores, achievements, prices and more). Refresh one, or all of them one after another. The theme also refreshes them by itself.

The first time the theme runs, a **welcome window** opens beside the library: theme, accent color (including Windows and Custom HSV/Hex), a 4-way **Top of the library** selector (Off, Continue, Next Up, Last 2 weeks) with inline style choices, key toggles (cover colors, currency conversion with On hover / Replace mode, Friends inside Steam), and a few tips. What you pick shows behind it right away. It comes only once, on a new install; **Welcome window** at the bottom left of the settings window opens it again.

After an update, a small card in the library shows what changed. The version number in the settings window opens the same list at any time.

One extra is optional: **HLTB for Steam**, a Millennium plugin, gives the How Long To Beat times. **Connections & upkeep** shows whether it is set up.

OpenCritic scores, and Metacritic scores that Steam doesn't have, need no key. They come from Wikidata and PCGamingWiki, which volunteers keep, so a score can be missing or a little old. Point at a score to see where it comes from. A switch in **Connections & upkeep** turns them off.

## Side menu and search

The same icons mean the same thing everywhere in Steam: **two sliders** open settings, a **funnel** opens a filter.

- The menu holds your account and notifications, the pages of Store, Library, Community and Profile, the Feed, your friends and the Steam menu. It can stand on the left or the right (Side menu → Position), and the library's game list moves to the same side.
- Drag its inner edge to make it wider. Push it in, or double-click the edge, to leave only the icons. Point at an icon to open its pages beside it.
- Downloads appear in the menu while something is downloading, with the speed and the time left.
- The Steam menu also has product activation, adding a non-Steam game, restart, and the colors of the theme.
- **Search** opens from the box at the top, or with **Ctrl + Space** on any page. It looks through your library, friends, collections, Steam pages, settings and the store in one list, with a preview beside it. Settings are found by their English or Turkish name. Steam's own settings are in it too: "download limit" or "performance monitor" opens Steam's settings at the right section. On game pages the box is faint until you point at it.
  - Use the arrow keys to move, Enter to open and Esc to close.
  - On a game of yours, Enter opens its page, **Ctrl + Enter** plays or installs it and **Shift + Enter** opens its store page. The preview has buttons for both.
  - It runs commands too: restart Steam (asks for a second Enter), reload the interface, Big Picture, add a non-Steam game, Millennium, a random game, and "online", "away", "invisible" or "offline" for your status.
  - The pages of Steam's own settings open by name, such as "storage" or "notifications".
  - Names are found without accents or spaces too ("spiderman").
  - Type a studio, publisher or series and press Enter to see only its games: the ones you own under Library, the others under Store.
  - What you type goes to Steam's own store search for the store results, and nowhere else.
- **Blur personal details** (Appearance, off by default) is for screenshots and streams. It blurs your balance, account name, e-mail, Steam ID and friend code, or also the names and avatars of you and your friends. Point at something to see it. The text of chat messages is not blurred.

## Library

### Covers

- Covers turn like a game box when you point at them, only grow, or stay still (**Cover hover**).
- **Game card:** rest on a cover for a second and a card opens beside it.
  - *Compact* has the name, year, playtime and Steam score.
  - *Standard* adds a picture, the genre, the Metacritic score, size on disk and your progress against the How Long To Beat times.
  - *Detailed* adds the OpenCritic score and achievements.
- **Play from the cover** (off by default) puts a button on the cover you point at, in the corner or as a strip. It starts the game. If the game isn't installed, it opens Steam's install window, and nothing downloads until you confirm there.
- **Dim uninstalled games** (off by default) turns their covers gray until you point at them.
- Covers get a gold, silver or bronze tag for your achievements in that game. See [Achievements](#achievements).

### Home page

- **Continue playing** (off by default) puts your last played game at the top, as a thin line, a band or a large stage, with a Play button and the games before it. Hidden games never appear there.
- **Next Up** (off by default) is a list of the games you mean to play, in your own order. Right-click a game to add it, and drag the rows to sort them. A game leaves the list by itself once you have played it for 30 minutes after adding it.
- **Last 2 weeks** (off by default) sums up your last two weeks: hours, achievements, screenshots, new games and the disk space your games take. *One line* has only the numbers, *Band* adds how your time was split between games, each game in its own color. *Detailed* fills the top of the library with your most played games, a chart of your achievements by day and a list of the rarest ones, over the picture of the game you played most. Click a day in the chart to list its achievements, and *Show rarest* or the same day again to go back. Click a game, an achievement, the screenshots or the disk space to open it. Hidden games are left out.
- **Both together:** Last 2 weeks comes first and Continue playing below it. When both would fill the top, Continue playing becomes a card; a one line or band Last 2 weeks goes below a *Stage*.
- Point at a shelf's title to move the shelf up or down, or to remove it. Removing a shelf never deletes a game or a collection.

### All games and collections

One toolbar stays at the top while you scroll:

- **Search** filters the covers on the page. Press `/` to start typing.
- **Sort** has Steam's sort orders, each one ascending or descending. Sorting by size also covers games that aren't installed, using the space Steam says they need.
- **Filter** looks the same in every sort order. The part in the middle belongs to the order you picked: tiers for achievements, hours for playtime, years for dates, sizes for size on disk, and a score range with two ends for Metacritic and Steam scores. You can pick more than one. Games Steam knows nothing about, such as those without achievements or without a date, have a line of their own, and so do free games, games in Early Access, demos, playtests, non-Steam games and hidden games. Each line can be shown, hidden or shown alone. What you hide stays hidden until you change it. Every active filter is shown under the title and can be removed there.
- **Friends Playing** starts with the games your friends are in right now, then those they played in the last two weeks, then everything they ever played. More friends come first. Rest on a cover to see who plays it and for how long. The first time takes a while, about 16 seconds for 150 friends; after that the theme asks Steam once a day, only while this order is in use. Friends who keep their games private are not counted.
- **Dice** suggests a random game from the list as you see it, filters included. It opens the game's page and doesn't start it.
- **View** has the cover size and three switches for what is drawn on the covers: Steam's ribbon at the top (New, Coming Soon), the Early Access mark in the corner, and the tag at the bottom (date, hours or score, depending on the sort order).
- **Early Access** games have a small flask in the corner of the cover, and a label on their page and their game card. The theme asks the store about every game once, about 40 seconds for 12,000 games, and after that once a day about the games that can still change. The mark goes away when a game is released, and a small card in the corner of the library tells you so: once for each game, hidden games left out. Click a cover to open the game's page.

Click the letter, year or group beside the page title to jump to another one.

While the theme reads a lot of data about your library, a small ring beside the search box shows what it is and how far it is. Click it for the list. This happens mostly after the first installation; updates that take less than five seconds stay out of sight. A reading that fails is tried again by itself, and only if it keeps failing does the ring say so, with a **Try again** button. The data from before stays in use until then.

The collections page shows each collection as a fan of five covers that opens when you point at it. You choose which games are in the fan and how the collections are sorted. Pin a collection to keep it first, or use its dice to open a random game from it.

### More pages in the Library menu

- **Not in Store:** games you own that were removed from the store, are no longer sold, or aren't sold in your country. The first check takes a few minutes.
- **Achievement Statistics:** see [Achievements](#achievements).

### Your own details for a game

Open a game's **Properties → Customization**. You can give it your own name, release date, short description and franchise, and choose where its cover stands on the game page. Games with the same franchise name are shown together. All of this stays on your computer. The library shows your own name for the game; the store, the friends list and the overlay keep Steam's.

### Non-Steam games

Steam doesn't count their playtime, so the theme does, from the moment you start the game in Steam until it closes. It doesn't count while the computer sleeps or when you start the game outside Steam. Add earlier hours in **Hours Played Before**, on the same Customization page.

### Demos

Right-click a demo → **Manage** to remove it from your account, where Steam allows it. Steam's own window asks you to confirm.

## Game page

- The top has the game's name, developer, year and Play button. Below them are a short description and one line with cloud status, playtime, size on disk, how many people are playing now and controller support.
- Click the developer or the series to see their games. A button there also lists the ones you don't own, with prices.
- The left column has achievements, your progress against the How Long To Beat times, the Steam, OpenCritic and Metacritic scores, screenshots and DLC. The right column has your notes and the news.
- **Cover on the game page** puts the cover on the right or the left, for every game. A single game can have its own place in its Properties.
- **Colors from the cover** (off by default, Light and Dark themes only) gives the page the main color of the cover.
- **Info line** groups three optional items below the description: **Players now** (on by default), **Last update** (off by default, shows the date of the last update and its patch notes), and **Steam Deck compatibility** (off by default, shows Verified, Playable or Unsupported from Steam's own data).

### Notes

These are your Steam notes. What you write here is also in the game, and the other way round.

- Press **+** to write, the pencil to edit and the bin to delete; a deleted note can be brought back for six seconds. Ctrl + Enter saves.
- Notes with bold text, lists or pictures can be read here. To edit them, the theme opens Steam's own Notes window.
- Steam keeps the notes of a non-Steam game under its name. If you rename the game, the theme asks whether to move the notes to the new name.

Steam's Notes window has a **Screenshots** button, in the library and in the game. Pick screenshots in the order you want and they go into the note, numbered. **Edit** lets you crop and turn them, draw circles, arrows and lines, or set several side by side. Your original screenshots are not changed.

## Achievements

- A finished game is **gold**. You decide where silver and bronze start (Achievements & notifications → Tiers).
- **Achievement Statistics** in the Library menu covers all your games: perfect games, average completion, a timeline, a calendar of the year, your rarest achievements and the games you are closest to finishing. The first visit reads your achievements in the background.
- A game's own achievements page has a **Statistics** button with the same kind of view for that game.
- **Reveal hidden achievements** (off by default) shows the names of the ones you haven't unlocked. They may spoil the story.
- An unlocked achievement appears as a card at the bottom or the top of the screen, also in the game. You choose the place, or keep Steam's own. The other notifications use the corner you pick.

## Store

Every new store page is one click away from Steam's own version. **Page width** lets the theme's store pages use the room of a large window.

### Game page

- The media is on the left, and the cover with the Steam, OpenCritic and Metacritic scores is on the right. Every score is out of 10. The Steam score is corrected for the number of reviews, so a game with few reviews doesn't pass the big ones.
- Click the Steam score to read reviews without leaving the page. You can filter them by language, playtime and period, and see what your friends and curators wrote.
- Editions are tabs on one card, and **Compare Editions** shows what each one contains. DLC and bundles are below. Bundles show what the parts cost one by one and what you would still be missing.
- Green marks what you own and blue marks what is on your wishlist, on every page. Both come from Steam's own data.
- **Before you buy** lists anti-cheat, DRM, other accounts the game needs, languages, age rating and more. The Early Access box opens and closes with a click anywhere on it: first how long the game will stay in Early Access and whether the price will change, then all answers from the developer and Steam's own note. A yellow band over the box has the day of the planned full release ("1.0 planned"), if there is one; it can change. A red band says when the developer has not updated the game for a long time. Both come from Steam's page.
- **This PC** is under the system requirements. It compares your processor, graphics card and memory with what the game asks for and says whether the game should run. This is an estimate based on approximate hardware strength, so it can be wrong, and it doesn't guarantee anything. Your hardware details stay on the page.
- **Discovery Queue with the keyboard:** → next, ← back, W wishlist, I ignore.

### Home page, Specials, Games You Missed and wishlist

- The **home page** has a spotlight, one grid with tabs (for you, new, top sellers, upcoming, on sale) and a browser for genres.
- **Specials** has all discounts in one place, with filters for price, discount, genre, theme and tags.
  - The **Free** tab starts with **Keep Forever**: paid games and DLC that are free today and stay in your library if you add them in time. The card shows the last day and the usual price. On days without any, the section is not there.
  - Below are the **Free to Play** games, by most played, newest or top rated. Demos are not on the list.
  - Its filter has the release date (this month, last month, last 3 months), the minimum score and number of reviews, and what to hide. Games that Steam itself marks as adult content, and games with in-app purchases, are hidden at first.
  - **Hide Prologues** is on at first: free openings of a paid game. A game is hidden only when Steam also has the full game with the same name by the same maker.
  - The **Events** tab lists everything live on Steam now: events Steam features, publisher sales, franchise sales, festivals and broadcasts. Each line has the publisher, the time left and how many of its games are on your wishlist; click that number to see them in the Wishlist tab. Sort by wishlist, ending soon or newest. The calendar beside it has all the dates Valve has announced.
- **Top 100** (`/specials?sd=top100`, in the Store menu beside Games You Missed) ranks Steam games across six views: **Best**, **Most Reviewed**, **Hidden Gems** (`90%+` positive, `100–2,500` reviews), **Free**, **Worst** (Hall of Shame) and **By Year** (an animated 2004–2027 **Timeline** with hover preview cards and 4 career summary cards, plus official Steam **Genres & Themes**, **Your Top Tags** and a custom tag tracker).
  - Compares every list live against your library, wishlist and local playtime (`X / 100` progress bar with played/unplayed split, wishlist count and total hours), with year/era picker, include & exclude bilingual multi-tag search, 7-mode Sort, `100–10K` Min Reviews, two-group combinable filter chips (`All / Owned / Unplayed / Missing` plus 3-state `+ / −` `Wishlist` and `On Sale`), frameless List view with Critics & HLTB, 1-click Cards/List toggle, and a normalized local IndexedDB database (`sd-top100`, cleared by Reset Everything).
- **Games You Missed** lists new games with at least 100 reviews and a score of 8 or higher. It is the score out of 10 that you see on the cards.
  - Tabs for this month, the two months before it, the past year and **Discovered Late**: games from the past year that found their players late, in the last four weeks. They passed 100 reviews at least 4 weeks after their release, or 500 or 1,000 reviews at least 12 weeks after it.
  - **New Additions** has the games that recently reached 100, 500 or 1,000 reviews. What you have not seen stays for up to two months; the rest leaves seven days after you saw it. *Seen them all* clears it at once.
  - The filter raises the minimum score (up to 9) and the number of reviews (up to 1,000), and hides Early Access, VR-only games, games with in-app purchases, your wishlist or the games in your library. Adult games are hidden at first; this uses Steam's own marking, not player tags.
  - The cards look the same as on the other store pages. Point at one to see the trailer, five tags, the description, other scores and play time. In New Additions and Discovered Late the last line says why the game is there, such as "Reached 500 reviews after 25 weeks". **+ Library** adds a free game to your library, **+ Cart** any other game to your cart.
  - ✕ hides a game on this page only; nothing changes in your Steam account. On the first visit New Additions and Discovered Late take about 30 seconds, because the review history of the games is read once. The other tabs are ready at once.
- The **wishlist** can be shown as covers or as a compact list, with Steam's wishlist categories and filters. It also has:
  - the total of the games on the page, their usual price and what you save today, above the games. Pick a category or a filter and the total follows; games without a price yet are not in it;
  - a planner that adds up the games you pick against your budget;
  - a bell on each game for a target price. Games that reach it get their own tab.
- **Hide In-App Purchases** is in the filter of all four pages. Turn it on in one and it is on in the others too; the Free tab has its own. It goes by what the maker of a game says on Steam, and a few do not say it.
- **Unified Store filters & bilingual multi-tag search** across Store Home, Specials, Games You Missed, Wishlist and Top 100: shared Min Score, Min Reviews, scrollbar-free 4-column Year (`2027–2004` + Era) and 2-column Language grids, silent `+18` default, and instant Turkish/English tag search.
- **View**, next to Filter on Specials, Games You Missed, Wishlist and Top 100: cards or a list (1-click toggle where no Per-Page setting applies, such as Top 100 and Specials Overview), and 24, 48 or 96 games at a time on paginated views. *Show More* adds the same number again. Each page remembers its own choice.
- Point at a cover to see its trailer or screenshots, without sound. The large card also says who you can play with: **Online Co-op**, **Online PvP** and **Local Co-op** in color, **Single-player** in gray. Where a game has none of the three, it shows the nearest kind, such as MMO or LAN Co-op. This comes from Steam's own categories, not from player tags.

### Prices

- **Price conversion** (off by default) shows prices in one of 39 currencies, on hover or in place of the price. The cart always keeps Steam's price, and payment pages are never converted. What you pay is what Steam says.

### Cart and calendar

- The **cart** groups the DLC of a game and shows the total and what you save.
- **Personal Calendar** in the Store menu shows when the games on your wishlist and your pre-orders come out. It also marks the day an Early Access game, yours or on your wishlist, plans its full release ("1.0 planned"), if the developer has given one. Such a date can change.

## Feed

News for your games, friends, groups, curators and Steam on one page, below Profile in the side menu.

- The tabs are Overview, Games, Friends, Groups & Curators and Steam News. A dot marks a tab with something new.
- Friends: one row per friend and day, one line for each thing they did. Point at a game's name for its card and price; click "and 12 more" or "(7 items)" for the rest of a list or what is in a package.
- The list on the right has two tabs: **Friends**, who did something that day, and **Favorites**, your favorites on Steam. Click someone there, or a name or picture anywhere in the feed, to see their week. The card at the top shows their last two weeks: games, hours, a chart of achievements by day and the games they played. The list beside the chart starts with the rarest ones; click a day to see what they unlocked then. Everything under **Last 2 weeks** covers those two weeks; point at a game's hours for the time and achievements they have in it in total. **Message** opens Steam's chat; **Back** returns to where you were, and **Open profile** opens their profile page. Point at an achievement anywhere in Friends for its card: what it is for, how many players have it and when it was unlocked. Friends who hide their playtime show what the feed knows of their week instead.
- **Playing now**, at the end of the right column, has the number of friends in a game. Click it for who plays what; click a name for their card. Programs such as Wallpaper Engine don't count, and the line is not there when nobody plays.
- **+** at the top of Friends opens the box for a status post on Steam's Friend Activity page. Nothing is posted until you press Steam's own button.
- Click a screenshot or artwork to see it in a small window. The other pictures stand below it; use them, the arrows or the arrow keys. **Like** sends your like to Steam. A like can't be taken back there.
- The ⋯ menu of a post hides a game, a friend, a group or a curator from the feed. It doesn't change what you follow on Steam.
- The feed's settings choose which kinds of posts you see and what counts in the number on the side menu.

Steam's own **Friend Activity** page is the same Friends tab, with the same settings: what you hide in one is hidden in the other. Steam's posts are still there. Point at a line and click **Like or comment** to open Steam's buttons and comments under it. For older days Steam needs a few seconds.

## Friends and chat

- There are three layouts (Friends → List and chat look): roomy rows with game icons, one line per friend, or cards with the picture of the game they are playing. The chat window follows the same choice.
- Links in chats are quiet cards: a web page, a store game with its price, or a workshop item. A message that is only a link gets the same look.
- The **Activity** tab in the friends window lists what your friends bought, played and unlocked in the last seven days.
- The list and the chats can open **inside Steam** instead of their own windows (Friends → Where they open). The Friends & Chat button in the side menu then opens and closes a panel over the page; Esc closes it too. The page doesn't move, except on store and community pages, which Steam draws above everything else.
    - The pin at the top keeps the panel beside the page. A pinned panel can be folded to a strip of pictures: rest on one for the person's card, click it to chat. In a narrow window a pinned panel folds by itself.
    - Drag its edge to change the width; double-click the edge to reset it. The panel stands next to the side menu or across from it (Side of the friends panel).
    - A chat opens in the place of the list. The arrow at the top (or Esc) brings the list back, and the chat stays open: the pictures over the list show whose chats are open and lead back to them. The X on a tab closes that chat.
    - Closing the panel closes its chats too. A chat stays open if it has something unfinished (a message you are writing, a file to send, a voice chat, a broadcast) or if you keep the chats beside the list. New messages are counted on the Friends & Chat button either way.
    - The buttons above the chats show them beside the list (in a wide window), move them to a window of their own or close them. Beside a folded panel, chats always open next to the strip.
    - During a voice chat the Friends & Chat button turns into a microphone: green while yours is on, red while it is off. The voice chat goes on when the panel or a tab is closed; open the list to mute or leave.
    - You can also drag a tab out of the panel. If Steam is set to open each chat in a new window (Steam Settings → Friends & Chat), chats keep opening in windows.
    - Right-click the Friends & Chat button to open the list in its own window.
- Point at a friend to open their card: what they are playing, how many games they have, their most played games and the games you share. If Steam has a ban on record, the card says so. If Steam doesn't answer, it says "Bans not checked".
- Profile pages (**BAHADEX Settings → Store → Profile page: Modern / Steam's own**, default Modern) let the profile's animated or static background fill the canvas behind frosted glass cards, with a unified hero card, a Player Highlights strip (account age, total playtime, perfect games and top 3 most played), pixel-aligned showcases with clickable header stats, and a sticky right sidebar with minimal Recent Activity and a Wishlist count link. Switch to **Steam's own** at any time to restore Steam's stock profile page.

## Year in Review

It is in the Profile menu and goes back to the first year of your account, including the years before Steam made its own. It shows playtime by month, the highlights of the year, your most played games, achievements, and the games you added. You can also save a summary as a picture.

Spending is off until you turn it on with the button on the page. It is read from your Steam purchase history on your own computer; payment methods are never read. **Hide Amounts** blurs the sums.

## Screenshots

Steam's Recordings & Screenshots window has two tabs, **This PC** and **Cloud**. Group the pictures by month, day or play session, and jump to any date.

**Layout → Clean up local screenshots** deletes pictures that are on this computer and were never uploaded, for one game or all of them, after asking once more. It doesn't touch the cloud.

**Delete** asks where to delete from when a picture is on this computer and in the cloud: **This PC**, **Cloud** or **Both**. A picture deleted from the cloud alone stays on this computer, and **Share** can upload it again.

On the page of a non-Steam game, Steam shows the number of all your screenshots. The theme gives Steam the number that game has in Steam's cloud, so only its own are counted. Nothing in your account changes.

## While you play

Press **Shift + Tab**, or open the controller menu. **While a game runs** has three choices:

- *Simple* (default) shows the time of this session in hours and minutes, your achievements and what you earned since you started.
- *Detailed* adds your progress against the How Long To Beat times and the achievements you are closest to.
- *Off* leaves Steam's overlay as it is.

Unless it is off, the overlay opens without windows. Game Overview and the friends list open from their buttons at the bottom.

## Big Picture

- The home page and the game pages open with the art of the game you are on, its logo, your progress and achievements. Game pages add the scores, a short description and screenshots you can enlarge with the controller.
- After two seconds, the game's trailer from the store plays behind the page, muted. Press **Y** on the controller or **F4** on the keyboard for the sound. It can be turned off (Library → Trailer in Big Picture).
- Steam's Game Slideshow screensaver gets a large clock, the date and the name of the game.
- Big Picture stays dark in the Light theme. To go back to Steam's own look, choose it in Library → Big Picture, then close and reopen Big Picture.

## Themes and colors

- **Themes:** Dark (default), OLED (true black), Deep Night (a purple night sky) and Light.
- **Switch by time** (off by default) uses Light between the hours you pick and a dark theme for the rest of the day. It doesn't switch while a game is running.
- **Accent color:** 13 ready colors, the color you use in Windows, or your own.
- **Font:** Outfit (default), Inter, IBM Plex Sans or Steam's own.
- **Page transition** is off by itself if you turned off animations in Windows.

Steam's other pages, such as search, the Community Market, the Points Shop and guides, keep Steam's layout in the colors of the theme.

## Backup and reset

Open **BAHADEX Settings → Connections & upkeep**.

- **Back up** saves the parts you pick to one file: your theme settings, your own names and dates, playtime of non-Steam games, notes with their pictures, and your choices in the library, the feed and the menu. **The file is not encrypted.** Anyone who opens it can see your notes, game lists and Steam ID.
- **Import** shows what is in the file and restores the parts you pick. Settings apply right away. It never overwrites your notes: missing ones are added, and if two differ, both are kept.
- Not in the backup: your choices on store and community pages.
- **Custom artwork** opens the folder where Steam keeps your covers and backgrounds, so you can copy it. For your own covers choose JPG over PNG: large PNG covers slow fast scrolling down, and in this theme they can appear a moment later.
- **Clean up** deletes the parts you pick. "Downloaded data" is everything the theme can download again.
- **Reset everything** deletes all the theme has saved on this computer, puts every setting back and restarts Steam. Your games, collections, notes and Steam account are not touched. Use it before you remove the theme, too.

The theme keeps its data in Steam's browser storage, not in the theme folder, so updating or reinstalling the theme doesn't delete it. Clearing Steam's web browser data does.

## Your account and your data

The theme changes nothing on your account on its own. These happen only when you click, and the request goes only to Steam:

- adding to the cart, and adding to or removing from the wishlist and its categories;
- marking a game as not interested, or ignoring it in the Discovery Queue;
- moving or removing a shelf on the library home;
- writing, editing, deleting, moving and restoring notes.

Removing a license is done in Steam's own window, and you unfollow a game with Steam's own button. Payment always takes place on Steam's own pages.

Most information comes from Steam. The other services the theme can contact, and what each one receives, are listed in the [README](../README.md#your-account-and-your-data).

## When something looks wrong

Steam updates can change the parts the theme builds on, and a page may go back to Steam's own look until the theme is updated.

To report a bug, turn on **Diagnostics** in Connections & upkeep, click the small bar at the bottom right of the library and press **Copy Report**. The [README](../README.md#reporting-a-bug) says what else helps.

## Credits and license

Thanks to [Millennium](https://steambrew.app) and the HLTB for Steam plugin. The fonts are Inter, IBM Plex Sans and Outfit, under the SIL Open Font License 1.1. The theme is under the [MIT license](../LICENSE); parts that belong to others are listed in [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md). BAHADEX is not affiliated with or endorsed by Valve.
