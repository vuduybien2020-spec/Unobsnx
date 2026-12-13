UNO TET 2027 — V76 UPDATE

Based on the supplied V75 FULL SOURCE. Existing visual design, card artwork, Tết decorations, dragon orbit, avatars, room flow, and game features are retained.

V76 changes:
1. Playing +2 automatically broadcasts the player's chat bubble: "Niềm vui nhân đôi😄".
2. Playing +4 automatically broadcasts the player's chat bubble: "may mắn+4 🤣".
3. Any forced draw of 2 or 4 penalty cards automatically shows "😭" for the player drawing (including the initial +2, stacked penalty acceptance, catch-UNO penalty, and turn-timeout penalty).
4. A successful UNO catch automatically shows "đi đâu con sâu 😁" for the catcher.
5. Added an own-player chat bubble so automatic messages are visible above the local player's hand area as well as above other players' avatars.
6. Repositioned controls into two columns: left column UNO / BẮT UNO; right column RÚT BÀI / BỎ LƯỢT. The layout is retained on mobile and desktop.
7. Added a server-enforced 1,000 ms grace period after a player is left with one card. UNO catch is rejected during this interval; after the interval it becomes available if that player has not called UNO. Catch availability also remains bounded to the existing turn window.
8. Added the heart reaction (❤️) to the quick-reaction wheel and server validation.
9. Updated static asset cache versions to V76.

Validation performed:
- node --check server.js
- node --check public/app.js
- Static checks for V76 chat, grace-period, control placement, and cache version markers.

Not performed:
- No live Railway deployment or production database migration.
- No real multi-device Socket.IO gameplay test.
- No browser visual regression test on physical Android/iPhone devices.

Deployment:
- Upload the full source ZIP to the existing Railway project, preserving its environment variables (especially DATABASE_URL and PUBLIC_BASE_URL).
- After deployment, open the app with a hard refresh / clear site cache so V76 assets load.

V77 AUTO CHAT COMPLETION (2026-12-13)
- When a player is caught for failing to call UNO, the penalized player automatically shows 😭 and the catcher shows 'đi đâu con sâu 😁'.
- When a turn timer expires while the player owes a draw penalty, that player automatically shows 😭 after drawing the penalty cards.
- Existing automatic special-card messages remain: +2 'Niềm vui nhân đôi 😄'; +4 'May mắn +4 🤣'; Skip 'Xin lỗi nhé, mất lượt rồi! 😜'; Reverse 'Quay xe! Đổi chiều thôi! 🔄'; Wild 'Đỡ chiêu này nhé! 🌈'.
- UNO grace period remains server-enforced at 500 ms; catch is available through the following turn window.
