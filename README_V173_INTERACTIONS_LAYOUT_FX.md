# UNO Tết 2027 V173 – Interaction, Layout & Points FX

Based on V172 source.

## Changes
- Quick-chat buttons now use a delegated capture handler plus direct strip handler with a duplicate-event guard; the sender's bubble is painted immediately and the server broadcast remains authoritative for all players.
- Enlarged the Caro board while retaining a center lane and max-width constraint so side seats remain tappable.
- Enlarged Bầu Cua board, animal art, cup and dice controls.
- Emoji flight anchors sender and receiver to their actual seat avatar elements, including the local player's avatar in alternate games.
- Xì Dách public room state masks a player's bust status until the dealer reveals that player's cards. The private hand remains private to its owner.
- Added a dealer-only draw-more control during the reveal phase.
- Point gain/loss feedback now appears as a prominent fixed floating badge near the affected player's avatar.
- Updated asset cache key to v173-interactions-layout-fx.

## Validation
- `node --check public/app.js`
- `node --check server.js`
- `npm test`: 56 passed, 0 failed.

No claim of live Railway/device verification. Deploy and verify in the actual room on phones before replacing the production build.
