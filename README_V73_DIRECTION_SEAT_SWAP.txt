UNO TET 2027 - V73 DIRECTION ARROWS + SEAT SWAP

BASE
- Built from the user-uploaded Unobsnx-main source ZIP.
- Keeps the existing approved Tet food and ribbon assets unchanged:
  public/assets/dia-mut.png
  public/assets/dia-banh-chung.png
  public/assets/tet-ribbon-v69.png

CHANGES
1) Approved Tet decoration composition
- Ribbon stays centered below the UNO table.
- Mứt plate and bánh chưng plate are centered in the open lower area, left/right,
  matching the user's approved reference composition.

2) Shared turn-direction indicator
- Replaces the single orbiting arrow with four curved gold arrows around the table.
- The arrows are rendered from the shared room.direction value.
- Reverse cards update room.direction on the server; every client receives the
  same room state and therefore displays the opposite direction.

3) Seat move / swap
- Tapping an empty seat moves the current player to that seat.
- Tapping another player's name or card-count area sends that player a swap request.
- The recipient gets an accept/decline modal. Only acceptance swaps the two seatIndex
  values; decline or 20-second timeout leaves seats unchanged.
- Seat swap is allowed during a round, but game turn order is kept separately in
  player.turnOrder. The active hand, current player, and turn progression are not
  changed by moving seats.
- At the start of each new round, turnOrder is rebuilt from the current seat layout.

FILES CHANGED
- server.js
- public/app.js
- public/index.html
- public/style.css

TESTS
- node --check server.js: passed
- node --check public/app.js: passed
- HTMLParser parse of public/index.html: passed
- ZIP integrity: checked after packaging
- Not runtime-tested with multiple live devices and not deployed to Railway.

DEPLOY
1) Extract the PATCH ZIP into the project root, preserving the public/ paths.
2) Or deploy the FULL SOURCE ZIP as the project source.
3) Redeploy on Railway and refresh the browser cache.
