# Spec: Quản lý thư viện câu lạc bộ Đọc sách

Người duyệt: Nguyễn Sơn Minh · Trạng thái: đã duyệt

## User story

Là chị Ngọc (người phụ trách thư viện câu lạc bộ Đọc sách), mình muốn một chương trình dòng lệnh quản lý mượn trả sách theo đúng quy định câu lạc bộ và tìm nhanh sách theo tên hoặc tác giả (hỗ trợ gõ không dấu, chữ thường), để không phải dò sổ tay từng dòng khi kiểm tra quá hạn hay trả lời bạn đọc hỏi còn sách không.

## Tiêu chí chấp nhận

1. Liệt kê toàn bộ sách theo thứ tự dữ liệu kèm số bản còn: `node scripts/try.js books` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ tạo phiếu mới với hạn trả sau 14 ngày: `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách hỗ trợ mã viết thường và cập nhật số bản còn: `node scripts/try.js borrow s03 bd05 + books` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
4. Báo lỗi khi mượn sách thiếu tham số: `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
5. Báo lỗi khi mã sách không tồn tại (giữ nguyên chữ người dùng gõ): `node scripts/try.js borrow s99 BD01` → `Không có sách s99` → mã thoát 1.
6. Báo lỗi khi mã bạn đọc không tồn tại: `node scripts/try.js borrow S01 bd09` → `Không có bạn đọc bd09` → mã thoát 1.
7. Ưu tiên kiểm tra quá hạn trước hết bản (BD04 có PM003 quá hạn, S02 hết bản): `node scripts/try.js borrow S02 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
8. Báo lỗi khi bạn đọc đang giữ 3 cuốn chưa trả: `node scripts/try.js borrow S03 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
9. Báo lỗi khi sách hết bản: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.
10. Dữ liệu giữ nguyên khi mượn lỗi: `node scripts/try.js borrow S02 BD05 + books` → `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` → mã thoát 0.
11. Trả sách đúng hạn: `node scripts/try.js return PM004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
12. Trả sách trễ hạn kèm số ngày trễ: `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
13. Báo lỗi khi trả phiếu không tồn tại: `node scripts/try.js return PM999` → `Không có phiếu PM999` → mã thoát 1.
14. Báo lỗi khi trả phiếu đã trả trước đó: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
15. Liệt kê phiếu quá hạn sắp theo hạn sớm trước: `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày`, `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
16. Báo khi không còn phiếu quá hạn sau khi trả hết: `node scripts/try.js return PM003 + return PM009 + overdue` → `Không có phiếu quá hạn` → mã thoát 0.
17. Tìm sách theo tên không dấu, chữ thường, hiển thị số bản còn: `node scripts/try.js search mang` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
18. Tìm sách theo tên tác giả không dấu, chữ thường: `node scripts/try.js search hung` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
19. Tìm sách không có kết quả phù hợp: `node scripts/try.js search python` → `Không tìm thấy sách phù hợp với "python"` → mã thoát 0.
20. Báo lỗi khi tìm sách thiếu từ khóa: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.
21. Gõ lệnh lạ in khối cách dùng: `node scripts/try.js unknown` → `Cách dùng:` → mã thoát 1.

## Ngoài phạm vi

- Không có lệnh thêm sách mới, sửa tên/số bản sách, hoặc thêm bạn đọc (chị Ngọc tự sửa tệp JSON khi cần).
- Không phân trang, sắp xếp tùy chọn, hay tìm kiếm gần đúng (fuzzy/sai chính tả).
- Không có giao diện web, xuất Excel/PDF hay gửi thông báo nhắc hạn tự động.
- Không sửa đổi docs/contract.md và test/contract.test.js.
