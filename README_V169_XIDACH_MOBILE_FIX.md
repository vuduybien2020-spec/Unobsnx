UNO TẾT 2027 – V169 XÌ DÁCH MOBILE FIX

Căn cứ: source V168_BAUCUA_CARO_FULL.zip đang có trong phiên làm việc.

Thay đổi:
- Đưa #multiGamePanel ra trực tiếp dưới #game khi chơi game phụ, tránh bị ẩn cùng .table-area.
- Căn giữa bàn Xì Dách theo viewport, giới hạn chiều rộng theo điện thoại, dùng một bàn tròn duy nhất và chặn tràn ngang.
- Thu gọn khu vực bài riêng của người chơi tại ghế để tránh chồng lên nút thao tác.
- Bố trí lại hai nút RÚT BÀI / DẰN BÀI trên cùng hàng.
- Thêm nút MỞ TẤT CẢ ở giai đoạn nhà cái mở bài; vẫn giữ thao tác MỞ BÀI từng người.
- Server chỉ chấp nhận xí lệnh mở tất cả từ đúng nhà cái, đúng giai đoạn reveal; mở từng người đúng một lần, sau đó mới quyết toán.

Không chủ ý thay đổi luật UNO, Bầu Cua, Caro hoặc logic tính điểm hiện hữu.

Kiểm tra:
- node --check public/app.js: đạt
- node --check server.js: đạt
- npm test: 37/37 đạt

Chưa xác nhận triển khai hoặc kiểm thử thực tế trên Railway/điện thoại. Cần deploy V169 và kiểm tra trên màn hình điện thoại thật.
