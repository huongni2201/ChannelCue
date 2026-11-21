// Every time on screen is Vietnam time (ADR-0008); storage and IPC stay UTC.
const vnDateTime = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  dateStyle: 'short',
  timeStyle: 'medium',
});

export const formatVnDateTime = (isoUtc: string): string => vnDateTime.format(new Date(isoUtc));
