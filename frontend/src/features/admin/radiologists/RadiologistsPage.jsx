// AD-09 Radiologists, and AD-10 when none match (UC-04, SFR-018).
import { Search } from "lucide-react";
import { useCallback, useState } from "react";
import { getRadiologists } from "../../../api/radiologists.js";
import PageLayout from "../../../components/layout/PageLayout.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import LoadError from "../../../components/ui/LoadError.jsx";
import StillLoading from "../../../components/ui/StillLoading.jsx";
import TopLoader from "../../../components/ui/TopLoader.jsx";
import { SMALL_ICON } from "../../../components/ui/iconProps.js";
import useDebounce from "../../../hooks/useDebounce.js";
import useLoad from "../../../hooks/useLoad.js";
import RadiologistTable from "./RadiologistTable.jsx";

export default function RadiologistsPage() {
  const [searchText, setSearchText] = useState("");
  const [status, setStatus] = useState("");
  const search = useDebounce(searchText.trim());

  // Keeps the search with its results, so the empty message always matches them.
  const load = useCallback(
    async () => ({ search, status, radiologists: await getRadiologists({ search, status }) }),
    [search, status],
  );
  const { data, error, loading, slow, reload } = useLoad(load, { isPage: true });

  function clearFilters() {
    setSearchText("");
    setStatus("");
  }

  return (
    <PageLayout section="Administration" title="Radiologists">
      <div className="mc-pagehead">
        <div>
          <h1>Radiologists</h1>
          <p>Every account in the department, with its status and permissions.</p>
        </div>
      </div>
      {error && <LoadError error={error} onRetry={reload} />}
      <div className="mc-table-wrap" aria-busy={loading}>
        <div className="mc-toolbar">
          <div className="mc-input-icon grow">
            <Search {...SMALL_ICON} />
            <input
              className="mc-input"
              type="search"
              aria-label="Search radiologists"
              placeholder="Search by name or email"
              maxLength={254}
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>
          <select
            className="mc-select mc-select--status"
            aria-label="Status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All statuses</option>
            <option value="APPROVED">Active</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
        {loading && <TopLoader />}
        {slow && <StillLoading onRetry={reload} />}
        {data?.radiologists.length > 0 && <RadiologistTable radiologists={data.radiologists} />}
        {data?.radiologists.length === 0 && <NoMatches {...data} onClear={clearFilters} />}
      </div>
    </PageLayout>
  );
}

function NoMatches({ search, status, onClear }) {
  if (!search && !status) {
    return (
      <EmptyState icon={Search} title="No radiologists yet">
        Radiologists appear here once you decide on their registration.
      </EmptyState>
    );
  }
  return (
    <EmptyState
      icon={Search}
      title={search ? `No radiologists match "${search}"` : "No radiologists have this status"}
      action={{ label: "Clear filters", onClick: onClear }}
    >
      {search ? "Check the spelling or clear the status filter." : "Clear the status filter."}
    </EmptyState>
  );
}
