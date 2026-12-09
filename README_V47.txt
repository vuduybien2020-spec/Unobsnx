UNO TET 2027 - V47

Based on the supplied V44 source archive and the previous V46 working copy.

Changes in V47:
- Reworked portrait-phone layout into a reference-style fixed composition: top tool row, opponents around a central round table, own hand and action controls at the bottom.
- The local player is omitted from the surrounding seat ring; their own seat is not shown as an empty seat. The local player's cards remain in the bottom hand area.
- Corrected seat orientation so the local player maps to the bottom-center slot and empty-seat selection maps back to the correct server seat index.
- Removed decorative card fans under opponents' avatars; avatar, name, and card count remain separate.
- Kept the five exact sample quick-chat messages.
- Kept the orbiting direction arrow and hides the old fixed arrows.
- Uses the supplied portrait Tet background asset and keeps existing art/audio assets.
- Preserves server.js and game rules; this change is focused on client layout and rendering.

Validation performed:
- node --check on app.js and server.js.
- Structural checks for local-seat omission, seat mapping, quick-chat strings, hidden card fans, hidden fixed arrows, and asset presence.
- CSS brace balance and static asset path checks.

Important limitation:
- A real Chromium screenshot simulation was attempted, but the headless browser process did not complete in this environment (even on about:blank). Therefore no genuine browser-rendered screenshot or visual overlap certification is claimed. Please test the archive in a browser/phone before deploying to Railway.
