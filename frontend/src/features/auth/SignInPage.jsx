// AU-01 Sign in (UC-01, SFR-002).
import { Eye, Lock, Mail } from "lucide-react";
import { Link } from "react-router";
import AuthLayout from "../../components/layout/AuthLayout.jsx";

const ICON = { className: "mc-icon", size: 16, strokeWidth: 1.75, "aria-hidden": true };

export default function SignInPage() {
  return (
    <AuthLayout>
      {/* Stops the browser's default submit, which would reload the page. */}
      <form className="mc-auth__card" onSubmit={(event) => event.preventDefault()}>
        <div>
          <h1>Sign in</h1>
          <p className="lede">Use the email and password you registered with.</p>
        </div>
        <div className="mc-field">
          <label className="mc-label" htmlFor="email">Email</label>
          <div className="mc-input-icon">
            <Mail {...ICON} />
            <input
              className="mc-input"
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@hospital.pk"
            />
          </div>
        </div>
        <div className="mc-field">
          <div className="between">
            <label className="mc-label" htmlFor="password">Password</label>
            <Link className="mc-link" to="/forgot-password">Forgot password?</Link>
          </div>
          <div className="mc-input-icon">
            <Lock {...ICON} />
            <input
              className="mc-input"
              id="password"
              type="password"
              autoComplete="current-password"
            />
            <button
              className="mc-btn mc-btn--ghost mc-btn--icon reveal"
              type="button"
              aria-label="Show password"
            >
              <Eye {...ICON} />
            </button>
          </div>
        </div>
        <button className="mc-btn mc-btn--primary mc-btn--lg mc-btn--block" type="submit">
          Sign in
        </button>
        <div className="mc-auth__divider" />
        <p className="mc-auth__foot">
          New radiologist? <Link className="mc-link" to="/register">Register for access</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
