// Props for a link to a patient's page. The name lets GL-13 show it while the page loads.
export const patientLink = ({ display_id: displayId, patient_name: name }, page = "") => ({
  to: `/patients/${displayId}${page}`,
  state: { patientName: name },
});
