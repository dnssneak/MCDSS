// GL-07 No connection, under the top bar.
import { WifiOff } from "lucide-react";
import useAction from "../../hooks/useAction.js";
import { SMALL_ICON } from "../ui/iconProps.js";
import { useConnection } from "./ConnectionProvider.jsx";

export default function OfflineBanner() {
  const { online, checkConnection } = useConnection();
  const { busy, run } = useAction(checkConnection);
  if (online) return null;

  return (
    <div className="banner banner--error" role="alert">
      <WifiOff {...SMALL_ICON} />
      <span className="grow">
        <b>No internet connection.</b> Changes cannot be saved until you are back online.
      </span>
      <button
        className="mc-btn mc-btn--secondary mc-btn--sm"
        type="button"
        aria-busy={busy || undefined}
        onClick={run}
      >
        {busy && <span className="mc-spinner" aria-hidden="true" />}
        Retry
      </button>
    </div>
  );
}
