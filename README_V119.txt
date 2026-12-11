UNO TẾT 2027 – V119: đồng bộ ghế và thứ tự đánh theo ghế thực tế

Thay các tệp trong dự án bằng:
- server.js  -> server.js ở thư mục gốc
- public/app.js -> public/app.js

Các thay đổi:
1. Chọn ghế trống hoặc đổi ghế được broadcast room:state để mọi thiết bị cập nhật avatar/vị trí.
2. Khi bắt đầu ván, thứ tự đánh được tạo từ vị trí ghế thực tế: người ngay sau chủ phòng theo chiều kim đồng hồ đánh đầu tiên; chủ phòng ở cuối vòng đầu.
3. Khóa đổi ghế ở phía máy chủ khi ván đang diễn ra; các lời mời đổi ghế còn chờ cũng bị hủy khi ván bắt đầu.

Đã kiểm tra cú pháp Node.js và tính toàn vẹn ZIP. Chưa triển khai hoặc kiểm thử trực tiếp trên Railway/nhiều thiết bị.
