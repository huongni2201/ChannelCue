# ADR-0008: Lịch đăng giữ trong app, lưu UTC

**Trạng thái** Accepted  
**Ngày** 2026-11-21

## Bối cảnh

Người dùng nhập giờ Việt Nam (GMT+7). Nền tảng có hoặc không có chức năng hẹn giờ, và mỗi nơi xử lý khác nhau. Bài hẹn cần đổi giờ hoặc đổi bản duyệt được trước khi gửi.

## Phương án đã xét

1. **Hẹn giờ trên nền tảng**: bài nằm sẵn ở nền tảng, nhưng sửa/huỷ phải gọi API từng kênh, kênh không hỗ trợ thì phải làm khác.
2. **Hẹn giờ trong channelCue**: worker chỉ nhận việc khi tới giờ rồi gọi “đăng ngay”.

## Quyết định

- Lưu `publish_mode` (`now` | `scheduled`) và `dispatch_at_utc` trên revision đã duyệt. `now` dùng `now()` của DB lúc lưu duyệt.
- Lưu cả giá trị người nhập (chuỗi giờ VN) và UTC. Chuyển đổi chỉ ở biên (intake, API desktop) bằng múi `Asia/Ho_Chi_Minh`.
- Giờ gửi thực tế và giờ xác nhận bài xuất hiện lưu riêng.
- Khởi động lại: bài `scheduled` đã quá giờ mà chưa gửi phải được người vận hành chọn giờ mới (P07).

## Hệ quả

- **Tốt**: một cách hẹn cho mọi kênh. Đổi giờ trước khi gửi chỉ là cập nhật DB có khóa revision.
- **Xấu**: PC tắt đúng giờ hẹn thì bài trễ. Cần cảnh báo bài quá giờ.
- **Xem lại khi**: cần đăng đúng giờ cả khi PC tắt — khi đó dùng hẹn giờ phía nền tảng cho kênh hỗ trợ, qua adapter.
