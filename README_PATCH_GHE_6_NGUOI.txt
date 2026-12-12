UNO TET 2027 - PATCH GHẾ 6 NGƯỜI + DỌN FILE TRÙNG

Nguồn: Unobsnx-main (4).zip

Các file cần thay trong dự án:
- server.js
- public/app.js

Thay đổi:
1. Trả seatOneIndex về client để mọi thiết bị tính cùng số ghế vật lý.
2. Mỗi thiết bị xoay vị trí hiển thị theo seatIndex của chính người chơi; người đang dùng máy luôn ở vị trí dưới cùng.
3. Ghế trống gửi đúng seatIndex vật lý, không lấy nhầm slot hiển thị trên màn hình.
4. Chủ phòng được chọn ghế trống hoặc đề nghị đổi ghế trong lobby như người chơi khác.
5. Khi bắt đầu ván, thứ tự lượt bắt đầu từ người ngồi ngay sau chủ phòng theo chiều kim đồng hồ tại thời điểm bắt đầu; chủ phòng ở cuối vòng đầu. Đổi ghế bị khóa khi ván đang chơi.
6. seatNo vẫn gắn với vị trí vật lý được đánh số từ seatOneIndex ngẫu nhiên khi tạo phòng; đổi người ngồi không làm đổi số ghế.

Dọn trùng lặp:
- Bản full source bỏ các bản sao root app.js/style.css/index.html (ứng dụng phục vụ từ public/), cùng các README_V*.txt ghi lịch sử bản vá cũ.
- Không xóa asset ảnh/nhạc/bài vì chưa xác minh toàn bộ tham chiếu động.

Cài đặt:
- Giải nén bản full source, hoặc chép server.js và public/app.js từ patch vào đúng đường dẫn.
- Commit/push lên GitHub để Railway deploy lại.
- Không cần sửa biến môi trường.

Kiểm tra: node --check server.js; node --check public/app.js; ZIP toàn vẹn.
Chưa kiểm thử kết nối nhiều thiết bị trên Railway trong phiên này.
