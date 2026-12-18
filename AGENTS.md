# Quy ước làm việc — Repo `library`

## Lệnh
- Chạy bộ test hợp đồng: `npm test`
- Thử xem danh sách sách (trên bản sao dữ liệu, hôm nay 18/12/2026): `node scripts/try.js books`
- Thử mượn sách: `node scripts/try.js borrow S03 BD05`
- Thử trả sách: `node scripts/try.js return PM004`
- Thử xem phiếu quá hạn: `node scripts/try.js overdue`
- Thử tìm sách theo từ khóa không dấu: `node scripts/try.js search mang`
- Chạy trực tiếp app (không dùng để thử lệnh ghi dữ liệu thật): `node src/app.js <lệnh> [tham số]`

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI, hàm `run(params)` trả `{ code, lines, errors }` và mảng `USAGE`.
- `src/store.js`: cung cấp `readData(name)` và `writeData(name, data)` đọc/ghi JSON theo `APP_DATA` hoặc `data/`.
- `src/dates.js`: cung cấp `today()`, `isDate()`, `addDays()`, `daysBetween()`, `formatDate()`, `weekday()`.
- `data/`: dữ liệu thật của thư viện (`data/books.json`, `data/readers.json`, `data/loans.json`).
- `docs/contract.md`: hợp đồng 4 lệnh cố định (`books`, `borrow`, `return`, `overdue`).
- `scripts/try.js`: chạy thử lệnh trên bản sao của `data/` với `TODAY=2026-12-18`.
- `test/contract.test.js`: bộ test hợp đồng 18 ca.

## Quy ước code
- Dùng Node.js thuần, CommonJS (`require`/`module.exports`), không cài thêm gói npm.
- Mọi thao tác đọc/ghi dữ liệu bắt buộc đi qua `readData` và `writeData` của `src/store.js`.
- Mọi phép lấy ngày hôm nay bắt buộc gọi `today()` và định dạng ngày in ra bằng `formatDate()` của `src/dates.js`.
- Kết quả thành công trả `code: 0` và `lines` (in bằng `console.log`); lỗi người dùng trả `code: 1` và `errors` (in bằng `console.error`), không thay đổi dữ liệu.
- Mã sách, mã bạn đọc, mã phiếu đầu vào bỏ khoảng trắng hai đầu và không phân biệt hoa thường; câu in thành công dùng mã in hoa theo dữ liệu, câu lỗi "Không có ..." giữ đúng chữ người dùng gõ (đã trim).
- Giữ đúng từng chữ câu in ra, câu lỗi, thứ tự kiểm lỗi và mã thoát theo `docs/contract.md`.

## Không được làm
- Không sửa tay các tệp trong `data/` (luôn thử lệnh ghi bằng `node scripts/try.js ...`).
- Không sửa `docs/contract.md`, `test/contract.test.js`, `scripts/try.js` hoặc `package.json`.
- Không cài đặt gói npm (`npm install`) hay thêm `node_modules/`.
- Không tự chạy `git add` hay `git commit`; luôn dừng lại sau mỗi task để người dùng kiểm tra diff.
