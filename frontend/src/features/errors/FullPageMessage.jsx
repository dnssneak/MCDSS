// Layout shared by the full-page errors (GL-05, GL-06, GL-11). The icons are the designs' own
// shapes, because Lucide's differ. PageMessage is the same message inside a signed-in page.
import Logo from "../../components/ui/Logo.jsx";

export function PageMessage({ iconPath, code, title, text, children }) {
  return (
    <div className="msg msg--center">
      <div className="icon-box icon-box--info">
        <svg className="mc-icon md" viewBox="0 0 24 24" aria-hidden="true">
          <path d={iconPath} />
        </svg>
      </div>
      <span className="code">{code}</span>
      <h1>{title}</h1>
      <p>{text}</p>
      <div className="mc-row">{children}</div>
    </div>
  );
}

export default function FullPageMessage(props) {
  return (
    <div className="center-page">
      <div className="center-page__top">
        <Logo />
      </div>
      <div className="center-page__body">
        <PageMessage {...props} />
      </div>
    </div>
  );
}
