# Plan: Chương trình quản lý thư viện sách

**Spec:** `docs/specs/library.md`

### Task 1: Chuẩn hóa mã, tìm bản ghi và tính trạng thái mượn
**Files:**
- Create: `src/library.js`

**Interfaces:**
- Consumes: `today`, `daysBetween` từ `src/dates.js`
- Produces: `normalizeCode`, `stripAccents`, `findBook`, `findReader`, `findLoan`, `countAvailableCopies`, `countActiveLoans`, `hasOverdueLoan`, `nextLoanCode`, `formatBookLine` trong `src/library.js`

**Các bước:**
1. Tạo `src/library.js` với các hàm tiện ích thuần:
   - `normalizeCode(raw)`: bỏ khoảng trắng hai đầu và chuyển chữ hoa (`String(raw || '').trim().toUpperCase()`).
   - `stripAccents(text)`: chuẩn hóa NFD, xóa dấu thanh tiếng Việt, đổi `đ`/`Đ` thành `d`, chuyển chữ thường và trim.
   - `findBook(books, rawCode)`, `findReader(readers, rawCode)`, `findLoan(loans, rawCode)`: so sánh theo `normalizeCode`.
   - `countAvailableCopies(book, loans)`: `book.copies` trừ số phiếu của `book.code` có `return_date === null`.
   - `countActiveLoans(readerCode, loans)`: số phiếu của `readerCode` có `return_date === null`.
   - `hasOverdueLoan(readerCode, loans, currentDate)`: trả `true` nếu có phiếu chưa trả với `daysBetween(loan.due_date, currentDate) > 0` (`due_date` trước `currentDate`).
   - `nextLoanCode(loans)`: tìm số lớn nhất trong các mã `PMxxx`, cộng 1 và đệm đủ 3 chữ số (`PM009` → `PM010`).
   - `formatBookLine(book, loans)`: trả `<code > | <name> | <author> | còn <còn>/<copies>`.
2. Kiểm tra các hàm tiện ích:
   - Run: `node -e "const lib = require('./src/library'); console.log(lib.normalizeCode(' s03 '), lib.nextLoanCode([{code:'PM009'}]), lib.stripAccents('Nguyễn Văn Hùng'))"`
   - Expected: `S03 PM010 nguyen van hung`
   - Run: `node -e "const lib = require('./src/library'); const { readData } = require('./src/store'); console.log(lib.hasOverdueLoan('BD05', readData('loans'), '2026-12-18'), lib.hasOverdueLoan('BD04', readData('loans'), '2026-12-18'))"`
   - Expected: `false true`
3. Dừng lại để người dùng kiểm tra `git status` và `git diff`.

### Task 2: Lệnh books và điều phối lệnh trong app.js
**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`; `formatBookLine` từ Task 1
- Produces: `listBooks` trong `src/library.js`; bộ điều phối lệnh trong `run(params)` của `src/app.js`

**Các bước:**
1. Thêm hàm `listBooks()` trong `src/library.js`: đọc `books` và `loans` bằng `readData`, trả `{ code: 0, lines }` với mỗi sách một dòng qua `formatBookLine`.
2. Cập nhật `run(params)` trong `src/app.js` để đọc lệnh đầu tiên, điều phối tới `books`, còn không gõ lệnh hoặc lệnh lạ thì trả `{ code: 1, errors: USAGE }`.
3. Kiểm tra tiêu chí 1 và 22:
   - Run: `node scripts/try.js books`
   - Expected: dòng đầu `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, dòng cuối `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, `mã thoát 0`
   - Run: `node scripts/try.js delete-all`
   - Expected: dòng đầu `Cách dùng:`, `mã thoát 1`
4. Dừng lại để người dùng kiểm tra `git status` và `git diff`.

### Task 3: Lệnh borrow tạo phiếu mượn theo đúng thứ tự kiểm lỗi
**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` từ `src/store.js`; `today`, `addDays`, `formatDate` từ `src/dates.js`; `findBook`, `findReader`, `hasOverdueLoan`, `countActiveLoans`, `countAvailableCopies`, `nextLoanCode` từ Task 1
- Produces: `borrowBook` trong `src/library.js`; nhánh lệnh `borrow` trong `src/app.js`

**Các bước:**
1. Thêm `borrowBook(args)` trong `src/library.js`, kiểm lỗi đúng thứ tự 6 bước của hợp đồng:
   1. Thiếu mã sách hoặc mã bạn đọc → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` (mã thoát 1).
   2. Không có sách → `Không có sách <mã gõ vào đã trim>` (mã thoát 1).
   3. Không có bạn đọc → `Không có bạn đọc <mã gõ vào đã trim>` (mã thoát 1).
   4. Bạn đọc có phiếu quá hạn → `<mã BD> có sách quá hạn, cần trả trước khi mượn` (mã thoát 1).
   5. Bạn đọc đang giữ 3 cuốn → `<mã BD> đang mượn 3 cuốn, không mượn thêm được` (mã thoát 1).
   6. Sách hết bản → `Sách <mã sách> đã hết bản` (mã thoát 1).
   Khi hợp lệ: tạo phiếu mới với `borrow_date: today()`, `due_date: addDays(today(), 14)`, `return_date: null`, gọi `writeData('loans', loans)`, trả `Đã tạo phiếu <mã phiếu>: <mã sách> cho <mã BD>, hạn trả <dd/mm/yyyy>`, mã thoát 0.
2. Nối lệnh `borrow` trong `src/app.js`.
3. Kiểm tra các tiêu chí 2–9:
   - Run: `node scripts/try.js borrow S03 BD05`
   - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, `mã thoát 0`
   - Run: `node scripts/try.js borrow s03 bd05 + books`
   - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, `mã thoát 0`
   - Run: `node scripts/try.js borrow S01`
   - Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, `mã thoát 1`
   - Run: `node scripts/try.js borrow s99 BD09`
   - Expected: `Không có sách s99`, `mã thoát 1`
   - Run: `node scripts/try.js borrow S01 bd09`
   - Expected: `Không có bạn đọc bd09`, `mã thoát 1`
   - Run: `node scripts/try.js borrow S02 BD04`
   - Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, `mã thoát 1`
   - Run: `node scripts/try.js borrow S02 BD03`
   - Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được`, `mã thoát 1`
   - Run: `node scripts/try.js borrow S02 BD05`
   - Expected: `Sách S02 đã hết bản`, `mã thoát 1`
4. Dừng lại để người dùng kiểm tra `git status` và `git diff`.

### Task 4: Lệnh return trả sách đúng hạn và trễ hạn
**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`; `findLoan` từ Task 1
- Produces: `returnBook` trong `src/library.js`; nhánh lệnh `return` trong `src/app.js`

**Các bước:**
1. Thêm `returnBook(args)` trong `src/library.js`, kiểm lỗi theo thứ tự:
   1. Thiếu mã phiếu → `Cách dùng: node src/app.js return <mã phiếu>` (mã thoát 1).
   2. Không có phiếu → `Không có phiếu <mã gõ vào đã trim>` (mã thoát 1).
   3. Phiếu đã trả → `Phiếu <mã phiếu> đã trả ngày <dd/mm/yyyy>` (mã thoát 1).
   Khi hợp lệ: gán `loan.return_date = today()`, lưu bằng `writeData('loans', loans)`, tính `late = daysBetween(loan.due_date, currentDate)`, nếu `late > 0` thì nối ` (trễ <late> ngày)`, trả mã thoát 0.
2. Nối lệnh `return` trong `src/app.js`.
3. Kiểm tra các tiêu chí 10–14:
   - Run: `node scripts/try.js return pm004`
   - Expected: `Đã trả phiếu PM004: S03 của BD03`, `mã thoát 0`
   - Run: `node scripts/try.js return PM003`
   - Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, `mã thoát 0`
   - Run: `node scripts/try.js return`
   - Expected: `Cách dùng: node src/app.js return <mã phiếu>`, `mã thoát 1`
   - Run: `node scripts/try.js return PM999`
   - Expected: `Không có phiếu PM999`, `mã thoát 1`
   - Run: `node scripts/try.js return PM001`
   - Expected: `Phiếu PM001 đã trả ngày 02/12/2026`, `mã thoát 1`
4. Dừng lại để người dùng kiểm tra `git status` và `git diff`.

### Task 5: Lệnh overdue liệt kê phiếu quá hạn
**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`; nhánh `return` từ Task 4
- Produces: `listOverdue` trong `src/library.js`; nhánh lệnh `overdue` trong `src/app.js`

**Các bước:**
1. Thêm `listOverdue()` trong `src/library.js`: lọc các phiếu `return_date === null` và `daysBetween(loan.due_date, currentDate) > 0`, sắp xếp theo `due_date` tăng dần (cùng hạn thì theo `code` tăng dần). Không có phiếu nào trả `Không có phiếu quá hạn`, mã thoát 0.
2. Nối lệnh `overdue` trong `src/app.js`.
3. Kiểm tra tiêu chí 15, 16 và toàn bộ bộ test hợp đồng:
   - Run: `node scripts/try.js overdue`
   - Expected: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, `mã thoát 0`
   - Run: `node scripts/try.js return PM003 + return PM009 + overdue`
   - Expected: `Không có phiếu quá hạn`, `mã thoát 0`
   - Run: `npm test`
   - Expected: `pass 18`, `fail 0`
4. Dừng lại để người dùng kiểm tra `git status` và `git diff`.

### Task 6: Lệnh search tìm sách không dấu và cập nhật tài liệu
**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`
- Test: `test/search.test.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`; `stripAccents`, `formatBookLine` từ Task 1
- Produces: `searchBooks` trong `src/library.js`; nhánh lệnh `search` và dòng hướng dẫn mới trong `USAGE` của `src/app.js`; bộ test `test/search.test.js`

**Các bước:**
1. Thêm `searchBooks(args)` trong `src/library.js`: ghép `args.join(' ').trim()`, nếu rỗng thì trả lỗi `Cách dùng: node src/app.js search <từ khóa>` (mã thoát 1). Chuẩn hóa từ khóa bằng `stripAccents`, lọc các sách trong `books.json` có `stripAccents(book.name)` hoặc `stripAccents(book.author)` chứa từ khóa, giữ nguyên thứ tự gốc. Nếu không có sách khớp trả `Không tìm thấy sách phù hợp với "<từ khóa>"`, mã thoát 0; nếu có trả các dòng qua `formatBookLine`, mã thoát 0.
2. Nối lệnh `search` trong `src/app.js` và thêm dòng `node src/app.js search <từ khóa>` vào `USAGE`.
3. Cập nhật mục `## Lệnh` trong `AGENTS.md` thêm lệnh thử `node scripts/try.js search mang`.
4. Tạo `test/search.test.js` kiểm tra các ca tìm theo chủ đề, tác giả, hết bản, không tìm thấy và thiếu từ khóa.
5. Kiểm tra tiêu chí 17–21 và chạy `npm test`:
   - Run: `node scripts/try.js search mang`
   - Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `mã thoát 0`
   - Run: `node scripts/try.js search hung`
   - Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `mã thoát 0`
   - Run: `node scripts/try.js search web`
   - Expected: `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, `mã thoát 0`
   - Run: `node scripts/try.js search python`
   - Expected: `Không tìm thấy sách phù hợp với "python"`, `mã thoát 0`
   - Run: `node scripts/try.js search`
   - Expected: `Cách dùng: node src/app.js search <từ khóa>`, `mã thoát 1`
   - Run: `npm test`
   - Expected: `fail 0` (toàn bộ ca hợp đồng và test lệnh `search` đều pass)
6. Dừng lại để người dùng kiểm tra `git status` và `git diff`.
