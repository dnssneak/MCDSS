// Names the request in the reject dialog (AD-21), for example "Update Tariq Mehmood" or
// "Delete chest X-ray XR-00302 of Saima Bibi".
import { REQUEST_TYPES, getSubject } from "./requestTabs.js";

export default function RequestBox({ request }) {
  return (
    <div className="who-box">
      <b>{`${REQUEST_TYPES[request.request_type].verb} ${getSubject(request)}`}</b>
      <span className="muted">{`Requested by ${request.requested_by}`}</span>
    </div>
  );
}
