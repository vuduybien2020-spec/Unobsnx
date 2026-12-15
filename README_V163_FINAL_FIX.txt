UNO TET 2027 - V163 FINAL MULTIGAME FIX

Base: V162 source tree.

Changes:
1) Bầu Cua wager selector moved to the local player's own seat. Each device keeps its own selected stake (10K, 50K, 100K, 500K, 1,000K) and sends it with that player's animal pick. The center-board shared wager selector was removed.
2) Server validates the cumulative dealer reserve as wagers are submitted, prevents non-dealers from starting the next round, and retains server-side validation of allowed stakes and player balance.
3) Xì Dách dealer reveal order is controlled by the dealer using the existing reveal queue. The server exposes each player's cards only after the dealer selects that player; settlement runs only after the queue is empty.
4) Xì Dách, Bầu Cua and Caro result chat is emitted from server-side game result handlers. Each result phase transition prevents repeat settlement/chat from duplicate action events.
5) Goat automatic chat and goat chat socket events are restricted to UNO mode; the goat remains hidden in multigame modes.
6) Added/updated source-level regression tests.

Validation:
- node --check server.js: PASS
- node --check public/app.js: PASS
- npm test: 25/25 PASS

Deployment note:
This package has passed automated source-level tests. It has not been exercised in a live Railway deployment or with six physical mobile devices. Back up the current deployment before replacing files and verify the live multiplayer flows after deployment.
