import enum
from datetime import UTC, datetime

from sqlalchemy import CheckConstraint, DateTime, Enum, ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db import Base


class UnitType(enum.StrEnum):
    apartment = "apartment"
    duplex = "duplex"
    townhouse = "townhouse"
    villa = "villa"


class UnitStatus(enum.StrEnum):
    available = "available"
    reserved = "reserved"
    sold = "sold"


class Unit(Base):
    __tablename__ = "units"
    __table_args__ = (
        CheckConstraint("price_egp > 0", name="price_positive"),
        CheckConstraint("area_m2 > 0", name="area_positive"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(String(20), unique=True)
    project: Mapped[str] = mapped_column(String(80), index=True)
    type: Mapped[UnitType] = mapped_column(Enum(UnitType, native_enum=False))
    bedrooms: Mapped[int]
    area_m2: Mapped[int]
    price_egp: Mapped[int] = mapped_column(index=True)
    delivery_year: Mapped[int]
    status: Mapped[UnitStatus] = mapped_column(
        Enum(UnitStatus, native_enum=False), default=UnitStatus.available, index=True
    )

    leads: Mapped[list["Lead"]] = relationship(back_populates="unit")


class Lead(Base):
    __tablename__ = "leads"
    # One lead per phone per unit: re-submitting the form is idempotent.
    __table_args__ = (UniqueConstraint("unit_id", "phone", name="uq_lead_unit_phone"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    unit_id: Mapped[int] = mapped_column(ForeignKey("units.id"), index=True)
    name: Mapped[str] = mapped_column(String(120))
    phone: Mapped[str] = mapped_column(String(20))
    email: Mapped[str | None] = mapped_column(String(254))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(UTC)
    )

    unit: Mapped[Unit] = relationship(back_populates="leads")
