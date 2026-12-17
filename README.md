# Eleven Duel

A two-manager football and T20 auction game. React, TypeScript, Vite, Tailwind, Framer Motion and PeerJS. All ratings, artwork and fonts ship with the app. See public/THIRD_PARTY_NOTICES.txt for license information.

## Play

Choose Football or Cricket. Play with AI offers Easy, Medium and Hard, works offline, and uses the same auction and match rules as multiplayer. Create Room opens a four-letter lobby. Send the invite link, or have the other manager type the room code. The host sets the sport. The clock starts when the second player connects. Keep both tabs open. Pass & Play puts both sets of controls on one device.

- Each manager starts with 1,500 million (1.5 billion). Football uses dollars and cricket uses rupees. Opening prices vary from 20M to 110M by rating and raises are 10M, 25M or 50M.
- Every player in the database is available, with an initial selection of marquee names and five keepers. Both remaining purses are visible during bidding. An opening bid can match the displayed price. The quick buttons add to the displayed price. A pass is binding for that lot. The host clock allows 15 seconds initially and 8 seconds after each bid.
- Reserve only the cheapest remaining opening prices needed to fill the XI. There is no fixed per-slot minimum. Early finishers can buy up to two substitutes until both squads have 11. The opening 40 are followed by a second pass over their unsold players, in order. Fresh wildcard batches of up to 12 prioritize missing roles. After the database runs out, only unsold players return, as many rounds as needed. Sold players never return. A short squad forfeits if it can no longer afford to finish; unsold players never join automatically.
- Both managers share a 60-second tactics window. Swap two players by tapping or dragging. Changing formation optimizes fit again. The first eleven start. Both managers must lock their XI before timeout, otherwise the unconfirmed side forfeits.
- In live play both players must agree to skip or rematch. Export the verdict as a PNG.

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

- The host owns the state machine in src/game.ts and sends snapshots after changes. Guests send actions scoped to a specific match, phase and lot. During a connection break the host pauses and the guest can rejoin from the same tab with a session ticket. Closing or reloading the host ends the session.
- PeerJS uses public signalling and offers both UDP and TCP relay candidates. If WebRTC stalls for five seconds, two tabs in the same browser can also pair directly via BroadcastChannel. The game header indicates which link is active. Restrictive networks can prevent WebRTC connectivity. There is no dedicated relay, permanent database or anti-cheat service. Treat short room codes as an invitation for casual play.
- Ratings are curated peak-era gameplay estimates. Cricket emphasizes short-format impact over Test reputation. Team cards track suggested role targets, not compulsory quotas. Clubs describe a representative era. Cricketers from before T20 have projected short-format attributes. Non-bowlers have zero listed bowling metrics and incur emergency penalties when used.
- The higher team strength wins every completed game. Equal strengths draw. The seed varies the highlights and scoreline while preserving that result. Football strength uses the position-adjusted average XI, balanced lines and smaller tactical bonuses. Cricket uses average XI rating, batting depth, five bowling options and a keeper penalty as the main team-strength drivers. T20 uses a legal-ball model with byes, bowled dismissals, phase bonuses and a four-over cap. The toss winner fields on a green seamer and bats otherwise. Tied matches stand.
- Seeded variation lets both peers reproduce the same commentary. Tests exercise budget invariants, timing, assignment, scorecard arithmetic and two React clients connected by an in-memory channel. For a release smoke test open the deployed app on two devices, join by link, raise and fold, check timers and final scores, then reload offline and play locally.
