// Names the applicant in the approve and reject dialogs (AD-06, AD-07).
export default function ApplicantBox({ registration }) {
  return (
    <div className="who-box">
      <b>{registration.full_name}</b>
      <span className="muted">{registration.email}</span>
    </div>
  );
}
