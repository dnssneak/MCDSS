"""The demo accounts, patients and clinical records added by seed_demo.py (DECISIONS.md, F17).

Three radiologists besides the one Head Radiologist: one active, one suspended and one waiting
for approval. Emails use example.com, so no real person is ever emailed during the demo.
"""

from app.schemas.clinical_record import SmokingStatus

ACTIVE = {"full_name": "Dr Sana Malik", "email": "sana.malik@example.com", "license": "LN-201"}
SUSPENDED = {
    "full_name": "Dr Hamza Qureshi",
    "email": "hamza.qureshi@example.com",
    "license": "LN-202",
}
PENDING = {"full_name": "Dr Mehwish Riaz", "email": "mehwish.riaz@example.com", "license": "LN-203"}

SUSPENSION_REASON = "Licence renewal is pending with the department."

# (name, age, gender) for each radiologist's patients.
ACTIVE_PATIENTS = [
    ("Ayesha Khan", 46, "Female"),
    ("Muhammad Imran", 62, "Male"),
    ("Saima Bibi", 38, "Female"),
    ("Tariq Mehmood", 54, "Male"),
    ("Fatima Noor", 29, "Female"),
    ("Abdul Rehman", 71, "Male"),
    ("Rukhsana Begum", 67, "Female"),
    ("Usman Ghani", 44, "Male"),
]
SUSPENDED_PATIENTS = [("Zainab Ali", 33, "Female"), ("Imran Shah", 58, "Male")]


def _record(symptoms, vitals, smoking, wbc=None, crp=None, history=None):
    temperature, heart_rate, blood_pressure, respiratory_rate, spo2 = vitals
    return {
        "symptoms": symptoms,
        "temperature": temperature,
        "heart_rate": heart_rate,
        "blood_pressure": blood_pressure,
        "respiratory_rate": respiratory_rate,
        "spo2": spo2,
        "smoking_status": smoking,
        "wbc": wbc,
        "crp": crp,
        "medical_history": history,
    }


# Clinical records by patient name, oldest first. All values are inside the CL-04 ranges.
RECORDS = {
    "Ayesha Khan": [
        _record(
            "Productive cough for ten days, fever and night sweats",
            (38.4, 104, "118/76", 22, 93),
            SmokingStatus.NEVER,
            wbc=13.2,
            crp=86,
            history="Type 2 diabetes for eight years, on metformin.",
        ),
    ],
    "Muhammad Imran": [
        _record(
            "Shortness of breath on exertion and dry cough for three weeks",
            (37.2, 92, "142/88", 20, 94),
            SmokingStatus.CURRENT,
            wbc=9.8,
            crp=24,
            history="Smoker for 30 years. Hypertension, on amlodipine.",
        ),
        _record(
            "Cough improving, still short of breath on stairs",
            (36.9, 86, "136/84", 18, 95),
            SmokingStatus.CURRENT,
            wbc=8.1,
            crp=12,
        ),
    ],
    "Saima Bibi": [
        _record(
            "Fever and right-sided chest pain when breathing in",
            (38.9, 110, "112/70", 24, 92),
            SmokingStatus.NEVER,
            wbc=15.6,
            crp=142,
        ),
    ],
    "Tariq Mehmood": [
        _record(
            "Chronic cough with sputum, worse in the mornings",
            (37.0, 84, "128/82", 18, 95),
            SmokingStatus.FORMER,
            history="Stopped smoking five years ago. COPD.",
        ),
    ],
    "Fatima Noor": [
        _record(
            "Mild cough and sore throat for four days",
            (37.6, 88, "110/72", 16, 98),
            SmokingStatus.NEVER,
        ),
    ],
    "Abdul Rehman": [
        _record(
            "Weight loss, cough with blood-stained sputum for two months",
            (37.8, 96, "124/78", 20, 94),
            SmokingStatus.FORMER,
            wbc=11.4,
            crp=58,
            history="Close contact with a tuberculosis patient last year.",
        ),
    ],
    "Zainab Ali": [
        _record(
            "Wheezing and chest tightness at night",
            (36.8, 90, "116/74", 20, 96),
            SmokingStatus.NEVER,
            history="Asthma since childhood, uses a salbutamol inhaler.",
        ),
    ],
}

# Change requests from the active radiologist. Only one may wait per patient.
UPDATE_WAITING = ("Tariq Mehmood", {"age": 55}, "Age was entered wrong at registration.")
UPDATE_REJECTED = (
    "Fatima Noor",
    {"age": 30},
    "Patient says she turned 30 last month.",
    "The age matches the referral letter. Please check the date of birth with the patient.",
)
DELETION_APPROVED = ("Usman Ghani", "Duplicate of another patient record added by mistake.")
