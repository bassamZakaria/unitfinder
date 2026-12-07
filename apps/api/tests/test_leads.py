from app.models import UnitStatus
from tests.conftest import make_unit

LEAD = {"name": "Mona Adel", "phone": "+201001234567", "email": "mona@example.com"}


def test_registers_interest(client, session):
    unit = make_unit(session)
    res = client.post(f"/api/units/{unit.id}/leads", json=LEAD)
    assert res.status_code == 201
    assert res.json()["unit_id"] == unit.id


def test_double_submit_is_idempotent(client, session):
    unit = make_unit(session)
    first = client.post(f"/api/units/{unit.id}/leads", json=LEAD)
    second = client.post(f"/api/units/{unit.id}/leads", json=LEAD)
    assert (first.status_code, second.status_code) == (201, 200)
    assert first.json()["id"] == second.json()["id"]


def test_cannot_register_on_sold_unit(client, session):
    unit = make_unit(session, status=UnitStatus.sold)
    assert client.post(f"/api/units/{unit.id}/leads", json=LEAD).status_code == 409


def test_validates_phone_and_name(client, session):
    unit = make_unit(session)
    res = client.post(f"/api/units/{unit.id}/leads", json={"name": "M", "phone": "abc"})
    assert res.status_code == 422
    fields = {err["loc"][-1] for err in res.json()["detail"]}
    assert fields == {"name", "phone"}


def test_unknown_unit(client):
    assert client.post("/api/units/999/leads", json=LEAD).status_code == 404
