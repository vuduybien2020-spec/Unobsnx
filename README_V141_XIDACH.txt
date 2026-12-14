UNO TET 2027 - V141 XÌ LÁT ONLINE

Nền tảng: kế thừa V140 Bầu Cua + biểu quyết chuyển trò tại bàn.

Đã bổ sung:
- Biểu quyết chuyển sang Xì Lát được mở (không còn thông báo đang hoàn thiện).
- Người chơi tự đăng ký làm nhà cái; người khác đăng ký tham gia.
- Nhà cái bắt đầu chia bài khi có ít nhất một người chơi.
- Bộ bài 52 lá, xáo bằng crypto.randomInt (Fisher-Yates).
- Mỗi người và nhà cái nhận 2 lá ban đầu.
- Người chơi theo lượt được RÚT BÀI hoặc DẰN BÀI.
- A tính 11 hoặc 1 để tối ưu tổng điểm; J/Q/K tính 10.
- Quá 21 là Quắc; đủ 21 tự dằn; nhà cái rút đến ít nhất 17.
- So kết quả thắng/thua/hòa, xử lý Xì Dách 21 điểm từ 2 lá.
- Bài riêng tư chỉ gửi cho đúng người chơi; nhà cái không lộ lá thứ hai trước khi kết thúc.
- Bảng Xì Lát hiển thị ngay trong phòng; giữ nguyên vị trí 6 ghế.
- Nhà cái có thể mở ván tiếp theo; người chơi có thể quay lại UNO.

Giới hạn / cần kiểm thử thực tế:
- Đây là luật Xì Dách cơ bản 21 điểm; chưa triển khai cược, tiền, đổi thưởng, ngũ linh, quắc non hay các biến thể địa phương.
- Chọn nhà cái theo cơ chế người đầu tiên đăng ký thành công; chưa có đấu giá/biểu quyết chọn nhà cái nếu nhiều người cùng muốn.
- Cần chạy thử nhiều thiết bị và kiểm tra giao diện trên điện thoại trước khi deploy Railway.
- Chưa deploy Railway, chưa build APK/AAB.

Kiểm tra đã chạy:
- node --check server.js
- node --check public/app.js
