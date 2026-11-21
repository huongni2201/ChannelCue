import { Platform, PLATFORM_LABEL } from '@channelcue/contracts';
import { Navigate, useParams } from 'react-router';
import { PlaceholderPage } from './PlaceholderPage.js';

export function PlatformPage() {
  const parsed = Platform.safeParse(useParams().platform);
  if (!parsed.success) return <Navigate to="/" replace />;
  const name = PLATFORM_LABEL[parsed.data];

  return (
    <PlaceholderPage
      key={parsed.data}
      title={name}
      description={`Kiểm tra nội dung, duyệt bài và theo dõi kết quả trên ${name}.`}
      empty={`Chưa có bài ${name}. Bài tạo trong ứng dụng hoặc nhận từ tab ${name} trên Sheet sẽ hiện ở đây.`}
      plan="Làm ở P01.3 cùng hàng đợi."
    />
  );
}
