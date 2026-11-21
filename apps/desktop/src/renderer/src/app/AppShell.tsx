import { Platform } from '@channelcue/contracts';
import { NavLink, Outlet, useLocation } from 'react-router';
import { Icon } from '../ui/Icon.js';
import { describeHealth, useBackendHealth } from './backend-health.js';
import { NAV_SECTIONS, titleFor } from './nav.js';

export function AppShell() {
  const { pathname } = useLocation();
  const { state } = useBackendHealth();
  const health = describeHealth(state);

  return (
    <div className="shell">
      <aside className="sidebar" aria-label="Điều hướng">
        <div className="brand">
          <span className="mark">
            <Icon name="logo" />
          </span>
          <span className="brand-word">channelCue</span>
        </div>
        {NAV_SECTIONS.map((section) => (
          <nav className="nav-section" key={section.label} aria-label={section.label}>
            <p className="nav-label">{section.label}</p>
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                title={item.label}
                className={({ isActive }) => `nav-button${isActive ? ' active' : ''}`}
              >
                <span
                  className={`nav-symbol${Platform.safeParse(item.icon).success ? ` ${item.icon}` : ''}`}
                >
                  <Icon name={item.icon} />
                </span>
                <span className="nav-name">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        ))}
        <div className="side-bottom">
          <NavLink to="/settings/connections" className="service-card">
            <span className="health-icon">
              <Icon name="activity" />
            </span>
            <div>
              <strong>Máy vận hành</strong>
              <small>{health.label}</small>
            </div>
          </NavLink>
        </div>
      </aside>
      <div className="main">
        <header className="top">
          <div className="crumb">
            <span>Không gian làm việc</span>
            <Icon name="chev" />
            <b>{titleFor(pathname)}</b>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
