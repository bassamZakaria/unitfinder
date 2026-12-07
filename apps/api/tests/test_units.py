from app.models import UnitStatus, UnitType
from app.seed import build_units
from tests.conftest import make_unit


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_filters_and_sorts_units(client, session):
    make_unit(session, price_egp=3_000_000, bedrooms=1)
    make_unit(session, price_egp=9_000_000, bedrooms=4, type=UnitType.villa)
    make_unit(session, price_egp=6_000_000, bedrooms=3, project="Sahel Bay")

    res = client.get("/api/units", params={"min_bedrooms": 2, "sort": "price_desc"})
    assert res.status_code == 200
    body = res.json()
    assert body["total"] == 2
    assert [u["price_egp"] for u in body["items"]] == [9_000_000, 6_000_000]

    res = client.get("/api/units", params={"project": "Sahel Bay"})
    assert [u["project"] for u in res.json()["items"]] == ["Sahel Bay"]


def test_paginates(client, session):
    for i in range(5):
        make_unit(session, price_egp=1_000_000 + i)
    body = client.get("/api/units", params={"page": 2, "page_size": 2}).json()
    assert body["total"] == 5
    assert [u["price_egp"] for u in body["items"]] == [1_000_002, 1_000_003]


def test_rejects_inverted_price_range(client):
    res = client.get("/api/units", params={"min_price": 10, "max_price": 5})
    assert res.status_code == 422


def test_unit_not_found(client):
    assert client.get("/api/units/999").status_code == 404


def test_project_summary_counts_only_available(client, session):
    make_unit(session, price_egp=4_000_000)
    make_unit(session, price_egp=2_000_000, status=UnitStatus.sold)
    make_unit(session, project="Nile Terraces", status=UnitStatus.reserved)

    body = client.get("/api/projects").json()
    assert body == [
        {"name": "Nile Terraces", "available_units": 0, "min_price_egp": None},
        {"name": "Palm Ridge", "available_units": 1, "min_price_egp": 4_000_000},
    ]


def test_seed_is_deterministic():
    a = [(u.code, u.price_egp) for u in build_units()]
    b = [(u.code, u.price_egp) for u in build_units()]
    assert a == b
    assert len({code for code, _ in a}) == len(a)
