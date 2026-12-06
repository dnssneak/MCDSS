"""Finds and lists patients (searchPatient() in figure 5.4.5, PT-01).

UC-05: a radiologist sees only the patients they added; the Head Radiologist sees all of them.
"""

from collections.abc import Sequence
from enum import StrEnum

from sqlalchemy import Integer, Select, String, cast, func, select
from sqlalchemy.orm import Session

from app.models import AppUser, ChestXRay, ClinicalRecord, Patient, Role

PAGE_SIZE = 8  # rows on PT-01


class PatientSort(StrEnum):
    NEWEST = "newest"
    OLDEST = "oldest"
    NAME = "name"


# "PT-2026-00148", made the same way as format_patient_id(), so patients can be found by it.
DISPLAY_ID = func.concat(
    "PT-",
    cast(func.extract("year", func.timezone("Asia/Karachi", Patient.created_at)), Integer),
    "-",
    func.right(cast(Patient.patient_id, String), 5),
)

RECORD_COUNT = (
    select(func.count())
    .where(ClinicalRecord.patient_id == Patient.patient_id)
    .correlate(Patient)
    .scalar_subquery()
)
XRAY_COUNT = (
    select(func.count())
    .where(ChestXRay.patient_id == Patient.patient_id)
    .correlate(Patient)
    .scalar_subquery()
)

# The patient, who added them, and how many clinical records and chest X-rays they have.
Row = tuple[Patient, str, int, int]


def _build_query(user: AppUser) -> Select[Row]:
    query = select(Patient, AppUser.full_name, RECORD_COUNT, XRAY_COUNT).join(
        AppUser, AppUser.user_id == Patient.created_by
    )
    return _only_visible(query, user)


def _only_visible(query: Select, user: AppUser) -> Select:
    if user.role == Role.HEAD_RADIOLOGIST:
        return query
    return query.where(Patient.created_by == user.user_id)


def _count(session: Session, query: Select) -> int:
    return session.scalar(select(func.count()).select_from(query.subquery()))


def list_patients(
    session: Session,
    user: AppUser,
    search: str,
    gender: str | None,
    sort: PatientSort,
    page: int,
) -> tuple[Sequence[Row], int, int]:
    """One page of patients, how many match, and how many the user can see in all."""
    everyone = _build_query(user)
    query = everyone
    if search:
        query = query.where(
            Patient.patient_name.icontains(search, autoescape=True)
            | DISPLAY_ID.icontains(search, autoescape=True)
        )
    if gender:
        query = query.where(Patient.gender == gender)
    order = {
        PatientSort.NEWEST: (Patient.created_at.desc(),),
        PatientSort.OLDEST: (Patient.created_at.asc(),),
        PatientSort.NAME: (func.lower(Patient.patient_name), Patient.created_at.desc()),
    }[sort]
    # The ID keeps the order the same between pages when two rows tie.
    rows = session.execute(
        query.order_by(*order, Patient.patient_id).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE)
    ).all()
    return rows, _count(session, query), _count(session, everyone)


def find_row(session: Session, display_id: str) -> Row | None:
    """Any patient with this ID. The caller checks whether the user may open it."""
    return session.execute(
        select(Patient, AppUser.full_name, RECORD_COUNT, XRAY_COUNT)
        .join(AppUser, AppUser.user_id == Patient.created_by)
        .where(DISPLAY_ID == display_id)
    ).first()


def is_display_id_taken(session: Session, display_id: str) -> bool:
    return session.scalar(select(select(Patient).where(DISPLAY_ID == display_id).exists()))


def find_duplicate(
    session: Session, user: AppUser, name: str, age: int, gender: str
) -> Row | None:
    """Same name (ignoring case and extra spaces), age and gender, among the patients this user
    can open (DECISIONS.md, 6 Dec 2026). Names are saved with single spaces."""
    query = _build_query(user).where(
        func.lower(Patient.patient_name) == name.lower(),
        Patient.age == age,
        Patient.gender == gender,
    )
    return session.execute(query.order_by(Patient.created_at.desc()).limit(1)).first()

