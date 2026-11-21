# ADR-0007: Thao tác idempotent, checkpoint và đối soát trước khi thử lại

**Trạng thái** Accepted  
**Ngày** 2026-11-21

## Bối cảnh

Ca lỗi nguy hiểm nhất: nền tảng đã nhận bài nhưng worker mất phản hồi. Thử lại mù sẽ đăng trùng. Desktop cũng có thể bấm duyệt hai lần, hai cửa sổ cùng duyệt.

## Quyết định

- Khóa duy nhất `(job_id, revision, operation_type)` trên `operations`. Lệnh duyệt lặp trả lại operation đã có.
- Lệnh thay đổi từ desktop gửi `expectedRevision`. Lệch revision trả 409 kèm revision hiện hành.
- Worker ghi checkpoint qua API **trước** khi gọi hệ ngoài, ghi ID bên ngoài **ngay khi** có.
- Kết quả không rõ chuyển `needs_review`, không tự thử lại. Chỉ thử lại (`in_progress → ready`) khi adapter chứng minh chưa gửi, hoặc `reconcile` không tìm thấy bài theo checkpoint.
- `confirmed` cần bằng chứng từ nền tảng (ID + link đọc lại được) hoặc xác nhận của người phụ trách với luồng bàn giao.

## Hệ quả

- **Tốt**: số bài thực tế mỗi lần gửi tối đa là một, kể cả khi mất điện giữa chừng.
- **Xấu**: một số ca cần người kiểm trên nền tảng. Mỗi adapter phải viết `reconcile`.
- **Xem lại khi**: một nền tảng hỗ trợ idempotency key phía server — dùng nó trong adapter, giữ nguyên quy tắc ở lõi.
