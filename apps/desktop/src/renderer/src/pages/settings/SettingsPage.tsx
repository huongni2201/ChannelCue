import type { ReactNode } from 'react';
import { Navigate, NavLink, useParams } from 'react-router';
import { describeHealth, useBackendHealth } from '../../app/backend-health.js';
import { usePreferences, type Theme } from '../../app/preferences.js';
import { formatVnDateTime } from '../../ui/format.js';
import { Icon } from '../../ui/Icon.js';
import type { IconName } from '../../ui/icons.js';

const SECTIONS: { id: string; title: string; icon: IconName; description: string; render: () => ReactNode }[] = [
  { id: 'accounts', title: 'Tài khoản', icon: 'user', description: 'Quản lý nơi phát hành', render: () => <Accounts /> },
  { id: 'connections', title: 'Kết nối', icon: 'plug', description: 'Backend, Google Sheets và worker', render: () => <Connections /> },
  { id: 'appearance', title: 'Giao diện', icon: 'sun', description: 'Chủ đề và mật độ hiển thị', render: () => <Appearance /> },
  { id: 'defaults', title: 'Mặc định', icon: 'settings', description: 'Giờ đăng và thiết lập video', render: () => <Defaults /> },
];

export function SettingsPage() {
  const { tab } = useParams();
  const section = SECTIONS.find((s) => s.id === tab);
  if (!section) return <Navigate to="/settings/accounts" replace />;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Cài đặt</h1>
          <p>Quản lý tài khoản, kết nối và tùy chọn cho không gian làm việc.</p>
        </div>
      </div>
      <div className="settings-layout">
        <nav className="panel settings-menu" aria-label="Nhóm cài đặt">
          {SECTIONS.map((s) => (
            <NavLink key={s.id} to={`/settings/${s.id}`} className="settings-tab">
              <span className="settings-icon">
                <Icon name={s.icon} />
              </span>
              <span>
                <strong>{s.title}</strong>
                <small>{s.description}</small>
              </span>
            </NavLink>
          ))}
        </nav>
        <div className="settings-content">{section.render()}</div>
      </div>
    </>
  );
}

function Panel(props: { title: string; description: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="panel settings-panel">
      <div className="panel-head">
        <div>
          <h2>{props.title}</h2>
          <p>{props.description}</p>
        </div>
        {props.action}
      </div>
      <div className="settings-pad">{props.children}</div>
    </section>
  );
}

function Later({ children }: { children: ReactNode }) {
  return <p className="meta">{children}</p>;
}

function Accounts() {
  return (
    <Panel
      title="Tài khoản"
      description="Thêm tài khoản bằng cách tự đăng nhập trong trình duyệt. channelCue không lưu mật khẩu."
    >
      <Later>Chưa có tài khoản nào. Thêm tài khoản Facebook, YouTube, TikTok làm ở P02 và P05.</Later>
    </Panel>
  );
}

function Connections() {
  const { state, refresh } = useBackendHealth();
  const health = describeHealth(state);
  const info = state?.reachable ? state.health : null;

  return (
    <>
      <Panel
        title="Backend"
        description={state ? `Desktop gọi API tại ${state.baseUrl}.` : 'Đang kiểm tra kết nối.'}
        action={
          <button type="button" className="btn btn-line btn-small" onClick={refresh}>
            <Icon name="refresh" />
            Kiểm tra lại
          </button>
        }
      >
        <div className="detail-rows">
          <div className="detail-line">
            <span>Trạng thái</span>
            <b>
              <span className={`pill ${health.tone}`}>{health.label}</span>
            </b>
          </div>
          <div className="detail-line">
            <span>Phiên bản</span>
            <b>{info?.version ?? '—'}</b>
          </div>
          <div className="detail-line">
            <span>Cơ sở dữ liệu</span>
            <b>{info ? (info.db === 'up' ? 'Đang hoạt động' : 'Không phản hồi') : '—'}</b>
          </div>
          <div className="detail-line">
            <span>Lần kiểm gần nhất</span>
            <b>{state ? formatVnDateTime(state.checkedAt) : '—'}</b>
          </div>
        </div>
        {state && !state.reachable && (
          <div className="callout section-gap">
            <Icon name="info" />
            <span>
              Mở Docker Desktop, chạy <code>pnpm stack:up</code> trong thư mục dự án rồi bấm Kiểm tra lại.
            </span>
          </div>
        )}
      </Panel>
      <Panel title="Google Sheets" description="Đăng nhập Google để nhận bài từ bảng làm việc và thư mục Drive.">
        <Later>Kết nối OAuth Sheets và Drive làm ở P01.1.</Later>
      </Panel>
      <Panel title="Worker phát hành" description="Trạng thái, tạm dừng và tiếp tục từng worker Facebook, YouTube, TikTok.">
        <Later>Hiện khi backend có API worker (P01.3).</Later>
      </Panel>
    </>
  );
}

const THEMES: { id: Theme; title: string; icon: IconName }[] = [
  { id: 'light', title: 'Sáng', icon: 'sun' },
  { id: 'dark', title: 'Tối', icon: 'moon' },
  { id: 'system', title: 'Theo hệ thống', icon: 'screen' },
];

function Appearance() {
  const { prefs, update } = usePreferences();
  return (
    <>
      <Panel title="Chủ đề" description="Áp dụng ngay cho toàn bộ ứng dụng.">
        <div className="theme-grid" role="group" aria-label="Chủ đề giao diện">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              className="theme-choice"
              aria-pressed={prefs.theme === t.id}
              onClick={() => update({ theme: t.id })}
            >
              <span className={`theme-swatch ${t.id}`} aria-hidden="true">
                <i />
                <b />
                <b />
              </span>
              <span className="theme-name">
                <Icon name={t.icon} />
                {t.title}
              </span>
            </button>
          ))}
        </div>
      </Panel>
      <Panel title="Mật độ hiển thị" description="Điều chỉnh khoảng cách giữa các hàng trong bảng.">
        <div className="settings-fields">
          <label>
            Cỡ hàng trong bảng
            <select
              value={prefs.density}
              onChange={(e) => update({ density: e.target.value === 'compact' ? 'compact' : 'standard' })}
            >
              <option value="standard">Tiêu chuẩn</option>
              <option value="compact">Gọn</option>
            </select>
          </label>
        </div>
      </Panel>
    </>
  );
}

function Defaults() {
  return (
    <Panel title="Mặc định" description="Giờ đề xuất khi tạo bài, tỷ lệ và thời lượng mặc định cho Tạo video.">
      <Later>Lưu ở backend để dùng chung cho bài nhập từ Sheet. Làm cùng P01.4.</Later>
    </Panel>
  );
}
