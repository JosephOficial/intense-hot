import { useId } from "react";

/** Pimenta desenhada do app. O tamanho vem do className. */
export function PepperIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  const id = useId();
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`${id}b`} x1="0.9" y1="0.1" x2="0.2" y2="1">
          <stop offset="0" stopColor="#ff5a4a" />
          <stop offset="0.45" stopColor="#ee1c3c" />
          <stop offset="1" stopColor="#8f0526" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#a6dd4d" />
          <stop offset="1" stopColor="#3f8a2c" />
        </linearGradient>
      </defs>
      <path d="M66 24C80 24 87 35 83 50C76 74 48 91 12 92C7 92 7 87 12 85.5C32 79 42 66 46 48C49 33 54 24 66 24Z" fill={`url(#${id}b)`} />
      <path d="M75 35C78 52 62 70 42 79" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M69 25C68 16 73 9 83 6" fill="none" stroke={`url(#${id}s)`} strokeWidth="6.5" strokeLinecap="round" />
      <path d="M50 35C49 25 58 19 68 19C79 19 87 26 86 36C81 31 77 33 74 38C70 31 65 31 61 37C58 32 54 31 50 35Z" fill={`url(#${id}s)`} />
    </svg>
  );
}
