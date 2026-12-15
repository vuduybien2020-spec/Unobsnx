# UNO Tết 2027 V172 – Center Layout Repair

Based on V171. This revision addresses the actual mobile screenshots:

- Hides the legacy UNO oval table while Caro, Bầu Cua or Xì Dách is active.
- Positions the alternate-game panel in the center of the free play area instead of normal-flow near the top.
- Reserves a narrow center lane so the six seat/avatar touch targets remain visible on both sides.
- Uses a compact fixed 15x15 Caro board, compact Bầu Cua animal/dice board, and compact Xì Dách table.
- Preserves the bottom quick-chat strip and its Android safe-area offset.
- Bumps CSS/JS cache keys in public/index.html to v172-center-layout.

No game rules, server events, UNO assets or UNO gameplay code were intentionally changed.

Validation performed: `node --check public/app.js`, `node --check server.js`, and `npm test`.
This does not constitute a live Railway or physical-device visual test; deploy and verify on the phone before replacing the previous release permanently.
