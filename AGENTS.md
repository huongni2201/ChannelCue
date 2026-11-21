# channelCue

Tự động phát hành bài lên Facebook, YouTube, TikTok từ Google Sheets/Drive và desktop app, chạy trên một PC Windows. Monorepo pnpm, TypeScript.

## Đọc trước khi làm

- **Bắt đầu phiên**: đọc `docs/plans/STATUS.md` để biết mốc hiện tại và việc kế tiếp.
- **Phạm vi nghiệp vụ** của một tính năng: plan tương ứng `docs/plans/0N_*.md` (bảng plan ở `docs/plans/AUTO_SOCIAL_PLAN.md`).
- **Thêm module, nền tảng, bảng, hoặc đổi luồng giữa container**: `docs/architecture/README.md`.
- **Quyết định công nghệ hoặc ranh giới mới**: đọc `docs/adr/README.md`, viết ADR mới theo `docs/adr/template.md`.
- **Viết code**: `docs/conventions.md`.
- **Sửa giao diện desktop**: thiết kế gốc là `channelCue.html` (đã duyệt); giữ class và nhãn trong `apps/desktop/src/renderer/src/styles/mock.css`.

## Bất biến

Đây là các quy tắc giữ cho hệ thống không đăng trùng và không mất dữ liệu. Thay đổi nào chạm tới chúng cần ADR mới.

1. PostgreSQL là nguồn sự thật. Mọi chuyển trạng thái operation đi qua `assertTransition` trong `apps/backend/src/modules/jobs/domain/operation-status.ts`.
2. Mỗi `(job_id, revision, operation_type)` có đúng một operation. Lệnh lặp trả lại kết quả đã có.
3. Worker ghi checkpoint trước khi gọi hệ ngoài. Kết quả chưa rõ chuyển `needs_review`; chỉ thử lại khi chứng minh được bài chưa gửi.
4. Worker chỉ nói chuyện với backend qua `/api/v1/worker/*`. Code worker không import `pg` hay `apps/backend`. Renderer của desktop chỉ dùng `window.channelCue`, không import `electron` hay `node:*`.
5. `domain/` là TypeScript thuần: import `domain/` khác và `@channelcue/contracts`, không import framework hay driver.
6. Dữ liệu đi qua ranh giới process được `parse` bằng schema zod trong `packages/contracts`.
7. Giờ lưu UTC; giữ thêm giá trị giờ Việt Nam người dùng nhập. Đổi múi giờ chỉ ở biên.
8. Mật khẩu tài khoản social không bao giờ đi vào code, DB, log hay env. Token OAuth lưu đã mã hóa.
9. Migration chỉ thêm, file đã áp không sửa.

## Kiểm trước khi báo xong

`pnpm check` chạy typecheck, lint và test cho toàn repo. Báo xong khi lệnh này qua và thay đổi có test cho logic mới trong `domain/` hoặc `application/`.

## Cuối phiên

Thêm mục nhật ký lên đầu `docs/plans/STATUS.md` theo mẫu ở cuối file đó, phân biệt **đã chuẩn bị**, **đã thử mô phỏng**, **đã chạy thật**.
