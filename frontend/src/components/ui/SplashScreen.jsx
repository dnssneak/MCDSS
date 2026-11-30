// GL-01 Splash, shown while the session is checked (figure 5.6).
import AnimatedMark from "./AnimatedMark.jsx";

export default function SplashScreen() {
  return (
    <div className="splash3">
      <div className="splash3__dots" aria-hidden="true" />
      <div className="splash3__main" role="status" aria-label="Loading MCDSS">
        <AnimatedMark size="lg" />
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
