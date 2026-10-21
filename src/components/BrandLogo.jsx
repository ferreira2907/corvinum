export default function BrandLogo({ size = 30 }) {
  return (
    <svg
      className="brand-icon"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M40 4c-3 0-5 2-6 5-7 1-13 6-15 13-3 0-5 2-6 4-1 2 1 4 3 3l4-1c1 4 4 7 8 9-2 4-5 7-9 9-2 1-1 4 1 4h30c2 0 3-3 1-4-3-2-5-4-7-7 5-2 9-6 10-11 1-5 0-10-3-14-2-3-5-5-8-6-1-2-2-4-3-4z"
      />
      <rect x="16" y="52" width="26" height="5" rx="1" fill="currentColor" />
    </svg>
  );
}
