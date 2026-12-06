// Props for a link to a patient's page. The name lets GL-13 show it while the page loads, and
// "tab" opens that tab of the patient page, such as "records".
export const patientLink = ({ display_id: displayId, patient_name: name }, page = "", tab) => ({
  to: `/patients/${displayId}${page}`,
  state: { patientName: name, tab },
});
