# Kiến trúc channelCue

Tài liệu này mô tả cấu trúc code và luật phụ thuộc. Phạm vi nghiệp vụ nằm ở [plan tổng](../plans/AUTO_SOCIAL_PLAN.md). Lý do của từng lựa chọn nằm ở [ADR](../adr/README.md). Khi code và tài liệu này lệch nhau, sửa một trong hai ngay trong cùng thay đổi.

## Container

```mermaid
flowchart LR
  subgraph PC["PC Windows"]
    Desktop["apps/desktop<br/>Electron + React"]
    Muse["apps/muse-worker<br/>Playwright, chạy native"]
    subgraph Compose["Docker Compose (ops/compose.yaml)"]
      Backend["apps/backend<br/>NestJS · /api/v1"]
      DB[("PostgreSQL")]
      WF["worker-facebook"]
      WY["worker-youtube"]
      WT["worker-tiktok"]
      Migrate["migrate (one-shot)"]
    end
  end
  Sheet["Google Sheets / Drive"]
  Platforms["Meta Graph · YouTube Data API · n8n → Buffer"]

  Desktop -- "HTTP 127.0.0.1" --> Backend
  Muse -- "HTTP 127.0.0.1" --> Backend
  WF & WY & WT -- "HTTP nội bộ Compose" --> Backend
  Backend --> DB
  Migrate --> DB
  Backend <--> Sheet
  WF & WY & WT --> Platforms
```

| Container | Sở hữu | Không được làm |
|---|---|---|
| `backend` | Mọi trạng thái nghiệp vụ, lịch, duyệt, OAuth token, đồng bộ Sheet, cấp việc cho worker | Gọi API đăng bài của nền tảng |
| `worker-<platform>` | Adapter phát hành và đối soát của đúng một nền tảng | Đọc/ghi PostgreSQL, import code của backend |
| `muse-worker` | Phiên trình duyệt Gemini Web và Muse, tạo media | Phát hành bài |
| `desktop` | Giao diện, tùy chọn hiển thị cục bộ | Giữ trạng thái nghiệp vụ; mọi lệnh đi qua API |
| `migrate` | Áp migration SQL rồi thoát | Chạy song song với backend cũ khi migration không tương thích |

Backend chỉ công bố cổng trên `127.0.0.1`. PostgreSQL chỉ nằm trong mạng Compose.

## Cấu trúc repo

| Đường dẫn | Vai trò |
|---|---|
| `packages/contracts` | Schema zod và kiểu dùng chung giữa backend, worker, desktop. Không phụ thuộc package nội bộ nào. |
| `packages/worker-kit` | Port `PublishAdapter`, vòng lặp worker, heartbeat. Worker mới chỉ cần viết adapter. |
| `apps/backend` | NestJS modular monolith. |
| `apps/workers/<platform>` | Entry point và adapter của từng nền tảng. |
| `apps/desktop` | Electron + React (ADR-0012). `src/main` gọi backend, `src/preload` công bố `window.channelCue`, `src/renderer` là giao diện. Hợp đồng IPC ở `src/shared/ipc.ts`. |
| `apps/muse-worker` | Chưa dựng. Tạo khi bắt đầu P04. |
| `db/migrations` | File SQL đánh số, chỉ thêm, không sửa file đã áp. |
| `ops/compose.yaml` | Service, volume, healthcheck. |

## Backend: modular monolith theo hexagonal

Mỗi module nghiệp vụ nằm trong `apps/backend/src/modules/<module>/` và chia ba lớp:

```
modules/jobs/
  domain/          thuần TypeScript: state machine, quy tắc, value object
  application/     use case: mở giao dịch, gọi domain, gọi port
  infrastructure/  controller NestJS, repository SQL, client Google
```

Module không có nghiệp vụ (ví dụ `health`) giữ một file `<module>.module.ts`.

Luật phụ thuộc (ESLint kiểm luật 1, 2, 4 trong `eslint.config.mjs`; luật 3 kiểm khi review):

1. `domain/` chỉ import `domain/` khác và `@channelcue/contracts`. Không import `@nestjs/*`, `pg`, `googleapis`.
2. `application/` import `domain/` và interface port của chính module. Không import `infrastructure/`.
3. Module này gọi module khác qua service được export trong `<module>.module.ts`, không import file nội bộ của module khác.
4. `packages/*` không import `apps/*`. Worker không import `apps/backend` và không import `pg`.

Module dự kiến theo plan:

| Module | Plan | Trách nhiệm |
|---|---|---|
| `health` | P07 | `/api/v1/health`, phiên bản, kiểm DB |
| `targets` | P01, P05 | Tài khoản, Page, Group, kênh, trạng thái phiên đăng nhập |
| `intake` | P01 | Quét Sheet, tạo bài desktop, kiểm Drive |
| `jobs` | P01 | Bài, revision, duyệt, state machine thao tác |
| `dispatch` | P01, P07 | API worker: claim, checkpoint, báo kết quả |
| `sheet-sync` | P01 | Ghi trạng thái ngược về Sheet theo cờ `sheet_sync_pending` |
| `media` | P03, P04 | Phiên bản media, FFmpeg, việc cho muse-worker |
| `analytics` | P06 | Số liệu, AI, affiliate |

Chỉ tạo module khi bắt đầu plan tương ứng.

## Desktop

```
renderer (React, sandbox)  --window.channelCue-->  preload  --ipcRenderer.invoke-->  main  --HTTP 127.0.0.1-->  backend
```

Thêm một lệnh cho renderer: khai báo kiểu và tên kênh trong `src/shared/ipc.ts`, bọc trong `src/preload/index.ts`, xử lý trong `src/main/` (parse phản hồi bằng schema từ `@channelcue/contracts`). Renderer không import `electron` hay `node:*` (ESLint chặn). Thêm màn hình: tạo file trong `src/renderer/src/pages/`, thêm route trong `main.tsx` và mục trong `app/nav.ts`. Class CSS lấy từ `styles/mock.css` (bản mô phỏng đã duyệt); phần mới thêm vào `app-extra.css`.

## Luồng một lần phát hành

```mermaid
sequenceDiagram
  participant S as Sheet / Desktop
  participant B as backend
  participant D as PostgreSQL
  participant W as worker-platform
  participant P as Nền tảng

  S->>B: Gửi xử lý / POST /jobs
  B->>D: job + revision (Chờ duyệt)
  S->>B: approve-and-publish(expectedRevision, mode)
  B->>D: 1 giao dịch: duyệt + operation ready + dispatch_at_utc
  W->>B: claim (platform)
  B->>D: UPDATE ... FOR UPDATE SKIP LOCKED → in_progress
  W->>B: checkpoint trước khi gọi ngoài
  W->>P: đăng
  W->>B: báo ID / lỗi / chưa rõ
  B->>D: confirmed | failed | needs_review, sheet_sync_pending = true
  B->>S: ghi trạng thái + link (thử lại độc lập)
```

## State machine của operation

Nguồn duy nhất: `apps/backend/src/modules/jobs/domain/operation-status.ts`.

```mermaid
stateDiagram-v2
  [*] --> ready
  ready --> in_progress: worker claim
  ready --> superseded: có revision mới
  in_progress --> confirmed: có ID + bằng chứng
  in_progress --> failed: lỗi xác định
  in_progress --> needs_review: mất phản hồi, chưa rõ
  in_progress --> ready: chắc chắn chưa gửi, hẹn thử lại
  needs_review --> confirmed
  needs_review --> failed
  needs_review --> ready: người vận hành xác nhận chưa gửi
  confirmed --> [*]
  failed --> [*]
  superseded --> [*]
```

Nhãn tiếng Việt trên Sheet và desktop được suy ra từ trạng thái này bằng `toDisplayStatus`, không lưu riêng.

## Mở rộng

**Thêm một nền tảng.** (ADR-0005)
1. Thêm giá trị vào `Platform` trong `packages/contracts`.
2. Tạo `apps/workers/<platform>` bằng cách chép một worker có sẵn, viết adapter implement `PublishAdapter`.
3. Thêm service vào `ops/compose.yaml` với token, giới hạn đồng thời và healthcheck riêng.
4. Thêm tab vào bảng ánh xạ Sheet ở module `intake`.
5. Chạy ca mất phản hồi, dừng riêng worker và đồng bộ đúng tab trước khi bật đích thật.

**Thêm một module backend.** Tạo ba thư mục `domain/ application/ infrastructure/`, một `<module>.module.ts`, và đăng ký trong `app.module.ts`. Viết test cho `domain/` trước.

**Thêm một bảng.** Tạo file `db/migrations/NNN_<mô_tả>.sql` mới. Migration chỉ thêm cột/bảng/index để bản backend cũ vẫn chạy được (ADR-0009).

## Câu hỏi mở

- **Trình duyệt cho Facebook/TikTok.** Đăng nhập tài khoản, lấy Page/Group và đăng dự phòng cần Chrome có cửa sổ với profile cục bộ (ADR-0010). Container Linux trong Compose không mở được cửa sổ đó trên Windows. Hướng đề xuất: tách phần trình duyệt sang một tiến trình native (gộp với `muse-worker` thành “browser host”) nhận việc qua cùng API; `worker-facebook` trong Compose giữ phần API (Meta Graph, n8n). Chốt bằng ADR mới khi bắt đầu P05.
