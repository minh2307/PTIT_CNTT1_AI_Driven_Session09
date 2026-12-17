# Quy ước làm việc: thư viện câu lạc bộ đọc sách

## Lệnh
- `npm test` — chạy bộ test hợp đồng (`test/contract.test.js`).
- `node scripts/try.js books` — chạy thử lệnh trên bản sao dữ liệu với hôm nay là 18/12/2026.
- `node scripts/try.js borrow S03 BD05` — thử mượn sách trên bản sao dữ liệu.
- `node scripts/try.js search mang` — tìm sách theo từ khóa không dấu trên bản sao dữ liệu.
- `node src/app.js` — chạy trực tiếp ứng dụng dòng lệnh Node.

## Cấu trúc thư mục
- `src/app.js` — điểm vào chính, hàm `run(params)` trả `{ code, lines, errors }`.
- `src/store.js` — đọc/ghi JSON qua `readData` và `writeData`.
- `src/dates.js` — xử lý ngày qua `today()`, `addDays()`, `daysBetween()`, `formatDate()`.
- `data/` — dữ liệu thật (`books.json`, `readers.json`, `loans.json`).
- `docs/contract.md` — hợp đồng cố định cho 4 lệnh `books`, `borrow`, `return`, `overdue`.
- `scripts/try.js` — công cụ chạy thử an toàn trên bản sao dữ liệu.
- `test/contract.test.js` — bộ test hợp đồng gốc.

## Quy ước code
- Node thuần, CommonJS (`require` / `module.exports`), không phụ thuộc ngoài.
- Mọi thao tác đọc ghi dữ liệu bắt buộc qua `readData` và `writeData` trong `src/store.js`.
- Ngày hiện tại lấy qua `today()` trong `src/dates.js`, không tự tạo `new Date()` trực tiếp cho ngày hôm nay.
- Đầu ra thành công dùng `console.log` (mã thoát 0); lỗi người dùng dùng `console.error` (mã thoát 1, không ghi thay đổi dữ liệu).
- Câu chữ in ra, câu lỗi và thứ tự kiểm tra tuân thủ chính xác `docs/contract.md`.
- Mã sách, mã bạn đọc, mã phiếu chuẩn hóa không phân biệt hoa thường và bỏ khoảng trắng hai đầu.

## Không được làm
- Không sửa tay các tệp trong `data/`.
- Không sửa `test/contract.test.js` và `docs/contract.md`.
- Không cài thêm gói npm (`npm install`).
- Không tự ý chạy `git commit`.
