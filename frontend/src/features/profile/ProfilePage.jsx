// AC-01 My profile (SFR-003).
import { getMe } from "../../api/users.js";
import PageLayout from "../../components/layout/PageLayout.jsx";
import LoadError from "../../components/ui/LoadError.jsx";
import StillLoading from "../../components/ui/StillLoading.jsx";
import TopLoader from "../../components/ui/TopLoader.jsx";
import useLoad from "../../hooks/useLoad.js";
import AccountCard from "./AccountCard.jsx";
import ChangePasswordCard from "./ChangePasswordCard.jsx";
import DetailsCard from "./DetailsCard.jsx";

export default function ProfilePage() {
  const { data: profile, error, loading, slow, reload } = useLoad(getMe, { isPage: true });

  return (
    <PageLayout section="Account" title="My profile">
      {loading && <TopLoader />}
      <div className="formwrap">
        <div className="mc-pagehead">
          <div>
            <h1>My profile</h1>
            <p>Your account details.</p>
          </div>
        </div>
        {error && <LoadError error={error} onRetry={reload} />}
        {slow && <StillLoading onRetry={reload} />}
        {profile && (
          <>
            <AccountCard profile={profile} />
            <DetailsCard profile={profile} />
          </>
        )}
        {/* Waits for the cards above, so it does not move while in use. */}
        {(profile || error) && <ChangePasswordCard />}
      </div>
    </PageLayout>
  );
}
