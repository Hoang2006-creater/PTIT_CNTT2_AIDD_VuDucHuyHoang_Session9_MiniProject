const { readData } = require('./store');
const { daysBetween } = require('./dates');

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
};
