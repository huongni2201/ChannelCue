# channelCue — Kế hoạch sản phẩm và triển khai

**Ngày lập** 18/11/2026 · **Điều chỉnh kế hoạch** 20/11/2026  
**Quy mô** Một PC Windows vận hành 2–5 tài khoản social. Backend chạy và cập nhật độc lập bằng Docker Compose. Người vận hành có thể tạo bài trực tiếp. Cộng tác viên gửi bài qua Google Sheets và Drive.  
**Bảng vận hành** [Lịch nội dung social](https://docs.google.com/spreadsheets/d/1HVWGpGF3EMKRwg2YkNzfU1nTlsvmls71mz3n_oVwvz4)  
**Bàn giao giữa các phiên** [STATUS.md](STATUS.md)

## Ba luồng phát hành độc lập

Một Google Spreadsheet có đúng ba tab nghiệp vụ. Cộng tác viên vào tab của nền tảng rồi chọn loại đích và chế độ đầu vào. Mỗi dòng tương ứng một lần phát hành lên một tài khoản, Page hoặc Group.

| Tab | Worker và hàng đợi riêng | Đường đi của bài |
|---|---|---|
| Facebook | `worker-facebook` · `facebook` | Bài ảnh hoặc MP4 từ ứng dụng, Drive, Tạo video hoặc Edit video. Trình duyệt đồng bộ danh sách Page và Group từ đúng tài khoản. Khi đăng, ưu tiên API phù hợp đã nghiệm thu, sau đó dùng trình duyệt được phép hoặc bàn giao theo khả năng của đích. |
| YouTube | `worker-youtube` · `youtube` | MP4 có sẵn hoặc MP4 từ Muse/FFmpeg → duyệt → đăng ngay hoặc lên lịch trong app → tải lên khi tác vụ đủ điều kiện → kiểm công khai và ghi link về YouTube. |
| TikTok | `worker-tiktok` · `tiktok` | Bài ảnh xuất hiện trên đích đã nghiệm thu hoặc có luồng bàn giao đã bật. MP4 có sẵn hoặc MP4 từ Muse/FFmpeg → duyệt → n8n gọi Buffer cho video thường, bàn giao gắn sản phẩm cho TikTok Shop → xác nhận link trên TikTok. |

**Triển khai trên một PC.** Ba worker là ba service Compose có tiến trình, phiên bản image, cấu hình tài khoản, giới hạn đồng thời và healthcheck riêng. Dùng cùng repo TypeScript và các thư viện chung. Backend ghi phiên bản bài, duyệt, điều phối hàng đợi PostgreSQL và đồng bộ Google Sheet. Worker nhận việc và báo kết quả qua API nội bộ được xác thực theo nền tảng. Có thể dừng hoặc thay riêng một worker trong khi hai worker khác tiếp tục nhận việc. PC, backend và cơ sở dữ liệu vẫn là các phụ thuộc dùng chung.

**Dùng lại video.** Worker Gemini/Muse trên Windows chỉ nhận việc tạo media. Khi tạo nhiều lịch từ cùng một nội dung, liên kết các dòng với cùng mã nội dung và phiên bản media, khóa duy nhất lượt tạo trên cặp này. MP4 hoàn tất đánh thức các lịch còn chờ. Hai brief độc lập giống chữ vẫn là hai yêu cầu riêng. Caption, đích, lịch, retry và kết quả phát hành được quản lý theo từng mã bài.

**Mở thêm nền tảng.** Khai báo tab bằng ID, loại đích và chế độ hỗ trợ, thêm service worker cùng adapter theo hợp đồng nhận việc, báo checkpoint và đối soát. Chạy ca kiểm mất phản hồi, đồng bộ đúng tab và dừng riêng worker trước khi bật đích mới.

### Hai cách tạo bài

| Cách | Quy trình |
|---|---|
| **Tạo bài trong ứng dụng** | Vào Facebook, TikTok hoặc YouTube → **Tạo bài** → chọn đích trong nền tảng hiện tại → nhập caption, chọn ảnh hoặc video được hỗ trợ và giờ → lưu vào **Chờ duyệt** sau khi kiểm media. Có thể dùng MP4 vừa nhận từ studio hoặc từ Edit video. |
| **Nhận từ Sheets và Drive** | Cộng tác viên mở tab Facebook, TikTok hoặc YouTube tương ứng trong bảng → điền nội dung và link Drive → **Gửi xử lý**. Backend chuẩn bị bản xem trước và ghi mã, trạng thái, lỗi và link về đúng dòng. |

Mỗi tab nền tảng chỉ thấy hàng đợi, đích và dữ liệu nhập của nền tảng đó. **Hàng đợi** tổng hợp có bộ lọc nền tảng. Hai cửa vào dùng chung logic kiểm dữ liệu, duyệt, xếp việc, đối soát và lưu kết quả. Bài tạo trực tiếp lưu trong backend và hiện ở desktop. Ghi sang Sheet khi người vận hành chủ động chọn chia sẻ. P01 quy định cách xử lý từng nguồn.

### Chế độ đầu vào trên Sheet

Cộng tác viên chọn tab nền tảng, loại đích và tài khoản hoặc nhóm, giờ Việt Nam và chế độ, sau đó tích **Gửi xử lý**. Cột E chứa nội dung hoặc ý tưởng, cột F chứa link tư liệu trên Google Drive. Backend ở máy nhà tiếp nhận và báo kết quả trên chính dòng đó. Người vận hành duyệt nội dung phát hành trên desktop theo quy trình chung.

| Chế độ trên Sheet | Cộng tác viên cung cấp | Backend và người vận hành làm gì |
|---|---|---|
| **Bài ảnh Facebook** | Caption hoàn chỉnh trong E. Mỗi ảnh một link file Drive trong F, theo thứ tự hiển thị. | Backend tải ảnh, kiểm đủ bộ, chuẩn bị bản xem trước gồm caption và ảnh theo thứ tự. Sau khi duyệt, backend gửi một bài lên Page đã kiểm quyền hoặc tạo gói bàn giao cho Group. |
| **Tạo video** | Brief ở E. F có một ảnh mẫu đã mặc sản phẩm, hai ảnh theo thứ tự sản phẩm → người mẫu, hoặc một MP4 tham chiếu đã bật. | Chốt một ảnh chuẩn → Gemini Web viết 16 khung, các beat, prompt tiếng Anh và caption riêng → Gemini Web tạo một ảnh 4 × 4 → Muse nhận ảnh lưới và prompt → backend tải MP4 và đưa vào **Chờ duyệt** theo P04. |
| **Bài ảnh TikTok** | Caption và link các ảnh theo thứ tự. | Mở khi đích có adapter ảnh đã nghiệm thu hoặc đã bật gói bàn giao ảnh. Kiểm loại bài trước khi nhận. |
| **Đăng nguyên bản** | Caption hoàn chỉnh ở E và một link MP4 đã có ở F. | Backend tải và kiểm video, cho xem trước với caption đã nhập, rồi phát hành đến đích đã chọn sau khi duyệt. Dùng trực tiếp MP4 và caption của cộng tác viên. |

**Mốc đầu có hai ca độc lập:** một bài ảnh trên Facebook Page và một video có sẵn trên YouTube. Hai ca dùng chung tiếp nhận, duyệt, lịch và trả link nhưng kiểm riêng adapter và quyền. Sau khi nhánh video có sẵn chạy được, nối đầu ra của Muse vào cùng bước phát hành. **Dựng lại** bằng FFmpeg vẫn là tuỳ chọn khi người dùng yêu cầu biên tập video.

### Tạo video và Edit video

- **Tạo video** nhận một ảnh mẫu đã mặc sản phẩm, cặp ảnh sản phẩm và mẫu, hoặc video để trích khung tham chiếu. Sau một lần bấm, worker tự chạy từ ảnh chuẩn đến MP4. Người vận hành theo dõi từng bước. Hai lượt Gemini Web cho script và storyboard được lưu riêng. Với hai ảnh, có thêm lượt ghép trước đó.
- Mỗi video có **16 khung tĩnh**. Các khung liền nhau của một hành động được gom thành cùng một beat. Từng beat ghi thời gian, cỡ cảnh, tư thế đầu, hành động, máy quay và tư thế kết. MP4 được tạo từ **một ảnh storyboard 4 × 4 và một prompt tiếng Anh**. Caption tiếng Việt có trường riêng. Xem bộ prompt và hợp đồng dữ liệu tại [P04](04_MUSE_BROWSER.md).
- Chọn **5, 10, 15, 30 hoặc 60 giây**. Mặc định **15 giây, 9:16**. Cấu hình có thể chọn và cấu hình Muse đã nghiệm thu được theo dõi riêng. Đầu ra được kiểm thời lượng và khung hình trước khi duyệt. Có thể chọn âm thanh toàn video hoặc theo khung. Điều kiện đính kèm trên Muse và dựng audio ở P04/P03.
- **Edit video** nhận file từ máy, Drive hoặc trực tiếp từ Tạo video. Chọn khoảng cắt, khung xuất, fps, giữ hoặc thay tiếng và xuất MP4 bằng FFmpeg. Có thể lưu bản mới hoặc chuyển sang tạo bài. Giữ liên kết với nguồn và yêu cầu duyệt bản mới khi media đã đổi.

### Backlog cho bản đầu

Làm theo thứ tự dưới đây. Mỗi hạng mục tạo ra một kết quả có thể trình diễn, kể cả khi kết nối nền tảng thật đang chờ quyền.

| Thứ tự | Phần cần làm | Điều kiện hoàn thành |
|---|---|---|
| 1. Khởi tạo | Chạy backend và PostgreSQL bằng Compose, chạy migration, tạo một đích thử. Electron có màn hình Cài đặt, gọi được API và hiện đúng phiên bản backend. | Tắt desktop, khởi động lại backend rồi mở desktop. Đích thử còn nguyên. |
| 2. Nhận bài | Nối Sheets và Drive, nhập một dòng và tạo một bài trong ứng dụng theo P01. Giữ bộ ảnh theo đúng thứ tự hoặc bản MP4 đã kiểm checksum để người vận hành xem đúng file sẽ phát hành. | Bấm đồng bộ hai lần vẫn có một mã bài. Một dòng thiếu quyền Drive hiển thị việc cộng tác viên cần sửa. |
| 3. Duyệt và xếp việc | Làm Hàng đợi, Chi tiết bài và lệnh duyệt trong P01. Dùng adapter giả lập để thử thành công, lỗi và mất phản hồi. | Hai cửa sổ mở cùng bài. Bấm duyệt hai lần chỉ sinh một việc gửi. Mở phiên bản cũ và duyệt sau khi sửa bài phải thấy yêu cầu tải lại. |
| 4a. Gửi ảnh Facebook | Thử một bài ảnh trên Page có quyền theo P05, sau đó thử nhiều ảnh trong một bài. | Đọc lại đúng Page, caption, thứ tự ảnh và permalink của một bài. Nếu nhiều ảnh chưa đạt, chỉ bật cấu hình một ảnh đã kiểm. |
| 4b. Gửi video YouTube | Thử quyền tải riêng tư và đọc lại ID từ sớm, song song với bước 2–3. Sau đó nối adapter thật với hàng việc, kiểm worker chỉ bắt đầu tải khi đến giờ và xác nhận video công khai theo P02. | Một MP4 được phép thử, một ID, một lịch đúng giờ Việt Nam và một link công khai về đúng dòng. Lưu bằng chứng riêng cho lượt thử riêng tư và lượt công khai. |
| 5. Chạy lại sau sự cố | Ngắt backend sau lúc nền tảng nhận bài, gây lỗi ghi Sheet, đóng Electron và thử cập nhật backend với việc còn chờ theo P07. | Khôi phục được việc theo ID hoặc phiên tải. Ghi lại kết quả về Sheet mà số bài thực tế của mỗi lần gửi vẫn là một. Hoàn thành một lượt với người nhập và người duyệt. |

### Người vận hành thấy gì

| Màn hình | Thông tin để quyết định | Thao tác chính |
|---|---|---|
| Cài đặt → Tài khoản | Danh sách tài khoản, đích theo nền tảng và loại, tên hiển thị, trạng thái, lần đăng nhập gần nhất, tài khoản mặc định | **Thêm tài khoản** mở trình duyệt để người vận hành tự đăng nhập. Tên và ID lấy từ phiên đã đăng nhập, không nhập tay. **Đăng nhập lại** khi hết phiên. Sửa, bật/tắt, chọn mặc định. Page và Group lấy từ tài khoản đã đăng nhập. |
| Cài đặt → Kết nối | Sheet/Drive, API, worker, Gemini Web và Muse, danh tính đã kiểm và lần kiểm gần nhất | Đăng nhập hoặc xác thực lại, kiểm đúng kết nối, đồng bộ ngay, tạm dừng/tiếp tục worker. |
| Cài đặt → Giao diện | Sáng, tối, theo hệ thống và mật độ bảng | Chọn và lưu trên thiết bị. |
| Cài đặt → Mặc định | Giờ đề xuất khi tạo bài, tỷ lệ và thời lượng mặc định cho studio | Sửa cấu hình khởi tạo. Bản nháp và lịch cũ giữ giá trị đã chốt. |
| Facebook / TikTok / YouTube | Hàng đợi, tài khoản và dữ liệu nhập của nền tảng đang mở | Tạo bài bằng tệp máy hoặc xem các bài nhận từ tab Sheet cùng nền tảng. |
| Hàng đợi | Mỗi dòng là một đích. Hiện giờ Việt Nam, tên đích, tình trạng và việc cần làm. Ưu tiên bài cần người xử lý và bài sắp tới giờ. | Mở bài chờ duyệt, lọc theo đích, mở việc cần đối soát |
| Chi tiết bài | Bộ ảnh theo thứ tự hoặc MP4 có thể xem, caption đầy đủ, tên tài khoản/nhóm, ngày giờ Việt Nam, phiên bản, lỗi và lịch sử gửi | Chọn **Đăng ngay** hoặc **Lên lịch đăng**, rồi xác nhận với bộ ảnh hoặc MP4 đã duyệt. **Yêu cầu sửa** trả lý do về Sheet. Với lịch đã gửi, mở bằng chứng trên nền tảng. |
| Bàn giao, từ mốc 2 | Một thẻ cho từng Group hoặc bài TikTok Shop. Hiện người phụ trách, file đã duyệt, caption đúng đích, giờ và hướng dẫn riêng của đích. | Sao chép caption, mở đúng đích, ghi link sau khi đăng. Bài đang chờ quản trị viên nhóm duyệt vẫn nằm trong hàng theo dõi. |

### Ví dụ một nội dung cho nhiều đích

Người vận hành chọn một MP4 của kênh thời trang và ba đích gồm YouTube, nhóm phối đồ đi làm và nhóm chia sẻ ý tưởng cuối tuần. Desktop tạo ba bản nháp từ cùng file. Người vận hành đặt giờ cho từng đích. Với hai nhóm, người vận hành bật **Viết lại nội dung** khi tạo bài. Worker Gemini Web tự soạn hai caption từ nội dung gốc và nội quy từng nhóm. Người vận hành xem, sửa và duyệt từng bản. Nhóm cấm link nhận caption phù hợp nội quy. Mỗi thẻ bàn giao chỉ hiện nội dung đã duyệt của nhóm đó.

Nếu YouTube đã lên lịch, nhóm thứ nhất đã đăng và nhóm thứ hai còn chờ quản trị viên, trang Nội dung hiển thị **1/3 đích đã đăng** cùng trạng thái từng đích. Người phụ trách chỉ mở lại thẻ của nhóm thứ hai. Sửa giờ của nhóm đó giữ nguyên lịch YouTube và file dùng chung. Tử số chỉ đếm đích có link đã đối soát, mẫu số đếm các đích đã chọn phát hành sau khi duyệt.

### Điều kiện mở rộng tính năng

- **Đích thứ hai** dùng lại ngay MP4 của pilot. Ưu tiên đích nhóm đang sử dụng thực tế và đã có quyền. Nghiệm thu riêng Facebook Group bằng một kết nối với nhà cung cấp và một nhóm thử. Kiểm cả nhánh bàn giao khi đích cần thao tác trên Facebook. Với hai lần bấm tạo cùng một lô, chỉ sinh một lịch cho mỗi đích.
- **Dựng video** chỉ thêm vào bước chuẩn bị media. FFmpeg trả về một phiên bản file và bản xem trước. Nếu hai lịch cùng yêu cầu phiên bản đó, lấy chung một kết quả dựng. Worker Muse dùng cùng đầu ra MP4 sau khi người vận hành đã thử đăng nhập, tải file và phục hồi một lần bị ngắt. Các đích tiếp tục dùng quy trình phát hành đã kiểm.
- **Báo cáo và AI** bắt đầu từ link và ID bài đã xác nhận. Sau lượt đọc đầu tiên, đối chiếu số liệu một bài với nguồn, sau đó làm báo cáo 7/30 ngày. Đề xuất nội dung được chọn tạo dòng nháp chưa tích gửi. Phản hồi bình luận giữ nháp đến khi người phụ trách duyệt. Đơn affiliate chỉ gắn bài khi có tracking ID phù hợp.
- **n8n** tích hợp API bên thứ ba cho Facebook Group và Buffer cho TikTok. Backend nhận lệnh, lưu lịch và kết quả. Workflow n8n gửi bài đã duyệt và hỗ trợ đối soát theo từng kết nối có API đăng.

## Một nội dung, nhiều lịch đăng

Cộng tác viên tải tư liệu lên thư mục Drive được chia sẻ, điền nội dung, đích và giờ Việt Nam trên Google Sheets, rồi tích **Gửi xử lý**. Backend channelCue chạy trong Docker trên PC Windows để nhận bài, dựng và phát hành khi đến giờ. Người vận hành duyệt qua ứng dụng desktop. Cộng tác viên theo dõi trạng thái, lỗi và link bài từ Sheet. Họ chỉ cần quyền dùng Sheet và thư mục Drive.

Mục tiêu đầu tiên là lấy permalink của một bài ảnh Facebook và link một video có sẵn theo hai ca độc lập. Từ mốc đó, mở thêm đích đăng, tái sử dụng bản dựng và dùng kết quả thực tế để lập lịch nội dung tuần sau. Các quy tắc dưới đây là thiết kế đề xuất. Tiến độ đã kiểm chứng nằm trong [STATUS.md](STATUS.md).

### Luồng làm việc của nhóm

| Bước | Người dùng làm gì | channelCue xử lý gì |
|---|---|---|
| 1. Chuẩn bị | Tạo bài và tải media trong app, hoặc nhập nội dung, link Drive và chế độ trên Sheet. Khi có dữ liệu, có thể chọn một ý tưởng AI đã rà soát. | Ghi nhận yêu cầu. Bản nháp AI chuyển sang Sheet với ô **Gửi xử lý** bỏ tích. |
| 2. Chuẩn bị tư liệu | Chọn bài ảnh, video có sẵn hoặc video AI/Muse. Chọn dựng lại riêng khi cần biên tập. | Kiểm ảnh hoặc MP4 theo đích. Nếu tạo video, dùng ảnh chuẩn để soạn kịch bản, sinh lưới 4 × 4 và gửi Muse theo P04. |
| 3. Duyệt và chọn kênh | Người vận hành xem bản dựng và duyệt phiên bản trong desktop app. Với mỗi đích, kiểm caption, giờ GMT+7 và thông tin sản phẩm nếu có. | Lưu một bản media chung. Mỗi đích có một mã bài, một lịch và lịch sử gửi riêng. MP4 nguyên bản đi theo nhánh kiểm file của pilot. |
| 4. Phát hành | Duyệt và chọn **Đăng ngay** hoặc **Lên lịch đăng** từ desktop app. Người phụ trách mở gói bàn giao khi cần thao tác trên nền tảng. | Chọn đăng tự động hoặc bàn giao theo bảng bên dưới. Kiểm đúng đích, phiên bản và giờ ngay trước khi gửi. |
| 5. Xác nhận | Xem kết quả từng đích trên tab của nền tảng. | Ghi **Chờ gửi** với bài đăng ngay hoặc **Hẹn trong app** với bài lên lịch. Khi worker bắt đầu gửi, chuyển **Đang xác nhận**. Chỉ ghi **Đã đăng** khi có bằng chứng bài đã xuất hiện và đường dẫn tương ứng. |
| 6. Lập lịch tuần sau | Xem số liệu 7/30 ngày, chọn ý tưởng đáng thử, sửa và duyệt phản hồi bình luận. | Đọc số liệu theo ngày, nhập báo cáo affiliate và tạo nháp AI theo yêu cầu. Người phụ trách quyết định nội dung đưa vào vòng kế tiếp. |

### Từ Sheet pilot sang vận hành nhiều kênh

**Pilot một kênh.** Dùng tab **YouTube** và các cột A–N của P01. Một dòng MP4 cần đích và nội dung để tiếp nhận. Giờ ở D là tùy chọn, dùng làm giờ đề xuất khi chọn Lên lịch đăng. Người vận hành xác nhận đúng video, nội dung, tài khoản và giờ trong desktop app trước khi gửi YouTube.

**Khi mở đích thứ hai.** Thêm màn hình **Nội dung** trong desktop app và thao tác **Tạo lịch cho các kênh đã chọn**. App tạo các lịch nháp để người vận hành chỉnh caption và giờ, đồng thời ghi dòng tương ứng về Sheet khi cần chia sẻ kết quả. Dòng cộng tác viên tự nhập trên Sheet tiếp tục được nhận theo P01. Mỗi lịch đã xác nhận lưu liên kết tới phiên bản media dùng chung.

**Quy tắc triển khai.** Lưu quan hệ nội dung–phiên bản media trên từng phiên bản bài trong PostgreSQL. Dùng một mã yêu cầu bền vững cho mỗi lần tạo lịch đa kênh. Cặp mã yêu cầu và đích chỉ được gắn với một mã bài. Nếu ghi Sheet gián đoạn, tra các mã đã lưu và bổ sung các dòng thiếu. Một yêu cầu mới cho phép lên lịch lần nữa có chủ đích. Giữ nguyên mã bài và lịch sử cho các dòng cũ khi thêm liên kết nội dung.

**Phạm vi duyệt.** Duyệt media một lần cho đúng file và phiên bản. Đổi ảnh, prompt, cách dựng hoặc MP4 tạo phiên bản media mới cần duyệt. Đổi caption hoặc giờ của một đích tạo phiên bản bài riêng và giữ được phê duyệt của file cũ nếu vẫn dùng đúng file đó. Bài còn hẹn trong app có thể đổi giờ hoặc đổi bản duyệt trước khi worker lấy việc. Bài đã gửi giữ đúng revision và ID để đối soát. Bản duyệt chung áp dụng cho cùng video. Nếu một kênh cần cắt khác, tạo bản media riêng cho kênh đó.

### API, trình duyệt và giờ phát hành

| Hạng mục | Cách tích hợp | Khi chạy |
|---|---|---|
| Google Sheets và Drive | Sheets API và Drive API. | Đọc hàng nội dung, tải tư liệu và ghi trạng thái/link. |
| Facebook Page | Trình duyệt đồng bộ Page của tài khoản. Đăng bằng Meta Graph API khi phù hợp, dùng trình duyệt được phép nếu thiếu API đăng. | Đồng bộ khi được yêu cầu. Gửi ngay sau xác nhận hoặc chờ giờ hẹn. Đối soát đúng Page và permalink. |
| Facebook Group | Trình duyệt đồng bộ nhóm của tài khoản hoặc Page đang chọn. Đăng qua API nhà cung cấp đã nghiệm thu bằng n8n, hoặc qua trình duyệt được phép nếu thiếu API đăng. | Đồng bộ khi được yêu cầu. Gửi ngay sau xác nhận hoặc chờ giờ hẹn. Mỗi tài khoản gửi từng bài một, cách nhau ít nhất 1 phút. Kiểm kết quả riêng từng nhóm, bàn giao khi cần. |
| YouTube và Shorts | YouTube Data API, dùng `videos.insert` với trạng thái công khai ở lượt thật đã được xác minh. | Bắt đầu tải khi được xác nhận đăng ngay hoặc đến giờ hẹn. Link hiện sau khi xử lý và kiểm thấy công khai. |
| TikTok video thường | Worker TikTok gọi webhook n8n, n8n gọi Buffer API với `shareNow` khi gói và kênh hỗ trợ. Direct Post API chỉ là nhánh tùy chọn cho tích hợp đáp ứng điều kiện TikTok. | Yêu cầu đăng khi tác vụ đủ điều kiện gửi. |
| Tính năng riêng của TikTok, như gắn sản phẩm | Trình duyệt khi thao tác có trên web, được phép và đã nghiệm thu. Dùng luồng bàn giao nếu phải hoàn tất bằng ứng dụng TikTok hoặc TikTok Shop. | Khi đến giờ, chạy bước được phép hoặc báo người phụ trách. |
| Gemini và Muse | Gemini Web dùng phiên đã cấu hình theo P04. Muse dùng trình duyệt để dựng và lấy kết quả. | Trước giờ đăng. Media và caption xong trước bước duyệt. |
| FFmpeg | Tiến trình cục bộ. | Dựng và kiểm media trước khi duyệt. |

ChannelCue dùng cùng một hàng đợi cho hai chế độ trên Facebook, TikTok và YouTube. Cả hai dùng bản đã duyệt và cùng adapter phát hành. Người vận hành chọn chế độ ở màn hình duyệt, kể cả với bài nhập từ Sheet.

| Chế độ | Khi xác nhận | Khi worker gửi |
|---|---|---|
| **Đăng ngay** | Đưa bài vào **Chờ gửi**. Người vận hành không cần nhập ngày giờ. | Worker có thể nhận việc ngay sau khi phép duyệt được lưu. |
| **Lên lịch đăng** | Chọn ngày giờ Việt Nam (GMT+7). App lưu lịch và hiện **Hẹn trong app**. | Worker chỉ được nhận việc khi đến giờ đã lưu trong channelCue. |

Backend lưu chế độ và `dispatch_at_utc` trong PostgreSQL. Khi đủ điều kiện, worker gọi thao tác đăng ngay bằng API, n8n hoặc trình duyệt và chuyển **Đang xác nhận**. ChannelCue giữ lịch, giờ thực gửi và giờ xác nhận riêng. Upload, xử lý hoặc kiểm duyệt có thể làm bài xuất hiện sau mốc gửi.

Khi đổi giờ trước bước gửi, cập nhật lịch trong app theo cơ chế khóa phiên bản. Sau khi gọi dịch vụ, đối soát theo checkpoint và ID đã lưu trước khi thử lại hoặc đổi nhánh tích hợp. Khi khởi động lại, tác vụ Đăng ngay chắc chắn chưa gửi có thể tiếp tục. Bài hẹn đã quá giờ mà chưa gửi cần xác nhận giờ mới theo P07. Lịch cũ đã được tạo trên nền tảng từ các bản triển khai trước cần được đối soát trước khi chuyển sang lịch trong app.

### Caption riêng cho từng Facebook Group

Trong form Facebook Group, chọn tài khoản lấy nhóm và chọn các nhóm phù hợp. Bật **Viết lại nội dung** khi muốn tạo caption riêng theo từng nhóm. AI giữ nguyên dữ kiện gốc và điều chỉnh cách mở bài, góc chia sẻ và lời kêu gọi theo chủ đề, thành viên và nội quy từng nhóm. Người phụ trách xác nhận các nhóm phù hợp, rà soát caption và duyệt từng nhóm. Nếu nhóm cấm loại bài đó, bỏ đích. Nếu nhóm cấm link, bản bàn giao phải bỏ link và lời dẫn nhấp link. Meta có thể xử lý hành vi đăng hàng loạt dù caption khác nhau, nên mỗi tài khoản gửi tuần tự từng bài, cách nhau ít nhất 1 phút theo P05. [Hướng dẫn của Meta về spam](https://about.fb.com/news/2025/04/cracking-down-spammy-content-facebook/)

**Tự soạn nháp qua Gemini Web.** Sau khi lưu bài, backend tự xếp việc cho worker Gemini Web đã kết nối. Worker tự gửi prompt, thu phản hồi và chuyển kết quả kiểm được sang **Chờ duyệt** theo từng nhóm. Khi worker cần đăng nhập lại hoặc dịch vụ báo hết lượt, app hiển thị nhóm đang chờ và lý do. Quy trình có ở [P05](05_TIKTOK_FACEBOOK.md#tự-động-viết-lại-nội-dung-theo-facebook-group).

Thử trong phần Facebook Group của mốc 2 với cùng một video và hai nhóm có nội quy khác nhau. Chốt bản caption theo từng đích trước khi hiện trong **Bàn giao**. Chi tiết đầu vào, lỗi và nghiệm thu ở [P05](05_TIKTOK_FACEBOOK.md).

### Đưa kết quả về kế hoạch nội dung

- Đồng bộ số liệu hằng ngày theo quyền của từng nguồn. Báo cáo 7/30 ngày giữ riêng số theo ngày và số tích lũy. Chỉ số thiếu giữ trống. Gắn số liệu với ID bài và tài khoản đã xác nhận.
- Bắt đầu affiliate bằng nhập báo cáo nguồn. Dùng tracking ID để nối lượt nhấp, đơn và hoa hồng với bài khi có căn cứ. Nếu báo cáo chỉ có số cấp chiến dịch, hiển thị ở cấp chiến dịch.
- AI dùng số liệu, dữ kiện sản phẩm và giọng kênh để đề xuất lịch tuần, caption và kịch bản có tham chiếu. Nhóm chọn bản nháp rồi bổ sung đích và giờ. Với bình luận YouTube và Page, chỉ gửi phiên bản trả lời đã duyệt, lưu ID phản hồi để đối soát. TikTok được đánh giá riêng theo quyền thực tế.

## Tài liệu theo giai đoạn

| Mã | Plan | Phụ thuộc |
|---|---|---|
| **P01** | [Tiếp nhận từ Google Sheets và Drive](01_SHEETS_DRIVE_N8N.md) | Tài khoản vận hành có quyền truy cập bảng và thư mục thử. |
| **P02** | [Pilot đăng YouTube](02_YOUTUBE_PILOT.md) | P01 nhận được một dòng có MP4. |
| **P03** | [Edit video bằng FFmpeg](03_FFMPEG_MEDIA.md) | P01 tải được tư liệu và ghi được đầu ra lên Drive. |
| **P04** | [Tạo video với Gemini Web và Muse](04_MUSE_BROWSER.md) | Có thể khảo sát ngay. Nối vào luồng sau khi P01 nhận được bài. |
| **P05** | [TikTok, Facebook Page và Facebook Group](05_TIKTOK_FACEBOOK.md) | Nhánh ảnh Page chạy ngay khi P01 nhận được ảnh. Kiểm chống trùng và xác nhận trên từng đích. |
| **P06** | [Thống kê, AI và affiliate](06_ANALYTICS_AI_AFFILIATE.md) | Có bài đăng đã xác nhận và quyền đọc số liệu theo kênh. |
| **P07** | [Vận hành và nghiệm thu](07_VAN_HANH_NGHIEM_THU.md) | Kiểm thử xuyên suốt từ P01. Nghiệm thu mở nhóm khi các luồng cần dùng đã đạt. |

## Kiến trúc backend độc lập trên một PC Windows

| Thành phần | Công nghệ và vai trò |
|---|---|
| **Desktop** | Electron + React + TypeScript. Hàng đợi, các màn hình nền tảng, Tạo video, Edit video và Cài đặt gọi API qua Electron main/preload khi cần backend. Tùy chọn hiển thị lưu ở desktop. Cấu hình tài khoản, kết nối và giá trị mặc định dành cho intake Sheet lưu ở backend. Đóng hẳn desktop vẫn để backend nhận bài, gửi lịch và cập nhật Sheet khi PC và Docker đang chạy. |
| **Backend** | NestJS + TypeScript trong Docker Compose. API điều phối các module tiếp nhận, media, đồng bộ và báo cáo. Ba worker Compose đảm nhiệm phát hành và đối soát theo nền tảng. Sở hữu quy tắc nghiệp vụ, bộ lập lịch, OAuth và dữ liệu. |
| **Dữ liệu** | PostgreSQL trong Compose dùng volume riêng. Lưu bài, phiên bản, hàng đợi, quyền kết nối đã mã hóa và ID bên ngoài. Ảnh/video lưu ở Drive hoặc volume media riêng. |
| **Xử lý video** | Giai đoạn FFmpeg dùng tiến trình con trong container backend, giới hạn một lượt dựng trong pilot. Worker Node.js + Playwright trên Windows có adapter Gemini web và Muse, mỗi dịch vụ dùng profile Chrome riêng. Backend điều phối từng bước và lưu kết quả. |
| **Kết nối** | Sheets/Drive API, YouTube Data API, n8n gọi Buffer cho TikTok và Meta Graph API cho Page và n8n với API nhà cung cấp cho Group theo quyền đã thử. Danh sách Page và Group lấy qua trình duyệt. Nhánh trình duyệt dự phòng dùng cho thao tác đăng thiếu API phù hợp. Đích chưa thể tự động hợp lệ đi qua gói bàn giao. Gemini dùng qua web bằng model đã xác minh trên tài khoản vận hành. |

### Ranh giới và quyền kết nối

- **Thêm tài khoản = đăng nhập trong trình duyệt.** Người vận hành tự đăng nhập, channelCue không nhận và không lưu mật khẩu, chỉ giữ phiên (cookie trong profile hoặc token OAuth đã mã hóa).
  - **Facebook:** mỗi tài khoản một profile Chrome riêng do worker Playwright mở ở chế độ có cửa sổ. Sau khi đăng nhập, worker đọc tên và ID tài khoản, lưu đường dẫn profile vào `targets`. Profile này dùng để lấy Page/Group và đăng bằng trình duyệt khi thiếu API.
  - **YouTube:** OAuth Desktop mở trình duyệt hệ thống, người vận hành đăng nhập Google và chọn kênh. Backend lưu token đã mã hóa.
  - **TikTok:** đăng nhập TikTok trong profile Chrome riêng. Tài khoản phải đã được nối với Buffer để n8n gửi bài. Lấy channel ID tương ứng trong Buffer.
  - **Gemini Web, Muse:** cùng cách, mỗi dịch vụ một profile riêng trong **Cài đặt → Kết nối**.
  - Khi phát hiện hết phiên, cần xác minh 2 bước hoặc checkpoint, việc chuyển **Chờ thao tác**, tài khoản hiện **Cần đăng nhập lại**. Người vận hành bấm **Đăng nhập lại**, cửa sổ trình duyệt mở đúng profile cũ.

- Backend công bố API `/api/v1` trên loopback Windows. Desktop và worker dùng thông tin xác thực riêng với phạm vi phù hợp. PostgreSQL chỉ phục vụ mạng Compose. Giữ khóa mã hóa và cấu hình triển khai ở ngoài image, cấp lại cùng khóa khi thay container. [Công bố cổng Docker](https://docs.docker.com/engine/network/port-publishing/)
- Chia sẻ schema TypeScript và kiểm dữ liệu ở biên API. Desktop mở trình duyệt hệ thống cho OAuth. Backend quản lý state/PKCE, nhận callback loopback và giữ token đã mã hóa. Luồng Google dùng OAuth Desktop, với cổng callback được chọn và kiểm trên máy vận hành. [OAuth Desktop của Google](https://developers.google.com/identity/protocols/oauth2/native-app)
- Backend là nơi ghi trạng thái và tạo lịch. Một lượt quét Sheet chỉ nhập yêu cầu. API cấp việc từ PostgreSQL bằng giao dịch ngắn, còn worker phụ trách nền tảng mới gọi dịch vụ bên ngoài. Khi mất phản hồi sau khi gửi, dùng checkpoint để đối soát. Worker Muse trao đổi việc, checkpoint và file qua API.
- n8n vận chuyển yêu cầu đăng và đối soát Facebook Group đến API nhà cung cấp, và TikTok đến Buffer, với credential theo kết nối. NestJS sở hữu lịch, danh sách nhóm đã chọn, revision, trạng thái, khoảng cách gửi nhóm và quy tắc thử lại.
- Gemini Web (không dùng Gemini API) là lựa chọn có chủ đích để giảm chi phí API. Lỗi phiên, hạn mức hoặc giao diện chuyển **Chờ thao tác** và giữ checkpoint.

### Cập nhật backend riêng

Lưu image theo phiên bản và dùng các volume cố định cho PostgreSQL và media. Đóng gói Electron theo vòng phát hành riêng. Thay image của dịch vụ backend trong Compose và kiểm API tương thích với bản desktop đang dùng. Ưu tiên migration bổ sung tương thích, sao lưu trước khi áp dụng và kiểm lối quay về. Một backend trên một máy sẽ tạm ngắt trong lúc thay container. Khi triển khai, dừng nhận việc mới, lưu checkpoint, rồi mở xử lý sau khi kiểm database, API và việc đang chờ. [Vòng đời dịch vụ Compose](https://docs.docker.com/reference/cli/docker/compose/up/)

Cộng tác viên vẫn gửi bài qua Sheet và Drive khi PC tắt hoặc backend đang cập nhật. Backend tiếp nhận khi chạy lại. Nếu bài hẹn chưa gửi và đã quá giờ, người vận hành chọn giờ mới. Tác vụ đã gửi trước khi dừng cần đối soát theo ID và kết quả thực tế.

### Mô hình dữ liệu theo mốc

| Dữ liệu | Quy tắc |
|---|---|
| `targets`, `jobs`, `job_revisions`, `operations` | Dùng từ pilot P01. Một job cho một đích và lần đăng. Revision chốt nội dung, giờ, phiên bản media và đích trước khi phát hành. Lưu ID nền tảng ở thao tác tương ứng. |
| Nội dung, phiên bản media và yêu cầu tạo lịch | Thêm khi mở luồng đa kênh. Các lịch tham chiếu media đã duyệt. Khóa duy nhất theo mã yêu cầu tạo lịch và đích giữ đúng một job cho mỗi đích trong cùng lượt. Một yêu cầu mới có thể đăng lại có chủ đích. |
| Phiên bản sản xuất video P04 | Lưu nguồn đã chốt, ảnh chuẩn, JSON 16 khung và beats, prompt có phiên bản, lưới 4 × 4, checkpoint theo lượt web, caption riêng và MP4 đã kiểm. |
| Yêu cầu soạn caption theo nhóm | Lưu mã yêu cầu, tập nhóm, nội quy và phiên bản đầu vào từng nhóm. Worker tự gửi và nhận từ Gemini Web. Backend lưu mỗi caption và phép duyệt theo nhóm. |
| Số liệu, bản nháp AI và affiliate | Thêm khi triển khai P06. Chỉ số dùng khóa theo nguồn, đối tượng, kỳ và ngày. Báo cáo affiliate dùng tracking ID đã đối chiếu với nguồn. |

### Design pattern cần dùng

| Pattern | Áp dụng trong channelCue |
|---|---|
| **Adapter** | Mỗi kết nối chuyển dữ liệu của nền tảng thành kết quả chung cho bộ điều phối. Kết nối đăng tự động trả ID và trạng thái để đối soát. Bàn giao thủ công trả việc cần làm và đợi người phụ trách xác nhận. Giữ chi tiết OAuth, trường API và phản hồi lỗi trong adapter tương ứng. |
| **Strategy** | Chọn quy trình theo loại đích hoặc chế độ từ cấu hình đã lưu. Ví dụ TikTok video thường dùng Buffer, bài cần gắn sản phẩm đi theo bàn giao. Đổi cách kết nối chỉ thay cấu hình và adapter của đích liên quan. |
| **State machine** | Kiểm điều kiện chuyển trạng thái ở một chỗ. Bản dựng mới cần duyệt đúng phiên bản. Xác nhận hẹn khi đã lưu lịch trong app và đã đăng khi có link đối soát. Trạng thái chờ, lỗi và đã xác nhận của một đích độc lập với các đích khác. |
| **Idempotent operation** | Dùng khóa duy nhất theo mã bài, phiên bản và loại thao tác. Lưu checkpoint trước khi gửi. Nếu mất phản hồi khi đăng, tra lại theo ID hoặc dấu vết của đích trước khi quyết định gửi lại. Giữ riêng giờ bài xuất hiện và thời điểm thử lại thao tác. |
| **Đồng bộ trạng thái có thể thử lại** | Ghi kết quả thao tác và đánh dấu cần đồng bộ Sheet trong cùng giao dịch. Chỉ xóa dấu chờ nếu lần ghi Sheet thành công và cập nhật tương ứng vẫn là phiên bản mới nhất. Một lỗi ghi Sheet chỉ dẫn đến ghi lại trạng thái đã lưu. Nếu sau này có nhiều nơi nhận sự kiện, cân nhắc Transactional Outbox. |

Ca kiểm kiến trúc quan trọng nhất là mất phản hồi sau khi nền tảng đã nhận bài. Kết quả cần kiểm được là một bài thật được tạo, ID được đối soát và Sheet được cập nhật sau khi khôi phục. Ca thứ hai dùng cùng video cho hai đích, trong đó một đích lỗi, và xác nhận đích còn lại vẫn đi đúng lịch. Đo thời gian chờ trên hàng việc, số bài cần đối soát và số lượt đồng bộ lỗi trước khi tăng số worker.

### Quy ước dùng chung

- Một **Mã bài** ổn định cho mỗi yêu cầu. Mỗi sửa đổi đã được tiếp nhận tạo một **phiên bản** mới. Mỗi thao tác bên ngoài có khóa riêng gồm mã bài, phiên bản và loại thao tác.
- PostgreSQL quyết định bài đang ở bước nào. Sheet phản ánh trạng thái gần nhất và nhận tín hiệu gửi. Desktop gửi lệnh duyệt qua API. Dữ liệu gửi nền tảng đến từ phiên bản đã lưu và đã qua cổng duyệt tương ứng.
- Chuẩn hóa giờ từ GMT+7 sang UTC lúc nhận, giữ cả giá trị người nhập và UTC. Xác minh lại thời gian theo yêu cầu từng kênh ngay trước khi gửi.
- Lưu checkpoint trước khi gửi và ID ngay khi có. Kết quả gửi chưa rõ cần đối soát. Trạng thái **Đã đăng** cần bằng chứng từ nền tảng hoặc xác nhận của người phụ trách luồng thủ công.
- Kiểm thử bằng fixture trước, rồi dùng tài khoản và tư liệu thử được phép sử dụng. Ghi riêng môi trường thử và kết quả thật trong [STATUS.md](STATUS.md).

### Cấu trúc repo dự kiến

| Đường dẫn | Trách nhiệm |
|---|---|
| `apps/backend/` | NestJS, API, bộ lập lịch, cấp việc và đồng bộ Sheets/Drive. |
| `apps/desktop/` | Electron main/preload và giao diện React. |
| `apps/workers/facebook/`, `apps/workers/youtube/`, `apps/workers/tiktok/` | Ba entry point độc lập. Mỗi service chỉ đóng gói adapter, cấu hình và quyền truy cập cần cho nền tảng của mình. |
| `apps/muse-worker/` | Worker Windows độc lập, profile Chrome cục bộ và API nhận việc. |
| `packages/contracts/` | Schema API và kiểu dữ liệu dùng chung. |
| `packages/worker-kit/` | Port adapter, vòng lặp worker và heartbeat dùng chung cho ba worker. |
| `db/migrations/`, `ops/compose.yaml` | Migration PostgreSQL và cấu hình dịch vụ, volume, healthcheck. |

Lưu mã nguồn, migration và Compose trong Git. Đóng gói app Windows bằng Electron Forge, đóng gói backend thành image riêng. Kiểm một bản desktop đang cài vẫn gọi được API sau khi thay image backend.

## Thứ tự triển khai và tiêu chí nghiệm thu

| Mốc | Phạm vi | Bằng chứng để mở tiếp |
|---|---|---|
| 1. Bài ảnh Facebook và MP4 có sẵn | P01 + P02 + phần khởi tạo P07. Khởi tạo NestJS + PostgreSQL bằng Compose, desktop tối thiểu và OAuth Sheets/Drive. Kết nối một Page thử cho bài ảnh theo P05 và một kênh YouTube thử cho MP4 theo P02. | Một dòng nhận một mã bài, lên đúng lịch GMT+7 và trả link công khai về Sheet. Mô phỏng mất phản hồi hoặc ghi Sheet lỗi, chạy tiếp và kiểm số video thực tế. |
| 2. Một video dùng cho hai đích | Bổ sung liên kết nội dung–lịch đăng. Chọn Page hoặc TikTok đã sẵn quyền làm đích thứ hai. Bật nhánh bàn giao P05 khi cần Group hoặc TikTok Shop. | Chọn hai đích cho một MP4. Gửi lại cùng yêu cầu tạo lịch vẫn chỉ có hai dòng. Một đích lỗi, đích kia giữ đúng lịch và kết quả. |
| 3. Dựng và duyệt một lần | P03 dùng FFmpeg. Nối P04 từ studio và Sheet khi hai profile Gemini Web và Muse đã nghiệm thu. | Hai đích cùng dùng đúng file đã duyệt. Đổi caption một đích vẫn dùng lại file. Đổi media tạo bản cần duyệt mới. Đóng desktop rồi gửi một dòng có ảnh tham chiếu. Kiểm đủ script 16 khung, storyboard 4 × 4, MP4 trên Drive, caption riêng và phục hồi sau gián đoạn. |
| 4. Báo cáo giúp chọn bài tiếp theo | Khởi động phần đọc dữ liệu P06 ngay khi mốc 1 có bài và quyền đọc. Thêm AI và affiliate khi có dữ liệu phù hợp. | Đối chiếu một báo cáo 7 ngày với nguồn. Thử một bản nháp chuyển thành dòng bài, một phản hồi bình luận được duyệt và một báo cáo affiliate nhập hai lần vẫn đúng số liệu. |
| 5. Mở đến 2–5 tài khoản | Chạy P07 xuyên suốt, thêm từng tài khoản sau khi kiểm đúng quyền và người phụ trách. | Khôi phục được bản sao, tiếp tục bài đang chờ, đối soát bài đã gửi. Người nhập và người duyệt hoàn tất một lượt thực tế. |

**Chi phí và phạm vi pilot.** Dùng PC Windows sẵn có, Docker Compose chạy NestJS + PostgreSQL, một ứng dụng desktop và các tài khoản Google hiện có. Mục tiêu tiết kiệm chi phí thuê máy chủ, hosting và tên miền. Theo dõi điện chạy PC, dung lượng ổ và Drive, hạn mức Buffer, Muse và Gemini. Nếu bật TikTok qua Buffer, có thể cần kho phân phối cho bản MP4 đã duyệt. Phần chi phí đó phụ thuộc dung lượng và hạn mức dịch vụ. [Điều kiện URL media của Buffer](https://developers.buffer.com/guides/hosting-media.html)

**Chỉ số để đánh giá luồng mới.** Theo dõi số lần dựng cho cùng một phiên bản media, thời gian người nhập cần để xếp lịch một video lên hai kênh, tỷ lệ đích có link xác nhận và số lần đăng trùng. Dùng ca hai đích ở mốc 2 làm số đo ban đầu. Ghi kết quả, vướng mắc và bằng chứng từng mốc vào [STATUS.md](STATUS.md).
