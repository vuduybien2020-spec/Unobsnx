UNO TET 2027 V164 - XIDACH TABLE FIX

Patch files:
- public/app.js
- public/style.css

Apply both files to the matching project paths and overwrite the old files.

Changes:
- Xì Dách center panel styled as a compact round green UNO table.
- Removes the visible hand score from the player's own hand panel.
- Removes instructional lobby copy; only two role controls remain.
- The dealer control becomes START ROUND after the current user has claimed the dealer role.
- Keeps the existing server-authoritative dealer hit/stand and reveal-next flow from V163.
- Hides the goat/orbit mascot while multi-game mode is active.

This patch does not modify server.js. The existing V163 server controls dealer uniqueness, player join, hit/stand, and dealer reveal queue.
