import pytest

URL = "/api/v1/settings"
DEFAULTS = {
    "language": "en",
    "clock": "24",
    "time_zone": None,
    "weight": "kg",
    "glucose": "mg/dL",
    "blood_pressure": "mmHg",
}


def test_settings_persist(client):
    assert client.get(URL).json() == DEFAULTS
    updated = DEFAULTS | {
        "clock": "12",
        "time_zone": "Asia/Kolkata",
        "weight": "lb",
        "glucose": "mmol/L",
    }
    try:
        assert client.put(URL, json=updated).json() == updated
        assert client.get(URL).json() == updated
    finally:
        assert client.put(URL, json=DEFAULTS).json() == DEFAULTS


@pytest.mark.parametrize(
    "change",
    [
        {"clock": "13"},
        {"language": "de"},
        {"time_zone": "Not/AZone"},
        {"weight": "lbs"},
        {"glucose": "kg"},
        {"blood_pressure": "kPa"},
        {"extra": "unknown"},
    ],
)
def test_invalid_preferences_do_not_change_settings(client, change):
    assert client.put(URL, json=DEFAULTS | change).status_code == 422
    assert client.get(URL).json() == DEFAULTS
