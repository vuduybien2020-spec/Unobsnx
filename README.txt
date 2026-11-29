UNO TET - PATCH LOI KHACH BAM VAO PHONG BI QUAY VONG

Chi thay 2 file:
1) server.js (thu muc goc du an)
2) public/app.js (thu muc public)

Sua:
- Khong de truy van diem thang PostgreSQL chan qua trinh khach vao phong.
- Khach duoc xac nhan vao phong truoc; diem thang duoc nap nen sau.
- Neu ket noi mat/cho lau, giao dien thong bao va cho phep thu lai.
- Socket.IO tu ket noi lai khi mang chap chon.

Giu nguyen cac file va thu muc tai nguyen khac. Ghi de dung duong dan, commit/push de Railway deploy lai.
Luu y: Patch nay xu ly truong hop truy van diem PostgreSQL lam cham join va xu ly ket noi client. Neu Railway chay nhieu replicas, rooms Map van khong dong bo giua cac replicas; can dung 1 replica hoac bo sung Redis/adaptor va luu trang thai phong.
