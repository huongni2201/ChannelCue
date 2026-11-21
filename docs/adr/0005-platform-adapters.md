# ADR-0005: Adapter cho nền tảng, Strategy theo cấu hình đích

**Trạng thái** Accepted  
**Ngày** 2026-11-21

## Bối cảnh

Một đích có thể đăng bằng API chính thức (Meta Graph, YouTube Data API), qua n8n (Buffer, API nhà cung cấp Group), qua trình duyệt khi thiếu API, hoặc bàn giao cho người. Cách đăng của một đích có thể đổi khi quyền thay đổi, và không được kéo theo sửa bộ điều phối.

## Phương án đã xét

1. **`if/else` theo nền tảng trong bộ điều phối**: nhanh lúc đầu, mỗi kênh mới sửa lõi.
2. **Port + adapter, chọn adapter theo cấu hình đích**: lõi chỉ biết một interface; đổi kênh là đổi cấu hình và adapter.

## Quyết định

- Port `PublishAdapter` trong `packages/worker-kit`: `publish(job, checkpoint)` và `reconcile(job, checkpoint)`, trả kết quả chung `PublishResult` (định nghĩa trong `packages/contracts`): `confirmed` kèm ID và link, `failed` kèm mã lỗi, `unknown` kèm checkpoint, hoặc `handoff` kèm việc cho người.
- Mỗi worker có một bảng adapter theo `delivery` của đích (`api`, `n8n`, `browser`, `handoff`). Cấu hình `delivery` lưu ở `targets` trong backend và đi kèm việc được cấp.
- Chi tiết OAuth, trường API và mã lỗi riêng của nền tảng chỉ nằm trong adapter.

## Hệ quả

- **Tốt**: thêm/đổi cách đăng không sửa lõi. Adapter giả lập dùng được cho test và trình diễn khi chưa có quyền thật.
- **Xấu**: kết quả chung phải đủ rộng cho mọi kênh; lỗi đặc thù phải được ánh xạ về mã chung.
- **Xem lại khi**: một kênh cần nhiều bước có trạng thái riêng (ví dụ upload tiếp tục được) mà checkpoint chung không biểu diễn được.
