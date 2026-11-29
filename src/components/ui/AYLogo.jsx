export default function AYLogo({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 select-none block"
      aria-label="AY Bento Monogram"
    >
      <rect x="0.75" y="0.75" width="98.5" height="98.5" fill="#0A0A09" stroke="#262623" strokeWidth="1.5" />
      <line x1="50" y1="2" x2="50" y2="98" stroke="#1C1C19" strokeWidth="1.5" />
      <line x1="2" y1="50" x2="98" y2="50" stroke="#1C1C19" strokeWidth="1.5" />
      <rect x="13" y="18" width="32" height="8.5" fill="#F4F3EF" />
      <rect x="13" y="30" width="8.5" height="52" fill="#F4F3EF" />
      <rect x="36.5" y="30" width="8.5" height="52" fill="#F4F3EF" />
      <rect x="24.5" y="49" width="9" height="10" fill="#FF4F00" />
      <rect x="55" y="18" width="8.5" height="27" fill="#F4F3EF" />
      <rect x="78.5" y="18" width="8.5" height="27" fill="#F4F3EF" />
      <rect x="55" y="49" width="32" height="9" fill="#F4F3EF" />
      <rect x="66.75" y="62" width="8.5" height="20" fill="#F4F3EF" />
    </svg>
  );
}