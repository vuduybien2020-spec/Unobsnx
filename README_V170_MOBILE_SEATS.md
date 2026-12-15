# UNO TẾT 2027 V170 – Thu gọn bàn chơi, giữ tương tác avatar

## Thay đổi
- Thu nhỏ bàn Caro 15x15 trên điện thoại để lộ các vị trí người chơi.
- Thu gọn bảng chọn và bàn Bầu Cua, giữ các nút thao tác dùng được.
- Thu nhỏ bàn Xì Dách so với bản V169 để không che avatar.
- Đưa lớp avatar lên trên bảng trò chơi; giữ vùng chạm avatar, thách đấu Caro và nút chọc.
- Giữ bộ xử lý click tập trung ở `#seats`, nên bấm avatar vẫn mở vòng emoji ở Xì Dách, Bầu Cua và Caro.
- Chỉ bật class `xilat-active` cho Xì Dách; tránh áp dụng nhầm CSS Xì Dách lên Bầu Cua/Caro.
- Không thay đổi luật chơi, dữ liệu phòng hoặc luật UNO.

## File thay đổi
- `public/app.js`
- `public/style.css`
- `test/v170-mobile-seats.test.js`

## Kiểm tra
- `node --check public/app.js`
- `node --check server.js`
- `npm test` (41 tests)

Chưa triển khai Railway hoặc kiểm tra trên thiết bị thật. Sau khi cập nhật, kiểm tra lại trên điện thoại với 2–6 người trong phòng.
