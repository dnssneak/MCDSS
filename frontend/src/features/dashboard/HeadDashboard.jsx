// AD-01 Head Radiologist dashboard, and AD-02 when nothing is waiting (SFR-020).
import AdditionsTable from "./AdditionsTable.jsx";
import DecisionQueue from "./DecisionQueue.jsx";
import HeadMetrics from "./HeadMetrics.jsx";
import NothingWaiting from "./NothingWaiting.jsx";
import RadiologistsCard from "./RadiologistsCard.jsx";

export default function HeadDashboard({ dashboard }) {
  const open = dashboard.pending_registrations + dashboard.pending_requests;
  return (
    <>
      <HeadMetrics dashboard={dashboard} clear={open === 0} />
      {open === 0 ? (
        <NothingWaiting />
      ) : (
        <div className="split">
          <div className="stack-6">
            <DecisionQueue
              open={open}
              registrations={dashboard.registrations}
              requests={dashboard.requests}
            />
            <AdditionsTable additions={dashboard.additions} />
          </div>
          <RadiologistsCard radiologists={dashboard.radiologists} />
        </div>
      )}
    </>
  );
}
