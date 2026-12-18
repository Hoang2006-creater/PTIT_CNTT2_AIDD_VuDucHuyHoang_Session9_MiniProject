# Spec: Chương trình quản lý thư viện câu lạc bộ Đọc sách

Người duyệt: Vũ Đức Huy Hoàng · Trạng thái: đã duyệt

## User story

Là chị Ngọc phụ trách thư viện câu lạc bộ Đọc sách, mình muốn quản lý danh sách sách, mượn, trả, theo dõi phiếu quá hạn đúng quy định câu lạc bộ và tìm nhanh sách theo từ khóa tên sách hoặc tác giả (kể cả khi gõ chữ thường, không dấu), để không phải dò sổ tay từng dòng và trả lời ngay cho các bạn còn hay hết bản.

## Các cách làm đã cân nhắc

- Cách 1 (đã chọn): Thêm một lệnh `search <từ khóa>` tìm chuỗi con không phân biệt chữ hoa/thường và không phân biệt dấu tiếng Việt (kể cả đ/Đ thành d) trên cả tên sách và tác giả; nếu nhập nhiều từ cách nhau bởi dấu cách thì ghép lại thành một từ khóa; in đúng định dạng từng dòng như lệnh `books` để chị Ngọc thấy ngay số bản còn/tổng số bản.
- Cách 2 (loại bỏ): Tách hai lệnh riêng `search-title` và `search-author`; gây bất tiện vì chị Ngọc muốn gõ một chữ là ra cả theo chủ đề lẫn tác giả.
- Cách 3 (loại bỏ): Tìm chính xác có dấu tiếng Việt; dễ bỏ sót vì các bạn thường nhắn hỏi không dấu, chữ thường.

## Tiêu chí chấp nhận

1. Xem toàn bộ danh sách sách theo thứ tự dữ liệu: `node scripts/try.js books` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ (bạn đọc BD05 có phiếu PM008 hạn đúng hôm nay 18/12/2026 nên chưa quá hạn): `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách với mã viết thường và kiểm tra số bản còn giảm đi 1: `node scripts/try.js borrow s03 bd05 + books` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
4. Lỗi mượn sách thiếu tham số: `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
5. Lỗi mượn sách không có mã sách (ưu tiên báo không có sách trước khi kiểm tra bạn đọc): `node scripts/try.js borrow s99 BD09` → `Không có sách s99` → mã thoát 1.
6. Lỗi mượn sách không có bạn đọc: `node scripts/try.js borrow S01 bd09` → `Không có bạn đọc bd09` → mã thoát 1.
7. Lỗi mượn sách khi bạn đọc có phiếu quá hạn (ưu tiên trước lỗi sách hết bản): `node scripts/try.js borrow S02 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
8. Lỗi mượn sách khi bạn đọc đang giữ đủ 3 cuốn (ưu tiên trước lỗi sách hết bản): `node scripts/try.js borrow S02 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
9. Lỗi mượn sách khi sách đã hết bản và dữ liệu giữ nguyên: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.
10. Trả sách đúng hạn (chấp nhận mã phiếu viết thường): `node scripts/try.js return pm004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
11. Trả sách trễ hạn (in kèm số ngày trễ): `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
12. Lỗi trả sách thiếu mã phiếu: `node scripts/try.js return` → `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
13. Lỗi trả sách không có mã phiếu: `node scripts/try.js return PM999` → `Không có phiếu PM999` → mã thoát 1.
14. Lỗi trả sách khi phiếu đã trả trước đó: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
15. Xem phiếu quá hạn (hạn sớm đứng trước, phiếu hạn đúng hôm nay PM008 không liệt kê): `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
16. Trả hết phiếu quá hạn rồi xem lại danh sách quá hạn: `node scripts/try.js return PM003 + return PM009 + overdue` → `Không có phiếu quá hạn` → mã thoát 0.
17. Tìm sách theo chủ đề viết thường không dấu: `node scripts/try.js search mang` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
18. Tìm sách theo tên tác giả viết thường không dấu: `node scripts/try.js search hung` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
19. Tìm sách đang hết bản để báo còn 0/1: `node scripts/try.js search web` → `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1` → mã thoát 0.
20. Tìm sách không khớp đầu sách nào: `node scripts/try.js search python` → `Không tìm thấy sách phù hợp với "python"` → mã thoát 0.
21. Lỗi tìm sách thiếu từ khóa: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.
22. Lệnh không tồn tại in khối cách dùng: `node scripts/try.js delete-all` → `Cách dùng:` → mã thoát 1.

## Ngoài phạm vi

- Không làm lệnh thêm, sửa hoặc xóa sách và bạn đọc (chị Ngọc tự sửa trực tiếp tệp JSON khi cần).
- Không phân trang, không sắp xếp nâng cao hoặc lọc riêng theo tình trạng còn/hết bản trong kết quả `search`.
- Không hỗ trợ gia hạn phiếu mượn hay tính tiền phạt quá hạn.
- Không xây dựng giao diện web, giao diện đồ họa hay lưu trữ cơ sở dữ liệu ngoài tệp JSON trong `data/`.
