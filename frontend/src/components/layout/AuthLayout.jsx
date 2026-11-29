// Brand panel beside the form on the sign-in, register and recovery pages (AuthPanel board).
import Logo from "../ui/Logo.jsx";

export default function AuthLayout({ children }) {
  return (
    <div className="mc-auth">
      <aside className="mc-auth__panel">
        <Logo tone="reverse" />
        <div className="mc-auth__pitch">
          <h2>Chest X-ray and clinical data, reviewed together.</h2>
          <p>For radiologists and the Head Radiologist. Access is approved by your department.</p>
        </div>
        <svg className="mc-auth__pattern" viewBox="0 0 40 40" aria-hidden="true">
          <g
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 7v12" />
            <path d="M15 11.5h10" />
            <path d="M20 19l-3.2 3M20 19l3.2 3" />
            <path d="M16.8 18.6C12.6 18.4 9.5 23 9.5 28.2c0 3 1.4 4.6 3.7 4.6c2.4 0 3.6-1.5 3.6-4.2z" />
            <path d="M23.2 18.6c4.2-.2 7.3 4.4 7.3 9.6c0 3-1.4 4.6-3.7 4.6c-2.4 0-3.6-1.5-3.6-4.2z" />
          </g>
        </svg>
      </aside>
      <main className="mc-auth__side">{children}</main>
    </div>
  );
}
