# ADR-0001: Monorepo pnpm, TypeScript, contracts bằng zod

**Trạng thái** Accepted  
**Ngày** 2026-11-21

## Bối cảnh

Backend, ba worker, muse-worker và desktop cùng dùng kiểu dữ liệu: nền tảng, trạng thái, payload API. Một người vận hành, một PC. Lệch kiểu giữa worker và backend là lỗi khó thấy vì chỉ lộ khi chạy thật.

## Phương án đã xét

1. **Nhiều repo**: phát hành độc lập, nhưng phải publish package contracts và đồng bộ phiên bản bằng tay.
2. **Monorepo pnpm workspaces**: một lần đổi contract, typecheck toàn bộ ngay. pnpm cài nhanh, chặn phụ thuộc ngầm.
3. **Monorepo Nx/Turborepo**: có cache và đồ thị task, nhưng thêm công cụ cho repo nhỏ.

## Quyết định

- Monorepo pnpm workspaces. `pnpm -r` chạy theo thứ tự phụ thuộc.
- TypeScript `strict`, ESM (`"type": "module"`, `module: nodenext`) vì NestJS 12 phát hành dạng ESM. Import tương đối ghi đuôi `.js`. Giữ TypeScript trong khoảng typescript-eslint hỗ trợ (hiện `<6.1`); chưa dùng TypeScript 7.
- `packages/contracts` giữ schema zod cho mọi dữ liệu đi qua ranh giới process (API, việc của worker). Kiểu TypeScript suy ra từ schema. Ranh giới API luôn `parse`, không ép kiểu.

## Hệ quả

- **Tốt**: đổi contract thì compiler báo mọi chỗ hỏng. Một lệnh `pnpm check` cho cả repo.
- **Xấu**: image Docker phải build từ gốc repo. Phiên bản các app không tách hẳn.
- **Xem lại khi**: build toàn repo vượt vài phút, hoặc có người khác cần phát hành một app độc lập.
