// MCDSS logo (rules: docs/design/assets/logo/LOGO.md).
import mark from "../../assets/logo/mcdss-mark.svg";
import markReverse from "../../assets/logo/mcdss-mark-reverse.svg";

export default function Logo({ tone = "default", size = 32, wordmark = true }) {
  const reverse = tone === "reverse";
  return (
    <span className={reverse ? "logo logo--rev" : "logo"}>
      <img src={reverse ? markReverse : mark} width={size} height={size} alt="MCDSS logo" />
      {wordmark && (
        <span className="wm">
          <b>MCDSS</b>
          <span>Clinical Decision Support</span>
        </span>
      )}
    </span>
  );
}
