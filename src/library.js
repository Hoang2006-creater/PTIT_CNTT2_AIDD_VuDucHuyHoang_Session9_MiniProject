const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

function normalizeCode(raw) {
  return String(raw || '').trim().toUpperCase();
}

function stripAccents(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

function findBook(books, rawCode) {
  const code = normalizeCode(rawCode);
  return books.find(b => b.code.toUpperCase() === code) || null;
}

function findReader(readers, rawCode) {
  const code = normalizeCode(rawCode);
  return readers.find(r => r.code.toUpperCase() === code) || null;
}

function findLoan(loans, rawCode) {
  const code = normalizeCode(rawCode);
  return loans.find(l => l.code.toUpperCase() === code) || null;
}

function countAvailableCopies(book, loans) {
  const borrowed = loans.filter(l => l.book === book.code && l.return_date === null).length;
  return book.copies - borrowed;
}

function countActiveLoans(readerCode, loans) {
  return loans.filter(l => l.reader === readerCode && l.return_date === null).length;
}

function hasOverdueLoan(readerCode, loans, currentDate) {
  return loans.some(
    l => l.reader === readerCode && l.return_date === null && daysBetween(l.due_date, currentDate) > 0
  );
}

function nextLoanCode(loans) {
  let maxNum = 0;
  for (const loan of loans) {
    const match = String(loan.code || '').match(/^PM(\d+)$/i);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

function formatBookLine(book, loans) {
  const available = countAvailableCopies(book, loans);
  return `${book.code} | ${book.name} | ${book.author} | còn ${available}/${book.copies}`;
}

function listBooks() {
  const books = readData('books');
  const loans = readData('loans');
  return {
    code: 0,
    lines: books.map(book => formatBookLine(book, loans)),
  };
}

function borrowBook(args) {
  const rawBook = String((args && args[0]) || '').trim();
  const rawReader = String((args && args[1]) || '').trim();
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const book = findBook(books, rawBook);
  if (!book) {
    return { code: 1, errors: [`Không có sách ${rawBook}`] };
  }

  const reader = findReader(readers, rawReader);
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  }

  const currentDate = today();
  if (hasOverdueLoan(reader.code, loans, currentDate)) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }

  if (countActiveLoans(reader.code, loans) >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }

  if (countAvailableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const code = nextLoanCode(loans);
  const dueDate = addDays(currentDate, 14);
  loans.push({
    code,
    book: book.code,
    reader: reader.code,
    borrow_date: currentDate,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);

  return {
    code: 0,
    lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
  };
}

function returnBook(args) {
  const rawLoan = String((args && args[0]) || '').trim();
  if (!rawLoan) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }

  const loans = readData('loans');
  const loan = findLoan(loans, rawLoan);
  if (!loan) {
    return { code: 1, errors: [`Không có phiếu ${rawLoan}`] };
  }

  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const currentDate = today();
  loan.return_date = currentDate;
  writeData('loans', loans);

  const lateDays = daysBetween(loan.due_date, currentDate);
  const lateSuffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return {
    code: 0,
    lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${lateSuffix}`],
  };
}

function listOverdue() {
  const loans = readData('loans');
  const currentDate = today();
  const overdue = loans
    .filter(l => l.return_date === null && daysBetween(l.due_date, currentDate) > 0)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));

  if (!overdue.length) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }

  return {
    code: 0,
    lines: overdue.map(l => {
      const lateDays = daysBetween(l.due_date, currentDate);
      return `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${lateDays} ngày`;
    }),
  };
}

function searchBooks(args) {
  const rawQuery = (args || []).join(' ').trim();
  if (!rawQuery) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const normalizedQuery = stripAccents(rawQuery);
  const books = readData('books');
  const loans = readData('loans');

  const matched = books.filter(
    book =>
      stripAccents(book.name).includes(normalizedQuery) ||
      stripAccents(book.author).includes(normalizedQuery)
  );

  if (!matched.length) {
    return { code: 0, lines: [`Không tìm thấy sách phù hợp với "${rawQuery}"`] };
  }

  return {
    code: 0,
    lines: matched.map(book => formatBookLine(book, loans)),
  };
}

module.exports = {
  normalizeCode,
  stripAccents,
  findBook,
  findReader,
  findLoan,
  countAvailableCopies,
  countActiveLoans,
  hasOverdueLoan,
  nextLoanCode,
  formatBookLine,
  listBooks,
  borrowBook,
  returnBook,
  listOverdue,
  searchBooks,
};
