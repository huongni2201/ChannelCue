import './styles/mock.css';
import '@fontsource-variable/noto-sans/wght.css';
import '@fontsource/be-vietnam-pro/500.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import './styles/app-extra.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { AppShell } from './app/AppShell.js';
import { BackendHealthProvider } from './app/backend-health.js';
import { PreferencesProvider } from './app/preferences.js';
import { PlaceholderPage } from './pages/PlaceholderPage.js';
import { PlatformPage } from './pages/PlatformPage.js';
import { SettingsPage } from './pages/settings/SettingsPage.js';

// HashRouter: the packaged app loads from file://, which has no server-side routing.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PreferencesProvider>
      <BackendHealthProvider>
        <HashRouter>
          <Routes>
            <Route element={<AppShell />}>
              <Route
                index
                element={
                  <PlaceholderPage
                    title="Tổng quan"
                    description="Bài cần xử lý, lịch sắp tới và tình trạng worker."
                    empty="Chưa có bài nào. Tạo bài trong ứng dụng hoặc gửi một dòng từ Google Sheets."
                    plan="Làm ở P01.3 sau khi có hàng đợi."
                  />
                }
              />
              <Route
                path="queue"
                element={
                  <PlaceholderPage
                    title="Hàng đợi"
                    description="Kiểm tra nội dung, duyệt bài và theo dõi kết quả trên từng nền tảng."
                    empty="Hàng đợi trống. Mỗi dòng sẽ là một lần phát hành lên một đích."
                    plan="Làm ở P01.3: Hàng đợi, Chi tiết bài, lệnh duyệt."
                  />
                }
              />
              <Route
                path="calendar"
                element={
                  <PlaceholderPage
                    title="Lịch đăng"
                    description="Các bài đã hẹn trong app, theo giờ Việt Nam."
                    empty="Chưa có bài hẹn giờ."
                    plan="Làm sau Hàng đợi (P01.3)."
                  />
                }
              />
              <Route path="settings" element={<Navigate to="/settings/accounts" replace />} />
              <Route path="settings/:tab" element={<SettingsPage />} />
              <Route
                path="studio/create"
                element={
                  <PlaceholderPage
                    title="Tạo video"
                    description="Từ ảnh mẫu đến MP4: kịch bản 16 khung, storyboard 4 × 4 và dựng trên Muse."
                    empty="Chưa có lượt tạo video."
                    plan="Làm ở P04 khi muse-worker và hai profile Gemini Web, Muse đã nghiệm thu."
                  />
                }
              />
              <Route
                path="studio/edit"
                element={
                  <PlaceholderPage
                    title="Edit video"
                    description="Cắt, đổi khung, giữ hoặc thay tiếng rồi xuất MP4 bằng FFmpeg."
                    empty="Chưa có video để chỉnh."
                    plan="Làm ở P03."
                  />
                }
              />
              <Route path="platform/:platform" element={<PlatformPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </HashRouter>
      </BackendHealthProvider>
    </PreferencesProvider>
  </StrictMode>,
);
