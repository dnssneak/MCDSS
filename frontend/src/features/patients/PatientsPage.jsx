// PT-01 Patients, with PT-02 when there are none and PT-03 when none match (UC-05, SFR-004,
// figure 5.4.5 searchPatient()). Radiologists see the patients they added; the Head sees all.
import { Plus, Search } from "lucide-react";
import { useCallback, useState } from "react";
import { Link } from "react-router";
import { getPatients } from "../../api/patients.js";
import { can } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import PageLayout from "../../components/layout/PageLayout.jsx";
import LoadError from "../../components/ui/LoadError.jsx";
import StillLoading from "../../components/ui/StillLoading.jsx";
import TopLoader from "../../components/ui/TopLoader.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import useDebounce from "../../hooks/useDebounce.js";
import useLoad from "../../hooks/useLoad.js";
import NoPatients from "./NoPatients.jsx";
import PatientTable from "./PatientTable.jsx";

const START = { search: "", gender: "", sort: "newest" };

export default function PatientsPage() {
  const { user } = useAuth();
  if (!can(user, "VIEW_PATIENTS")) return <AddOnly />;
  return <PatientList />;
}

function PatientList() {
  const [filters, setFilters] = useState(START);
  const [page, setPage] = useState(1);
  const search = useDebounce(filters.search.trim());
  const { gender, sort } = filters;

  // Keeps the search with its results, so the empty message always matches them.
  const load = useCallback(
    async () => ({ search, ...(await getPatients({ search, gender, sort, page })) }),
    [search, gender, sort, page],
  );
  const { data, error, loading, slow, reload } = useLoad(load, { isPage: true });

  function change(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
    setPage(1);
  }

  return (
    <Heading total={data?.overall}>
      {error && <LoadError error={error} onRetry={reload} />}
      <div className="mc-table-wrap" aria-busy={loading}>
        <div className="mc-toolbar">
          <div className="mc-input-icon grow">
            <Search {...SMALL_ICON} />
            <input
              className="mc-input"
              type="search"
              aria-label="Search patients"
              placeholder="Search by name or patient ID"
              maxLength={100}
              value={filters.search}
              onChange={(event) => change("search", event.target.value)}
            />
          </div>
          <select
            className="mc-select mc-select--gender"
            aria-label="Gender"
            value={filters.gender}
            onChange={(event) => change("gender", event.target.value)}
          >
            <option value="">All genders</option>
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Other">Other</option>
          </select>
          <select
            className="mc-select mc-select--sort"
            aria-label="Sort"
            value={filters.sort}
            onChange={(event) => change("sort", event.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name A to Z</option>
          </select>
        </div>
        {loading && <TopLoader />}
        {slow && <StillLoading onRetry={reload} />}
        {data?.total > 0 && (
          <PatientTable
            {...data}
            sortedByName={sort === "name"}
            onSortByName={() => change("sort", "name")}
            onPageChange={setPage}
          />
        )}
        {data?.total === 0 && (
          <NoPatients
            search={data.overall > 0 ? data.search : ""}
            filtered={data.overall > 0}
            onClear={() => {
              setFilters(START);
              setPage(1);
            }}
          />
        )}
      </div>
    </Heading>
  );
}

function Heading({ total, children }) {
  const { user } = useAuth();
  // The design's wording, kept for both roles (DECISIONS.md, 6 Dec 2026).
  const count = total === undefined ? "" : ` ${total} in total.`;
  return (
    <PageLayout title="Patients">
      <div className="mc-pagehead">
        <div>
          <h1>Patients</h1>
          <p>{`Patients you added or examined.${count}`}</p>
        </div>
        {can(user, "ADD_PATIENTS") && (
          <Link className="mc-btn mc-btn--primary" to="/patients/new">
            <Plus {...SMALL_ICON} />
            Add patient
          </Link>
        )}
      </div>
      {children}
    </PageLayout>
  );
}

// Viewing patients is off, but adding them is on (the sidebar hides Patients if both are off).
function AddOnly() {
  return (
    <Heading>
      <p className="muted">This action is not enabled for your account.</p>
    </Heading>
  );
}
