# V192 – UNO special-card flying reactions

- +2: a `➕2` symbol flies from the player who played the card to the next player, enlarges on arrival, and displays “Niềm vui nhân đôi 🎁”.
- +4: a red-envelope `🧧` flies to the recipient, enlarges on arrival, and displays “lì xì nè cưng🤣”.
- Skip: a bomb `💣` flies to the skipped player, enlarges on arrival, and displays “nín”.
- The server emits one room-wide event with source and recipient IDs so all connected players see the same reaction.
- Removed the older sender-side automatic chat line for +2, +4 and Skip to avoid duplicate messages. Reverse and Wild automatic chat remain unchanged.
