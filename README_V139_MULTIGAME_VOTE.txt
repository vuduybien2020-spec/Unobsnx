V139 — MULTI-GAME TABLE VOTE FOUNDATION

Based on the supplied V138 full source.

Implemented in this patch:
- Added a server-authoritative mode request flow for Xì Lát and Bầu Cua.
- A vote is bound to the currently connected players at the start of the vote.
- Every eligible player, including the requester, must approve (100% yes).
- A single no vote rejects the request; no response within 30 seconds rejects it.
- Duplicate votes and votes from ineligible players are rejected server-side.
- Added client dialogs to request a game, see the vote roster, and vote.
- Added a return-to-UNO event and retained the six-seat room structure.

Important scope limitation:
This is the first integration foundation, NOT a completed playable Xì Lát or Bầu Cua implementation. The game engines, game-specific UI, dealer selection, provably-fair audit/reveal, dice round resolution, and safe pause/resume of an in-progress UNO turn still need implementation and testing before public deployment. Do not deploy this patch to production as a finished multi-game release.

Validation performed:
- node --check server.js
- node --check app.js
