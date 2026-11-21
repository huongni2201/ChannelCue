import { glyphs, type IconName } from './icons.js';

export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      // Safe: glyphs are compile-time constants, never user data.
      dangerouslySetInnerHTML={{ __html: glyphs[name] }}
    />
  );
}
