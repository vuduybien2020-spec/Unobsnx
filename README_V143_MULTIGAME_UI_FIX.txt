UNO TET 2027 - V143 MULTIGAME UI + LOGIC FIX

Ke thua V142 va sua cac loi phat hien khi kiem tra ma nguon:
1. Bo sung giao dien choi Bau Cua tai cung ban 6 ghe; chon 6 linh vat, hien lua chon, lac 3 xuc xac, hien ket qua va sang luot moi.
2. Nut quay lai UNO co tren man hinh Bau Cua.
3. Chuyen sang Bầu Cua va Xì Lát chỉ thực hiện qua biểu quyết từ bàn UNO; yêu cầu đổi trò khi đang ở trò phụ bị từ chối để tránh bỏ dở ván.
4. Sửa giao diện Xì Lát đọc trạng thái của đúng người chơi từ danh sách participants; trước đó state công khai không có thuộc tính status ở cấp bàn khiến nút RÚT/DẰN không hiện.
5. Công khai bài nhà cái sau khi ván đã kết thúc để mọi người cùng kiểm tra, nhưng vẫn giấu lá thứ hai trong lúc chơi.
6. Người chơi có Xì Bàng hoặc Xì Dách ngay 2 lá đầu được tự động dằn; lượt sẽ chuyển đúng người kế tiếp hoặc nhà cái nếu tất cả đã có bài đặc biệt.
7. Giữ luật A adaptive, hòa khi bằng điểm, Ngũ Linh, Xì Dách, Xì Bàng như V142.
8. Cập nhật cache-busting app.js lên V143.

KIỂM THỬ ĐÃ CHẠY:
- node --check server.js: PASS
- node --check public/app.js: PASS
- node --test test/multigame-smoke.test.js: 5/5 PASS
  + bộ bài 52 lá duy nhất
  + A adaptive
  + thứ hạng Xì Bàng / Xì Dách / Ngũ Linh
  + hòa khi bằng điểm thường
  + Ngũ Linh tự dằn và có giao diện Bầu Cua

CHƯA KIỂM THỬ:
- Chưa cài dependencies / chạy server tích hợp trong môi trường này.
- Chưa kiểm thử 6 thiết bị thật hoặc nhiều trình duyệt.
- Chưa deploy Railway, chưa tạo APK/AAB.
- Bầu Cua hiện là trò dự đoán miễn phí, chưa có cược/đổi thưởng.
