# ADR-0003: Hàng đợi việc bằng PostgreSQL `SKIP LOCKED`

**Trạng thái** Accepted  
**Ngày** 2026-11-21

## Bối cảnh

Mỗi lần phát hành là một operation. Lệnh duyệt phải tạo operation trong cùng giao dịch với phép duyệt. Worker chỉ được nhận việc của revision hiện hành, khi đã tới `dispatch_at_utc` và `next_attempt_at`. Lưu lượng: vài chục bài mỗi ngày.

## Phương án đã xét

1. **Redis + BullMQ**: hàng đợi chuẩn, nhưng thêm một service và trạng thái nằm ở hai nơi; duyệt và xếp việc không còn chung giao dịch.
2. **pg-boss / graphile-worker**: chạy trên PostgreSQL, nhưng có bảng job riêng tách khỏi `operations`, phải đồng bộ hai mô hình trạng thái.
3. **Bảng `operations` chính là hàng đợi**: worker claim bằng `UPDATE ... WHERE id = (SELECT ... FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING`.

## Quyết định

Dùng phương án 3. Điều kiện claim nằm trong một câu SQL ở module `dispatch`: đúng `platform`, `status = 'ready'`, revision còn là `active_revision`, `dispatch_at_utc <= now()`, `next_attempt_at` rỗng hoặc đã qua. Chuyển sang `in_progress` trong cùng câu.

## Hệ quả

- **Tốt**: một nguồn trạng thái. Không thêm service. Duyệt và tạo việc là một giao dịch.
- **Xấu**: worker phải hỏi định kỳ (polling) qua API thay vì được đẩy việc. Tự viết retry/backoff.
- **Xem lại khi**: hàng việc vượt hàng nghìn mỗi phút, hoặc cần đẩy việc độ trễ dưới một giây (cân nhắc `LISTEN/NOTIFY` trước khi thêm broker).
