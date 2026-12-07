from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.db import Base, get_session, make_engine
from app.main import app
from app.models import Unit, UnitStatus, UnitType


@pytest.fixture
def session() -> Iterator[Session]:
    engine = make_engine("sqlite://", poolclass=StaticPool)  # one shared in-memory DB
    Base.metadata.create_all(engine)
    with sessionmaker(bind=engine, expire_on_commit=False)() as s:
        yield s


@pytest.fixture
def client(session: Session) -> Iterator[TestClient]:
    app.dependency_overrides[get_session] = lambda: session
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def make_unit(session: Session, **overrides) -> Unit:
    n = session.query(Unit).count() + 1
    data = dict(
        code=f"T-{n:03d}",
        project="Palm Ridge",
        type=UnitType.apartment,
        bedrooms=2,
        area_m2=120,
        price_egp=5_000_000,
        delivery_year=2027,
        status=UnitStatus.available,
    )
    unit = Unit(**(data | overrides))
    session.add(unit)
    session.commit()
    return unit
