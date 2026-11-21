# Architecture Decision Records

Mỗi ADR ghi một quyết định kiến trúc: bối cảnh, phương án, lựa chọn và hệ quả.

| ADR | Quyết định | Trạng thái | Ngày |
|---|---|---|---|
| [0001](0001-monorepo-pnpm-typescript.md) | Monorepo pnpm, TypeScript, contracts bằng zod | Accepted | 2026-11-21 |
| [0002](0002-backend-modular-monolith.md) | Backend NestJS modular monolith + PostgreSQL trong Compose | Accepted | 2026-11-21 |
| [0003](0003-postgres-job-queue.md) | Hàng đợi việc bằng PostgreSQL `SKIP LOCKED` | Accepted | 2026-11-21 |
| [0004](0004-workers-via-internal-api.md) | Worker theo nền tảng, chỉ nói chuyện qua API nội bộ | Accepted | 2026-11-21 |
| [0005](0005-platform-adapters.md) | Adapter cho nền tảng, Strategy theo cấu hình đích | Accepted | 2026-11-21 |
| [0006](0006-postgres-source-of-truth.md) | PostgreSQL là nguồn sự thật, Sheet là bản phản chiếu | Accepted | 2026-11-21 |
| [0007](0007-idempotent-operations.md) | Thao tác idempotent, checkpoint và đối soát trước khi thử lại | Accepted | 2026-11-21 |
| [0008](0008-in-app-scheduling-utc.md) | Lịch đăng giữ trong app, lưu UTC | Accepted | 2026-11-21 |
| [0009](0009-sql-migrations-pg.md) | Migration SQL thuần + `pg`, chỉ thêm | Accepted | 2026-11-21 |
| [0010](0010-browser-sessions-no-passwords.md) | Phiên trình duyệt riêng, không lưu mật khẩu; Gemini Web thay API | Accepted | 2026-11-21 |
| [0011](0011-sheet-sync-retry-flag.md) | Đồng bộ Sheet bằng cờ chờ, chưa dùng outbox | Accepted | 2026-11-21 |
| [0012](0012-desktop-electron-react.md) | Desktop Electron + React, renderer chỉ đi qua preload hẹp | Accepted | 2026-11-21 |

## Khi nào viết ADR

Viết khi chọn công nghệ, đổi ranh giới module/container, đổi cách lưu trạng thái, thêm kênh tích hợp, đổi bảo mật. Không cần cho bug fix hoặc chi tiết trong một module.

## Cách viết

1. Chép [template.md](template.md) thành `NNNN-ten-ngan.md` với số kế tiếp.
2. Điền ngắn gọn, ghi nhược điểm thật và điều kiện **Xem lại khi**.
3. Thêm một dòng vào bảng trên.
4. ADR đã Accepted không sửa nội dung. Muốn đổi thì viết ADR mới và đặt ADR cũ thành `Superseded bởi ADR-XXXX`.
