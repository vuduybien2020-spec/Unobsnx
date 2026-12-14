V140 — BAU CUA GAMEPLAY FOUNDATION

Based on V139 multi-game vote foundation.

Implemented in this iteration:
- Added a Bầu Cua play panel inside the existing UNO table; player seats and room remain unchanged.
- Each connected player selects one of six symbols: Bầu, Cua, Tôm, Cá, Gà, Nai.
- Server requires every connected player to make a selection before rolling.
- Server creates exactly three dice using Node crypto.randomInt; the first accepted roll closes the round, preventing duplicate rolls.
- All clients receive the same result and selected symbols; next round can be started in the same room.
- When switching from an active UNO round, the remaining turn time is paused and restored when returning to UNO.
- Xì Lát entry is temporarily disabled until its dealer-selection, rules, and UI are implemented.

Scope / safety:
- This is a no-wager, no-cash, no-redeemable-points prediction prototype. No betting or payout is implemented.
- Dice generation uses a cryptographically secure random source, but public verifiable-fair seed commitment/reveal and independent audit tooling are NOT yet implemented. Do not describe this build as fully auditable or provably fair.
- Not deployed to Railway. No APK generated.

Validation performed:
- node --check server.js
- node --check app.js
- Archive integrity check after packaging.
