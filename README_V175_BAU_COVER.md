# UNO TẾT 2027 V175 – Bầu Cua covered bowl

- Removed the standalone dice icon button.
- Removed the small exposed bowl image from the pick phase.
- Added a large ornate covered bowl as the only roll control.
- Tapping the bowl plays a shake/lift animation and emits the existing server-authoritative `baucua:roll` event.
- The result phase reveals the three dice faces with staggered pop-in animation.
- The bowl remains disabled until a dealer is selected.

The server-side betting and result logic is unchanged.
