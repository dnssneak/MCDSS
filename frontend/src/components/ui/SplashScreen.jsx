// GL-01 Splash, shown while the session is checked (figure 5.6).
export default function SplashScreen() {
  return (
    <div className="splash3">
      <div className="splash3__dots" aria-hidden="true" />
      <div className="splash3__main" role="status" aria-label="Loading MCDSS">
        <div className="amark amark--lg">
          <span className="ring" />
          <span className="ring" />
          <svg width="168" height="168" viewBox="0 0 40 40" aria-hidden="true">
            <g
              fill="none"
              stroke="var(--primary-strong)"
              strokeWidth="1.6"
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
        <div className="splash3__name fade-up">
          <b>MCDSS</b>
          <span>Clinical Decision Support</span>
        </div>
        <div className="splash3__status fade-up">
          <div className="splash2__load">
            <span />
          </div>
          <span>Starting up</span>
        </div>
      </div>
      <div className="splash3__foot">
        <span className="mono">Version 1.0</span>
      </div>
    </div>
  );
}
