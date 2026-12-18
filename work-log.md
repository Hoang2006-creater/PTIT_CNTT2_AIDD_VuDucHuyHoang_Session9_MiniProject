# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): `library`
Bản Antigravity: Antigravity IDE (Windows)
Mô hình agent đã dùng: Gemini 4 Neon (Medium)
Preset quyền (Settings > General > Global Permissions > Permission preset): Request Review
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): Không

## 1. Nhật ký làm việc với agent (AI-2)

Mỗi lượt gửi cho agent một dòng, đánh số 1, 2, 3... theo thứ tự gửi. Cột Bước ghi `Brainstorm`, `Plan` hoặc `Task k` (ví dụ `Task 3`). Lượt Brainstorm là các lượt hỏi đáp tới khi agent ghi spec; lượt Plan và lượt đầu của mỗi task gửi ở một hội thoại mới. Cột "Agent đáp" tóm tắt câu agent hỏi (giữ dấu ?), điều agent đề xuất, hoặc việc agent đã làm (tệp nào, lệnh nào, kết quả agent báo). Cột "Quyết định chốt" ghi điều đã chốt sau lượt đó (để trống nếu chưa chốt gì).

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Brainstorm | Gửi lời giao mở hỏi đáp nguyên văn cho đề `library` | Agent đọc `docs/contract.md`, `AGENTS.md`, `data/` rồi hỏi: Chị Ngọc muốn tìm sách theo trường nào (chỉ tên sách, hay cả tên sách và tác giả)? Đề xuất cả hai để gõ một từ khóa là ra ngay. | Chốt tìm trên cả tên sách và tác giả |
| 2 | Brainstorm | Chọn tìm trên cả tên sách và tác giả, hỗ trợ gõ thường không dấu | Agent hỏi tiếp: Có cần phân biệt chữ hoa/thường và dấu tiếng Việt không, và định dạng dòng kết quả in ra nên giống lệnh `books` (kèm `còn x/y`) hay rút gọn? Đề xuất bỏ dấu tiếng Việt (kể cả đ/Đ) và in giống `books`. | Chốt tìm không phân biệt hoa thường, không dấu tiếng Việt và in kèm `còn x/y` |
| 3 | Brainstorm | Đồng ý bỏ dấu và in đúng định dạng `books` để chị Ngọc biết còn hay hết bản | Agent hỏi: Khi không tìm thấy sách nào hoặc người dùng quên nhập từ khóa thì xử lý thế nào, và có cần phân trang hay lệnh thêm/sửa sách không? Đề xuất in thông báo không tìm thấy (mã thoát 0), thiếu từ khóa báo cách dùng (mã thoát 1), không phân trang và chưa làm lệnh thêm/sửa. | Chốt thông báo không tìm thấy (mã thoát 0), thiếu từ khóa báo cách dùng (mã thoát 1), bỏ phân trang và thêm/sửa sách vào ngoài phạm vi |
| 4 | Brainstorm | Chốt cách xử lý không thấy/thiếu từ khóa và phạm vi ngoài | Agent nêu 3 cách làm (1 lệnh `search` không dấu gộp tên+tác giả, tách 2 lệnh, tìm có dấu), đề xuất cách 1, trình bày lại toàn bộ thiết kế và hỏi: Điều gì sai hoặc còn thiếu? | Chốt phương án 1 lệnh `search <từ khóa>` ghép nhiều từ cách nhau bởi dấu cách |
| 5 | Brainstorm | Xác nhận thiết kế đúng, yêu cầu ghi spec vào `docs/specs/library.md` | Agent tạo tệp `docs/specs/library.md` với trạng thái chờ duyệt, đủ User story, Tiêu chí chấp nhận và Ngoài phạm vi, không sửa tệp khác và dừng lại. | Hoàn tất bản nháp `docs/specs/library.md` để tự duyệt AI-0 |
| 6 | Plan | Gửi lời giao lập plan nguyên văn ở hội thoại mới | Agent đọc `docs/specs/library.md`, `docs/contract.md` và `AGENTS.md`, tạo `docs/plans/library.md` gồm 6 task nhỏ có `Files`, `Interfaces`, `Run`/`Expected`, dừng không viết code hay commit. | Có bản plan 6 task tại `docs/plans/library.md` |
| 7 | Task 1 | Giao làm Task 1 trong `docs/plans/library.md` (hội thoại mới) | Agent tạo `src/library.js` chứa các hàm tiện ích (`normalizeCode`, `stripAccents`, `findBook`, `findReader`, `findLoan`, `countAvailableCopies`, `countActiveLoans`, `hasOverdueLoan`, `nextLoanCode`, `formatBookLine`), chạy lệnh `node -e` báo ra `S03 PM010 nguyen van hung` và `false true`. | Giữ `src/library.js` của Task 1 sau khi kiểm |
| 8 | Task 2 | Giao làm Task 2 trong `docs/plans/library.md` (hội thoại mới) | Agent thêm `listBooks` vào `src/library.js` và nối bộ điều phối lệnh `books` trong `src/app.js`, chạy `node scripts/try.js books` (mã thoát 0) và `node scripts/try.js delete-all` (mã thoát 1). | Giữ kết quả Task 2 |
| 9 | Task 3 | Giao làm Task 3 trong `docs/plans/library.md` (hội thoại mới) | Agent thêm `borrowBook` vào `src/library.js` theo đúng 6 bước kiểm lỗi và nối nhánh `borrow` trong `src/app.js`, chạy 8 lệnh kiểm `try.js borrow ...` đạt đúng thông báo và mã thoát. | Giữ kết quả Task 3 |
| 10 | Task 4 | Giao làm Task 4 trong `docs/plans/library.md` (hội thoại mới) | Agent thêm `returnBook` vào `src/library.js` và nối nhánh `return` trong `src/app.js`, chạy 5 lệnh kiểm `try.js return ...` (đúng hạn, trễ 8 ngày, thiếu tham số, không có phiếu, phiếu đã trả) đều khớp. | Giữ kết quả Task 4 |
| 11 | Task 5 | Giao làm Task 5 trong `docs/plans/library.md` (hội thoại mới) | Agent thêm `listOverdue` vào `src/library.js`, nối `overdue` trong `src/app.js`, chạy `try.js overdue`, `try.js return PM003 + return PM009 + overdue` và `npm test` báo 18/18 ca hợp đồng qua. | Giữ kết quả Task 5 |
| 12 | Task 6 | Giao làm Task 6 trong `docs/plans/library.md` (hội thoại mới) | Agent thêm `searchBooks` vào `src/library.js`, nối `search` và cập nhật `USAGE` trong `src/app.js`, thêm lệnh thử vào `AGENTS.md`, tạo `test/search.test.js`, chạy 5 lệnh `try.js search ...` và `npm test` báo 23/23 ca qua. | Giữ kết quả Task 6 |

## 2. Duyệt spec và plan (AI-0)

Mỗi chỗ đã đọc kỹ khi duyệt là một dòng: chỗ giữ nguyên vì đúng, chỗ tự sửa hoặc thêm. Cột Tài liệu ghi `Spec` hoặc `Plan`. Quyết định ghi `Giữ`, `Sửa` hoặc `Loại bỏ`. Lý do dẫn hợp đồng, dữ liệu hoặc lệnh đã chạy.

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Spec | Dòng đầu trạng thái duyệt | Sửa | Đổi từ `Người duyệt: (chờ) · Trạng thái: chờ duyệt` sang `Người duyệt: Vũ Đức Huy Hoàng · Trạng thái: đã duyệt` sau khi đọc kiểm toàn bộ tiêu chí. |
| 2 | Spec | Tiêu chí thứ tự kiểm lỗi của `borrow` (tiêu chí 5, 7, 8) | Sửa | Bổ sung ca `borrow s99 BD09` (ưu tiên không có sách trước không có bạn đọc), `borrow S02 BD04` (ưu tiên quá hạn trước hết bản) và `borrow S02 BD03` (ưu tiên giữ 3 cuốn trước hết bản) đúng bảng thứ tự 6 bước trong `docs/contract.md`. |
| 3 | Spec | Tiêu chí `BD05` mượn `S03` (tiêu chí 2) và `overdue` (tiêu chí 15) | Giữ | Đối chiếu `data/loans.json`: `PM008` của `BD05` có `due_date: 2026-12-18` đúng bằng hôm nay nên theo `docs/contract.md` chưa quá hạn; `PM003` trễ 8 ngày và `PM009` trễ 3 ngày khớp chính xác. |
| 4 | Spec | Các tiêu chí lệnh mới `search` (tiêu chí 17–21) | Giữ | Phủ đủ tìm theo chủ đề không dấu (`mang`), tác giả không dấu (`hung`), sách hết bản (`web` → `còn 0/1`), không tìm thấy (`python`) và thiếu từ khóa (mã thoát 1), đúng yêu cầu tin nhắn thêm của chị Ngọc. |
| 5 | Plan | Thứ tự phụ thuộc `Interfaces` và chia 6 task | Giữ | Task 1 tạo hàm tiện ích thuần trong `src/library.js`, Task 2–6 chỉ dùng hàm của `src/store.js`, `src/dates.js` và các task đứng trước; không task nào ôm cả ứng dụng. |
| 6 | Plan | Bước kiểm tra cuối mỗi task và lệnh `Run`/`Expected` | Giữ | Mọi task đều có lệnh `Run:` kèm kết quả cụ thể trong dấu backtick, phủ đủ 22 tiêu chí của `docs/specs/library.md`, không có bước `git commit` hay sửa `data/`. |

## 3. Kiểm từng task (AI-0)

Mỗi task của plan một dòng, ghi sau khi đã tự chạy lệnh kiểm và đọc diff, trước khi commit task đó. Cột Commit ghi 7 ký tự đầu mã commit `Task k` (`git log --oneline`). Cột Ai làm ghi `Agent` hoặc `Tự làm` (khi hết hạn mức). Cột Lệnh kiểm ghi lệnh đã chạy trong dấu `` ` ``. Quyết định ghi `Giữ` (nhận bản agent), `Sửa` (sửa tay hoặc gửi một lượt `Còn lỗi:`) hoặc `Loại bỏ` (bỏ phần agent làm thừa hoặc sai). Ghi chú nói đã sửa gì, bỏ gì, vì sao.

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| Task 1 | `78ab287` | Agent | `node -e "const lib = require('./src/library'); console.log(lib.normalizeCode(' s03 '), lib.nextLoanCode([{code:'PM009'}]), lib.stripAccents('Nguyễn Văn Hùng'))"` | `S03 PM010 nguyen van hung` và `false true` | Giữ | Đọc `git status` chỉ có tệp mới `src/library.js`; hàm `hasOverdueLoan` dùng `daysBetween > 0` đúng quy định hạn hôm nay chưa quá hạn. |
| Task 2 | `45c8e4f` | Agent | `node scripts/try.js books` và `node scripts/try.js delete-all` | In đủ 8 sách `S01`–`S08` (mã thoát 0); lệnh lạ in `Cách dùng:` (mã thoát 1) | Giữ | Đọc diff `src/library.js` và `src/app.js`: dùng `readData`, không chạm `data/`, giữ nguyên mảng `USAGE`. |
| Task 3 | `733aa55` | Agent | `node scripts/try.js borrow S03 BD05`, `node scripts/try.js borrow s03 bd05 + books`, `node scripts/try.js borrow S02 BD04`, `node scripts/try.js borrow S02 BD03`, `node scripts/try.js borrow S02 BD05` | Tạo `PM010` hạn `01/01/2027`, số bản `S03` giảm còn `1/3`, đủ 6 trường hợp lỗi đúng thứ tự và mã thoát 1 | Giữ | Đọc diff thấy giữ nguyên mã người dùng gõ (đã trim) trong câu lỗi `Không có sách/bạn đọc` và chỉ gọi `writeData` khi hợp lệ. |
| Task 4 | `5ab192a` | Agent | `node scripts/try.js return pm004`, `node scripts/try.js return PM003`, `node scripts/try.js return PM001`, `node scripts/try.js return PM999` | Đúng hạn không có hậu tố trễ, `PM003` hiện `(trễ 8 ngày)`, `PM001` báo đã trả `02/12/2026`, `PM999` báo không có phiếu | Giữ | Đọc diff `returnBook`: tính trễ bằng `daysBetween(loan.due_date, today())`, đúng hợp đồng và không sửa tệp ngoài phạm vi. |
| Task 5 | `450b4f6` | Agent | `node scripts/try.js overdue`, `node scripts/try.js return PM003 + return PM009 + overdue`, `npm test` | `PM003` rồi `PM009`, trả hết in `Không có phiếu quá hạn`, `npm test` đạt 18/18 ca | Giữ | Đọc diff `listOverdue`: sắp xếp theo `due_date` rồi `code`, `PM008` hạn đúng hôm nay không bị liệt kê. |
| Task 6 | `3d7a909` | Agent | `node scripts/try.js search mang`, `node scripts/try.js search hung`, `node scripts/try.js search web`, `node scripts/try.js search python`, `node scripts/try.js search`, `npm test` | Các ca tìm theo chủ đề, tác giả, sách hết bản `còn 0/1`, không tìm thấy và thiếu từ khóa đều khớp spec; `npm test` đạt 23/23 ca | Giữ | Đọc diff `src/library.js`, `src/app.js`, `AGENTS.md`, `test/search.test.js`; `git status --short` sạch sau commit, `data/` nguyên vẹn. |

## 4. Yêu cầu đã gửi

Chép nguyên văn từng lượt đã gửi, mỗi lượt một mục `### Lượt n`.

### Lượt 1

```text
Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của chị Ngọc: "Thư viện câu lạc bộ đang ghi mượn trả bằng sổ tay, cuối tuần chị dò sổ mới biết ai giữ sách quá hạn. Em làm giúp chị chương trình mượn, trả sách theo quy định của câu lạc bộ. À, các bạn hay nhắn hỏi thư viện có sách về chủ đề này chủ đề kia không, chị toàn phải mở sổ dò từng dòng."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/library.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.
```

### Lượt 2

Tìm trên cả tên sách và tên tác giả luôn nhé. Chị Ngọc cần gõ một từ khóa là ra sách theo chủ đề hoặc theo tên tác giả.

### Lượt 3

Không phân biệt chữ hoa chữ thường và bỏ dấu tiếng Việt (cả đ/Đ). Kết quả in đúng định dạng từng dòng như lệnh books để chị Ngọc biết ngay còn hay hết bản.

### Lượt 4

Không tìm thấy thì in thông báo không thấy và mã thoát 0; thiếu từ khóa thì in cách dùng và mã thoát 1. Không cần phân trang, sắp xếp cầu kỳ hay lệnh thêm, sửa sách.

### Lượt 5

Đúng rồi, chọn cách 1 với lệnh search và không thiếu gì nữa. Ghi spec vào docs/specs/library.md nhé.

### Lượt 6

```text
Lập plan cho spec đã duyệt docs/specs/library.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/library.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/library.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.
```

### Lượt 7

```text
Làm Task 1 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 8

```text
Làm Task 2 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 9

```text
Làm Task 3 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 10

```text
Làm Task 4 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 11

```text
Làm Task 5 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 12

```text
Làm Task 6 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```
