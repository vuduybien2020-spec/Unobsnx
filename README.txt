UNO TET 2027 - PATCH V27

Files to replace:
- server.js (project root)
- public/index.html
- public/app.js
- public/style.css

New image assets (copy folder contents):
- public/assets/cards/*.png (the 9 fitted Tet special card images)

Changes:
- Chat and reaction bubbles are rendered above overlapping UI layers; emoji-only bubbles are enlarged.
- Lobby has one zodiac selector with exactly 12 animals; gender selector removed.
- Server no longer requires male/female selection when joining a room.
- Special Tet card art is cropped to remove transparent margins and fill the card frame.

Keep all existing assets. Copy the new PNG files into public/assets/cards/.
Static assets use cache version 27.
