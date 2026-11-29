// GL-05 Access denied.
import { Link } from "react-router";
import Logo from "../../components/ui/Logo.jsx";

export default function AccessDeniedPage() {
  return (
    <div className="center-page">
      <div className="center-page__top">
        <Logo />
      </div>
      <div className="center-page__body">
        <div className="msg msg--center">
          <div className="icon-box icon-box--info">
            {/* The shield from GL-05. Lucide's has a different shape. */}
            <svg className="mc-icon md" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3l-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <span className="code">Error 403</span>
          <h1>You do not have access to this page</h1>
          <p>
            This page is for the Head Radiologist. If you need it, ask the Head Radiologist to
            change your permissions.
          </p>
          <div className="mc-row">
            <Link className="mc-btn mc-btn--primary" to="/dashboard">
              Go to dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
