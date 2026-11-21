# ADR-0012: Desktop Electron + React, renderer chỉ đi qua preload hẹp

**Trạng thái** Accepted  
**Ngày** 2026-11-21

## Bối cảnh

Người vận hành duyệt bài, xem hàng đợi và cài đặt trên một app Windows. Thiết kế đã được duyệt dưới dạng một file HTML mô phỏng (`channelCue.html`, 21/11/2026). Desktop là client của backend (ADR-0002), phát hành riêng. Renderer hiển thị caption, link và media đến từ cộng tác viên, nên là phần dễ bị nội dung lạ tác động nhất.

## Phương án đã xét

1. **Electron Forge + plugin Vite** (ghi trong plan): đóng gói sẵn, nhưng cần `node-linker=hoisted` với pnpm và ba file cấu hình Vite.
2. **electron-vite**: một file cấu hình cho main, preload, renderer, có HMR, chạy được với pnpm workspace. Đóng gói chọn sau (electron-builder hoặc Forge).
3. **Tauri**: nhẹ hơn, nhưng thêm Rust vào repo TypeScript.

UI: React + react-router (`HashRouter` vì bản đóng gói chạy từ `file://`). CSS lấy nguyên từ bản mô phỏng thay vì viết lại bằng thư viện component, để giữ đúng thiết kế đã duyệt.

## Quyết định

- `apps/desktop` dùng electron-vite, React, react-router. CSS ở `src/renderer/src/styles/mock.css` giữ nguyên class của bản mô phỏng; phần thêm ở `app-extra.css`.
- Cửa sổ chạy `contextIsolation`, `sandbox`, không `nodeIntegration`. Preload là CommonJS, chỉ công bố `window.channelCue` theo interface `ChannelCueApi` (`src/shared/ipc.ts`).
- Main gọi backend, `parse` phản hồi bằng zod trong `@channelcue/contracts`. Renderer không gọi HTTP trực tiếp (CSP `connect-src 'self'`).
- Link `https://` mở bằng trình duyệt hệ thống; cửa sổ app không điều hướng sang trang khác (vẫn cho reload).
- Tùy chọn hiển thị (chủ đề, mật độ) lưu `localStorage` của máy. Cấu hình nghiệp vụ lưu ở backend.
- ESLint chặn renderer import `electron`, `node:*`, `main/`, `preload/`.

## Hệ quả

- **Tốt**: UI khớp bản mô phỏng ngay từ đầu. Mỗi khả năng mới của renderer phải đi qua một method có kiểu trong `ChannelCueApi`, dễ review.
- **Xấu**: mỗi lệnh mới cần sửa ba chỗ (shared, preload, main). CSS mô phỏng là một khối lớn chưa chia theo component. Chưa chọn công cụ đóng gói.
- **Xem lại khi**: bắt đầu đóng gói bản cài đặt (chốt electron-builder hay Forge), hoặc CSS mô phỏng cản việc thêm màn hình mới (khi đó tách theo component).
