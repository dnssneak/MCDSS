# SRDS V2 diagrams

Every diagram in `../MCDSS-SRDS_V2.pdf`, cropped from its page as a PNG so it can be opened directly. The PDF is still the source of truth; "Page" is the number printed on the SRDS page (the PDF viewer shows it 4 pages later).

**Changed in V2** (29 Nov 2026): the class diagram (5.3), the ERD (5.4) and sequence diagrams 5.4.1 to 5.4.5. V2 adds `ActivityLog` and `ChangeRequest`, `isAllowed` on the AppUser–AccessControl link, `phone` on AppUser and `statusReason` on Radiologist; it removes `activityType` and `activityTimestamp` from `DiagnosisHistory` and every `recordActivity()` call from 5.4.1 to 5.4.3. Sequence 5.4.4 now reads the activity log from `ActivityLog`, and 5.4.5 adds the update/delete request step (`ChangeRequest.createRequest()`). The class diagram no longer has `ClinicalRecord.updateClinicalData()`; it was removed by mistake and needs to be put back (`docs/DECISIONS.md`). The ERD also changes some multiplicities: MONITORS is now one-to-many (the only one that affects Phase 1 tables), and so are REFERENCES, TRACKS and both INCLUDES; EXPLAINS allows at most one VisualExplanation; and RETRIEVES FROM needs at least one KnowledgeBase. The requirement and use case text, figure numbers and page numbers are the same as V1; all other diagrams are unchanged.

| File | Figure | Page | Phase 1 |
| --- | --- | --- | --- |
| `fig-2.1-system-design.png` | 2.1 System design | 3 | Overview |
| `fig-3.1-use-case-system.png` | 3.1 Use case diagram of the system | 11 | Yes |
| `fig-3.2-use-case-login.png` | 3.2 UC-01 Login | 12 | Yes |
| `fig-3.3-use-case-register.png` | 3.3 UC-02 Register | 13 | Yes |
| `fig-3.4-use-case-view-scan-report-history.png` | 3.4 UC-03 View scan & report history | 14 | 8th |
| `fig-3.5-use-case-manage-radiologists.png` | 3.5 UC-04 Manage radiologists | 15 | Yes |
| `fig-3.6-use-case-manage-patients.png` | 3.6 UC-05 Manage patients | 16 | Yes |
| `fig-3.7-use-case-enter-clinical-data.png` | 3.7 UC-06 Enter clinical data | 17 | Yes (store only) |
| `fig-3.8-use-case-manage-chest-xray.png` | 3.8 UC-07 Manage chest X-ray | 18 | Yes (upload, view) |
| `fig-3.9-use-case-view-clinical-recommendations.png` | 3.9 UC-08 View clinical recommendations | 19 | 8th |
| `fig-3.10-use-case-view-ai-analysis.png` | 3.10 UC-09 View AI analysis | 20 | 8th |
| `fig-3.11-use-case-manage-reports.png` | 3.11 UC-10 Manage reports | 21 | 8th |
| `fig-5.1-package-diagram.png` | 5.1 Package diagram | 29 | Structure |
| `fig-5.2-deployment-diagram.png` | 5.2 Deployment diagram | 30 | Structure |
| `fig-5.3-class-diagram.png` | 5.3 Class diagram | 31 | Yes |
| `fig-5.4-erd.png` | 5.4 Entity relationship diagram | 32 | Yes |
| `fig-5.4.1-sequence-login.png` | 5.4.1 Sequence: login | 33 | Yes |
| `fig-5.4.2-sequence-register.png` | 5.4.2 Sequence: register | 34 | Yes |
| `fig-5.4.3-sequence-manage-radiologists.png` | 5.4.3 Sequence: manage radiologists | 35 | Yes |
| `fig-5.4.4-sequence-view-scan-report-history.png` | 5.4.4 Sequence: view scan & report history | 36 | 8th |
| `fig-5.4.5-sequence-manage-patients.png` | 5.4.5 Sequence: manage patients | 37 | Yes |
| `fig-5.4.6-sequence-manage-chest-xray.png` | 5.4.6 Sequence: manage chest X-ray | 38 | Yes (up to validation and storage) |
| `fig-5.4.7-sequence-enter-clinical-data.png` | 5.4.7 Sequence: enter clinical data | 39 | Yes (up to storage) |
| `fig-5.4.8-sequence-perform-ai-analysis.png` | 5.4.8 Sequence: perform AI analysis | 40 | 8th |
| `fig-5.4.9-sequence-view-clinical-recommendations.png` | 5.4.9 Sequence: view clinical recommendations | 41 | 8th |
| `fig-5.4.10-sequence-manage-reports.png` | 5.4.10 Sequence: manage reports | 42 | 8th |
| `fig-5.6-state-machine.png` | 5.6 State machine diagram | 43 | Partly (sign in, upload, validation states) |
| `fig-5.7-activity-diagram.png` | 5.7 Activity diagram | 44 | Partly |
