from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import case, func, select
from sqlalchemy.orm import Session

from app.db import get_session
from app.models import Unit, UnitStatus, UnitType
from app.schemas import ProjectSummary, UnitOut, UnitPage, UnitSort

router = APIRouter(prefix="/api", tags=["units"])

SessionDep = Annotated[Session, Depends(get_session)]

SORTS = {
    UnitSort.price_asc: (Unit.price_egp.asc(), Unit.id),
    UnitSort.price_desc: (Unit.price_egp.desc(), Unit.id),
    UnitSort.area_desc: (Unit.area_m2.desc(), Unit.id),
    UnitSort.newest_delivery: (Unit.delivery_year.asc(), Unit.id),
}


@router.get("/units", response_model=UnitPage)
def list_units(
    session: SessionDep,
    project: str | None = None,
    type: UnitType | None = None,
    min_bedrooms: Annotated[int | None, Query(ge=0, le=10)] = None,
    min_price: Annotated[int | None, Query(ge=0)] = None,
    max_price: Annotated[int | None, Query(ge=0)] = None,
    status: UnitStatus | None = None,
    sort: UnitSort = UnitSort.price_asc,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=50)] = 12,
) -> UnitPage:
    if min_price is not None and max_price is not None and min_price > max_price:
        raise HTTPException(422, "min_price must not be greater than max_price")

    filters = []
    if project:
        filters.append(Unit.project == project)
    if type:
        filters.append(Unit.type == type)
    if min_bedrooms is not None:
        filters.append(Unit.bedrooms >= min_bedrooms)
    if min_price is not None:
        filters.append(Unit.price_egp >= min_price)
    if max_price is not None:
        filters.append(Unit.price_egp <= max_price)
    if status:
        filters.append(Unit.status == status)

    total = session.scalar(select(func.count()).select_from(Unit).where(*filters)) or 0
    rows = session.scalars(
        select(Unit)
        .where(*filters)
        .order_by(*SORTS[sort])
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()
    return UnitPage(
        items=[UnitOut.model_validate(u) for u in rows],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/units/{unit_id}", response_model=UnitOut)
def get_unit(unit_id: int, session: SessionDep) -> Unit:
    unit = session.get(Unit, unit_id)
    if unit is None:
        raise HTTPException(404, "Unit not found")
    return unit


@router.get("/projects", response_model=list[ProjectSummary])
def list_projects(session: SessionDep) -> list[ProjectSummary]:
    is_available = Unit.status == UnitStatus.available
    rows = session.execute(
        select(
            Unit.project,
            func.sum(case((is_available, 1), else_=0)),
            func.min(case((is_available, Unit.price_egp))),
        )
        .group_by(Unit.project)
        .order_by(Unit.project)
    ).all()
    return [
        ProjectSummary(name=name, available_units=available or 0, min_price_egp=min_price)
        for name, available, min_price in rows
    ]
