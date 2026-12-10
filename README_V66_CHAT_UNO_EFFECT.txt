UNO TET 2027 - V66
Based on V65 source.
Changes:
- Chat messages render as readable speech bubbles above each sender's seat/avatar, including the local player's own area; latest message per player remains visible for 7 seconds and updates on new messages.
- Existing server chat:message room broadcast and room.chat history are retained; no server protocol changes required.
- Existing uno:shout room event now triggers a shared full-screen UNO celebration on every connected client: large glowing UNO text, caption, spark rays and brief flash.
- Chat panel and hand controls remain unchanged; chat floating button stays in its existing reserved corner outside the hand card strip.
Files changed: public/index.html, public/app.js, public/style.css.
Validation: node --check public/app.js; ZIP integrity checked. Not live-tested with multiple clients and not deployed to Railway.
