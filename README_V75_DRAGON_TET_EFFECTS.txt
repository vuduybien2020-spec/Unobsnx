UNO TET 2027 — V75 UPDATE

Based on the supplied V74 FULL SOURCE.

Changes:
1. Replaced the four fixed/curved directional arrow decoration with a dragon orbit animation around the table. The orbit reverses when room.direction is reversed.
2. Added gentle lantern/blossom sway accents and falling-petal overlays. These are decorative only and pointer-events are disabled so game controls remain usable.
3. Turn handoff chat bubble above the previous player is cleared immediately when the player whose turn it is plays a card. If a new turn handoff occurs first, the previous handoff bubble is cleared and replaced. Existing 7-second maximum lifetime remains as fallback.
4. Automatic poke and room-wide turn handoff event remain synchronized through Socket.IO.
5. Enforced seat selection/swapping only while room.status is 'lobby'. Seat changes are rejected after a game starts.
6. Updated asset cache query versions to V75.

Validation performed:
- node --check server.js
- node --check public/app.js

Not performed:
- No live Railway deployment.
- No real multi-device Socket.IO test in this environment.
- Visual animation has not been verified inside the live hosted app. Dragon is currently represented by a lightweight animated dragon glyph orbit; the approved detailed dragon image asset still needs a clean transparent export before replacing the glyph.
