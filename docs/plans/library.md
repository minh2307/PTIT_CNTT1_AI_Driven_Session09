# Plan: Quản lý thư viện câu lạc bộ Đọc sách

**Spec:** `docs/specs/library.md`

### Task 1: Bộ điều phối lệnh và lệnh `books`
- **Files:**
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `readData` từ `src/store.js`
  - Produces: `countAvailable(book, loans)`, `formatBookLine(book, loans)`, `handleBooks()`, điều phối lệnh trong `run(params)`
- **Steps:**
  1. Import `readData`, `writeData` từ `./store` và `today`, `addDays`, `daysBetween`, `formatDate` từ `./dates`.
  2. Viết hàm `countAvailable(book, loans)` tính `book.copies` trừ số phiếu có `l.book === book.code && l.return_date === null`.
  3. Viết hàm `formatBookLine(book, loans)` trả `<code > | <name> | <author> | còn <còn>/<copies>`.
  4. Viết hàm `handleBooks()` đọc `books` và `loans`, trả `{ code: 0, lines }`.
  5. Cập nhật `run(params)` để gọi `handleBooks()` khi lệnh là `'books'`, các lệnh chưa có hoặc rỗng trả `{ code: 1, errors: USAGE }`.
  6. Dừng để người dùng kiểm tra diff và chạy lệnh kiểm.
- **Verification:**
  - Run: `node scripts/try.js books`
  - Expected: In 8 dòng sách từ `S01` (`còn 1/2`) tới `S08` (`còn 1/2`), cuối cùng là `mã thoát 0`.
  - Run: `node scripts/try.js unknown`
  - Expected: In khối `Cách dùng:` và `mã thoát 1`.

### Task 2: Lệnh `borrow` mượn sách theo quy định
- **Files:**
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `countAvailable` và bộ điều phối `run(params)` từ Task 1
  - Produces: `normalizeCode(s)`, `findByCode(list, raw)`, `nextLoanCode(loans)`, `handleBorrow(params)`
- **Steps:**
  1. Viết `normalizeCode(s)` cắt khoảng trắng hai đầu và chuyển chữ hoa; `findByCode(list, raw)` tìm phần tử theo `code`.
  2. Viết `handleBorrow(params)` kiểm tra đúng thứ tự 6 lỗi: thiếu tham số (`Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`), không có sách (`Không có sách <rawBook>`), không có bạn đọc (`Không có bạn đọc <rawReader>`), bạn đọc có phiếu quá hạn (`<CODE> có sách quá hạn, cần trả trước khi mượn`), đang giữ 3 cuốn (`<CODE> đang mượn 3 cuốn, không mượn thêm được`), hết bản (`Sách <CODE> đã hết bản`).
  3. Khi hợp lệ, tạo phiếu mới với mã `PM` + số 3 chữ số (`nextLoanCode`), `borrow_date: today()`, `due_date: addDays(today(), 14)`, `return_date: null`, ghi qua `writeData('loans', loans)`.
  4. In `Đã tạo phiếu <PM>: <S> cho <BD>, hạn trả <dd/mm/yyyy>`, mã thoát 0.
  5. Dừng để người dùng kiểm tra diff và chạy lệnh kiểm.
- **Verification:**
  - Run: `node scripts/try.js borrow S03 BD05`
  - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`.
  - Run: `node scripts/try.js borrow s03 bd05 + books`
  - Expected: Sách `S03` giảm xuống `còn 1/3` và `mã thoát 0`.
  - Run: `node scripts/try.js borrow S02 BD04`
  - Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`.
  - Run: `node scripts/try.js borrow s99 BD01`
  - Expected: `Không có sách s99` và `mã thoát 1`.

### Task 3: Lệnh `return` trả sách
- **Files:**
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `findByCode` từ Task 2
  - Produces: `handleReturn(params)`
- **Steps:**
  1. Viết `handleReturn(params)` kiểm tra thiếu mã phiếu (`Cách dùng: node src/app.js return <mã phiếu>`), không có phiếu (`Không có phiếu <raw>`), đã trả (`Phiếu <CODE> đã trả ngày <dd/mm/yyyy>`).
  2. Khi hợp lệ, gán `loan.return_date = today()`, lưu qua `writeData('loans', loans)`.
  3. Tính `late = daysBetween(loan.due_date, today())`; nếu `late > 0` thêm ` (trễ <late> ngày)` vào câu `Đã trả phiếu <PM>: <S> của <BD>`.
  4. Dừng để người dùng kiểm tra diff và chạy lệnh kiểm.
- **Verification:**
  - Run: `node scripts/try.js return PM004`
  - Expected: `Đã trả phiếu PM004: S03 của BD03` và `mã thoát 0`.
  - Run: `node scripts/try.js return PM003`
  - Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `mã thoát 0`.
  - Run: `node scripts/try.js return PM001`
  - Expected: `Phiếu PM001 đã trả ngày 02/12/2026` và `mã thoát 1`.
  - Run: `node scripts/try.js return PM999`
  - Expected: `Không có phiếu PM999` và `mã thoát 1`.

### Task 4: Lệnh `overdue` liệt kê phiếu quá hạn
- **Files:**
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `readData`, `today`, `daysBetween`, `formatDate`, và `handleReturn` từ Task 3
  - Produces: `handleOverdue()`
- **Steps:**
  1. Viết `handleOverdue()` lọc các phiếu chưa trả (`return_date === null`) có `due_date < today()`.
  2. Sắp xếp theo `due_date` tăng dần, nếu bằng nhau thì theo `code` tăng dần.
  3. Nếu rỗng trả `['Không có phiếu quá hạn']`; ngược lại định dạng `<PM> | <S> | <BD> | hạn <dd/mm/yyyy> | trễ <n> ngày`.
  4. Dừng để người dùng kiểm tra diff và chạy lệnh kiểm.
- **Verification:**
  - Run: `node scripts/try.js overdue`
  - Expected: In 2 dòng `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, `mã thoát 0`.
  - Run: `node scripts/try.js return PM003 + return PM009 + overdue`
  - Expected: Lệnh cuối in `Không có phiếu quá hạn` và `mã thoát 0`.
  - Run: `npm test`
  - Expected: `18/18` ca trong `test/contract.test.js` đều pass.

### Task 5: Lệnh `search` tìm sách và cập nhật `AGENTS.md`
- **Files:**
  - Modify: `src/app.js`
  - Modify: `AGENTS.md`
- **Interfaces:**
  - Consumes: `formatBookLine` từ Task 1
  - Produces: `removeDiacritics(s)`, `handleSearch(params)`
- **Steps:**
  1. Thêm dòng hướng dẫn `search <từ khóa>` vào `USAGE`.
  2. Viết `removeDiacritics(s)` chuẩn hóa NFD bỏ dấu thanh, đổi `đ`/`Đ` thành `d` và chuyển chữ thường.
  3. Viết `handleSearch(params)`: ghép `params.slice(1)` và trim; nếu rỗng trả lỗi `Cách dùng: node src/app.js search <từ khóa>`, mã thoát 1.
  4. Lọc các sách có `name` hoặc `author` sau khi `removeDiacritics` chứa từ khóa đã chuẩn hóa; nếu không có sách nào trả `Không tìm thấy sách phù hợp với "<từ khóa>"`, mã thoát 0; ngược lại in bằng `formatBookLine`.
  5. Thêm lệnh `node scripts/try.js search mang` vào mục `## Lệnh` của `AGENTS.md`.
  6. Dừng để người dùng kiểm tra diff và chạy lệnh kiểm.
- **Verification:**
  - Run: `node scripts/try.js search mang`
  - Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` và `mã thoát 0`.
  - Run: `node scripts/try.js search hung`
  - Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `mã thoát 0`.
  - Run: `node scripts/try.js search python`
  - Expected: `Không tìm thấy sách phù hợp với "python"` và `mã thoát 0`.
  - Run: `node scripts/try.js search`
  - Expected: `Cách dùng: node src/app.js search <từ khóa>` và `mã thoát 1`.
  - Run: `npm test`
  - Expected: `18/18` ca pass.
