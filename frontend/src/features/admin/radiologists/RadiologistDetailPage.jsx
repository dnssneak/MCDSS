// AD-11 Radiologist details (UC-04, SFR-018, SFR-019).
import { ArrowLeft } from "lucide-react";
import { useCallback, useState } from "react";
import { Link, useParams } from "react-router";
import { getRadiologist } from "../../../api/radiologists.js";
import { getRoleName } from "../../../auth/roles.js";
import PageLayout from "../../../components/layout/PageLayout.jsx";
import LoadError from "../../../components/ui/LoadError.jsx";
import StatusBadge from "../../../components/ui/StatusBadge.jsx";
import StillLoading from "../../../components/ui/StillLoading.jsx";
import TopLoader from "../../../components/ui/TopLoader.jsx";
import { SMALL_ICON } from "../../../components/ui/iconProps.js";
import useLoad from "../../../hooks/useLoad.js";
import { getInitials } from "../../../lib/getInitials.js";
import AccountCard from "./AccountCard.jsx";
import PermissionsCard from "./PermissionsCard.jsx";
import PermissionsDrawer from "./PermissionsDrawer.jsx";
import ReactivateDialog from "./ReactivateDialog.jsx";
import RecentActivityCard from "./RecentActivityCard.jsx";
import SuspendDialog from "./SuspendDialog.jsx";

const DIALOGS = {
  permissions: PermissionsDrawer,
  suspend: SuspendDialog,
  reactivate: ReactivateDialog,
};

export default function RadiologistDetailPage() {
  const { userId } = useParams();
  const load = useCallback(() => getRadiologist(userId), [userId]);
  const {
    data: radiologist,
    error,
    loading,
    slow,
    reload,
  } = useLoad(load, { isPage: true });
  const [open, setOpen] = useState(null);
  const Dialog = DIALOGS[open];

  // Reloads every time, in case the account was changed somewhere else.
  function closeDialog() {
    setOpen(null);
    reload();
  }

  return (
    <PageLayout section="Radiologists" title={radiologist?.full_name ?? "Radiologist"}>
      {loading && <TopLoader />}
      <Link className="back" to="/admin/radiologists">
        <ArrowLeft {...SMALL_ICON} />
        Radiologists
      </Link>
      {error && <LoadError error={error} onRetry={reload} />}
      {slow && <StillLoading onRetry={reload} />}
      {radiologist && (
        <>
          <Header radiologist={radiologist} onOpen={setOpen} />
          <div className="split">
            <RecentActivityCard radiologist={radiologist} />
            <div className="stack-6">
              <AccountCard radiologist={radiologist} />
              <PermissionsCard radiologist={radiologist} onEdit={() => setOpen("permissions")} />
            </div>
          </div>
          {Dialog && <Dialog radiologist={radiologist} onClose={closeDialog} />}
        </>
      )}
    </PageLayout>
  );
}

function Header({ radiologist, onOpen }) {
  const { account_status: status } = radiologist;
  const button = "mc-btn mc-btn--secondary";
  return (
    <div className="phead">
      <div className="id">
        <span className="av" aria-hidden="true">
          {getInitials(radiologist.full_name)}
        </span>
        <div>
          <h1>{radiologist.full_name}</h1>
          <div className="meta">
            <span>{getRoleName(radiologist)}</span>
            <StatusBadge status={status} />
          </div>
        </div>
      </div>
      <div className="mc-row">
        {(status === "APPROVED" || status === "SUSPENDED") && (
          <button className={button} type="button" onClick={() => onOpen("permissions")}>
            Edit permissions
          </button>
        )}
        {status === "APPROVED" && (
          <button
            className={`${button} mc-btn--danger-text`}
            type="button"
            onClick={() => onOpen("suspend")}
          >
            Suspend account
          </button>
        )}
        {status === "SUSPENDED" && (
          <button className={button} type="button" onClick={() => onOpen("reactivate")}>
            Reactivate account
          </button>
        )}
      </div>
    </div>
  );
}
