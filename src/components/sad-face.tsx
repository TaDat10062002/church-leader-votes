import * as m from "motion/react-m";

const tear = "M46 33 C46 33 42 39 42 41.5 a4 4 0 0 0 8 0 C50 39 46 33 46 33 Z";

// A decorative crying face. Render it inside a LazyMotion provider.
export default function SadFace({ still }: { still: boolean }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="h-full w-full">
      <circle cx="32" cy="32" r="30" fill="#FFD75E" stroke="#E9A93B" strokeWidth="2" />
      <g stroke="#5A3B28" strokeWidth="2.5" strokeLinecap="round" fill="none">
        <path d="M15 21 Q21 20 26 16" />
        <path d="M49 21 Q43 20 38 16" />
        <path d="M24 47 Q32 39 40 47" strokeWidth="3" />
      </g>
      <g fill="#4A3020">
        <ellipse cx="22" cy="29" rx="4.5" ry="5.5" />
        <ellipse cx="42" cy="29" rx="4.5" ry="5.5" />
      </g>
      <g fill="#fff">
        <circle cx="23.8" cy="26.8" r="1.8" />
        <circle cx="43.8" cy="26.8" r="1.8" />
        <circle cx="20.5" cy="31.5" r="0.9" />
        <circle cx="40.5" cy="31.5" r="0.9" />
      </g>
      <g fill="#FF8F7E" opacity="0.6">
        <ellipse cx="14.5" cy="39" rx="5" ry="3" />
        <ellipse cx="49.5" cy="39" rx="5" ry="3" />
      </g>
      {still ? (
        <path d={tear} fill="#69C3FF" />
      ) : (
        <m.path
          d={tear}
          fill="#69C3FF"
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: [0, 1, 1, 0], y: [0, 0, 9, 16] }}
          transition={{ delay: 0.6, duration: 1.6, repeat: Infinity, repeatDelay: 0.5 }}
        />
      )}
    </svg>
  );
}
