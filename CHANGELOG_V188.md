# V188 – Chia bài công bằng, kiểm chứng và tự sắp xếp bài

- Đổi xáo bài UNO sang Fisher–Yates dùng `crypto.randomInt`, tránh modulo bias và không dùng `Math.random`.
- Trước khi chia, máy chủ phát mã SHA-256 cam kết của bộ bài đã xáo; sau khi ván kết thúc, máy chủ công bố thứ tự bộ bài để thiết bị người chơi đối chiếu mã.
- Bổ sung thông báo chat tự động theo xác nhận: +2 “1 phiếu bé ngoan 🌟”; +4 “Lì xì nè 🧧”; Cấm “Nín 🤣”.
- Bài trên tay tự sắp xếp theo nhóm màu vàng → đỏ → xanh lá → xanh dương; Wild xếp cuối. Việc sắp xếp chỉ là hiển thị cục bộ, không đổi bài hoặc thứ tự bộ bài trên máy chủ.
- Cập nhật cache-busting cho app.js/style.css.

Lưu ý: cam kết SHA-256 cho phép kiểm tra bộ bài đã cam kết có bị thay đổi hay không sau khi lật mở; nó không phải bằng chứng độc lập rằng máy chủ không gian lận trước thời điểm cam kết. Muốn đạt kiểm chứng nhiều bên mạnh hơn cần bổ sung seed đóng góp từ từng người chơi.
