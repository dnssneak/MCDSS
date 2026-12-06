// PT-08 Patient page with its Overview, Clinical records, Chest X-rays and History tabs
// (UC-05, figure 5.4.5 viewPatient()). PT-09 for an unknown ID, and Access denied (GL-05) for
// another radiologist's patient. The Head Radiologist edits and deletes directly; the
// radiologist who added the patient sends change requests instead.
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { isHead } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import PageLayout from "../../components/layout/PageLayout.jsx";
import PatientHeader from "../../components/layout/PatientHeader.jsx";
import LoadError from "../../components/ui/LoadError.jsx";
import StillLoading from "../../components/ui/StillLoading.jsx";
import Tabs from "../../components/ui/Tabs.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import { PatientAccessDenied } from "../errors/AccessDeniedPage.jsx";
import DeletePatientDialog from "./DeletePatientDialog.jsx";
import HeadActions from "./HeadActions.jsx";
import HistoryTab from "./HistoryTab.jsx";
import XraysTab from "../chest-xrays/XraysTab.jsx";
import RecordsTab from "../clinical-records/RecordsTab.jsx";
import OverviewTab from "./OverviewTab.jsx";
import PatientLoading from "./PatientLoading.jsx";
import PatientNotFound from "./PatientNotFound.jsx";
import RequestActions, { NotEnabledNote } from "./RequestActions.jsx";
import RequestBanners from "./RequestBanners.jsx";
import RequestDeletionDialog from "./RequestDeletionDialog.jsx";
import usePatient from "./usePatient.js";

const TABS = { overview: OverviewTab, records: RecordsTab, xrays: XraysTab, history: HistoryTab };

export default function PatientDetailPage() {
  const { displayId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: patient, error, slow, reload, name, notFound, denied } = usePatient(displayId, {
    view: true,
  });
  const location = useLocation();
  // A link can open a tab, for example Clinical records after saving a record.
  const [tab, setTab] = useState(location.state?.tab ?? "overview");
  const [deleting, setDeleting] = useState(false);
  const Tab = TABS[tab];
  const head = isHead(user);

  if (denied) {
    return (
      <PageLayout section="Patients" title="Access denied">
        <PatientAccessDenied />
      </PageLayout>
    );
  }

  if (!patient && !error) {
    return (
      <PageLayout section="Patients" title={name}>
        {slow ? <StillLoading onRetry={reload} /> : <PatientLoading name={name} />}
      </PageLayout>
    );
  }

  return (
    <PageLayout section="Patients" title={patient?.patient_name ?? name}>
      <Link className="back" to="/patients">
        <ArrowLeft {...SMALL_ICON} />
        Patients
      </Link>
      {notFound && <PatientNotFound displayId={displayId} />}
      {error && !notFound && <LoadError error={error} onRetry={reload} />}
      {patient && (
        <>
          <div className="stack-4">
            <RequestBanners patient={patient} head={head} />
            <PatientHeader patient={patient}>
              {head ? (
                <HeadActions patient={patient} onDelete={() => setDeleting(true)} />
              ) : (
                <RequestActions
                  patient={patient}
                  user={user}
                  onRequestDeletion={() => setDeleting(true)}
                />
              )}
            </PatientHeader>
            {!head && <NotEnabledNote user={user} />}
            <Tabs
              tabs={[
                { id: "overview", label: "Overview" },
                { id: "records", label: `Clinical records (${patient.record_count})` },
                { id: "xrays", label: `Chest X-rays (${patient.xray_count})` },
                { id: "history", label: "History" },
              ]}
              selected={tab}
              onSelect={setTab}
            />
          </div>
          <Tab patient={patient} onSelectTab={setTab} />
          {deleting && head && (
            <DeletePatientDialog
              patient={patient}
              onCancel={() => setDeleting(false)}
              onDeleted={() => navigate("/patients", { replace: true })}
            />
          )}
          {deleting && !head && (
            <RequestDeletionDialog
              patient={patient}
              onCancel={() => setDeleting(false)}
              onSent={() => {
                setDeleting(false);
                reload();
              }}
            />
          )}
        </>
      )}
    </PageLayout>
  );
}
