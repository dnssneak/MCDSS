// Names the request in the reject dialog (AD-21), for example "Update Tariq Mehmood".
import { REQUEST_TYPES } from "./requestTabs.js";

export default function RequestBox({ request }) {
  return (
    <div className="who-box">
      <b>{`${REQUEST_TYPES[request.request_type].verb} ${request.patient_name}`}</b>
      <span className="muted">{`Requested by ${request.requested_by}`}</span>
    </div>
  );
}
