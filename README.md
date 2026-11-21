# channelCue

Tự động phát hành bài lên Facebook, YouTube, TikTok từ Google Sheets/Drive và desktop app, chạy trên một PC Windows.

- Kế hoạch: [docs/plans/AUTO_SOCIAL_PLAN.md](docs/plans/AUTO_SOCIAL_PLAN.md) · tiến độ: [docs/plans/STATUS.md](docs/plans/STATUS.md)
- Kiến trúc: [docs/architecture/README.md](docs/architecture/README.md) · quyết định: [docs/adr/README.md](docs/adr/README.md)
- Quy ước code: [docs/conventions.md](docs/conventions.md)

## Chạy lần đầu

Cần Node 24+, pnpm 12, Docker Desktop.

```bash
pnpm install
cp .env.example .env    # đổi mật khẩu và token
pnpm check              # build + lint + test
pnpm stack:up           # postgres → migrate → backend → 3 worker
curl http://127.0.0.1:3000/api/v1/health
pnpm desktop            # mở app desktop (cần backend đang chạy)
pnpm stack:down
```
