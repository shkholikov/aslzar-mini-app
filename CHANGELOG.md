# Changelog

All notable changes to the ASLZAR platform are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

The platform version is the single source of truth in the root `package.json` (`version`).
Every committed or deployed change bumps that version and adds an entry here.

## [Unreleased]

## [2.26.0] - 2026-12-21

### Changed

- Mini App home header: the avatar sits in the centre with the greeting, name and a "Gold daraja" level pill under it, no card around it. Below it one glass panel shows Shartnoma, Keshbek and Referal bonus in three columns split by thin lines, with "so'm" on its own line so large amounts fit. This replaces the header card and the 2×2 grid of four cards.
- The Daraja card is gone; the level now shows as the pill under the name on both home and profile.
- Home greets the customer by full name from 1C (surname and first name, e.g. "Muratova Feruza"), the same name as on the profile page; Telegram's name stays the fallback for non-customers. 1C names in capitals are shown in normal case on both pages.

## [2.25.0] - 2026-12-20

### Added

- Mini App home and profile show cashback and referral bonus as two separate cards (Keshbek, Referal bonus) next to Daraja and Shartnoma, in a 2×2 grid. 1C now sends the referral bonus in its own field (`RefbonusOstatok`), separate from cashback (`bonusOstatok`). Keshbek opens Moliya, Referal bonus opens Referal.
- Admin user profile shows two rows, "Keshbek qoldig'i" and "Referal bonus qoldig'i", instead of one "Bonus qoldig'i".

### Changed

- Referal page tile "Bonus" is now "Referal bonus" and shows the referral balance; Moliya tile "Bonuslar" is now "Keshbek" and shows cashback.
- Admin dashboard bonus liability counts cashback and referral bonus together.

### Fixed

- Customers whose bonus came from referrals saw 0 so'm: the app read only `bonusOstatok`, which 1C now uses for cashback alone.
- Empty band at the top of Mini App pages in Telegram full screen. Pages added 48px (catalog item 64px) on top of the space already kept for the phone notch and Telegram's buttons; they now add 12px, like the catalog.

## [2.24.6] - 2026-11-20

### Fixed

- Admin panel passes lint with no errors (13 before). Apostrophes in Uzbek headings and labels are escaped (they look the same), the table column filter reads its value once instead of inside the hook's dependency list, and password hashing imports bcryptjs normally instead of through `require()` (same library, same 10 salt rounds, existing passwords still work).

## [2.24.5] - 2026-11-20

### Changed

- Claude PR review check now lists in its log which review agents Claude launched and which models it used, to confirm the full multi-agent review runs.

## [2.24.4] - 2026-11-20

### Fixed

- Claude PR review now finishes and posts its review. Its review agents ran in the background and were cut off when the run ended, so nothing was posted (PR #38). They now run in the foreground, and Claude waits for them before it ends.

## [2.24.3] - 2026-11-20

### Changed

- Claude PR review workflow hardened: one review per PR (a PR Claude has already commented on is skipped and stays green), the review action pinned to a release commit instead of the moving `v1` tag, and the common write commands denied to Claude (edit, write, commit, push, merge, close, review, edit or mark a PR ready). A review cut off partway leaves a note, and reopening the PR reviews it again.

### Fixed

- Claude PR review check: a skipped PR counts as green only when Claude says so explicitly (`REVIEW-SKIPPED:`), the "this PR changes the workflow" skip only applies when the PR itself touches the workflow file, and failures name their cause (action skipped, Claude step failed, or no review posted).

## [2.24.2] - 2026-11-17

### Fixed

- Claude PR review check no longer turns red when Claude finds nothing to say about a PR (for example a docs-only change): it posts Claude's last message on the PR and stays green. It turns red only when the run fails or leaves no message, and now also when GitHub's API errors while checking the workflow file, instead of passing silently.

## [2.24.1] - 2026-11-17

### Changed

- `CLAUDE.md` gains a `## Dev` section: how to run the apps locally (commands, ports, env files, the dev bot token, the ngrok setup for testing the Mini App inside Telegram, and how to stop).

## [2.24.0] - 2026-11-17

### Added

- Mini App Katalog remembers where the customer left it: coming back from a product or through the bottom menu shows the same search, category, «Sevimlilar» and filters, the same loaded products and the same scroll position. After the Mini App reloads the choices are kept and the list starts from the top; closing the Mini App starts clean. The «Sevimlilar» link from Boshqa still opens straight on «Sevimlilar».

## [2.23.6] - 2026-11-17

### Fixed

- Claude PR review check no longer fails on a PR that changes the review workflow itself; such a PR gets no Claude review by design, and the check now says so instead of turning red. The review job also moves to `actions/checkout@v6`.

## [2.23.5] - 2026-11-17

### Fixed

- Mini App Moliyaviy and Referal pages: when the customer's data fails to load (network or 1C trouble), they now show «Ma'lumotlarni yuklab bo'lmadi» with a retry button, like Home, instead of asking an existing customer to register.

## [2.23.4] - 2026-11-17

### Changed

- Claude PR review now runs Anthropic's official code-review plugin on Opus instead of our own prompt. The previous run used the action's default model and stopped without reviewing. `REVIEW.md` is read as project rules, the bot always posts a comment (a review or the reason it skipped), and the check fails only when it posted nothing.

## [2.23.3] - 2026-11-17

### Changed

- Claude PR review is simpler: it runs once when a PR is opened (or reopened, or leaves draft) and reviews the whole PR; another round is a re-run or a close and reopen. Its summary has a short fixed shape (count and risk, High files, one line per finding, a verdict, and which review agents ran).

### Fixed

- Claude PR review posts its review again. The stricter tool rules from 2.23.2 blocked the review agents and the summary on the first PR they ran on, so it goes back to the rules that worked. The token stays out of the model's environment, and only text from write-access authors and the review bot reaches it.

## [2.23.2] - 2026-11-16

### Changed

- Claude PR review must always run its review agents, whatever the size of the PR, and its summary lists each agent's issue count. The review check fails when that list is missing, so a review the model shortcut no longer shows green.

## [2.23.1] - 2026-11-16

### Changed

- Claude PR review now runs four reviewers in parallel (rules, bugs, security, and silent failures when a High file changes) and re-checks every finding before posting it. On later pushes it reviews only the new commits, falling back to the whole PR after a rebase, force-push or merge from main, and it trusts its earlier-round marker only in comments posted by a bot. A new push waits for the running review instead of cancelling it, and every round ends with a summary naming the risk tier.
- `REVIEW.md`: the bot's Besales files (`apps/bot/src/besales*.ts`) are now in the High risk tier.
- Claude PR review fails its check when no complete review was posted, trusts only comments from `claude[bot]`, skips fork and bot PRs, and a manual re-run reviews the whole PR again.
- The PR template keeps only Testing, Risk and How to revert.

## [2.23.0] - 2026-11-13

### Added

- Mini App home shows the next instalment («Keyingi to'lov») with its date, amount and the days left; tapping it opens Moliyaviy.
- New page «Ko'p so'raladigan savollar» (`/faq`), reached from Boshqa. A «Bonus darajalari» page (`/bonus-levels`) is built but not linked yet, until ASLZAR confirms the level rules.
- Product page: once a piece is selected, a bar at the bottom shows it with its price and the «Bu buyum haqida so'rash» button, and the bottom menu hides until the selection is cleared or the page is left.

### Changed

- Home: the profile header is a card with a «Profil» link, the «Level» stat is now «Daraja», the bonus card has shorter text, the product strip is titled «Yangi kolleksiya» with an arrow that opens the catalogue and shows 6 different in-stock products picked at random on every app launch and kept for the session (before, always the same 3), and a card for the next payment sits under the stats (an overdue instalment comes first, with a red «n kun kechikdi» badge). The «Platforma haqida» card is gone.
- Moliyaviy: one card with the total debt and a paid-vs-total bar, then four tiles (this month, overdue, active contracts, bonuses). Upcoming payments are full-width rows with the days left and a note on when the bot reminds. Contracts are rows with paid instalments and a progress bar, split by «Faol» / «Yopilgan» chips (shown only when the customer has both) instead of a paged table. A customer with no contracts sees a card inviting them to the catalogue instead of an empty list. The product strip moved to the end.
- Moliyaviy figures are now worked out from the contracts' schedules and payments, because 1C leaves the account-level debt, this-month and overdue fields at 0.
- Katalog: the product count sits in the header instead of the grid/list switch, the grid is always two columns, each card has one specs line and «n dona mavjud», the favourites chip shows its count, and the heart on a photo has a larger tap area.
- Product page: specs as one line above the title, a «1 / 3» photo counter, pieces with a radio mark under «Buyumni tanlang», tapping the selected piece clears it, the page opens with no piece selected, and once one is chosen the dock is replaced by a floating «Bu buyum haqida so'rash» button, and one share button next to the heart (a sheet when both chat and story sharing are available).
- Boshqa: a profile card with photo and name, then grouped rows for Sevimlilar, Filiallar, Yordam and Ijtimoiy tarmoqlar. The FAQ moved to its own page.

### Removed

- The grid/list switch on Katalog and the page buttons under the contracts list.

### Fixed

- The Mini App profile page scrolled sideways: the three stat cards were 16px wider than the screen (since 2.22.2).

## [2.22.3] - 2026-10-23

### Changed

- The Level, Shartnoma and Bonus stats on the Mini App home and profile pages are back to the earlier design: three separate cards with large icons and gold value badges. The header with the photo, greeting, name and verified mark stays as in 2.22.0.

## [2.22.2] - 2026-10-23

### Fixed

- Sections on the Mini App profile page sat too close together. The «Faoliyat» heading touched its first row, and the last row touched the next heading. Every section now has the same, larger gap.

## [2.22.1] - 2026-10-22

### Fixed

- When `/v1/users/me` fails (1C slow or down), the Mini App home and profile pages show "Ma'lumotlarni yuklab bo'lmadi" with a retry button. Before, a real customer was shown the register card and "ASLZAR mijozi emas".
- One tap on Telegram's Back button went back two screens (for example Boshqa, then Profil, then Back landed on the home page). The shared link component added a Back handler on every tap and never removed it. Pages now own the Back button: `/profile`, `/branches` and `/suggestions` use `useTelegramBackButton`.
- `/catalog?favorites=1` no longer loads the full catalogue before switching to «Sevimlilar».
- The profile avatar initials come from the same 1C name as the title.

## [2.22.0] - 2026-10-22

### Added

- Mini App profile page (`/profile`): photo, full name, a blue verified mark, the level, contracts and bonus card, the bonus QR card, links to contracts, referrals and liked items, and personal and Telegram details. It opens from the home header, the Telegram gear and "Profil" on the Boshqa page.
- `/catalog?favorites=1` opens the catalogue on «Sevimlilar».

### Changed

- The Mini App home header is one row: photo, a greeting by Tashkent time ("Xayrli tong", "Xayrli kun", "Xayrli kech", "Xayrli tun") and the name. The level, contracts and bonus sit in one card; tapping contracts opens `/finance` and bonus opens `/referral`.
- The avatar ring follows the level colour (Silver, Gold, Diamond). The blue and amber "Tasdiqlangan / Tasdiqlanmagan Mijoz" badges are replaced by a blue verified mark next to the name.
- Users who are not ASLZAR customers no longer see an empty stats card on the home page; they see only the register card.
- `/settings` redirects to `/profile`.

### Fixed

- Users without a Telegram profile photo saw a spinner in place of their avatar forever. They now see their initials.
- An empty Telegram name no longer renders "Salom  👋" with a double space.

## [2.21.1] - 2026-10-16

### Added

- Code review setup: `REVIEW.md` (what reviews look for and which files are high risk), `incidents.md` (production bugs, each turned into a review rule), a CI workflow, a Claude review on every pull request and a pull request template.
- `pnpm typecheck` and `pnpm lint` at the root, run for every app through Turborepo.

### Fixed

- `pnpm dev` and `pnpm build` at the root work again. Turborepo had no `turbo.json`, so both commands stopped with "Could not find turbo.json".

## [2.21.0] - 2026-10-15

### Added

- Every message the bot passes to Besales now says where it came from: `source: "bot_chat"` for the chat with the bot. Questions from the Mini App product card already carried `source: "miniapp_catalog"`.

### Fixed

- Messages written in a Telegram group the bot is in are no longer passed to the Besales agent. The bot is an admin of the ASLZAR group and sees every message there, and it forwarded them as if they were private chats. The agent's answer goes to the person's private chat, so anyone who had never started the bot got nothing; this is the most likely source of the "user not started" failures Besales reported. The bot also no longer shows "typing…" in a group. Skipped messages are logged with the group they came from, which will confirm or rule this out.
- When 1C doesn't answer, Besales is no longer told that the person isn't an ASLZAR client. Before, a slow or unreachable 1C made the bot report "not a client" for anyone without cached data, and Besales cleared that person's purchase details. Now the bot leaves those fields out, and Besales keeps what it had. A question from the Mini App product card checks 1C once when nothing is cached instead of guessing.

### Changed

- 1C connection errors in the bot's log now include the underlying reason, so outages can be shown to the 1C developer.

## [2.20.3] - 2026-10-13

### Fixed

- The Mini App builds on Vercel again. 2.20.2 fixed the type check locally but broke it on Vercel, because the form library picked up whichever copy of zod the install happened to put first — a different one on each machine. It is now tied to the Mini App's own zod everywhere. 2.20.2 never went live; users saw no change.

## [2.20.2] - 2026-10-13

### Fixed

- The Mini App's type check passes again. The registration and suggestion forms were checked against a different copy of the validation library (zod 4.0 vs 4.1) than the one they run with, which produced type errors. Nothing changes for users: both forms validate exactly as before.

## [2.20.1] - 2026-10-13

### Fixed

- Asking about a piece in the catalogue («Bu buyum haqida so'rash») now first asks the customer to let the bot message them, if they opened the Mini App by a link and never pressed Start in the bot. Without that, the question reached the assistant but Telegram blocked its answer. If the customer refuses, the question isn't sent and they're asked to press Start in the bot.

## [2.20.0] - 2026-10-13

### Added

- The Besales agent can now tell buyers from newcomers. Every message we pass to it — chat messages, button taps, Start, a shared phone number and catalogue questions — now says whether the person is an ASLZAR client in 1C (`foundIn1C`), whether they ever bought anything (`hasPurchases`), how many purchases they have (`contractsCount`) and the date of the latest one (`lastPurchaseDate`). A purchase is any 1C contract that wasn't returned, cash sales included. Before, the agent only learned whether the person was in 1C, which is also true for anyone who just registered in the Mini App.

### Changed

- The bot refreshes a client's 1C data when it is more than an hour old, before answering Start or passing a message to Besales, so a purchase made today shows up the next time the client writes. Before, it refreshed only on Start and only after 24 hours, and the nightly sync could leave the data almost two days old.

## [2.19.0] - 2026-10-08

### Changed

- Admin permissions («Ruxsatlar») now match the pages in the sidebar, one permission per page: Foydalanuvchilar, Referal, Xodimlar, Broadcast, Yangiliklar, Takliflar and Integratsiyalar. Ticking a permission shows that page in the admin's menu and lets them use it fully — for Referal that includes the default referral limit and each client's own limit. Before, «Foydalanuvchilar» quietly covered the Dashboard, Foydalanuvchilar and Referal while hiding all three from the menu, so staff with it could reach those pages only by typing the address.
- The Dashboard is open to every admin and is where everyone lands after logging in. A staff admin with no usable permission used to be sent back to the login page.
- Integratsiyalar (the 1C sync) can be given to staff with its own permission; Adminlar stays superadmin-only.

### Added

- Superadmins can change an existing admin's role and permissions with the new «Tahrirlash» button on the Adminlar page. Before, the only way was to delete the admin and create them again. Nobody can change their own role.

### Removed

- The old «Mahsulotlar» section — its permission, page and product editor, and the Mini App API route that served it. The catalogue comes from ASLZAR ID and none of this was used any more. Admins who still had the permission simply no longer see it; nothing in the database needed changing.

### Fixed

- Uploading photos and videos now requires the permission of the page they are for (Broadcast or Yangiliklar). Before, any logged-in admin could upload files.
- A new admin created without choosing a role is now Staff, not Superadmin.
- Changing only an admin's permissions no longer risks wiping them.

## [2.18.1] - 2026-09-28

### Fixed

- The like button now clearly shows whether a design is liked: a light circle with a gold outline heart when it isn't, and a solid gold circle with a white filled heart when it is. Before, both looked like a gold circle with a small white heart.

## [2.18.0] - 2026-09-28

### Added

- Customers can now like jewellery in the catalogue. A heart sits next to the product name on the product page and in the corner of every catalogue card; tapping it saves the design, and the new «Sevimlilar» button at the top of the catalogue shows everything they've liked. Likes are saved to their account, so they're there on another phone too, and a design that has since sold out stays in the list marked «Sotilgan». Up to 100 designs can be saved. ASLZAR can now also see which designs customers like.

## [2.17.1] - 2026-09-28

### Fixed

- Product photos in the catalogue no longer show up as a broken-image "?". Photos were passed through Vercel's image optimiser, whose monthly allowance ran out once the catalogue grew to thousands of products; after that, any photo that hadn't been processed before was refused. The photos from ASLZAR ID already come in ready-made sizes, so they are now loaded directly — which also makes them appear a little faster. If a photo ever fails to load, the faded ring icon is shown instead, the same one used for products without photos.

## [2.17.0] - 2026-09-27

### Added

- The Besales AI assistant can now ask a customer for their phone number with Telegram's own "share my number" button. When the customer taps it, the bot recognises existing ASLZAR clients straight away — no Mini App registration needed — and processes a pending referral immediately. The assistant is told the number arrived and whether the person is already a client; people who aren't yet are pointed to the Mini App to register, since new clients are still created only there, with their real name.
- The assistant can send a button that opens the ASLZAR Mini App inside Telegram, already signed in. Before, such a button would have opened a browser page that turned the customer away.
- The assistant is told when someone presses Start, and whether they came through a customer's or an employee's invitation link — so it can greet people a customer invited. Nothing about how referrals are counted changes: they are still checked and recorded by the bot after the customer shares their number.

## [2.16.1] - 2026-09-27

### Security

- The bot now accepts only a customer's own phone number. Until now, anyone could send the bot another person's contact card from their phone book, and the bot would treat them as that person: the Mini App then showed that customer's contracts and bonus balance, and produced a bonus QR code the till accepted — so someone who knew a customer's number could spend their bonuses. A contact that isn't the sender's own is now refused with a short message. Registering in the Mini App works exactly as before, because sharing your own number is always recognised as yours.

## [2.16.0] - 2026-09-27

### Added

- The catalogue's "Bu buyum haqida so'rash" button now works. Tapping it sends the exact piece the customer picked — its size, weight, price and shop, together with the whole product — to the Besales AI assistant, which answers in the customer's chat with the bot. The Mini App says the answer is on its way and closes. Only the product and piece ids leave the phone; the details are looked up on our side, so the price the assistant quotes can't be changed on the customer's device. If the piece sold in the meantime, the customer is told and the list refreshes. The button had been visible but inactive since 2.14.0.
- The bot now tells Besales when an assistant message could not be delivered — because the customer blocked the bot, never started it, or deleted their account. Until now Besales counted those messages as delivered and kept writing to people who would never see them. At most one such report per customer per hour, so a misbehaving reply can never turn into an endless loop.

## [2.15.0] - 2026-09-27

### Added

- The Besales AI dialog integration, previously only on the development branch, is now part of the main codebase (versions 2.5.0–2.8.0 below). It stays switched off in production: nothing changes for customers until the Besales variables are set on the bot service and `BESALES_ENABLED=true`. This merge exists so the next Besales requirements can be built against the current code — including the catalogue, which the development branch did not have.

## [2.14.2] - 2026-09-04

### Fixed

- The shadow added to the category buttons in 2.14.1 was being cut off along the bottom edge, leaving them looking sliced. The row of buttons scrolls sideways, and a sideways-scrolling container also crops anything that extends above or below it — so the shadow had nowhere to land. The row now leaves room for it.

## [2.14.1] - 2026-09-03

### Fixed

- The search box and category buttons on the catalogue page now cast the same soft shadow as the product cards and the home screen's Level/Shartnoma/Bonus tiles. They were the only surfaces on that page without one, so against the marble background they looked flat and slightly sunken next to everything around them.

## [2.14.0] - 2026-09-01

### Changed

- The Mini App catalogue now shows the real shop. Products come from ASLZAR ID, which syncs from 1C every night, so what a customer sees is what is actually in the display cases — with real prices and real stock. Previously the catalogue held two dozen items entered by hand, last updated in April, with no stock information and almost no prices.
- Because a customer can now search, filter and page through thousands of items, the catalogue page had to earn its space back: the page heading was taking up half the first screen before a single product appeared. It is now a single compact line, and the search box and category buttons stay in place as you scroll.

### Added

- Search across the catalogue. If one of the words matches nothing, the app says so and shows results for the rest rather than returning an empty page.
- Filters by category, fineness, metal colour and whether a piece has a stone, plus toggles for photos and availability.
- A product page. It lists the individual pieces in stock, each with its own size, weight and price — two rings of the same design are not the same weight, so they are not the same price. Tapping a card in the catalogue opens it.
- Sharing from a product page. "Ulashish" sends the piece to a Telegram chat as a photo card with its name, fineness and price, and a button that opens the catalogue in the bot — so a share doubles as an invite. "Storyga" puts the photo on the sender's story, captioned "ASLZAR 💎 {piece} — {price}" with an invitation to open the bot for more. Both buttons are hidden on older Telegram versions that cannot do it.

### Fixed

- Local development against an ngrok tunnel no longer fails on POST requests. The origin allowlist is now enforced in production only; outside it any origin is accepted, so a tunnel hostname that changes on every restart does not need adding to the config each time. Production is unchanged.

### Note

- Staff no longer enter products in the admin panel; that page now explains where the catalogue comes from. Nothing was deleted — the editor can be switched back on if the shop ever needs to curate something by hand.
- The "Bu buyum haqida so'rash" button on a product page is in place but does nothing yet. It is waiting on the AI assistant integration, which is still being agreed with the partner. Until then no enquiry is recorded when a customer taps it.

## [2.13.0] - 2026-08-28

### Fixed

- Customers no longer get payment reminders for contracts that have already been closed or returned. When a contract is re-issued — the customer keeps the same item but signs a new contract — 1C leaves the old contract's payment schedule in place with every instalment still marked unpaid and no payments recorded against it. To the bot that looked like an ordinary unpaid contract, so it kept asking for money that was not owed. One customer was reminded every month for four months about a contract that had been replaced two weeks after it was signed. 1C now reports each contract's state, and the bot skips anything closed or returned. Reminders for genuinely active contracts are unchanged.
- The "Kutilayotgan to'lovlar" block in the app no longer lists instalments from closed or returned contracts, for the same reason.
- Admin dashboard money figures — outstanding payments, overdue amount and customer count, active contracts, and the 7- and 30-day upcoming totals — now leave out closed and returned contracts, so they show what customers actually owe. Monthly sales are deliberately unchanged: a contract that was later returned was still a sale in the month it was signed.

### Added

- Every row in the app's "Shartnomalar" table now shows the contract's state — Faol, Yopilgan or Qaytarilgan — so customers can tell at a glance which of their contracts are still running.
- The contracts table is now paged five at a time, with active contracts listed first. Almost every customer has five contracts or fewer and sees no change; the few with more no longer get one very long table.

### Note

- Until 1C reports a state for a contract, that contract is treated as active exactly as before. A delayed or partial 1C rollout therefore changes nothing rather than silencing reminders that should still go out.
- Dashboard trend arrows will show a one-off drop in outstanding and overdue figures for about a month, until the daily snapshots taken before this change age out of the comparison window. See `docs/1c-contract-status.md`.

## [2.12.1] - 2026-08-12

### Fixed

- Referrals are now dated by Tashkent time. The date sent to 1C when someone is added as a referral was taken from the server's own clock, which runs on UTC, so anyone who registered between midnight and 5 in the morning Tashkent time was recorded against the previous day. Those referrals now carry the date the customer actually saw on their phone.

## [2.12.0] - 2026-08-04

### Changed

- The bonus card QR code now carries a code that expires after five minutes instead of the customer's permanent client number. The app renews it by itself while the card is on screen, so customers always see a working code and nothing changes for them at the till. A screenshot of someone's card stops working within minutes, so it can no longer be passed around and used to spend their bonuses.
- If the phone has no connection when the code needs renewing, the card now says so and asks the customer to reconnect, instead of showing a code the till would reject.

### Note

- The old permanent format still works at the till until 1C is switched over to accept the new codes only. Until that switch, a client number on its own is still enough to write off bonuses, so this release does not close the problem on its own. See `docs/1c-bonus-token.md`.

## [2.11.2] - 2026-08-03

### Removed

- The client ID is no longer printed as text under the bonus card QR code, or under the enlarged version of it. Only the QR code itself is shown now. The number was readable in any screenshot of the card, and since the till accepts that number on its own when writing off bonuses, a shared screenshot was enough for someone else to spend another person's bonuses. Staff scan the code as before; the number is still visible to the customer on the "Shaxsiy ma'lumotlar" page.

## [2.11.1] - 2026-08-01

### Fixed

- The profile stats (Level, Shartnoma, Bonus) and the "Tasdiqlangan Mijoz" badge no longer appear with a delay when the Mini App is opened. Previously the app waited for a full round-trip to 1C before it could show anything, so on most launches the cards were missing for the first few seconds and then jumped into place. The app now shows the last known values straight away and quietly fetches the current ones in the background, so the bonus balance stays just as up to date as before.
- While the data is still loading, the three cards now show placeholders instead of being absent from the screen. They previously disappeared entirely until the data arrived, which pushed the rest of the page down when it did.

### Changed

- The Level, Shartnoma and Bonus cards are now shown to every user. Users who have not registered yet see a dash for their level (they do not have one) and zeros for contracts and bonuses, followed as before by the invitation to register.

## [2.11.0] - 2026-07-30

### Added

- New "ASLZAR bonus kartasi" card showing the customer's 1C client ID as a QR code, so shop staff can scan it at the till and find the customer instantly instead of typing the ID by hand. The client ID is also printed under the code as a fallback if the scan fails. Tapping "QR kodni kattalashtirish" enlarges the code to fill the screen for easier scanning; tapping anywhere closes it again. The card appears on the home screen and on the personal-details page, and only for ASLZAR customers — the same condition as the referral programme.

### Changed

- The profile picture on the home screen is larger, and the "Tasdiqlangan / Tasdiqlanmagan Mijoz" badge now sits directly beneath it (previously below the greeting) and is slightly bigger.

## [2.10.0] - 2026-07-26

### Added

- New "Referal" page in the admin panel (superadmin only) for managing the referral programme: the platform-wide default limit that applies to every user without an individual one, plus an overview showing how many customers there are, how many have reached their limit, how many have a custom limit, and the total number of referrals.

### Changed

- The default referral limit is now configurable instead of fixed at 5. The bot reads it fresh on every referral so a change takes effect immediately; the miniapp and admin pick it up within a minute. If it has never been saved, everything falls back to 5, so no setup is required.
- The referral limit field on a user's page now shows the limit currently in force instead of an empty box with a hint.

## [2.9.0] - 2026-07-26

### Added

- Per-user referral limit, managed by ASLZAR instead of 1C. Every user may add 5 referrals by default; admins can raise or lower the cap for any individual user. Users who already have more referrals than their cap keep them — they simply cannot add new ones.
- New user profile page in the admin panel (`/users/<telegram-id>`, opened from the ID column of the users list): identity and Telegram details, 1C profile, financial status, the list of people they invited, and the referral-limit editor with an audit trail of who changed it and when.
- The bot now tells the inviter when a referral was not counted because their limit is reached. The invited person sees nothing and registers as usual — only the referral attribution is skipped.
- Referral counter in the miniapp: the bonus section shows "Takliflar" alongside Level and Bonus, now three tiles in one row.

### Changed

- At the referral limit the miniapp replaces the QR code, "Nusxa olish" and "Ulashish" with a short explanation that new registrations via the link are no longer counted. The API refuses to mint a shareable referral message in that state, so the block cannot be bypassed.
- The referral count is now read live from 1C at the moment a referral is attributed, instead of the session copy that could be up to 24 hours old.

## [2.8.0] - 2026-07-25

### Added

- "Typing…" indicator for the async Besales dialog. After forwarding a message the bot waits `BESALES_TYPING_DELAY_MS` (default 10s — fast AI replies never flash a typing bubble), then loops the typing action until the callback arrives, capped at `BESALES_TYPING_MAX_MS` (default 30s) so a missing callback can't leave it spinning. Cleared the moment the reply/followup lands.

## [2.7.0] - 2026-07-24

### Changed

- Improved the bot's health check. `GET /health` now returns structured JSON (status, version, uptime, timestamp) instead of plain `ok`, and stays dependency-free so a transient DB blip can't trigger a container restart. Documented in the OpenAPI spec / Swagger UI.

## [2.6.0] - 2026-07-24

### Added

- Swagger / OpenAPI docs for the bot's Besales webhook surface, served by the callback server at `GET /docs` (Swagger UI) and `GET /openapi.json` (OpenAPI 3.1 spec). Documents `/health` and `/webhooks/besales` — signature scheme, request payload (text/buttons/media), and response codes — so the Besales team can view the contract at `https://dev-bot.aslzarbot.uz/docs`. Swagger UI assets are pinned (`swagger-ui-dist@5.32.11`) with Subresource Integrity hashes.

## [2.5.0] - 2026-07-23

### Added

- Besales AI dialog integration in the bot (`apps/bot`). Free-text messages and inline-button taps that aren't handled by existing flows (start, contact, referral) are forwarded to the Besales AI, which replies asynchronously via an HMAC-verified callback the bot receives on its own HTTP server (`/webhooks/besales`) and delivers back to the user (text, buttons, media). Callbacks are deduplicated via a `besales_deliveries` collection with a 7-day TTL. Entirely behind the default-off `BESALES_ENABLED` switch — no behavior change until enabled with real Besales credentials. Adds `apps/bot/.env.example`.

## [2.4.0] - 2026-07-22

### Added

- Dedicated "Shaxsiy ma'lumotlar" (user identity) page in the miniapp, opened via the Telegram settings gear. Identity info moved off the home feed for a cleaner main page.

### Changed

- Reduced the `/v1/users/me` cache TTL from 1 hour to 60 seconds so the bonus balance (`bonusOstatok`) and other 1C data stay fresh in the miniapp within a minute.
- Established a single platform version at the repo root and this changelog as the canonical history for the whole monorepo.
