# V182 – Animated avatar reactions

- Added targeted 🥚 egg throw, 🧨 firecracker throw and 😛 teasing reaction choices to the avatar emoji wheel.
- Kept existing reactions and added server-side allow-list entries for ❤️ and the three new reactions.
- Added distinct sender-to-recipient flight paths, impact pop and spark particles for egg/firecracker reactions; teasing reaction uses a playful bounce.
- Adjusted the reaction wheel to fit nine choices on mobile.
- Cache-busted served client CSS/JS references.

Validation: `node --check public/app.js`, `node --check server.js`, and `npm test` (73 tests passed). Live Railway/device testing remains pending.
