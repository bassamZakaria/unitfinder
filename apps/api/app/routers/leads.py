from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db import get_session
from app.models import Lead, Unit, UnitStatus
from app.schemas import LeadIn, LeadOut

router = APIRouter(prefix="/api", tags=["leads"])

SessionDep = Annotated[Session, Depends(get_session)]


def _existing_lead(session: Session, unit_id: int, phone: str) -> Lead | None:
    return session.scalar(select(Lead).where(Lead.unit_id == unit_id, Lead.phone == phone))


@router.post(
    "/units/{unit_id}/leads",
    response_model=LeadOut,
    status_code=status.HTTP_201_CREATED,
    responses={200: {"description": "Lead already registered for this phone", "model": LeadOut}},
)
def register_interest(unit_id: int, body: LeadIn, response: Response, session: SessionDep) -> Lead:
    unit = session.get(Unit, unit_id)
    if unit is None:
        raise HTTPException(404, "Unit not found")
    if unit.status == UnitStatus.sold:
        raise HTTPException(409, "Unit is already sold")

    # Idempotent: a double-submit returns the original lead instead of a duplicate.
    if existing := _existing_lead(session, unit_id, body.phone):
        response.status_code = status.HTTP_200_OK
        return existing

    lead = Lead(unit_id=unit_id, name=body.name, phone=body.phone, email=body.email)
    session.add(lead)
    try:
        session.commit()
    except IntegrityError:
        # Lost a race with a concurrent identical submit; return the winner.
        session.rollback()
        response.status_code = status.HTTP_200_OK
        existing = _existing_lead(session, unit_id, body.phone)
        assert existing is not None
        return existing
    return lead
