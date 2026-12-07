"""Seed the database with deterministic demo units (fictional projects)."""

import random

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db import Base, SessionLocal, engine
from app.models import Unit, UnitStatus, UnitType

PROJECTS = {
    "Palm Ridge": "PR",
    "Nile Terraces": "NT",
    "Sahel Bay": "SB",
}

# (type, bedrooms range, area range m2, EGP per m2 range)
PROFILES = {
    UnitType.apartment: ((1, 3), (70, 160), (38_000, 55_000)),
    UnitType.duplex: ((3, 4), (180, 260), (42_000, 58_000)),
    UnitType.townhouse: ((3, 4), (200, 280), (45_000, 62_000)),
    UnitType.villa: ((4, 6), (300, 520), (50_000, 75_000)),
}


def build_units(count: int = 60, seed: int = 42) -> list[Unit]:
    rng = random.Random(seed)
    units: list[Unit] = []
    for i in range(1, count + 1):
        project, prefix = rng.choice(list(PROJECTS.items()))
        unit_type = rng.choices(list(PROFILES), weights=[6, 2, 2, 1])[0]
        (bmin, bmax), (amin, amax), (pmin, pmax) = PROFILES[unit_type]
        area = rng.randint(amin, amax)
        price = round(area * rng.randint(pmin, pmax), -4)
        units.append(
            Unit(
                code=f"{prefix}-{i:03d}",
                project=project,
                type=unit_type,
                bedrooms=rng.randint(bmin, bmax),
                area_m2=area,
                price_egp=price,
                delivery_year=rng.randint(2026, 2030),
                status=rng.choices(list(UnitStatus), weights=[7, 2, 1])[0],
            )
        )
    return units


def seed(session: Session) -> int:
    if session.scalar(select(func.count()).select_from(Unit)):
        return 0
    units = build_units()
    session.add_all(units)
    session.commit()
    return len(units)


if __name__ == "__main__":
    Base.metadata.create_all(engine)
    with SessionLocal() as s:
        print(f"Seeded {seed(s)} units")
