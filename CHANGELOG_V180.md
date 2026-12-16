# V180 – Chat layout and richer quick messages

- Docked the full-chat floating button above the bottom quick-chat strip with reserved horizontal space so it does not cover quick-message buttons.
- Positioned the chat composer above the quick-chat strip and Android safe-area.
- Full-chat composer closes and blurs after a successful send; Escape closes it as well. If disconnected, it stays open and shows the existing reconnect notice.
- Expanded contextual quick-chat phrases to 12 per game: UNO, Xì Dách, Bầu Cua and Caro.
- Kept the existing per-game message switching and Socket.IO chat send flow.
- No game rules or scoring logic changed.
