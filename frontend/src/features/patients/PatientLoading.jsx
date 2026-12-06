// GL-13 Page loading, while a patient's page opens. Links to a patient pass the name along, so it
// can show before the patient loads; an address typed or pasted shows the patient ID instead.
import AnimatedMark from "../../components/ui/AnimatedMark.jsx";
import TopLoader from "../../components/ui/TopLoader.jsx";

export default function PatientLoading({ name }) {
  return (
    <>
      <TopLoader />
      <div className="pageload" role="status">
        <AnimatedMark size="sm" />
        <b>{`Loading ${name}`}</b>
        <p>Getting the patient record, X-rays and clinical records.</p>
      </div>
    </>
  );
}
