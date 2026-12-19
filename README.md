# Eleven Duel

A two-manager football and T20 auction game. React, TypeScript, Vite, Tailwind and PeerJS. All ratings, artwork and fonts ship with the app. See public/THIRD_PARTY_NOTICES.txt for license information.

## Play

[Play Eleven Duel](https://parvgotnerfed-dev.github.io/eleven-duel/). Choose Football or Cricket. Pick a difficulty under Play vs AI, choose Create room or use Pass & Play on one device. Join a room directly from the lobby with a four-letter code. The host selects the sport. The first lot opens when the guest connects. Keep both tabs open.

The roster contains 363 footballers and 386 cricketers. Ratings are peak-era game estimates. A rematch draws fresh lots, with preference given to players who did not feature in the last game. The higher team strength wins every completed game. Equal strengths draw.

Use **Pause** in the top bar during any auction, including Impossible. The current player, bid, remaining clock and any pending AI response freeze. In solo or Pass & Play, choose **Resume auction**. Online, either player can pause and both must choose **Ready to resume**. The game stays paused through a guest reconnect.

### Standard auction

Easy, Medium, Hard, online rooms and Pass & Play use these rules.

- Both managers have 1,500M in dollars for football or rupees for cricket. Both purses are visible. The hammer opens at the displayed price or raises by 10M. The three quick bids add 10M, 25M or 50M immediately. A pass is final for that lot. The opening clock is 15 seconds and each bid resets it to eight.
- The 45 main lots include one surprise marquee player rated 93+ in each group of 15. Every group covers all 11 roles in the default formation or T20 XI. No signing deadlines or automatic purchases apply. You can sign up to 15 players. If both squads fill up, the auction ends early.
- On phones, tap Squad to see or edit your team while bidding. Scout a position to add a fresh player in that role after the current lot. Both managers can bid. Each manager has three requests and can queue one at a time. Requests are processed in order and refunded if the manager can no longer buy a matching player.
- After the main and scout lots, up to three of the highest-rated unsold players who are still affordable return once. If a squad has fewer than 11 players, final transfers offer fresh options for missing positions, alternating between short teams. Both managers may compete until their squads reach 15.
- Your bid limit leaves 20M for each starting place still to fill after the purchase. Final transfers prioritise natural fits and keep opening prices within reach of the short team. Football transfers are rated at most 89 and cricket transfers at most 86. If the transfer pool runs out, incomplete teams forfeit.
- You have 60 seconds to lock the lineup. Tap or drag to swap. Changing formation reassigns positions. Team strength updates before you commit. In cricket, the pitch, left-right variety and a death bowler contribute to the grade. Failing to confirm in time forfeits the game.
- Both managers must agree to skip or rematch online. Review the receipts, lineups and highlights or share the verdict card.

### Football positions

Football starts in a 4-2-1-3 with a dedicated CAM. Every window includes a primary LB, RB and CAM. Use the formation menu on the pitch to switch between 14 presets, including 4-2-2-2, 4-3-2-1 and 3-4-2-1 for two attacking midfielders. Tap a position marked with an arrow to change one role. For example, change a CM to CAM, a fullback to wing-back, or a striker to CF. Changing the preset resets the individual edits.

Each manager keeps their own setup through bidding, sales and lineup selection. The auction clock continues while you edit. The preview highlights natural fits, while related roles such as ST and CF carry a smaller penalty than unrelated ones. Creative midfielders are graded on passing, dribbling and shooting. A holding midfielder relies more on defending and physicality. Ratings represent estimated peak ability within this game. Footballers on the same overall rating have the same starting price.

### Impossible

You face a perfect counterbidder in 11 untimed pairs. Both XIs have fixed positions, including the CAM in football and batting order in cricket. Offer a multiple of 50M for the premium player, including zero. The bot can pay exactly 50M more or pass. The winner pays their own price and the other side signs the alternative for free. The scouting report lists future rating gaps in descending order without revealing the order of play.

The solver evaluates all 2,048 allocations using the same team strength formula and precision as the match. It works backwards to find the smallest purse that can force a win against the bot’s 1,500M. At each offer the bot chooses the response that leaves you the least room for error. A correct offer preserves a win against either legal response. More than one price can be correct. Once a mistake makes victory impossible, the review shows the first missed price range. Retry the identical draw or finish and start a new one.

## Run

Use Node 24 with npm.

```sh
npm ci
npm test
npm run build
npm run preview
```

Use npm run dev for development. The production service worker precaches the app for offline local games after the first successful online installation. npm run standalone creates a portable local-only HTML edition with the artwork and fonts embedded. Open it directly in a modern browser.

## Deploy on GitHub Pages

Use a repository on main. Under Settings → Pages choose GitHub Actions. Push to main or manually run Deploy Eleven Duel. The workflow tests, typechecks, builds and publishes dist. Vite uses a relative base and room links preserve the repository path.

Example invite format for this project is https://parvgotnerfed-dev.github.io/eleven-duel/?room=ABCD. The code must belong to a waiting host.

## Implementation and limits

- The host owns the state machine in src/game.ts and sends snapshots after changes. Guests receive only revealed lots and send actions scoped to a match, phase and lot. The host rejects stale auction revisions. The draw uses randomness separate from the shared match seed. During a connection break the host pauses and the guest can rejoin from the same tab with a session ticket. Closing or reloading the host ends the session.
- PeerJS uses public signalling and offers both UDP and TCP relay candidates. If WebRTC stalls for five seconds, two tabs in the same browser can also pair directly via BroadcastChannel. The game header indicates which link is active. Restrictive networks can prevent WebRTC connectivity. There is no dedicated relay, permanent database or anti-cheat service. Treat short room codes as an invitation for casual play.
- Ratings are curated peak-era gameplay estimates. Cricket emphasizes short-format impact over Test reputation. Standard team cards track suggested role targets. Clubs describe a representative era. Cricketers from before T20 have projected short-format attributes. Non-bowlers have zero listed bowling metrics and incur emergency penalties when used.
- The match seed varies the highlights and scoreline while preserving that result. Football strength uses the position-adjusted average XI, balanced lines and smaller tactical bonuses. Cricket uses average XI rating, batting depth, five bowling options and a keeper penalty as the main team-strength drivers. T20 uses a legal-ball model with byes, bowled dismissals, phase bonuses and a four-over cap. The toss winner fields on a green seamer and bats otherwise. Tied matches stand.
- Seeded variation lets both peers reproduce the same commentary. Tests exercise budget invariants, timing, assignment, scorecard arithmetic and two React clients connected by an in-memory channel. For a release smoke test open the deployed app on two devices, join by link, raise and fold, check timers and final scores, then reload offline and play locally.
