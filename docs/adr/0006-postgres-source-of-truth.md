# ADR-0006: PostgreSQL là nguồn sự thật, Sheet là bản phản chiếu

**Trạng thái** Accepted  
**Ngày** 2026-11-21

## Bối cảnh

Cộng tác viên làm việc trên Google Sheets; người vận hành làm việc trên desktop. Sheet có thể bị sửa tay, sắp xếp, ghi lỗi do mạng hoặc hạn mức. Trạng thái phát hành cần chính xác để không đăng trùng.

## Phương án đã xét

1. **Sheet là nguồn sự thật**: cộng tác viên thấy ngay, nhưng không có giao dịch, khóa hay ràng buộc duy nhất.
2. **PostgreSQL là nguồn sự thật, Sheet nhận tín hiệu gửi và hiển thị kết quả**.

## Quyết định

- Trạng thái, revision, duyệt, lịch chỉ được quyết định trong PostgreSQL qua state machine ở `modules/jobs/domain`.
- Sheet chỉ cung cấp yêu cầu (dòng đã tích **Gửi xử lý**) và nhận lại cột kết quả I–N.
- Nhãn tiếng Việt (Chờ duyệt, Hẹn trong app, Đã đăng...) được suy ra bằng `toDisplayStatus` từ trạng thái nội bộ, không lưu thành trạng thái riêng.
- Mọi chuyển trạng thái đi qua `assertTransition`; không `UPDATE status` trực tiếp ngoài repository của module `jobs`/`dispatch`.

## Hệ quả

- **Tốt**: ràng buộc duy nhất và giao dịch bảo vệ chống trùng. Sheet hỏng không làm mất trạng thái.
- **Xấu**: Sheet có thể trễ so với desktop vài phút khi ghi lỗi.
- **Xem lại khi**: có nguồn nhập thứ ba (form web, API đối tác) — vẫn giữ quyết định, thêm module intake mới.
