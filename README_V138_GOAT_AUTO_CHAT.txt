V138 - DE TU CHAT
- Dê tự chat ngẫu nhiên mỗi 20 giây trong ván đang chơi; host phát sự kiện và server broadcast đồng bộ cho cả phòng.
- Bộ câu thoại ngắn tiếng Việt, tránh lặp câu liền trước.
- Dê phản ứng theo lá +2, +4, Skip, Reverse, Wild; phản ứng khi có người hô UNO và khi bắt UNO thành công.
- Bong bóng chat gắn trên đầu dê, giữ chiều đọc ngang theo màn hình khi dê chạy quanh quỹ đạo; chiều quay thuận/ngược được counter-rotate cùng chu kỳ 22 giây của linh vật.
- Tin nhắn tồn tại khoảng 4,8 giây; câu thoại ngắn, không làm thay đổi luật hoặc đồng hồ lượt.
Files changed: app.js, server.js, public/style.css
Validation: node --check app.js; node --check server.js; unzip -t packages.
Not tested against live Railway or multi-device runtime.
