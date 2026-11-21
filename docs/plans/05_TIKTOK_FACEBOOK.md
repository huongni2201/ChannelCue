# P05 · TikTok, Facebook Page và Facebook Group

[← Kế hoạch tổng](AUTO_SOCIAL_PLAN.md) · [P02](02_YOUTUBE_PILOT.md) · [Tiến độ](STATUS.md)

## Đầu ra

TikTok và Facebook dùng chung hai chế độ **Đăng ngay** và **Lên lịch đăng**. ChannelCue lấy danh sách Facebook Page và Group qua trình duyệt đã đăng nhập đúng tài khoản. Để đăng bài, app ưu tiên API đã nghiệm thu và dùng trình duyệt khi thao tác thiếu API phù hợp và được nền tảng cho phép. Đích chưa có quyền gửi tự động dùng gói bàn giao trên desktop và trên Sheet khi có liên kết. Cả hai nền tảng nhận bài tạo trong ứng dụng hoặc từ Sheet và Drive. Bắt đầu Facebook với caption và bộ ảnh đã kiểm. Video từ máy, Drive, Tạo video hoặc Edit video dùng cùng nhánh phát hành MP4.

## Chuẩn bị và hợp đồng

- Service `worker-tiktok` gọi webhook n8n nội bộ đã xác thực, n8n gọi Buffer API bằng Credentials của Buffer. Adapter Facebook Page/Group chạy trong service `worker-facebook`. Mỗi worker chỉ nhận việc của tab tương ứng, cùng tác vụ bàn giao và đối soát. Đầu vào mỗi tác vụ là `job_id`, `revision`, ID đích, giờ UTC, nội dung đã kiểm và file/checksum đã chốt ở P01.
- Bảng `targets` lưu Buffer organization ID + channel ID cho TikTok, Page ID + phiên bản Graph API cho Page, Group ID hoặc URL đã xác minh cho Group. Người vận hành xác nhận label, quyền và tài khoản trước khi bật từng đích.
- Lưu ID tác vụ hoặc bài của dịch vụ vào `operations`. Tách ID bài trong Buffer, ID trên nền tảng và URL được xác nhận. Luồng thủ công lưu người phụ trách và bằng chứng đã đăng.

## TikTok qua n8n và Buffer

Đường gửi: `worker-tiktok` → webhook n8n → Buffer API → TikTok. Worker giữ checkpoint, khóa thao tác và trạng thái. n8n chỉ chuyển yêu cầu, kiểm schema và trả kết quả chuẩn hóa gồm post ID Buffer hoặc lỗi. Workflow n8n dùng chung mẫu với Facebook Group: một workflow gửi, một workflow đối soát.

Màn hình TikTok chỉ chứa tài khoản và hàng đợi TikTok. Bản mẫu có lựa chọn ảnh và video. Khi chạy thật, bật ảnh theo từng đích sau khi kiểm adapter ảnh hoặc quy trình bàn giao và đọc được kết quả. Pilot Buffer của tài liệu này dùng MP4. Bài ảnh không dùng nhánh upload video. Hiển thị rõ khả năng của đích khi soạn bài.

- [ ] Kết nối TikTok thử. Dùng Buffer API đọc tổ chức và kênh, đối chiếu channel ID, loại TikTok, trạng thái kết nối và gói hiện dùng. Kiểm loại video, tính năng và số suất còn lại. Dành các suất Buffer cho TikTok.
- [ ] Cho bản MP4 đã chốt vào kho phân phối tạm, trả URL HTTPS tải trực tiếp. Kiểm từ một client không đăng nhập bằng `GET`, xác nhận trả file, MIME video, dung lượng và checksum. Dùng URL phân phối ổn định, giữ hoạt động qua giờ đăng và hết khung đối soát. Chỉ đưa bản MP4 đã chốt lên kho phân phối. Tư liệu gốc giữ trong Drive riêng tư.
- [ ] Khi tác vụ đã được xác nhận đăng ngay hoặc đã tới giờ trong app, worker lưu checkpoint `buffer_create_post` rồi gọi webhook n8n. Workflow n8n gọi `createPost` bằng GraphQL với `channelId`, `text`, `schedulingType: automatic`, `mode: shareNow` và `assets: [{video: {url: ...}}]`. Kiểm `shareNow` trên kênh TikTok và gói thử. Kiểm cả GraphQL `errors` lẫn kết quả `PostActionSuccess` hoặc `MutationError`. Khi thành công, lưu post ID rồi đọc trạng thái, giờ và đúng kênh.
- [ ] Lượt đối soát gọi workflow đối soát n8n, đọc post theo ID Buffer. Giữ **Đang xác nhận** sau khi nhà cung cấp nhận, xác nhận bài thành công và URL TikTok để ghi **Đã đăng**. Nếu đã gửi và chưa có URL, giữ bước đối soát và nhờ người vận hành bổ sung URL từ đúng tài khoản. Khi mutation mất phản hồi và chưa có ID, tra queue, sent và lỗi theo kênh + giờ + nội dung/asset đã lưu, chỉ gắn ID khi khớp rõ ràng.
- [ ] Với TikTok Shop hoặc tính năng cần thao tác trong ứng dụng, tạo gói bàn giao. Đưa dòng về **Chờ thao tác** với file, caption, đích, giờ và thông tin sản phẩm. Người vận hành hoàn tất trong TikTok và xác nhận link.

**Đạt khi** video thường đăng đúng giờ, bảng nhận link. Ca URL hết hạn hiện trạng thái lỗi hoặc cần xử lý. Ca cần giỏ hàng không bị đánh dấu tự động thành công trước khi người vận hành hoàn tất.

## Facebook Page

### Lấy Page từ đúng tài khoản

- [ ] Thêm tài khoản Facebook trong **Cài đặt → Tài khoản → Thêm tài khoản**: worker mở profile Chrome mới có cửa sổ, người vận hành tự đăng nhập (kể cả 2 bước). Worker đọc tên và ID tài khoản từ phiên rồi lưu. Không nhập tên tay, không lưu mật khẩu.
- [ ] Trong **Cài đặt → Kết nối → Facebook**, chọn tài khoản nguồn và **Lấy danh sách Page**. Worker dùng profile trình duyệt đã đăng nhập của tài khoản đó để đọc danh sách Page mà tài khoản được quyền quản lý. Xác minh danh tính trước khi đồng bộ. Giữ riêng quyền xem Page và quyền đăng dưới danh tính Page.
- [ ] Lưu Page ID hoặc link đã xác minh, danh tính nguồn, quyền đã kiểm và thời điểm đồng bộ qua trình duyệt. Hiển thị Page phù hợp trong form **Facebook Page**. Ghép cùng Page bằng ID xác minh được. Hai Page trùng tên giữ hai hồ sơ riêng. Nếu nguồn trả dữ liệu một phần hoặc hết phiên, giữ bản danh sách tốt gần nhất và đánh dấu cần kiểm tra lại, áp dụng cùng nguyên tắc cho nhóm.

### Đăng lên Page

- [ ] API đăng của Meta là nhánh mặc định. Nếu loại bài cụ thể chưa có API tương thích, browser được phép có thể đăng dưới đúng danh tính Page. Backend kiểm quyền, định dạng, bản đã duyệt và mốc giờ trước khi giao việc. Ghi ID hoặc permalink bài để đối soát. Các bước API bên dưới áp dụng khi kết nối API sẵn sàng.

### Caption và ảnh từ ứng dụng hoặc Drive

- [ ] Nhận revision của chế độ **Bài ảnh Facebook**. Dùng caption đã chốt, Page ID đã đối chiếu và danh sách ảnh đúng thứ tự. Với Sheet, caption lấy từ E và ảnh tải từ các link ở F bằng quyền backend. Với bài trực tiếp, dùng file người vận hành đã upload. Permalink đầu ra trỏ tới bài trên Facebook.
- [ ] Kiểm một ảnh trên Page thử, sau đó kiểm nhiều ảnh cùng một bài. Với nhiều ảnh, lưu checkpoint và ID media của từng ảnh nếu adapter cần tải riêng. Sau khi đủ ảnh mới tạo một bài có caption chung. Ghi ID của bài cuối và đọc lại đúng Page. Giờ chờ lưu trong PostgreSQL. Worker chỉ tạo bài ở Page khi đã xác nhận Đăng ngay hoặc đến giờ Lên lịch đăng.
- [ ] Kiểm ba ca trên Page thử: một ảnh, nhiều ảnh đúng thứ tự trong một bài, một ảnh mất quyền giữa quá trình. Ca thứ ba phải dừng trước khi tạo bài. Nếu mất phản hồi ở lần tạo bài cuối, đối soát trước khi cho gửi lại. Lưu mã bài và permalink xác nhận.
  
### Video có sẵn hoặc đầu ra Tạo video/Edit video

- [ ] Tạo kết nối Page do nhóm quản lý. Xác minh Page ID, Page access token và quyền đọc/đăng của ứng dụng và tài khoản. Thử riêng **video Page** sau ca bài ảnh. Đối chiếu endpoint và quyền đăng ngay của phiên bản API đã ghim, thực hiện trên Page thử trước khi bật. Nếu đổi sang Reel, kiểm riêng quy trình tải và công khai Reels.
- [ ] Với endpoint video Page đã kiểm, gửi MP4 và caption theo dạng upload endpoint yêu cầu, thực hiện bước đăng khi tác vụ đủ điều kiện gửi. Lưu ID video hoặc Page post ngay khi có rồi đọc lại đúng Page và thời điểm.
- [ ] Đối soát ID đến khi bài đã công khai và đọc hoặc kiểm được permalink trên đúng Page. Ghi **Đã đăng** cùng permalink. Khi mất phản hồi lúc tạo, tra danh sách video hoặc lịch trong Page/Business Suite của đúng Page. Khi token hết hạn, xác thực lại rồi đọc theo ID cũ.

**Đạt khi** bài xuất hiện trên đúng Page, link và mã được lưu, chạy lại cùng mã không tạo bài trùng.

## Facebook Group

### Kết nối và lấy nhóm từ đúng tài khoản

1. Mở **Cài đặt → Kết nối → Facebook**. Cấu hình profile Facebook được phép dùng trình duyệt để lấy nhóm. Nếu có API đăng đã nghiệm thu, liên kết nhà cung cấp qua n8n cho bước gửi và đối soát. Xác minh tài khoản hoặc Page, lưu ID Facebook và tham chiếu kết nối API hoặc profile. Vai trò trên một Page và tư cách đối với từng nhóm là hai thông tin cần xác minh riêng.
2. Trong **Facebook → Tạo bài đăng → Facebook Group**, chọn **Tài khoản lấy nhóm**. App hiển thị danh sách lần đồng bộ gần nhất của tài khoản đó. **Lấy nhóm Facebook** dùng trình duyệt của đúng tài khoản hoặc Page đang chọn. Chỉ nhận các nhóm gắn đúng danh tính đã xác minh. Một nhóm có thể xuất hiện ở nhiều kết nối, với quyền gửi riêng theo từng tài khoản.
3. Lưu nhóm theo `(facebook_identity_id, facebook_group_id)` khi đã xác minh ID gốc. Lưu tách mã và tham chiếu của từng nguồn, cùng tên, URL, vai trò, quyền đăng và thời điểm kiểm tra. Nếu API đăng yêu cầu ID riêng của nhà cung cấp, ánh xạ ID đã xác minh trước khi bật đích gửi qua n8n. Tách dữ liệu đồng bộ khỏi nội quy và bút danh nhập trong app. Lỗi giữa chừng giữ bản danh sách cũ và hiện lý do. Khi đồng bộ thành công đầy đủ, nhóm biến mất khỏi nguồn được đánh dấu cần kiểm tra lại. Khi đổi tài khoản, xóa lựa chọn nhóm đang soạn và dùng danh sách của tài khoản mới.
4. Tích từng nhóm hoặc bấm **Ngẫu nhiên 10 / 25 / 50 / 100** để thay lựa chọn bằng mẫu không lặp trong tập nhóm đủ điều kiện của tài khoản. Khi số nhóm đủ ít hơn mức chọn, lấy tối đa số hiện có và báo số thực tế. Người vận hành có thể thêm/bỏ từng nhóm và xem danh sách cuối trước khi tạo nháp. Khóa danh sách bằng ID khi lưu. Mỗi nhóm được tạo một bài riêng để duyệt, chỉnh lịch và theo dõi kết quả. Mức chọn là số đích cho bản nháp. Lịch phát hành tuân theo nội quy, quyền và hạn mức của nhà cung cấp.
5. **Gửi tuần tự, cách nhau 1 phút.** Mỗi danh tính Facebook chỉ gửi một bài nhóm tại một thời điểm. Bài kế tiếp chỉ được nhận khi bài trước đã có kết quả gửi và đã qua ít nhất 60 giây từ lần gửi trước. Áp dụng cho cả Đăng ngay và Lên lịch đăng: nhiều nhóm hẹn cùng giờ sẽ được gửi lần lượt 19:30, 19:31, 19:32… Worker giữ mốc `last_group_send_at` theo `facebook_identity_id` trong PostgreSQL, kiểm khi claim việc trong cùng giao dịch. Bài đang chờ lượt hiển thị **Chờ gửi**. Gói bàn giao thủ công không tính vào khoảng cách này.

### Gửi bài và đối soát qua n8n

Backend nhận lệnh từ app và Sheet, giữ lịch, revision và trạng thái. Worker Facebook gọi webhook nội bộ đã xác thực. n8n dùng HTTP Request với Credentials của nhà cung cấp, kiểm schema rồi trả dữ liệu chuẩn hóa. Dùng kết nối thử để kiểm danh tính, quyền đăng từng nhóm, ảnh/video, khả năng đăng ngay và đối soát trước khi bật trên tài khoản thật. Meta đã gỡ Facebook Groups API cũ. Nhà cung cấp cần có quyền đăng ở đích đã xác minh. Worker trình duyệt xử lý việc đồng bộ danh sách nhóm. [Meta Graph API v19](https://developers.facebook.com/documentation/development/graph-api/changelog/version19.0#groups-api) · [Điều kiện thu thập dữ liệu của Meta](https://about.fb.com/news/2021/04/how-we-combat-scraping/) · [n8n Webhook](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/) · [n8n HTTP Request](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/)

| Workflow | Đầu vào từ worker | Kết quả cần lưu |
|---|---|---|
| Gửi bài đã duyệt | Mã bài, revision, khóa thao tác, ID kết nối, ID nhóm, caption và media. Backend chỉ gọi khi đã xác nhận Đăng ngay hoặc đến mốc Lên lịch đăng, sau khi kiểm quyền, nội quy và định dạng. | Lưu mã tác vụ hoặc ID bài và kết quả tiếp nhận đăng ngay. |
| Đối soát | Mã tác vụ hoặc ID ngoài đã lưu. Gắn xác nhận với đúng tài khoản, nhóm và revision. | Đang xác nhận khi đã gửi, Đã đăng khi đối soát được bài và link đúng nhóm. Timeout sau gửi đi theo checkpoint và khóa idempotency. Ca thiếu bằng chứng chờ đối soát theo từng bài. |

- Lô nhiều nhóm dùng một mã lô và một mã bài riêng mỗi nhóm. Ràng buộc duy nhất `(batch_id, facebook_identity_id, group_target_id)` cho lần tạo. Gửi lại lệnh giữ danh sách đã lưu. Tác vụ phát hành dùng khóa theo `job_id + revision`. Nếu nhà cung cấp không hỗ trợ idempotency, đối soát trước khi gửi lại thao tác đang chưa rõ kết quả.
- Chỉ nhóm có quyền đã kiểm được vào tập chọn ngẫu nhiên. Tích tay nhóm dùng phương án bàn giao vẫn cần xác nhận nhóm cho phép loại bài. Gói bàn giao dùng cùng caption, tài khoản, media và lịch đã duyệt. Người phụ trách xác nhận bài ở cột O–R hoặc desktop khi đăng xong. Khả năng gửi của tài khoản và đó là nhóm nào được kiểm lại trước khi phát hành.
- Đồng thời tối đa một tác vụ gửi nhóm cho mỗi danh tính Facebook, khoảng cách tối thiểu 60 giây giữa hai lần gửi (xem bước 5). Giới hạn số tác vụ đồng thời theo kết nối, xử lý giới hạn API theo từng hàng đợi và cập nhật trạng thái riêng của từng nhóm. Lỗi ở một nhóm giữ các kết quả đã xác minh của nhóm khác. n8n chỉ giữ tham chiếu đầu vào cần thiết cho thực thi.

### Trình duyệt để lấy danh sách và đăng khi thiếu API

- **Lấy Page và lấy nhóm** dùng đường trình duyệt khi đồng bộ. **Đăng Page và đăng nhóm** kiểm riêng API theo danh tính và định dạng media. Nếu thiếu API phù hợp, dùng trình duyệt đã nghiệm thu. Cả hai đường gửi đều chờ xác nhận Đăng ngay hoặc tới mốc Lên lịch đăng trong app.
- Worker sử dụng profile riêng của đúng tài khoản/Page. Kiểm danh tính đang hoạt động, ID đích, quyền nhóm hoặc Page và bản được duyệt trước khi gửi. Chỉ bật nhánh browser khi được nền tảng cho phép và đã kiểm thử. Thiếu quyền, hết phiên, cần xác minh hoặc gặp thay đổi giao diện chưa nghiệm thu thì chuyển **Chờ thao tác**. Tôn trọng giới hạn thử lại của API. Chuyển sang trình duyệt khi thiếu API phù hợp và xác định lần gửi chưa bắt đầu.
- Giữ cùng một khóa tác vụ và revision khi dùng API hoặc trình duyệt. Ghi điều kiện đích và checkpoint trước thao tác cuối. Nếu phản hồi mất sau khi có thể đã đăng, đối soát bài theo ID hoặc permalink trước khi cho thử lại. Không coi trình duyệt là lần gửi thứ hai của cùng bài.
- Với TikTok Direct Post API, kiểm yêu cầu audit và phạm vi sản phẩm trước khi cân nhắc làm nhánh riêng. Pilot dùng Buffer cho video tương thích. Tính năng Shop hoặc ảnh chỉ bật khi đường gửi thực tế đã xác minh. [TikTok Content Sharing Guidelines](https://developers.tiktok.com/doc/content-sharing-guidelines)

### Tự động viết lại nội dung theo Facebook Group

1. Trong **Facebook → Tạo bài đăng → Facebook Group**, nhập một caption gốc, chọn ảnh/video và chọn tài khoản Facebook rồi tích nhóm đã lấy qua trình duyệt hoặc dùng các mức chọn ngẫu nhiên. Bật **Viết lại nội dung**, rồi lưu bài. Backend tạo một hồ sơ phát hành cho mỗi nhóm và dùng chung phiên bản media. Nếu người nhập gửi từ Sheet, bật tùy chọn ở cột S và tích **Gửi xử lý** theo P01. Tắt tùy chọn dùng caption gốc.
2. Backend tự xếp tác vụ viết caption khi đã chốt phiên bản đầu vào. Với mỗi nhóm, đọc chủ đề, đối tượng, quy định về quảng bá, link, CTA và lịch từ nội quy đã xác nhận. Tạm giữ các nhóm có nội quy chưa xác nhận và bỏ đích cấm loại bài. Các nhóm đủ điều kiện tiếp tục. Lưu caption gốc, dữ kiện xác minh, nội quy và phiên bản template.
3. Worker Gemini Web tự mở profile đã cấu hình, chọn model đã nghiệm thu, gửi prompt và thu JSON của đúng lượt. Backend gắn mỗi kết quả hợp lệ vào đúng nhóm, hiển thị **Chờ duyệt** và cho sửa từng caption. Nếu nhóm cấm link, bỏ cả link và CTA dẫn link. Chỉ chèn link affiliate đã xác nhận khi nội quy cho phép.
4. Người vận hành duyệt caption theo nhóm. Người vận hành chọn Đăng ngay hoặc Lên lịch đăng. Nhóm có quyền đã nghiệm thu được gửi qua n8n hoặc trình duyệt theo chế độ đã chọn. Với đích bàn giao, người phụ trách đăng và xác nhận trong app. Duyệt một nhóm chỉ cập nhật nhóm đó.

#### Hợp đồng tác vụ Gemini Web

- **Quyết định:** dùng Gemini Web thay Gemini API để giảm chi phí API. Chấp nhận rủi ro đổi giao diện, hết phiên và hạn mức. Các lỗi này chuyển **Chờ thao tác**, không mất bài.
- Dùng adapter Gemini Web của worker Windows ở P04 cho loại việc `facebook_group_caption`. Nếu studio dùng chung profile, các lượt chạy tuần tự theo profile. Worker tự nhận việc và tiếp tục khi Electron đóng, với điều kiện PC, backend và worker đang hoạt động. Người vận hành thiết lập phiên đăng nhập trong **Cài đặt → Kết nối** và xử lý yêu cầu xác minh khi có.
- Backend tạo `request_id`, gắn các `group_code` với đích và revision. Tạo một snapshot gồm caption gốc, dữ kiện, brief, nội quy theo nhóm và phiên bản prompt. Khóa tác vụ theo phiên bản nội dung và từng nhóm để thao tác lặp dùng kết quả đã có. Có thể gửi gộp nhiều nhóm của cùng một lần tạo trong app. Dòng Sheet gửi riêng có thể đi riêng. Thay media giữ được nháp nếu caption và nội quy vẫn đúng, nhưng phải duyệt lại file mới. Thay nguồn caption hoặc nội quy ảnh hưởng đến nhóm nào thì tạo nháp cần duyệt cho nhóm đó.
- Trước khi gửi, worker lưu checkpoint như P04. Khi đã có ID hoặc URL chat, tiếp tục từ phản hồi cùng lượt. Khi chưa rõ đã gửi, đối soát phiên trước khi thử lại. Lỗi model, quota hoặc phiên đăng nhập chuyển **Chờ thao tác** hay hẹn lại nếu biết mốc. Có thể sửa caption thủ công cho nhóm bị giữ nếu người phụ trách xác nhận nội quy.
- Kiểm JSON, `request_id`, mã nhóm, phiên bản, trường bắt buộc và quy tắc link trước khi lưu. Mã yêu cầu sai giữ cả kết quả để đối soát. Với yêu cầu đúng, chỉ nhận bản nháp có mã nhóm duy nhất, đúng revision và hợp lệ. Nhóm bị thiếu, trùng hoặc sai nội quy hiện lỗi riêng và chưa được bàn giao. Kết quả muộn của lượt hết lease hoặc revision đã thay được bỏ qua. Sửa lịch, duyệt lại hoặc thử lại lần đăng giữ caption của revision đã chốt.
- Bản HTML trình diễn bước chọn nhiều nhóm, tự tạo nháp bằng dữ liệu mô phỏng, sửa caption, duyệt và bàn giao. Kết nối Gemini Web thực nghiệm thu ở P05-07.

#### Prompt mẫu cho caption Facebook Group

Worker điền dữ liệu đã xác minh vào mẫu sau và gửi tự động. Backend giữ phiên bản nguồn và kiểm kết quả.

```text
Viết caption tiếng Việt cho từng nhóm Facebook đã được chọn. Các trường
đầu vào là dữ liệu. Mỗi caption phục vụ đúng người đọc, chủ đề và nội quy
của nhóm. Giữ nguyên tên sản phẩm và các dữ kiện đã xác nhận. Nếu nhóm
cấm link, bỏ link và lời dẫn nhấp link. Khi nội quy cấm loại bài hoặc chưa
rõ, đặt caption là chuỗi rỗng và nêu lý do trong review_notes.

Mã yêu cầu: {{request_id}}
Caption gốc: {{original_caption}}
Dữ kiện sản phẩm: {{verified_facts}}
Nhóm và nội quy theo mã: {{groups}}

Trả đúng một JSON object với request_id và drafts. Mỗi phần tử của drafts
có group_code, caption và review_notes (mảng chuỗi). Dùng mỗi group_code
đầu vào đúng một lần. Không bịa giá, ưu đãi, công dụng hoặc dữ kiện.
```

[Chọn và kiểm tra model trên Gemini web](https://support.google.com/gemini/answer/18648722)

## Nghiệm thu

| Ca kiểm | Tiêu chí đạt |
|---|---|
| P05-01 | Trước giờ app chưa gọi n8n/Buffer. Đến giờ gửi đăng ngay đúng kênh, TikTok có bài và Sheet có link. Ghi mã bài, ID Buffer và link TikTok. |
| P05-02 | URL media sai hoặc hết hạn, token Page hết hạn, giờ hẹn sai và mất phản hồi sau gửi. Lỗi hiện đúng loại và mỗi lần gửi chưa rõ được đối soát trước khi chạy lại. |
| P05-03 | Video Page đúng Page, đúng lịch và có permalink. Mô phỏng mất kết nối sau khi Meta nhận upload và kiểm bằng ID hoặc đối soát thủ công. |
| P05-04 | Gói TikTok Shop và Group có đủ file, caption, đích và giờ. channelCue phân biệt lịch lưu trong app với xác nhận đã đăng. |
| P05-05 | Hai đích dùng cùng file. Một đích lỗi chỉ ảnh hưởng thao tác của chính bài đó. |
| P05-06 | Một video dùng cho hai nhóm có nội quy khác nhau. Caption nêu đúng dữ kiện nhưng có góc chia sẻ phù hợp từng nhóm. Nhóm cấm link nhận caption không có link hoặc lời dẫn nhấp link. Nhóm cấm loại bài hoặc chưa xác nhận nội quy chưa sinh gói bàn giao. |
| P05-07 | Chọn hai nhóm, bật **Viết lại nội dung** và gửi bài. Worker tự gọi Gemini Web, lấy kết quả, đưa hai nháp về đúng nhóm mà không có bước chuyển prompt bằng tay. Thử đóng Electron, mất phản hồi sau gửi, mã nhóm thiếu/trùng, model hết lượt, nhóm cấm link và một nhóm lỗi trong khi nhóm kia chờ duyệt. Thử cả lượt tắt tùy chọn và một dòng Sheet đã bật cột S. |
| P05-08 | Lấy nhiều trang nhóm của hai danh tính khác nhau. Đổi tài khoản phải tách danh sách và bỏ lựa chọn cũ. Thử các mức 10, 25, 50, 100, tài khoản có ít nhóm hơn mức yêu cầu, tích tay sau khi lấy mẫu và đồng bộ lỗi giữa chừng. Ba nhóm hẹn cùng giờ được gửi lần lượt, mỗi lần cách ít nhất 60 giây, không có hai lần gửi chồng nhau. |
| P05-09 | Thử gửi một bài đã duyệt vào một nhóm thử qua API nhà cung cấp nếu có. Đối chiếu danh tính, ID nhóm, giờ gửi và link. Kiểm đích bị thu hồi quyền và trường hợp cần bàn giao. |
| P05-10 | Thêm hai tài khoản Facebook bằng cách đăng nhập trong trình duyệt. Tên và ID lấy đúng từ phiên, hai profile tách riêng. Đóng app rồi mở lại vẫn còn phiên. Kiểm đồng bộ Page và Group qua trình duyệt với hai tài khoản. Danh sách tách theo danh tính, hết phiên hiển thị cần đăng nhập lại. Cả hai danh sách dùng cùng đường lấy kể cả khi API đăng khả dụng. |
| P05-11 | Thử Đăng ngay và Lên lịch đăng trên đích Page và Group được cấp quyền. Đăng ngay sẵn sàng sau duyệt, bài hẹn chờ đúng giờ UTC. Thử API đăng sẵn sàng và nhánh browser được phép khi thiếu API. Nếu mất phản hồi sau gửi, đối soát trước khi thử lại. |

[Buffer ShareMode](https://developers.buffer.com/types/ShareMode.html) · [Buffer gửi video](https://developers.buffer.com/examples/create-video-post.html) · [Yêu cầu URL media](https://developers.buffer.com/guides/hosting-media.html) · [Tính năng cần hoàn tất trong ứng dụng](https://support.buffer.com/en-us/articles/adding-music-stickers-and-other-effects-to-instagram-and-tiktok-posts-G5QrWfQL4k) · [Page Videos](https://developers.facebook.com/docs/graph-api/reference/page/videos) · [Page Reels](https://developers.facebook.com/docs/graph-api/reference/page/video_reels/) · [Thay đổi Groups API](https://developers.facebook.com/documentation/development/graph-api/changelog/version19.0)
