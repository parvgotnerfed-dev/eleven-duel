# Eleven Duel

A two-manager football and T20 auction game. React, TypeScript, Vite, Tailwind, Framer Motion and PeerJS. All ratings, artwork and fonts ship with the app. See public/THIRD_PARTY_NOTICES.txt for license information.

## Play

Choose Football or Cricket. Create Room opens a four-letter lobby. Send the invite link, or have the other manager type the room code. The host sets the sport. The clock starts when the second player connects. Keep both tabs open. Pass & Play puts both sets of controls on one device.

- Each manager starts with 100. Football prices are in millions of dollars and cricket prices are in crores of rupees.
- Forty unique lots include five keepers. An opening bid can match the displayed price. The quick buttons add to the displayed price. A pass is binding for that lot. The host clock allows 15 seconds initially and 8 seconds after each bid.
- Keep 2 per unfilled starter. Early finishers can buy up to two reserves until both squads have 11. If 40 lots expire first, short teams alternate picks from unsold players at 2 each, prioritizing missing roles.
- Both managers share a 60-second tactics window. Swap two players by tapping or dragging. Changing formation optimizes fit again. The first eleven start. Both locks or timeout starts simulation.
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
- Player attributes are fictionalized peak-era gameplay estimates. Clubs describe a representative era. Cricketers from before T20 have projected short-format attributes. Non-bowlers have zero listed bowling metrics and incur emergency penalties when used.
- Football uses role efficiency, links, positional skills and pressing to weight chances, shot accuracy and finishing. T20 uses a legal-ball model with byes, bowled dismissals, phase bonuses and a four-over cap. The toss winner fields on a green seamer and bats otherwise. Tied matches stand.
- Seeded variation lets both peers reproduce the same commentary. Tests exercise budget invariants, timing, assignment, scorecard arithmetic and two React clients connected by an in-memory channel. For a release smoke test open the deployed app on two devices, join by link, raise and fold, check timers and final scores, then reload offline and play locally.
