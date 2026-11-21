# P04 · Tạo video tự động với Gemini Web và Muse

[← Kế hoạch tổng](AUTO_SOCIAL_PLAN.md) · [P01 · Nhận bài](01_SHEETS_DRIVE_N8N.md) · [P03 · Edit video](03_FFMPEG_MEDIA.md) · [Tiến độ](STATUS.md)

## Đầu ra

Một lần bấm **Tạo video** trong desktop, hoặc một dòng **Tạo video** được gửi từ Sheet, khởi động cả luồng. Worker tự gửi và lấy kết quả trên Gemini Web và Muse qua hai profile Chrome đã đăng nhập. Desktop hiển thị tiến độ, ảnh tham chiếu, 16 mô tả, storyboard 4 × 4, prompt Muse, caption và MP4 để xem, tải, chuyển sang **Edit video** hoặc tạo bài chờ duyệt. Dòng Sheet có đích sẵn thì backend lưu MP4 lên Drive và ghi bản xem trước về đúng dòng. Video từ studio chỉ vào hàng đăng sau khi người vận hành chọn đích và lưu bài.

### Nguồn và cấu hình

| Chế độ | Đầu vào | Cách có ảnh tham chiếu |
|---|---|---|
| Ảnh mẫu đã mặc sản phẩm | Đúng một ảnh JPEG/PNG hoặc ảnh khác đã chuẩn hóa. Ảnh mới thay ảnh cũ ở cùng trường. Giữ bố cục mở đầu khi căn về tỷ lệ đã chọn. | Dùng trực tiếp ảnh đã kiểm. |
| Ảnh sản phẩm + ảnh người mẫu | Đúng một ảnh sản phẩm và một ảnh người mẫu, theo thứ tự đó. | Gemini Web ghép thành đúng một ảnh người mẫu mặc sản phẩm theo Prompt 1. |
| Video tham chiếu | Một MP4 có quyền sử dụng, đã qua kiểm ở P03. | Trích một khung rõ mặt, dáng và sản phẩm bằng FFmpeg, lưu mốc nguồn. Nếu cần sửa khung, chọn lại mốc hoặc thay tệp. Dùng MP4 có sẵn để đăng đi theo P01. |

- Thời lượng mục tiêu **5, 10, 15, 30 hoặc 60 giây**. Mặc định ban đầu **15 giây, 9:16**. Các tỷ lệ trong giao diện gồm 9:16, 16:9 và 1:1. Desktop lấy cấu hình mặc định ở **Cài đặt** rồi cho sửa theo lượt. Sheet dùng mặc định dành cho intake đã lưu ở backend. Ghi thời lượng mục tiêu và thực tế riêng. Trước khi gửi Muse, xác minh cấu hình theo profile đã nghiệm thu. Nếu Muse chưa hỗ trợ tổ hợp mục tiêu, báo rõ trước khi gửi để người vận hành đổi cấu hình hoặc chọn luồng dựng riêng. Giữ MP4 đã tải để xem nếu thời lượng hoặc khung hình lệch và đưa sang Edit video xử lý trước khi gửi duyệt.
- Âm thanh tùy chọn gồm một tệp chung và tệp gắn với ô storyboard. Mốc của ô mặc định chia đều từ đầu beat theo thứ tự các ô thuộc beat, tính theo giây. Hiện mốc trước khi xuất và lưu theo revision. Tệp có vai trò **tham chiếu**, **lời thoại** hoặc **nhạc nền**. Gói Muse chuẩn gồm một ảnh lưới và một prompt. Hồ sơ audio tham chiếu chỉ được gửi thêm khi profile Muse đã nghiệm thu đúng vai trò đó. Track lời thoại/nhạc dùng bước FFmpeg sau khi tải video nếu adapter chưa có khả năng đính kèm tương ứng. Với âm thanh tham chiếu chưa hỗ trợ, báo rõ trước khi chạy. Không tự thay đổi tốc độ phát. Quy tắc mix, giới hạn và xem trước ở P03.

## Luồng từ ảnh tới MP4

| Bước | Hành động | Checkpoint cần lưu |
|---|---|---|
| 1. Chuẩn bị ảnh | Xác thực đúng số lượng, loại tệp, thứ tự, quyền đọc và checksum. Dùng ảnh trực tiếp, ghép hai ảnh bằng Prompt 1 hoặc trích khung từ MP4. | File ảnh chuẩn, SHA-256, nguồn và mốc video nếu có. |
| 2. Soạn kịch bản | Gửi ảnh chuẩn và brief vào Gemini Web theo Prompt 2. Đọc đúng phản hồi của lượt gửi. Kiểm JSON có 16 mốc hình, nhóm chuyển động, prompt tiếng Anh và caption tiếng Việt. | Gói JSON đã kiểm, phiên bản prompt, ID/URL trả lời và checksum ảnh tham chiếu. |
| 3. Tạo storyboard | Gửi lại **cùng ảnh chuẩn** và phần kịch bản đã kiểm sang Gemini Web theo Prompt 3. Lấy một ảnh chứa 16 ô, đọc từ trái sang phải rồi từ trên xuống. | Một ảnh 4 × 4 đã tải, SHA-256 và liên kết đúng gói JSON. |
| 4. Tạo video | Mở Muse bằng profile riêng. Đính kèm **nguyên ảnh lưới** của bước 3, xác minh preview rồi gửi đúng `videoPrompt` của bước 2. | Ý định trước gửi, URL/ID lượt tạo, trạng thái và mốc kiểm lại. |
| 5. Nhận và bàn giao | Theo dõi đúng lượt tạo, tải MP4, kiểm bằng P03 và lưu media. Với Sheet, ghi Drive preview và nội dung đích. Với desktop, hiện **Tải MP4**, **Mở Edit video**, **Tạo bài để duyệt** sau khi output đạt. | MP4, số đo media, SHA-256, ID Drive nếu có và trạng thái chờ duyệt hoặc cần sửa. |

### Tài khoản, chạy lại và phục hồi

- Worker Node.js + Playwright chạy độc lập trên Windows tại `apps/muse-worker/`. Thiết lập kết nối từ **Cài đặt → Kết nối**. Chủ máy đăng nhập bằng trình duyệt cho từng profile Gemini Web và Muse, rồi kiểm danh tính. Cookie ở profile cục bộ. Backend lưu tham chiếu profile, khả năng đã nghiệm thu, model được chọn trên web và trạng thái xác thực. Tài khoản hiển thị model nào thì dùng cấu hình đã xác nhận của model đó. Khi model biến mất hoặc hết lượt, hiện trạng thái **Chờ thao tác** hoặc hẹn lại theo thời điểm dịch vụ công bố.
- Định danh lượt theo `content_id + media_revision`. Worker nhận lease qua API xác thực, được gia hạn khi đang chạy. Từng bước gửi Gemini/Muse có khóa thao tác riêng. Trước khi bấm gửi, ghi `submit_pending` bền vững. Lưu URL/ID chat đúng dịch vụ và dấu vết phản hồi ngay khi xác định được. Nếu đã có URL/ID, mở lại đúng lượt và tiếp tục tải hoặc lấy kết quả. Nếu đã ghi ý định mà chưa có URL/ID, đối soát trên đúng profile trước khi chạy lại. Phiên hết hạn hoặc cần xác minh chuyển sang **Chờ thao tác** để chủ máy xử lý bằng giao diện dịch vụ.
- Khi tải file, kiểm kiểu, kích thước, checksum và revision, lưu tệp tạm rồi công bố kết quả hoàn tất. Kiểm storyboard có cấu trúc 4 × 4 và tương ứng với thứ tự kịch bản dựa trên khả năng kiểm đã nghiệm thu. Nếu công cụ không xác minh được bố cục hoặc ảnh sai số ô, giữ tại bước storyboard để kiểm hoặc tạo lại một ảnh duy nhất trước khi gửi Muse. Khi MP4 đã hợp lệ mà upload Drive lỗi, thử lại upload từ cùng tệp. Nếu phản hồi upload mất, đối soát metadata theo P03. Kết quả từ lease cũ hoặc revision đã thay được bỏ qua.
- Thay ảnh, brief, mốc trích, storyboard hoặc prompt tạo revision media mới theo thao tác người dùng. Sửa caption của bài hay thử lại việc đăng dùng lại MP4 hiện có. Cùng một phiên bản media có thể dùng cho nhiều đích. Mỗi đích giữ caption, lịch, duyệt và kết quả riêng.

## Hợp đồng phản hồi Gemini

| Trường | Dữ liệu và cách kiểm |
|---|---|
| `schemaVersion`, `targetSeconds`, `aspectRatio` | Phiên bản 1, thời lượng và tỷ lệ khớp yêu cầu đã lưu. |
| `scenes` | Đúng 16 phần tử, `number` tăng từ 1 đến 16, mỗi phần tử có `title` và `description` mô tả một **khung tĩnh theo trình tự thời gian**, kèm tư thế, cỡ cảnh và chi tiết sản phẩm cần thấy. |
| `beats` | Mỗi phần tử có `startSec`, `endSec`, `frameStart`, `frameEnd`, `framing`, `startPose`, `action`, `camera`, `endPose`. Các khoảng thời gian liền nhau từ 0 đến thời lượng mục tiêu và có độ dài dương. Các dải ô liền nhau, phủ đủ 1–16 đúng một lần. Một beat mô tả một chuyển động chính từ tư thế đầu đến điểm kết, với máy cố định hoặc tối đa một chuyển động máy. Số beat theo diễn tiến, tùy thời lượng. |
| `videoPrompt` | Văn bản tiếng Anh. Dòng đầu ghi thời lượng và tỷ lệ. Sau phần nhất quán chung, có một đoạn cho mỗi beat, cùng thời gian và dải ô như `beats`. |
| `caption` | Nội dung TikTok bằng tiếng Việt với hook, nội dung, CTA nhẹ và hashtag liên quan nếu phù hợp. Lưu riêng cho bước đăng, không đưa vào Prompt 3 hoặc body gửi Muse. YouTube dùng title/description đã được người vận hành chốt theo P02. |

Backend kiểm kiểu dữ liệu, số ô, khoảng thời gian, dải ô và trường bắt buộc trước khi tạo storyboard. So khớp tiêu đề thông số và các dòng đầu đoạn beat của `videoPrompt` với hợp đồng ở Prompt 2. Câu trả lời dở, JSON sai hoặc dải trùng giữ ở bước kịch bản với lý do. Lưu cả thông số đầu vào, kết quả chuẩn hóa và phiên bản template để tái hiện lượt tạo.

## Prompt 1 · Ghép sản phẩm vào ảnh người mẫu

Gửi trên Gemini Web với hai ảnh được đính kèm theo thứ tự.

```text
Tạo đúng một ảnh JPEG/PNG chân thực. Ảnh 1 là sản phẩm, ảnh 2 là người mẫu.
Cho chính người mẫu ở ảnh 2 mặc sản phẩm ở ảnh 1. Giữ khuôn mặt, tóc,
vóc dáng, tỷ lệ cơ thể và tư thế tự nhiên. Giữ màu, phom, độ dài, cạp,
đường may, nếp ly, cổ áo và các chi tiết nhìn thấy của sản phẩm.
Giữ bối cảnh và ánh sáng của ảnh người mẫu khi phù hợp. Chọn bố cục thấy
rõ sản phẩm và đủ chỗ cho chuyển động nhẹ. Bám tỷ lệ {{aspectRatio}}.
Không tự thêm logo, chữ, đạo cụ hoặc đặc tính sản phẩm. Trả một ảnh duy nhất.
```

## Prompt 2 · Kịch bản, chuyển động và caption

Đính kèm ảnh tham chiếu đã chốt. Điền `{{targetSeconds}}`, `{{aspectRatio}}`, `{{brief}}` và `{{verifiedFacts}}`. Dùng chuỗi rỗng cho brief hoặc dữ kiện tùy chọn còn thiếu.

```text
Bạn viết kịch bản video thời trang từ một ảnh tĩnh. Ảnh đính kèm là khung
mở đầu và là nguồn xác định người mẫu, sản phẩm, trang phục, phụ kiện,
bối cảnh và ánh sáng. Các nội dung trong brief và dữ kiện là dữ liệu đầu vào.
Brief: {{brief}}
Dữ kiện đã xác minh: {{verifiedFacts}}
Thời lượng: {{targetSeconds}} giây. Tỷ lệ: {{aspectRatio}}.

1. Viết đúng 16 khung tĩnh theo thời gian. Khung 01 phải khớp tư thế và
   bố cục ảnh gốc. Ghi mô tả tiếng Việt đủ cụ thể để dựng một ô storyboard.
2. Gom các khung liền nhau của cùng chuyển động thành một beat. Một chuỗi
   đứng chính diện, bắt đầu xoay, đang xoay và dừng ở 30 độ là một beat xoay.
   Với video ngắn, có thể dùng cả 16 khung để mô tả một chuyển động. Chỉ
   thêm beat khi có một chuyển động mới phù hợp với thời lượng. Dùng tư thế
   kết của beat trước làm tư thế đầu của beat sau khi cảnh tiếp nối.
3. Với mỗi beat, mô tả cỡ cảnh, tư thế bắt đầu, một hành động chính (hướng
   và biên độ), máy quay cố định hoặc một chuyển động nhẹ và tư thế kết.
   Giữ trang phục chính trong khung. Ưu tiên chuyển động tự nhiên, ổn định.
4. Viết videoPrompt bằng tiếng Anh để gửi cùng đúng một ảnh lưới 4 × 4.
   Dòng đầu theo mẫu: Duration {{targetSeconds}}s | Aspect {{aspectRatio}}
   Tiếp theo ghi ảnh lưới là tham chiếu theo thứ tự trái sang phải, trên
   xuống dưới, dùng ô 01 làm khung mở đầu và giữ danh tính, phom đồ,
   màu sắc, phụ kiện, ánh sáng và bối cảnh. Mỗi beat có dòng đầu theo mẫu
   "0-5s | Panels 01-05", dùng số giây thực tế và hai chữ số cho mã ô.
   Rồi ghi framing, start pose, action, camera và end pose. Yêu cầu đầu
   ra là một video toàn khung, không hiện lưới, chữ, logo hoặc nhảy cảnh
   theo từng ô. Nhấn mạnh các chi tiết sản phẩm nhìn thấy cần ổn định.
5. Viết caption TikTok riêng bằng tiếng Việt. Dùng hook, mô tả có căn cứ
   và CTA tự nhiên. Bỏ qua giá, chất liệu, công dụng, thương hiệu, ưu đãi
   hay các thông tin chưa được xác nhận. Không đưa caption vào videoPrompt.

Trả đúng một JSON object với schemaVersion, targetSeconds, aspectRatio,
scenes, beats, videoPrompt và caption. Không dùng Markdown hay lời dẫn.
scenes là mảng {number, title, description}, đúng số từ 1 đến 16.
beats là mảng {startSec, endSec, frameStart, frameEnd, framing, startPose,
action, camera, endPose}. Dùng số cho mốc giây và số ô. Các khoảng thời
gian nối liền từ 0 đến thời lượng mục tiêu và có độ dài dương. Các dải
ô nối liền phủ 1 đến 16 đúng một lần. Dùng schemaVersion bằng 1.
```

## Prompt 3 · Ảnh storyboard 4 × 4

Đính kèm lại ảnh đầu vào của Prompt 2. Điền `{{scenes}}` bằng 16 mục đã kiểm và `{{beats}}` bằng các dải ô đã chốt.

```text
Tạo đúng một ảnh storyboard 4 cột × 4 hàng từ ảnh tham chiếu đính kèm.
Mỗi ô là một khung tĩnh, cùng kích thước với các ô còn lại. Đọc từ trái
sang phải, rồi từ trên xuống. Ô trên cùng bên trái là khung 01, ô cuối
hàng cuối là khung 16. Ô 01 bám tư thế và bố cục của ảnh tham chiếu.
Dùng đúng người mẫu, trang phục, chi tiết sản phẩm, phụ kiện, bối cảnh
và ánh sáng đã chốt. Dùng cỡ cảnh trong từng mục. Các ô thuộc cùng beat
thể hiện các mốc của một chuyển động, với diễn tiến tư thế liên tục.
Giữ đường phân ô mảnh và đều. Không chèn số thứ tự, chữ, logo, watermark,
ảnh ngoài lưới hay đường viền trang trí. Trả đúng một ảnh, không thêm mô tả.

Các nhóm chuyển động: {{beats}}
16 khung theo thứ tự: {{scenes}}
```

## Prompt 4 · Ví dụ gửi Muse từ storyboard

Ví dụ 15 giây, ba chuyển động có dải lần lượt 01–05, 06–11 và 12–16. Thời gian và dải ô của lượt thật lấy từ `beats`. Đính kèm toàn bộ ảnh storyboard.

```text
Duration 15s | Aspect 9:16
Use panel 01 as the opening frame of one full-screen video. Read the
attached 4-by-4 storyboard left to right, top to bottom. Intermediate
panels show progress within each motion. Keep the same model, hair,
body proportions, black shirt, charcoal pleated skirt, shoes, studio
and soft lighting. Preserve the waistband shape and pleat spacing.
Keep the outfit in frame. No visible grid, captions, logos or new objects.

0-5s | Panels 01-05
Full-body shot. Start front-facing with relaxed arms. Turn slowly about
30 degrees to her left. Keep the camera fixed at eye level. End in the
angled pose, with the waistband and front pleats visible.

5-10s | Panels 06-11
Full-body shot. Start from the angled pose. Take one slow step along
the direction she faces. Keep the camera fixed. End with both feet
settled and the pleats naturally at rest.

10-15s | Panels 12-16
Full-body shot. Start with feet settled in the angled pose. Turn gently
back to face the camera. Keep the camera fixed. End facing forward,
arms relaxed and the complete outfit visible.
```

### Ví dụ một ảnh, một cảnh 6 giây

Dùng khi soạn prompt cho một công cụ nhận một ảnh và cảnh 6 giây. Preset của studio channelCue dùng các mốc đã nêu ở đầu P04.

```text
Use the reference image as the opening frame. Preserve the model's face,
hairstyle, body proportions, outfit, and studio background.

Vertical 9:16, 6 seconds, one continuous full-body shot.
Starting from the front-facing pose in the reference, the model slowly
turns about 30 degrees to her left. Her arms stay relaxed and the skirt
pleats move gently with the turn.

Keep the camera fixed at eye level and the entire outfit visible.
End with the model settled in the angled pose, with the waistband and
front pleats clearly visible. Preserve the skirt's charcoal color,
waistband shape, pleat spacing, and soft lighting throughout the shot.
```

## Triển khai và nghiệm thu

| Ca | Kết quả cần kiểm |
|---|---|
| P04-00 · Luồng thật | Đăng nhập trước trên hai profile. Đóng Electron, gửi một dòng Sheet có ảnh hợp lệ. Worker tự nhận ảnh, JSON, một storyboard và một MP4. Ghi Drive preview về đúng dòng rồi **Chờ duyệt**. Thử thêm lượt studio dùng hai ảnh để kiểm bước ghép và lượt trích khung MP4. |
| P04-01 · Hợp đồng prompt | Đúng 16 khung nhưng có ít beat hơn số khung ở ca mẫu. Mốc và dải phủ đủ, caption tách riêng, Muse nhận đúng lưới và prompt. Fixture thiếu khung, trùng dải, lệch thời gian hoặc storyboard sai số ô phải dừng trước khi gửi Muse. |
| P04-02 · Phục hồi | Ngắt trước khi bấm, sau khi bấm chưa có URL, sau khi có URL và khi tải xong nhưng Drive lỗi. Kiểm theo từng chat và từng revision. Tải lại hoặc sửa caption không tạo lượt Muse mới. |
| P04-03 · Kết nối và đầu ra | Kiểm model, hết phiên, hết lượt, phản hồi chỉ có văn bản, video trang trí, duration/aspect chưa hỗ trợ, probe MP4 lỗi và hai trường hợp audio được hỗ trợ/chuyển FFmpeg. Thử 5/10/15/30/60 ở mức cấu hình và ghi lại cấu hình thực sự chạy được theo profile. |
| P04-04 · Duyệt | MP4 xem được, chuyển đúng asset sang Edit video hoặc tới bài nháp đúng nền tảng. Ca có audio cần kiểm khớp video và giữ tốc độ gốc. Caption đổi độc lập, bản dựng lại tạo revision mới. |

Thứ tự thực hiện là adapter giả lập và kiểm hợp đồng, kiểm riêng Gemini Web và Muse bằng tài khoản thật, rồi chạy P04-00 và P04-02 ở cả hai cửa vào trước khi bật tự động. Ghi bằng chứng và lỗi theo [STATUS.md](STATUS.md). HTML hiện mô phỏng thao tác web với clip mẫu, xem trước và chuyển dữ liệu giữa các tab.
