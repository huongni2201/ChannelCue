# ADR-0002: Backend NestJS modular monolith + PostgreSQL trong Compose

**Trạng thái** Accepted  
**Ngày** 2026-11-21

## Bối cảnh

Một PC Windows, 2–5 tài khoản. Backend phải chạy khi desktop đóng, cập nhật độc lập bằng thay image, giữ dữ liệu qua lần thay container. Nghiệp vụ có nhiều khối (tiếp nhận, duyệt, lịch, đồng bộ Sheet, media, báo cáo) sẽ lớn dần.

## Phương án đã xét

1. **Tất cả trong Electron + SQLite** (thiết kế 19/11): ít thành phần, nhưng đóng desktop là dừng lịch, cập nhật UI kéo theo cập nhật backend.
2. **Microservice theo nghiệp vụ**: tách triệt để, nhưng giao dịch phân tán cho một máy là quá tải vận hành.
3. **Một backend NestJS chia module, PostgreSQL trong Compose**: một giao dịch DB cho duyệt + tạo việc, module có ranh giới rõ để tách sau.

## Quyết định

- NestJS, mỗi khối nghiệp vụ là một module với `domain/ application/ infrastructure/` (xem [kiến trúc](../architecture/README.md)).
- Module gọi nhau qua service export trong `*.module.ts`. ESLint chặn import file nội bộ chéo module và chặn framework trong `domain/`.
- PostgreSQL dùng volume cố định. Backend công bố cổng chỉ trên `127.0.0.1`.
- Desktop là client của `/api/v1`, đóng gói và phát hành riêng.

## Hệ quả

- **Tốt**: một giao dịch cho các bất biến quan trọng (một lần duyệt sinh đúng một operation). Domain test được không cần DB.
- **Xấu**: thay image backend làm API ngắt vài giây. Mọi module chung một tiến trình, một lỗi rò bộ nhớ ảnh hưởng tất cả.
- **Xem lại khi**: một module cần tài nguyên khác hẳn (ví dụ FFmpeg chiếm CPU lâu) thì tách module đó thành worker riêng theo ADR-0004.
