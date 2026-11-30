// The MCDSS mark with rings, on the splash screen (GL-01) and while a page loads (GL-13).
const SIZES = {
  lg: { pixels: 168, strokeWidth: 1.6 },
  sm: { pixels: 56, strokeWidth: 2.2 },
};

export default function AnimatedMark({ size }) {
  const { pixels, strokeWidth } = SIZES[size];
  return (
    <div className={`amark amark--${size}`}>
      <span className="ring" />
      <span className="ring" />
      <svg width={pixels} height={pixels} viewBox="0 0 40 40" aria-hidden="true">
        <g
          fill="none"
          stroke="var(--primary-strong)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g className="cross">
            <path pathLength="100" d="M20 7v12" />
            <path pathLength="100" d="M15 11.5h10" />
          </g>
          <g className="lungs">
            <path pathLength="100" d="M20 19l-3.2 3M20 19l3.2 3" />
            <path
              pathLength="100"
              d="M16.8 18.6C12.6 18.4 9.5 23 9.5 28.2c0 3 1.4 4.6 3.7 4.6c2.4 0 3.6-1.5 3.6-4.2z"
            />
            <path
              pathLength="100"
              d="M23.2 18.6c4.2-.2 7.3 4.4 7.3 9.6c0 3-1.4 4.6-3.7 4.6c-2.4 0-3.6-1.5-3.6-4.2z"
            />
          </g>
        </g>
      </svg>
    </div>
  );
}
