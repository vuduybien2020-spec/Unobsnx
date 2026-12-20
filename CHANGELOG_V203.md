# V203 – Hoàn thiện giao diện UNO và Caro 1v1

- Căn lại bàn UNO về trục giữa, tạo vùng riêng cho khu vực bài và thao tác của người chơi trên màn hình dọc.
- Bỏ vòng mũi tên trên mặt bàn; dùng GIF dê chạy quanh mép bàn, đảo chiều theo chiều chơi.
- Đưa Chat trở lại cùng hàng với UNO, Bắt UNO, Rút bài và Bỏ lượt.
- Gom nhạc, micro, nghe giọng nói và hiệu ứng âm thanh vào khay âm thanh mở/đóng cạnh nút chọn trò chơi.
- Chuyển bảng emoji thành lưới 5 cột; thu nhỏ lời nhắn nổi để giảm che khuất.
- Tăng lớp hiển thị mũi tên đỏ chỉ lá vừa rút; giữ hiệu ứng thông báo lá đặc biệt ở lớp nổi trên giao diện.
- Caro 1v1 chỉ hiển thị hai người trong cặp đấu, đặt bàn 15x15 ở giữa, ghi tỷ số/lịch sử ván và cho đấu lại trực tiếp.
- Cho phép thoát Caro về UNO mà không cần chờ ván kết thúc.

## Kiểm tra
- `node --check public/app.js`: đạt.
- `node --check server.js`: đạt.
- Kiểm tra ZIP sau khi đóng gói: đạt.
- Chưa chạy kiểm thử đa thiết bị/đa người chơi trên Railway; cần nghiệm thu thực tế sau khi triển khai.
