/** MK monogram: the letters share one stem, and the leg of the K is an agent's cursor. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg className={`logo ${className}`} viewBox="0 0 68 50" fill="currentColor" aria-hidden="true">
      <path className="logo-m" d="M0 49V1h9.4L21 21.6 32.6 1H42v48h-8.6V17.4L24 34h-6L8.6 17.4V49Z" />
      <path className="logo-k" d="M44.6 21.4 56 1h10.6L51.2 26Z" />
      <path className="logo-arrow" d="M44.6 25.4V49l6.3-6.1L67 42Z" />
    </svg>
  );
}
