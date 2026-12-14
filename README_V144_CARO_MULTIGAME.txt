UNO TET 2027 - V144 CARO MULTIGAME

V144 adds Caro Online to the existing multi-game table.
- Keeps the existing six-seat UNO layout.
- Adds one compact corner launcher combining A-spade and dice symbols.
- The launcher opens the game selection panel; changing game still requires unanimous vote.
- Adds Caro 15x15, duel (1v1 with other seated players spectating), and team mode (connected players split into X/O teams and alternate turns within each team).
- Server validates moves, turn ownership, occupied cells, board bounds, win condition (five contiguous stones in any direction), draw, and rematch.
- The room state broadcasts the board and team assignments to connected clients.

Files changed in V144:
  server.js
  public/app.js
  public/style.css
  index.html (cache-busting version)
  test/multigame-smoke.test.js

Checks performed:
  node --check server.js
  node --check public/app.js
  node --test test/multigame-smoke.test.js

Deployment note:
This ZIP has not been deployed to Railway and has not been tested with six real devices. Deploy to a staging Railway service first, test unanimous vote, Caro duel, team turn rotation, reconnection, rematch, Bầu Cua, Xì Dách and UNO resume before replacing production.
