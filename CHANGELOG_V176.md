# UNO TẾT 2027 – V176

## Khôi phục điều khiển UNO trên điện thoại
- Giữ nguyên các nút UNO!, BẮT UNO và BỎ LƯỢT cùng các xử lý Socket.IO hiện có.
- Bổ sung CSS ưu tiên hiển thị hàng điều khiển trong chế độ UNO, đặt phía trên bài trên tay và thanh tin nhắn nhanh.
- Giữ điều kiện bắt UNO và bỏ lượt do mã nguồn hiện tại kiểm tra; không thay đổi luật hoặc thời gian bắt UNO.
- Cập nhật cache-busting cho CSS và JavaScript để trình duyệt nhận giao diện mới.

## Kiểm thử
- `node --check server.js`
- `node --check public/app.js`
- `node --check public/admin.js`
- `npm test`

Chưa xác nhận hiển thị trên Railway hoặc thiết bị thật; cần triển khai và kiểm tra trên điện thoại.
