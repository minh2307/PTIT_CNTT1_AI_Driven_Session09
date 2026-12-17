// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả',
];

function countAvailable(book, loans) {
  const active = loans.filter(l => l.book === book.code && l.return_date === null).length;
  return book.copies - active;
}

function formatBookLine(book, loans) {
  return `${book.code} | ${book.name} | ${book.author} | còn ${countAvailable(book, loans)}/${book.copies}`;
}

function handleBooks() {
  const books = readData('books');
  const loans = readData('loans');
  return { code: 0, lines: books.map(b => formatBookLine(b, loans)) };
}

function normalizeCode(s) {
  return String(s || '').trim().toUpperCase();
}

function findByCode(list, raw) {
  const code = normalizeCode(raw);
  return list.find(item => item.code.toUpperCase() === code) || null;
}

function nextLoanCode(loans) {
  let maxNum = 0;
  for (const l of loans) {
    const n = parseInt(String(l.code).replace(/\D+/g, ''), 10);
    if (!Number.isNaN(n) && n > maxNum) maxNum = n;
  }
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

function handleBorrow(params) {
  const rawBook = String(params[1] || '').trim();
  const rawReader = String(params[2] || '').trim();
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }
  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const book = findByCode(books, rawBook);
  if (!book) return { code: 1, errors: [`Không có sách ${rawBook}`] };

  const reader = findByCode(readers, rawReader);
  if (!reader) return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };

  const currentDay = today();
  const readerLoans = loans.filter(l => l.reader === reader.code && l.return_date === null);
  if (readerLoans.some(l => l.due_date < currentDay)) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }
  if (readerLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }
  if (countAvailable(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const dueDate = addDays(currentDay, 14);
  const loanCode = nextLoanCode(loans);
  loans.push({
    code: loanCode,
    book: book.code,
    reader: reader.code,
    borrow_date: currentDay,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);
  return { code: 0, lines: [`Đã tạo phiếu ${loanCode}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`] };
}

function handleReturn(params) {
  const rawLoan = String(params[1] || '').trim();
  if (!rawLoan) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }
  const loans = readData('loans');
  const loan = findByCode(loans, rawLoan);
  if (!loan) return { code: 1, errors: [`Không có phiếu ${rawLoan}`] };
  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const currentDay = today();
  loan.return_date = currentDay;
  writeData('loans', loans);

  const late = daysBetween(loan.due_date, currentDay);
  const suffix = late > 0 ? ` (trễ ${late} ngày)` : '';
  return { code: 0, lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${suffix}`] };
}

function handleOverdue() {
  const currentDay = today();
  const loans = readData('loans')
    .filter(l => l.return_date === null && l.due_date < currentDay)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));
  if (!loans.length) return { code: 0, lines: ['Không có phiếu quá hạn'] };
  const lines = loans.map(l => {
    const late = daysBetween(l.due_date, currentDay);
    return `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${late} ngày`;
  });
  return { code: 0, lines };
}

function removeDiacritics(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function handleSearch(params) {
  const rawQuery = params.slice(1).join(' ').trim();
  if (!rawQuery) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }
  const needle = removeDiacritics(rawQuery);
  const books = readData('books');
  const loans = readData('loans');
  const matched = books.filter(
    b => removeDiacritics(b.name).includes(needle) || removeDiacritics(b.author).includes(needle)
  );
  if (!matched.length) {
    return { code: 0, lines: [`Không tìm thấy sách phù hợp với "${rawQuery}"`] };
  }
  return { code: 0, lines: matched.map(b => formatBookLine(b, loans)) };
}

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  const cmd = params[0];
  if (cmd === 'books') return handleBooks();
  if (cmd === 'borrow') return handleBorrow(params);
  if (cmd === 'return') return handleReturn(params);
  if (cmd === 'overdue') return handleOverdue();
  if (cmd === 'search') return handleSearch(params);
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
