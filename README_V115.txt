UNO TET 2027 - V115 AUTO CHAT + GOAT EMOJI REACTIONS

Patch files:
- public/app.js
- public/style.css

Based on the user-selected original project and the V114 chat panel behavior.

Behavior:
- Special-card player text is generated server-side by actionChat() in server.js.
- The server broadcasts chat:message and chat:bubble to the entire Socket.IO room, so every player receives the chat text and the speaker bubble.
- The goat reacts with emoji only; it does not send textual chat. Reactions: +2 => 🔥, +4 => 🤣, Skip => 🤣, Reverse => 🔥, Wild => 🌈.
- Penalty draw reaction remains 😭 via the existing server-side actionChat call.
- The V114 chat panel top-layer, scroll, and auto-close behavior is retained.

Install: replace public/app.js and public/style.css. Keep the existing server.js; its actionChat() already broadcasts the special-card chat to the whole room.
