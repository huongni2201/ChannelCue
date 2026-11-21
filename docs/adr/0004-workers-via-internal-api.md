# ADR-0004: Worker theo nền tảng, chỉ nói chuyện qua API nội bộ

**Trạng thái** Accepted  
**Ngày** 2026-11-21

## Bối cảnh

Facebook, YouTube, TikTok có API, quyền, hạn mức và kiểu lỗi khác nhau. Plan yêu cầu dừng hoặc thay riêng một worker trong khi hai worker kia vẫn chạy. Credential của nền tảng này không nên nằm trong tiến trình của nền tảng khác.

## Phương án đã xét

1. **Worker trong tiến trình backend**: đơn giản nhất, nhưng một adapter treo làm treo cả API; không cập nhật riêng được.
2. **Worker riêng, đọc/ghi thẳng PostgreSQL**: nhanh, nhưng quy tắc chuyển trạng thái bị chép ra nhiều nơi và schema bị khóa bởi nhiều client.
3. **Worker riêng, gọi API nội bộ của backend**: backend giữ toàn bộ quy tắc; worker chỉ biết claim, checkpoint, báo kết quả.

## Quyết định

- Mỗi nền tảng là một service Compose `worker-<platform>` build từ `apps/workers/<platform>`, có image tag, token, giới hạn đồng thời và healthcheck riêng.
- Worker gọi `/api/v1/worker/*` bằng token riêng theo nền tảng. Backend từ chối việc của nền tảng khác token.
- Worker không import `pg` hay code trong `apps/backend` (ESLint chặn). Vòng lặp, heartbeat và client API chung nằm ở `packages/worker-kit`.
- `muse-worker` theo cùng hợp đồng nhưng chạy native trên Windows vì cần Chrome profile có cửa sổ (ADR-0010).

## Hệ quả

- **Tốt**: dừng/thay một worker không ảnh hưởng nền tảng khác. Quy tắc nghiệp vụ một chỗ. Thêm nền tảng = thêm adapter + service.
- **Xấu**: thêm một chặng HTTP và phải thiết kế API worker có phiên bản. Backend dừng thì mọi worker chờ.
- **Xem lại khi**: cần chạy worker trên máy khác (khi đó thêm TLS cho API nội bộ).
