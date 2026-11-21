import { Platform, PLATFORM_LABEL } from '@channelcue/contracts';
import type { IconName } from '../ui/icons.js';

export interface NavItem {
  to: string;
  label: string;
  icon: IconName;
}

/** Sidebar order and labels from the HTML mock. Also the source of breadcrumb titles. */
export const NAV_SECTIONS: { label: string; items: NavItem[] }[] = [
  {
    label: 'Vận hành',
    items: [
      { to: '/', label: 'Tổng quan', icon: 'home' },
      { to: '/queue', label: 'Hàng đợi', icon: 'queue' },
      { to: '/calendar', label: 'Lịch đăng', icon: 'calendar' },
      { to: '/settings', label: 'Cài đặt', icon: 'settings' },
    ],
  },
  {
    label: 'Sản xuất video',
    items: [
      { to: '/studio/create', label: 'Tạo video', icon: 'spark' },
      { to: '/studio/edit', label: 'Edit video', icon: 'scissors' },
    ],
  },
  {
    label: 'Nền tảng',
    items: Platform.options.map((p) => ({ to: `/platform/${p}`, label: PLATFORM_LABEL[p], icon: p })),
  },
];

export function titleFor(pathname: string): string {
  const items = NAV_SECTIONS.flatMap((s) => s.items);
  const match = items.find((i) =>
    i.to === '/' ? pathname === '/' : pathname === i.to || pathname.startsWith(`${i.to}/`),
  );
  return match?.label ?? 'Tổng quan';
}
