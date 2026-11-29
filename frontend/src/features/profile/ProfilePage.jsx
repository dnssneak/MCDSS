// AC-01 My profile (SFR-003).
import PageLayout from "../../components/layout/PageLayout.jsx";
import ChangePasswordCard from "./ChangePasswordCard.jsx";

export default function ProfilePage() {
  return (
    <PageLayout section="Account" title="My profile">
      <div className="formwrap">
        <div className="mc-pagehead">
          <h1>My profile</h1>
        </div>
        <ChangePasswordCard />
      </div>
    </PageLayout>
  );
}
