# ADR-0011: Đồng bộ Sheet bằng cờ chờ, chưa dùng outbox

**Trạng thái** Accepted  
**Ngày** 2026-11-21

## Bối cảnh

Sau mỗi thay đổi trạng thái, cột I–N trên Sheet phải cập nhật. Ghi Sheet có thể lỗi (mạng, hạn mức, dòng bị di chuyển). Lỗi ghi Sheet không được làm gửi lại bài.

## Phương án đã xét

1. **Ghi Sheet ngay trong request**: đơn giản, nhưng lỗi Sheet làm hỏng lệnh nghiệp vụ.
2. **Transactional Outbox**: bảng sự kiện + bộ phát; đúng khi có nhiều nơi nhận sự kiện.
3. **Cờ `sheet_sync_pending` trên `jobs`**: ghi cùng giao dịch với thay đổi trạng thái; bộ đồng bộ đọc trạng thái hiện tại và ghi Sheet.

## Quyết định

- Dùng phương án 3 trong module `sheet-sync`. Bộ đồng bộ ghi **trạng thái hiện tại**, không phát lại lịch sử.
- Chỉ xoá cờ khi ghi thành công và `updated_at` của job không đổi kể từ lúc đọc.
- Đồng bộ không bao giờ gọi adapter phát hành.

## Hệ quả

- **Tốt**: một cột, không thêm bảng. Lặp lại an toàn.
- **Xấu**: Sheet chỉ thấy trạng thái mới nhất, không thấy từng bước trung gian.
- **Xem lại khi**: có nơi nhận sự kiện thứ hai (webhook, thông báo, n8n) — chuyển sang Transactional Outbox.
