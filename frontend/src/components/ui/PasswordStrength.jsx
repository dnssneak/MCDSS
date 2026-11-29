// Strength bars and the password rules card (AU-08, AU-14, AC-04).
import { Check } from "lucide-react";
import { PASSWORD_RULES, getStrength } from "../../lib/passwordRules.js";
import { SMALL_ICON } from "./iconProps.js";

const BARS = [1, 2, 3, 4];

export default function PasswordStrength({ password }) {
  const { bars, tone, text } = getStrength(password);
  return (
    <>
      <div className="strength" aria-live="polite">
        <div className="bars">
          {BARS.map((bar) => (
            <span key={bar} className={bar <= bars ? tone : undefined} />
          ))}
        </div>
        {text && <span className={bars === 4 ? "cap cap--ok" : "cap"}>{text}</span>}
      </div>
      <div className="pwcard">
        <span className="pwcard__t">Password must have</span>
        <ul>
          {PASSWORD_RULES.map(({ label, test }) => {
            const met = test(password);
            return (
              <li key={label} className={met ? "ok" : undefined}>
                <span className="box">{met && <Check {...SMALL_ICON} strokeWidth={3} />}</span>
                {label}
                {met && <span className="mc-sr"> (done)</span>}
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
