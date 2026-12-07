from datetime import datetime
from enum import StrEnum
from typing import Annotated

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints

from app.models import UnitStatus, UnitType


class UnitSort(StrEnum):
    price_asc = "price_asc"
    price_desc = "price_desc"
    area_desc = "area_desc"
    newest_delivery = "newest_delivery"


class UnitOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    project: str
    type: UnitType
    bedrooms: int
    area_m2: int
    price_egp: int
    delivery_year: int
    status: UnitStatus


class UnitPage(BaseModel):
    items: list[UnitOut]
    total: int
    page: int
    page_size: int


class ProjectSummary(BaseModel):
    name: str
    available_units: int
    min_price_egp: int | None


Phone = Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^\+?\d{8,15}$")]
Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120)]


class LeadIn(BaseModel):
    name: Name
    phone: Phone = Field(examples=["+201001234567"])
    email: EmailStr | None = None


class LeadOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    unit_id: int
    name: str
    phone: str
    email: str | None
    created_at: datetime
