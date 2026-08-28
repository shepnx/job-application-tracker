"""API behavior tests for the Job Application Tracker."""

from datetime import date


def application_payload(**overrides: object) -> dict[str, object]:
    payload: dict[str, object] = {
        "company": "Google",
        "role": "Software Engineer",
        "status": "applied",
        "applied_date": "2026-08-01",
        "salary": "$120,000",
        "notes": "Referred by a former colleague.",
    }
    payload.update(overrides)
    return payload


def test_schema_and_database_create_application(client) -> None:
    response = client.post("/applications", json=application_payload())

    assert response.status_code == 201
    body = response.json()
    assert body["id"] == 1
    assert body["company"] == "Google"
    assert body["applied_date"] == date(2026, 8, 1).isoformat()


def test_validation_rejects_invalid_status_and_blank_company(client) -> None:
    invalid_status = client.post("/applications", json=application_payload(status="pending"))
    blank_company = client.post("/applications", json=application_payload(company="   "))

    assert invalid_status.status_code == 422
    assert blank_company.status_code == 422


def test_get_by_id_update_and_delete(client) -> None:
    created = client.post("/applications", json=application_payload()).json()
    application_id = created["id"]

    fetched = client.get(f"/applications/{application_id}")
    updated = client.patch(
        f"/applications/{application_id}",
        json={"status": "interview", "notes": "Technical screen scheduled."},
    )
    deleted = client.delete(f"/applications/{application_id}")
    missing = client.get(f"/applications/{application_id}")

    assert fetched.status_code == 200
    assert updated.status_code == 200
    assert updated.json()["status"] == "interview"
    assert deleted.status_code == 204
    assert missing.status_code == 404


def test_list_filters_and_search_are_combined(client) -> None:
    client.post("/applications", json=application_payload())
    client.post(
        "/applications",
        json=application_payload(
            company="Microsoft", role="Product Manager", status="interview", applied_date="2026-08-02"
        ),
    )

    by_status = client.get("/applications", params={"status": "interview"})
    by_company = client.get("/applications", params={"search": "google"})
    by_role = client.get("/applications", params={"search": "product"})

    assert [item["company"] for item in by_status.json()] == ["Microsoft"]
    assert [item["company"] for item in by_company.json()] == ["Google"]
    assert [item["role"] for item in by_role.json()] == ["Product Manager"]


def test_stats_returns_all_status_counts(client) -> None:
    client.post("/applications", json=application_payload(status="applied"))
    client.post("/applications", json=application_payload(status="interview"))
    client.post("/applications", json=application_payload(status="interview"))
    client.post("/applications", json=application_payload(status="rejected"))
    client.post("/applications", json=application_payload(status="offer"))

    response = client.get("/stats")

    assert response.status_code == 200
    assert response.json() == {
        "total": 5,
        "applied": 1,
        "interview": 2,
        "rejected": 1,
        "offer": 1,
    }


def test_missing_application_mutations_return_404(client) -> None:
    assert client.patch("/applications/999", json={"status": "offer"}).status_code == 404
    assert client.delete("/applications/999").status_code == 404
