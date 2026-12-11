UNO TET 2027 - V78 APPROVED DRAGON + CHAT VISIBILITY FIX

Changes from V77:
1. Replaced the emoji dragon with the approved animated dragon from the supplied 9-frame GIF reference. The dragon animation orbits the table ring; the center of the game table remains visible.
2. Added a dedicated chat:bubble Socket.IO event for both player chat and automatic action messages. chat:message continues to update the chat history; chat:bubble drives the visible speech bubble above the sender avatar on every connected player's screen.
3. Chat bubbles are painted after DOM updates and restored after seat rendering, with visible stacking above avatar art.
4. Strengthened the hanging lantern swing animation and visibility.

The existing game rules, UI, player layout, button placement, cards, and Tết assets are otherwise preserved.

Validation: JavaScript syntax and ZIP integrity checked. A live multi-device / Railway deployment test is still required.
