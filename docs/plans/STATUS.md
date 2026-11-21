# Trạng thái và bàn giao channelCue

**Cập nhật** 21/11/2026 (GMT+7)  
**Mốc hiện tại** Đã đối chiếu HTML và cập nhật kế hoạch cho Electron, NestJS, PostgreSQL trong Docker Compose và các worker độc lập. Có bản HTML mô phỏng và bảng mẫu. Phần triển khai bắt đầu tại P01.1.  
**Danh mục tài liệu** [Hướng dẫn triển khai](AUTO_SOCIAL_PLAN.md)

## Thiết kế ba nền tảng

Kế hoạch triển khai gồm một workbook ba tab Facebook, YouTube, TikTok, ba worker phát hành chạy độc lập trong Compose và một worker tạo video dùng chung. Đã chuẩn bị mẫu XLSX ba tab. Google Drive yêu cầu xác thực lại khi kiểm bảng trực tuyến, nên việc chuyển bảng đang dùng và ghi nhận ba ID tab thật còn chờ. Ba worker vẫn ở bước thiết kế.

## Phạm vi bản HTML hiện tại

| Hạng mục | Có trong HTML | Cần triển khai hoặc xác minh |
|---|---|---|
| Phát hành | Ba tab Facebook, TikTok, YouTube có hàng riêng. Có form tạo bài và mô phỏng nhập Sheet, cùng xem trước ảnh/MP4. | Cổng intake P01, backend, duyệt và worker thực. Kiểm khả năng media theo đích. |
| Lấy Page, Group và chọn chế độ đăng | Chi tiết bài có **Đăng ngay** và **Lên lịch đăng**, hiện phiên bản. Bài nhóm Facebook gửi tuần tự, cách 1 phút theo tài khoản. Nhãn trạng thái theo P01. | Nghiệm thu profile thật và thử hai chế độ theo P05. |
| Viết lại caption Facebook Group | Chọn nhiều nhóm, bật viết lại và gửi bài. Bản HTML tự tạo bản nháp riêng bằng logic mô phỏng và cho duyệt từng nhóm. | Tích hợp worker Gemini Web thật, kiểm checkpoint, validation và các ca P05-07. |
| Tạo video | Một ảnh mẫu hoặc hai ảnh riêng, video tham chiếu, các mốc 5/10/15/30/60, ảnh 4 × 4, danh sách 16 khung, audio và MP4 mẫu 15 giây. | Worker Gemini Web và Muse thật, hợp đồng beats và prompt ở P04, phục hồi từ checkpoint và xác minh từng cấu hình render. |
| Edit video | Đọc file để xem trước, chọn đoạn và cấu hình rồi hiển thị lệnh FFmpeg; mô phỏng kết quả. | Xuất MP4 và kiểm output, mix audio, lưu và duyệt revision theo P03. |
| Cài đặt | Tài khoản và đích mặc định, kết nối mô phỏng, tùy chọn sáng/tối/hệ thống, mật độ bảng và giá trị mặc định. | Xác thực, lưu credential và trạng thái worker trên backend. Kiểm ứng dụng desktop với dữ liệu bền vững. |

## Công việc có thể giao ngay

| Thứ tự | Sản phẩm bàn giao | Kịch bản trình diễn |
|---|---|---|
| 1 | Compose, migration, ba service worker, ánh xạ ba tab và Electron kết nối backend | Đóng desktop và khởi động lại backend vẫn còn đích thử. |
| 2 | Nhận bài từ Sheet hoặc form desktop, kiểm bộ ảnh hoặc MP4, đưa ảnh tham chiếu và brief vào hàng P04 | Một dòng đúng nhận một mã. Một dòng sai trả hướng sửa cho người nhập. |
| 3 | Lệnh duyệt, hàng việc và adapter giả lập | Dừng riêng worker TikTok, Facebook và YouTube vẫn nhận việc. Hai cửa sổ duyệt cùng lúc, một lần gửi. Bản sửa cũ bị từ chối. |
| 4a | Bài ảnh Facebook Page từ caption và link Drive | Kiểm một ảnh rồi nhiều ảnh cùng một bài, đúng thứ tự và permalink. Kiểm Group qua n8n hoặc luồng bàn giao theo khả năng của đích. |
| 4b | Kết nối YouTube thật và đối soát khi mất phản hồi | Ghi mã bài, giờ Việt Nam, ID và link công khai về Sheet. Có thể thử quyền tải riêng tư ngay khi bắt đầu việc 2. |
| 4c | Nối sản xuất video AI/Muse với hàng đăng video | Tắt Electron, gửi brief và nguồn hợp lệ từ Sheet. Worker chạy Gemini Web viết JSON, tạo storyboard 4 × 4 rồi gửi Muse, lưu MP4, caption riêng và link Drive. Người vận hành chỉ cần duyệt ở bước phát hành. Thử lại bước đăng vẫn dùng MP4 cũ. |
| 5 | Diễn tập lỗi và cập nhật backend độc lập | Một lượt trên tài khoản thử, một link, khôi phục được việc và đồng bộ lại Sheet. |

Các việc trong bảng đang ở bước thiết kế. Đánh dấu hoàn thành từng việc khi có bằng chứng theo [P01](01_SHEETS_DRIVE_N8N.md) cùng tài liệu theo nhánh [P02](02_YOUTUBE_PILOT.md), [P04](04_MUSE_BROWSER.md) và [P05](05_TIKTOK_FACEBOOK.md).

## Tiến độ theo plan

| Plan | Trạng thái | Đã làm / đã xác minh | Còn lại |
|---|---|---|---|
| [P01 · Sheets, Drive, desktop](01_SHEETS_DRIVE_N8N.md) | **Đã chuẩn bị một phần** | Bản trước đã tạo Google Sheet native, tab **Bài đăng**, tab **Cách dùng**, danh sách kênh, ô gửi và duyệt, cột kết quả. Đã đối chiếu 14 tiêu đề, checkbox dòng mẫu và múi giờ `Asia/Saigon`. | Khởi tạo backend Compose và desktop tối thiểu, kết nối OAuth Sheets và Drive, rồi thử một dòng thật và các lệnh desktop theo P01.1–P01.4. |
| [P02 · YouTube](02_YOUTUBE_PILOT.md) | **Chưa bắt đầu** | Đã chốt dùng YouTube Data API và một MP4 sẵn làm ca đầu. | Kết nối kênh thử, hẹn một bài, kiểm link và chống trùng. |
| [P03 · FFmpeg](03_FFMPEG_MEDIA.md) | **Chưa bắt đầu** | Đã chốt phạm vi dựng lại từ tư liệu có quyền sử dụng và duyệt file theo phiên bản. | Chọn mẫu dựng, thử xuất MP4, lưu Drive và duyệt trong desktop app. |
| [P04 · Muse](04_MUSE_BROWSER.md) | **Đã khảo sát** | Người dùng xác nhận Muse của Meta tại `muse.ai`. Đã đọc luồng Fraylo và bằng chứng tải/khôi phục clip. Tab thử từng hiển thị trang đăng nhập Muse. | Kiểm hai profile sau đăng nhập và nghiệm thu P04-00 từ Sheet qua Gemini web rồi Muse đến MP4 trên Drive. Luồng tự động xuyên suốt chưa được kiểm trên tài khoản thật. |
| [P05 · TikTok và Facebook](05_TIKTOK_FACEBOOK.md) | **Chưa bắt đầu** | Đã chốt TikTok đi qua n8n → Buffer API, nhóm Facebook gửi tuần tự cách 1 phút và trình duyệt lấy danh sách Page/Group. Khi đăng, Meta Graph cho Page, API nhà cung cấp qua n8n cho Group và trình duyệt dự phòng khi thiếu API phù hợp. | Kết nối các đích thử, kiểm media URL của Buffer, trạng thái đăng và luồng cần giỏ hàng TikTok Shop. |
| [P06 · Thống kê, AI, affiliate](06_ANALYTICS_AI_AFFILIATE.md) | **Chưa bắt đầu** | Đã xác định chỉ số và phạm vi AI ưu tiên. | Kiểm quyền đọc theo kênh, thiết lập báo cáo, gợi ý nội dung và phản hồi có duyệt. |
| [P07 · Vận hành](07_VAN_HANH_NGHIEM_THU.md) | **Chưa bắt đầu** | Đã lập danh sách nghiệm thu cho 2–5 tài khoản. | Kiểm tra gián đoạn, khôi phục, hạn mức và chạy thử với người nhập và người duyệt. |

## Nhật ký các phiên

### 21/11/2026 · Khung dự án, kiến trúc và ADR

- **Đã làm** Monorepo pnpm (`packages/contracts`, `packages/worker-kit`, `apps/backend`, `apps/workers/{facebook,youtube,tiktok}`), `ops/compose.yaml`, `Dockerfile`, migration `db/migrations/001_initial.sql` (bốn bảng P01). Tài liệu: [kiến trúc](../architecture/README.md), [11 ADR](../adr/README.md), [quy ước code](../conventions.md), `AGENTS.md`, `CLAUDE.md`. Khởi tạo git, chưa commit.
- **Kiểm chứng** `pnpm check` qua (build, lint, 9 test state machine). ESLint chặn `@nestjs/*` trong `domain/` và `pg` trong worker. `pnpm stack:up`: migration áp xong, `/api/v1/health` trả `ok`, ba worker healthy; dừng riêng `worker-tiktok` thì hai worker kia vẫn healthy. **Đã chạy thật** trên Docker cục bộ, chưa có kết nối nền tảng.
- **Còn lại** Desktop Electron, `muse-worker`, API worker (claim/checkpoint/báo kết quả), xác thực token worker. Câu hỏi mở về nơi chạy trình duyệt cho Facebook/TikTok ghi ở mục cuối tài liệu kiến trúc. Schema `001_initial.sql` là bản đầu, rà lại khi làm P01.1.
- **Phiên sau bắt đầu tại** P01.1: OAuth Sheets/Drive, rồi API worker.

### 21/11/2026 · Khung desktop từ bản HTML

- **Đã làm** `apps/desktop` (Electron + React + electron-vite, [ADR-0012](../adr/0012-desktop-electron-react.md)). CSS và icon lấy nguyên từ `channelCue.html`. Có sidebar ba nhóm, breadcrumb, trang chờ cho Tổng quan, Hàng đợi, Lịch đăng, Tạo video, Edit video, ba nền tảng. **Cài đặt** có đủ bốn tab; Kết nối hiện phiên bản và tình trạng backend thật, Giao diện đổi sáng/tối/hệ thống và mật độ bảng.
- **Chưa làm** Mọi nghiệp vụ trong bản HTML: hero, thẻ số liệu, bảng hàng đợi, form tạo bài, Chi tiết bài, lịch, Tạo video, Edit video, Tài khoản, Mặc định. Các màn này cần API backend của P01.3–P01.4.
- **Kiểm chứng** Build, lint, 13 test qua. Chạy app Electron thật với backend Docker: sidebar hiện đúng tình trạng, tắt backend thì báo “Không kết nối được backend” kèm lệnh khởi động, bật lại thì tự phục hồi; chế độ tối giữ qua lần tải lại. **Đã chạy thật** trên máy này; chưa đóng gói bản cài đặt, chưa thử màn hình hẹp.

### 21/11/2026 · Review plan và đồng bộ HTML

- **Quyết định** Facebook Group giữ chọn ngẫu nhiên 10/25/50/100 nhưng mỗi tài khoản gửi từng bài, cách nhau ít nhất 1 phút. Giữ Gemini Web để giảm chi phí API. Muse là của Meta tại `muse.ai`. TikTok đăng qua n8n → Buffer.
- **Thay đổi** Plan tổng, P01 (cột O–T trong bảng hợp đồng, Chờ gửi gồm bài chờ lượt), P05 (đường n8n → Buffer, giãn cách nhóm, ghi chú Gemini Web), P06 (bỏ bước dán tay). HTML: nút Đăng ngay / Lên lịch đăng, hiện phiên bản, nhãn trạng thái theo P01, nhãn Tạo video / Edit video, hàng đợi ưu tiên bài cần người xử lý, sửa tràn mobile, giãn cách 1 phút cho nhóm.
- **Kiểm chứng** Chạy HTML trong trình duyệt: Đăng ngay chuyển bài sang Đang xác nhận. Ba nhóm cùng tài khoản gửi ở 0 s, 61 s, 122 s. Bộ lọc trạng thái không trùng nhãn. Mới thử mô phỏng.
- **Bổ sung** Thêm tài khoản bằng cách mở trình duyệt để người vận hành tự đăng nhập. Tên và ID lấy từ phiên, không nhập tay, không lưu mật khẩu. Facebook và TikTok dùng profile Chrome riêng, YouTube dùng OAuth. Có nút **Đăng nhập lại**. Đã cập nhật plan tổng, P05 và HTML (Cài đặt → Tài khoản, mô phỏng).
- **Còn lại** Tên file `01_SHEETS_DRIVE_N8N.md` giữ nguyên để không gãy link. Mã bài mẫu trong HTML vẫn dạng `CC-1042`.

### 20/11/2026 · Đồng bộ Facebook và hai chế độ đăng

- Danh sách Facebook Page và Group đồng bộ qua trình duyệt của đúng danh tính. API Facebook vẫn là đường gửi bài khi khả dụng.
- Người duyệt chọn Đăng ngay hoặc Lên lịch đăng cho bài từ ứng dụng và bài nhập Sheet. Ngày giờ hẹn lưu ở channelCue theo GMT+7 và chuẩn hóa UTC.
- Phiên này cập nhật tài liệu. Bản HTML hiện là mô phỏng của phiên trước.

### 20/11/2026 · Thiết kế trước về trình duyệt dự phòng

- Xét khả năng API riêng cho lấy Page, lấy nhóm, đăng Page và đăng nhóm. Đường trình duyệt dùng đúng profile, khi được phép và đã kiểm chứng. Đăng theo giờ trong app.
- HTML mô phỏng đổi tuyến và hiển thị cách gửi. Cần nghiệm thu trên kết nối thật theo P05-10.

### 20/11/2026 · Hẹn giờ trong channelCue

- Giờ hẹn nằm ở channelCue. Worker đến hạn mới gửi yêu cầu đăng ngay qua API hoặc trình duyệt theo khả năng và quyền từng thao tác.
- HTML mô phỏng chờ đúng giờ và tách thời điểm gửi khỏi thời điểm xác nhận bài xuất hiện. Các tích hợp tài khoản thật vẫn theo các ca nghiệm thu P02 và P05.

### 20/11/2026 · Thiết kế trước về lấy nhóm và phát hành qua n8n

- Chọn tài khoản hoặc Page, lấy nhóm từ API đối tác qua n8n rồi chọn thủ công hoặc lấy mẫu 10/25/50/100. Mỗi đích giữ đúng tài khoản, nhóm và revision.
- Bản HTML dùng nhóm mẫu. Kế hoạch P05 bổ sung workflow lấy nhóm, gửi và đối soát. Tích hợp thật cần URL n8n, nhà cung cấp và kết nối Facebook đã cấp quyền.

### 20/11/2026 · Viết lại nội dung Facebook Group tự động

- Chọn các nhóm và bật **Viết lại nội dung** khi tạo bài. Khi lưu bài hoặc gửi dòng Sheet có tùy chọn, tác vụ Gemini Web chạy tự động. Backend gắn kết quả vào đúng nhóm để duyệt và bàn giao.
- Bản HTML mô phỏng tạo caption tự động, chờ duyệt, sửa và bàn giao theo từng nhóm. Tích hợp tài khoản Gemini Web thật chờ triển khai và nghiệm thu theo P05-07.

### 20/11/2026 · Chốt luồng Tạo video và bộ prompt

- Cập nhật P01–P05, P07 và kế hoạch tổng theo hai cửa vào bài đăng, tab theo nền tảng, Tạo video, Edit video và Cài đặt.
- P04 là nơi tra hợp đồng AI và bộ prompt ghép ảnh, kịch bản, storyboard và dựng Muse. Lần gửi Muse dùng một ảnh lưới và một prompt. Caption lưu riêng. Các khung cùng chuyển động được gom thành beat. Bổ sung ví dụ 6 giây và ví dụ storyboard 15 giây.
- Bước kế tiếp là thử API tiếp nhận và duyệt với hai nguồn, sau đó kiểm P04-01 bằng fixture và nghiệm thu hai profile đã đăng nhập. Việc xác minh trong lần cập nhật này dựa trên mã HTML và đối chiếu tài liệu.

### 19/11/2026 · Tách vòng chạy và cập nhật backend

- **Thiết kế hiện tại** NestJS và PostgreSQL trong Docker Compose trên PC Windows. Electron và worker Muse có vòng phát hành riêng. Sheets và Drive phục vụ cộng tác viên. n8n là tùy chọn cho tích hợp phụ.
- **Đã làm** Cập nhật kế hoạch tổng và P01–P07 để backend sở hữu lịch, trạng thái và OAuth. Thêm ca thoát hẳn desktop, thay image backend và kiểm dữ liệu sau khôi phục.
- **Mốc kế tiếp** Khởi tạo Compose, kiểm API từ desktop rồi thử một dòng Google Sheets tới lịch YouTube. Các bước triển khai và đăng thử vẫn đang chờ.

### 19/11/2026 · Chuyển sang desktop Windows

- **Thiết kế ở mốc này** Một ứng dụng Electron + React + TypeScript dùng SQLite trên PC Windows. Cộng tác viên dùng Google Sheets và Drive để gửi bài. Người vận hành duyệt, lên lịch và theo dõi trong desktop app.
- **Đã làm** Cập nhật kế hoạch tổng và P01–P07. Gemini 4 Argon tạo caption trên Gemini web, kết quả nhập về desktop app để phân đúng nhóm. Giữ lịch sử thiết kế trước ở các mục bên dưới.
- **Mốc kế tiếp** Tạo app desktop thử, cấp quyền Sheets/Drive, nhận một dòng từ cộng tác viên rồi xác nhận MP4 trước khi thử lịch YouTube. Việc kiểm thử tích hợp desktop và kết nối nền tảng thật vẫn đang chờ triển khai.

### 19/11/2026 · Chi tiết hóa hướng dẫn triển khai

- **Đã làm** Cập nhật tài liệu tổng và P01–P07 theo thứ tự thực thi, với cấu hình đề xuất, hợp đồng dữ liệu, checkpoint, hướng xử lý lỗi và mã ca nghiệm thu. Giữ tên và đường dẫn hiện có để các liên kết và lịch sử bàn giao tiếp tục sử dụng được.
- **Thiết kế pilot** Dùng một n8n regular và PostgreSQL local, workflow tách theo giai đoạn, lịch nhận 2 phút và worker Muse chạy tuần tự. Hai cột O–P dự kiến gắn dấu duyệt với phiên bản xem trước. Video Page là định dạng thử đầu tiên của nhánh Facebook, TikTok/Group cần thao tác dùng tab **Bàn giao** dự kiến. Các quyết định này sẽ được đối chiếu với máy và tài khoản thử khi triển khai.
- **Kiểm chứng** Đọc metadata và dải `A1:N2` tại tab **Bài đăng**, đối chiếu với P01. Kiểm tra liên kết nội bộ của cả chín file. Chạy lệnh FFmpeg trong P03 bằng hai clip tổng hợp, một clip có audio và một clip không có audio. Cả hai xuất H.264 1080 × 1920 ở 30 fps và decode đến hết. Nghiệm thu n8n, Muse và các nền tảng trong Auto Social đang chờ các lượt thử ở từng giai đoạn.
- **Phiên sau bắt đầu tại** [P01.1](01_SHEETS_DRIVE_N8N.md#p011--môi-trường-và-quyền). Dựng môi trường thử, chọn hai thư mục Drive và xác minh đọc/ghi với một MP4. Khi P01-01 đến P01-04 đạt, dùng bài thử để chạy P02.

### 18/11/2026 · Phiên tách plan và lập bàn giao

- **Đã làm** Chuyển [plan tổng](AUTO_SOCIAL_PLAN.md) thành trang điều hướng và tách P01–P07, mỗi phần có phạm vi, thứ tự triển khai và điều kiện nghiệm thu. Tạo STATUS để theo dõi tiến độ theo plan và bàn giao theo phiên.
- **Thay đổi so với phiên trước** Điều kiện, thao tác, trạng thái và bằng chứng nghiệm thu được đặt cạnh từng phần triển khai. Mốc ba tuần và các quyết định về kênh vẫn được ghi ở plan tổng.
- **Kiểm chứng** Đối chiếu đủ 9 file Markdown và kiểm tra liên kết nội bộ. Các ca tích hợp với tài khoản thật tiếp tục ở các plan tương ứng.
- **Phiên sau** Mở P01, chọn thư mục Drive thử, kiểm quyền đọc/ghi và cấu hình n8n tiếp nhận một dòng. Sau đó dùng P02 chạy một MP4 sẵn.

### 18/11/2026 · Phiên trước, tạo plan trong dự án

- **Đã làm** Tạo `docs/plans/AUTO_SOCIAL_PLAN.md` trong `D:\workspace\Auto_Social` theo yêu cầu lập kế hoạch trước khi code. Plan tổng chốt luồng Sheet → Drive → n8n → xử lý/duyệt → đăng → trả kết quả.
- **Kiểm chứng** Đã kiểm tra file được lưu đúng đường dẫn và nội dung khớp bản soạn. Phạm vi thay đổi là một tài liệu kế hoạch.
- **Điểm bàn giao khi kết thúc phiên** Kế hoạch còn gộp trong một file. Các kết nối và lượt chạy thật vẫn chờ triển khai.

### 18/11/2026 · Các bước chuẩn bị trước khi lập plan trong dự án

- **Đã làm** Chọn Google Sheets làm nơi làm việc của người nhập, tạo và xác minh [bảng nhập liệu](https://docs.google.com/spreadsheets/d/1HVWGpGF3EMKRwg2YkNzfU1nTlsvmls71mz3n_oVwvz4). Người dùng chọn Muse của Meta và đưa Fraylo làm tham khảo cho luồng trình duyệt.
- **Đã khảo sát** Fraylo lưu URL chat để tiếp tục lấy kết quả sau gián đoạn. Hồ sơ Fraylo ghi nhận video Muse thật và lần khôi phục từ chat đã có. Bản thử riêng từng đóng gói ngoài dự án, đã qua thử mô phỏng cục bộ, chưa chạy với Muse thật hoặc n8n và nằm ngoài baseline triển khai của Auto Social.
- **Quyết định** Dùng tích hợp Buffer cho video TikTok được hỗ trợ. Với Muse, triển khai và nghiệm thu riêng bước trình duyệt. Google Sheets là nơi vận hành chung.

## Mẫu cập nhật cuối phiên

Thêm mục mới lên đầu **Nhật ký các phiên** và cập nhật bảng tiến độ tại cùng thời điểm. Dùng ngày giờ theo GMT+7 và dẫn tới file, mã bài hoặc bằng chứng ngắn có thể tra lại. Phân biệt **đã chuẩn bị**, **đã thử mô phỏng** và **đã chạy thật**.

- **Ngày giờ, mã plan và mục tiêu phiên** —
- **Đã làm** — việc đã hoàn tất và kết quả người dùng có thể thấy.
- **Thay đổi** — file, cấu hình hoặc quyết định thay đổi so với phiên trước.
- **Kiểm chứng** — ca thử, môi trường, kết quả và bằng chứng.
- **Còn lại hoặc đang chờ** — bước chưa chạy, lỗi và điều kiện để tiếp tục.
- **Phiên sau bắt đầu tại** — mã plan, việc kế tiếp cụ thể và tài liệu cần đọc.
