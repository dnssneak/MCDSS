// AD-23 Activity log, and AD-24 when nothing matches. It is read-only (SFR-019, SFR-022).
import { Download } from "lucide-react";
import { useCallback, useState } from "react";
import { useSearchParams } from "react-router";
import { getActivity, getActivityCsv, getActivityOptions } from "../../../api/activity.js";
import PageLayout from "../../../components/layout/PageLayout.jsx";
import Alert from "../../../components/ui/Alert.jsx";
import LoadError from "../../../components/ui/LoadError.jsx";
import StillLoading from "../../../components/ui/StillLoading.jsx";
import TopLoader from "../../../components/ui/TopLoader.jsx";
import { SMALL_ICON } from "../../../components/ui/iconProps.js";
import useAction from "../../../hooks/useAction.js";
import useLoad from "../../../hooks/useLoad.js";
import { saveFile } from "../../../lib/saveFile.js";
import ActivityFilters from "./ActivityFilters.jsx";
import ActivityTable from "./ActivityTable.jsx";
import NoActivity from "./NoActivity.jsx";
import { NO_FILTERS, getStartFilters, hasWrongDates } from "./activityFilters.js";

export default function ActivityLogPage() {
  // "Full log" on a radiologist's page opens the log for that radiologist.
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => getStartFilters(searchParams.get("user")));
  const [page, setPage] = useState(1);
  const wrongDates = hasWrongDates(filters);

  const options = useLoad(getActivityOptions);
  // Keeps the filters with their results, so the table and messages always match them.
  const load = useCallback(
    async () =>
      wrongDates ? null : { filters, page, ...(await getActivity(filters, page)) },
    [filters, page, wrongDates],
  );
  const { data, error, loading, slow, reload } = useLoad(load, { isPage: true });
  const download = useAction(async () =>
    saveFile(await getActivityCsv(filters), "activity-log.csv"),
  );

  function changeFilters(next) {
    setFilters(next);
    setPage(1);
  }

  return (
    <PageLayout section="Administration" title="Activity log">
      <div className="mc-pagehead">
        <div>
          <h1>Activity log</h1>
          <p>Every action radiologists take in MCDSS. Read-only.</p>
        </div>
        <button
          className="mc-btn mc-btn--secondary"
          type="button"
          disabled={wrongDates}
          aria-busy={download.busy || undefined}
          onClick={download.run}
        >
          {download.busy ? (
            <span className="mc-spinner" aria-hidden="true" />
          ) : (
            <Download {...SMALL_ICON} />
          )}
          Export CSV
        </button>
      </div>
      {wrongDates && <Alert title="The first date must be on or before the second date" />}
      {download.error && (
        <Alert title="Could not export the activity log">{download.error.message}</Alert>
      )}
      {options.error && <LoadError error={options.error} onRetry={options.reload} />}
      {error && <LoadError error={error} onRetry={reload} />}
      <div className="mc-table-wrap" aria-busy={loading}>
        <ActivityFilters filters={filters} options={options.data} onChange={changeFilters} />
        {loading && <TopLoader />}
        {slow && <StillLoading onRetry={reload} />}
        {data?.total > 0 && <ActivityTable {...data} onPageChange={setPage} />}
        {data?.total === 0 && (
          <NoActivity
            filters={data.filters}
            users={options.data?.users}
            onClear={() => changeFilters(NO_FILTERS)}
          />
        )}
      </div>
    </PageLayout>
  );
}
