# UNO Tết 2027 V171 – Bầu Cua & Quick Chat Mobile

## Changes
- Compact Bầu Cua board, six animal tiles, cup/dice and role controls to reduce overlap with the six player seats on narrow mobile screens.
- Move the quick-chat strip out of `.my-area` (which is hidden in alternate game modes) and mount it directly under `#game`.
- Fix quick-chat strip to the bottom safe-area edge with horizontal scrolling, visible in UNO, Xì Dách, Bầu Cua and Caro.
- Preserve the existing delegated avatar tap handler and emoji wheel; no gameplay rules changed.

## Verification
- `node --check public/app.js`
- `npm test` – 45 tests passing.

Railway/device visual verification is still required after deployment.
