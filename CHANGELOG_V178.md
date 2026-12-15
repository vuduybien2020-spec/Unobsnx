# V178 – UNO controls below hand + draw-turn reset

- Repositioned UNO / Catch UNO / Draw / Pass controls after the player's hand and immediately above the fixed quick-chat bar.
- Reduced button height and typography for narrow portrait screens.
- Kept the quick-chat bar fixed above the Android safe area.
- Fixed stale `drawnId` state when a turn advances: clear the outgoing and incoming player's draw marker before arming the next turn.
- Preserved the existing draw-once-per-turn rule: after drawing, the player may only play the drawn card; otherwise they may pass. A penalty-draw action still resolves the penalty and advances the turn.
- Preserved the UNO 0.5-second grace period and server-side validation.
