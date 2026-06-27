import os
import tempfile
import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_root_status():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "signal-clone backend"}

def test_register_and_verify():
    register_resp = client.post("/auth/register", json={"username": "tester", "phone": "555-1234"})
    assert register_resp.status_code == 200
    data = register_resp.json()
    assert data["otp"] == "123456"
    verify_resp = client.post("/auth/verify", json={"user_id": data["user_id"], "otp": "123456"})
    assert verify_resp.status_code == 200
    assert verify_resp.json()["token"] == f"token-{data['user_id']}"
