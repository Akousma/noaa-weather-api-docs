---
sidebar_position: 6
---

import UserAgentNote from './_user-agent-note.mdx';

# Weather Alerts

Get weather watches, warnings, and advisories issued by the National Weather Service.

<UserAgentNote />

## Overview

The NOAA API provides access to active weather alerts including:

- **Warnings** - Imminent or occurring hazardous weather (tornado, severe thunderstorm, flash flood)
- **Watches** - Conditions favorable for hazardous weather
- **Advisories** - Less serious conditions causing inconvenience
- **Statements** - Follow-up information about ongoing events

Alerts are issued by local NWS offices and are the same alerts you see on TV and weather apps.

## Alert Endpoints

### Active Alerts

Get all currently active alerts:
```
GET /alerts/active
```

Example:
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/alerts/active"
```

### Filter by State

Get active alerts for a specific state:
```
GET /alerts/active?area={state}
```

Example (Kansas):
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/alerts/active?area=KS"
```

**State codes:** Use two-letter postal abbreviations (CA, TX, NY, etc.)

### Filter by Point

Get active alerts for a specific location:
```
GET /alerts/active?point={lat},{lon}
```

Example:
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/alerts/active?point=35.9940,-78.8986"
```

### Filter by Zone

Get alerts for a specific NWS forecast zone:
```
GET /alerts/active?zone={zoneId}
```

Example:
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/alerts/active?zone=NCZ041"
```

## Response Structure
```json
{
  "features": [
    {
      "id": "urn:oid:2.49.0.1.840.0.abc123",
      "type": "Feature",
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[lon, lat], [lon, lat], ...]]
      },
      "properties": {
        "id": "urn:oid:2.49.0.1.840.0.abc123",
        "areaDesc": "Durham; Wake; Orange",
        "geocode": {
          "SAME": ["037063", "037183", "037135"],
          "UGC": ["NCC063", "NCC183", "NCC135"]
        },
        "affectedZones": [
          "https://api.weather.gov/zones/county/NCC063",
          "https://api.weather.gov/zones/county/NCC183"
        ],
        "sent": "2026-02-20T10:15:00-05:00",
        "effective": "2026-02-20T10:15:00-05:00",
        "onset": "2026-02-20T14:00:00-05:00",
        "expires": "2026-02-20T22:00:00-05:00",
        "ends": "2026-02-20T22:00:00-05:00",
        "status": "Actual",
        "messageType": "Alert",
        "category": "Met",
        "severity": "Severe",
        "certainty": "Likely",
        "urgency": "Expected",
        "event": "Severe Thunderstorm Warning",
        "sender": "w-nws.webmaster@noaa.gov",
        "senderName": "NWS Raleigh NC",
        "headline": "Severe Thunderstorm Warning issued February 20 at 10:15AM EST until February 20 at 10:00PM EST by NWS Raleigh NC",
        "description": "The National Weather Service in Raleigh has issued a Severe Thunderstorm Warning for Durham County until 10:00 PM EST...",
        "instruction": "For your protection move to an interior room on the lowest floor of a building...",
        "response": "Shelter",
        "parameters": {
          "NWSheadline": ["SEVERE THUNDERSTORM WARNING REMAINS IN EFFECT UNTIL 1000 PM EST"],
          "VTEC": ["/O.NEW.KRAH.SV.W.0042.260220T1515Z-260221T0300Z/"],
          "EAS-ORG": ["WXR"]
        }
      }
    }
    // ... more alerts
  ]
}
```

## Key Alert Fields

| Field | Description |
|-------|-------------|
| `event` | Type of alert ("Tornado Warning", "Winter Storm Watch", etc.) |
| `severity` | "Extreme", "Severe", "Moderate", "Minor", "Unknown" |
| `urgency` | "Immediate", "Expected", "Future", "Past", "Unknown" |
| `certainty` | "Observed", "Likely", "Possible", "Unlikely", "Unknown" |
| `headline` | Brief summary of the alert |
| `description` | Full text description |
| `instruction` | What people should do |
| `areaDesc` | Affected counties/areas (human-readable) |
| `effective` | When alert becomes effective |
| `expires` | When alert expires |
| `onset` | When hazardous conditions expected to begin |
| `ends` | When hazardous conditions expected to end |

## Alert Severity Levels

An alert's `severity` is one of the levels below, or `Unknown` when the issuing office hasn't assigned one.

### Extreme
Life-threatening situation. Examples:
- Tornado Warning
- Flash Flood Warning
- Hurricane Warning

### Severe
Significant threat to life or property. Examples:
- Severe Thunderstorm Warning
- Blizzard Warning
- Ice Storm Warning

### Moderate
Possible threat to life or property. Examples:
- Winter Storm Warning
- Heat Advisory
- Flood Watch

### Minor
Minimal threat. Examples:
- Wind Advisory
- Frost Advisory
- Beach Hazard Statement

## Code Examples

### Python: Get Active Alerts for Location
```python
import requests

USER_AGENT = "(myweatherapp.com, contact@example.com)"
headers = {"User-Agent": USER_AGENT}

def get_active_alerts(lat, lon):
    """Get active weather alerts for a location."""
    
    url = f"https://api.weather.gov/alerts/active?point={lat},{lon}"
    response = requests.get(url, headers=headers)
    
    if response.status_code != 200:
        return None
    
    data = response.json()
    alerts = data['features']
    
    return alerts

# Usage
alerts = get_active_alerts(35.9940, -78.8986)

if alerts:
    print(f"Active Alerts: {len(alerts)}\n")
    for alert in alerts:
        props = alert['properties']
        print(f"{props['event']}")
        print(f"  Severity: {props['severity']}")
        print(f"  Urgency: {props['urgency']}")
        print(f"  Areas: {props['areaDesc']}")
        print(f"  Expires: {props['expires']}")
        print(f"  {props['headline']}\n")
else:
    print("No active alerts")
```

### Python: Check for Severe Alerts
```python
def has_severe_alerts(lat, lon):
    """Check if location has any severe or extreme alerts."""
    
    alerts = get_active_alerts(lat, lon)
    if not alerts:
        return False
    
    severe_alerts = [
        a for a in alerts 
        if a['properties']['severity'] in ['Extreme', 'Severe']
    ]
    
    return len(severe_alerts) > 0

if has_severe_alerts(35.9940, -78.8986):
    print("⚠️  SEVERE WEATHER ALERT!")
```

### Python: Filter by Alert Type
```python
def get_alerts_by_type(lat, lon, event_types):
    """Get alerts of specific types.
    
    Args:
        lat: Latitude
        lon: Longitude
        event_types: List of event types (e.g., ["Tornado Warning", "Severe Thunderstorm Warning"])
    
    Returns:
        List of matching alerts
    """
    alerts = get_active_alerts(lat, lon)
    if not alerts:
        return []
    
    return [
        a for a in alerts 
        if a['properties']['event'] in event_types
    ]

# Check for tornado or severe thunderstorm warnings
dangerous_alerts = get_alerts_by_type(
    35.9940, -78.8986,
    ["Tornado Warning", "Severe Thunderstorm Warning", "Flash Flood Warning"]
)

if dangerous_alerts:
    print("⚠️  DANGEROUS WEATHER!")
    for alert in dangerous_alerts:
        print(f"  - {alert['properties']['event']}")
```

### JavaScript: Display Alerts
```javascript
async function displayAlerts(lat, lon) {
  const headers = {
    'User-Agent': '(myweatherapp.com, contact@example.com)'
  };
  
  try {
    const url = `https://api.weather.gov/alerts/active?point=${lat},${lon}`;
    const response = await fetch(url, { headers });
    const data = await response.json();
    
    const alertsDiv = document.getElementById('alerts');
    
    if (data.features.length === 0) {
      alertsDiv.innerHTML = '<p>No active alerts</p>';
      return;
    }
    
    alertsDiv.innerHTML = '<h2>Active Weather Alerts</h2>';
    
    data.features.forEach(alert => {
      const props = alert.properties;
      const alertDiv = document.createElement('div');
      alertDiv.className = `alert alert-${props.severity.toLowerCase()}`;
      alertDiv.innerHTML = `
        <h3>${props.event}</h3>
        <p><strong>Severity:</strong> ${props.severity}</p>
        <p><strong>Areas:</strong> ${props.areaDesc}</p>
        <p><strong>Expires:</strong> ${new Date(props.expires).toLocaleString()}</p>
        <p>${props.headline}</p>
        <details>
          <summary>More Information</summary>
          <p>${props.description}</p>
          <p><strong>Instructions:</strong> ${props.instruction}</p>
        </details>
      `;
      alertsDiv.appendChild(alertDiv);
    });
  } catch (error) {
    console.error('Error:', error);
  }
}

// Usage
displayAlerts(35.9940, -78.8986);
```

## Alert Types

Common alert types include:

**Severe Weather:**
- Tornado Warning/Watch
- Severe Thunderstorm Warning/Watch
- Flash Flood Warning/Watch

**Winter Weather:**
- Blizzard Warning
- Winter Storm Warning/Watch
- Ice Storm Warning
- Winter Weather Advisory

**Marine:**
- Small Craft Advisory
- Gale Warning
- Storm Warning

**Fire:**
- Red Flag Warning
- Fire Weather Watch

**Heat:**
- Excessive Heat Warning
- Heat Advisory

**Tropical:**
- Hurricane Warning/Watch
- Tropical Storm Warning/Watch

For a complete list, see: https://api.weather.gov/alerts/types

## Alert History

By default, `/alerts/active` shows only currently active alerts. To see recently expired alerts (past 7 days), remove the `/active` part:
```
GET /alerts?area=KS
```

This returns all alerts issued in the past week, including expired ones.

## Filtering Multiple Parameters

Combine filters to narrow results:
```bash
# Severe alerts in Kansas
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/alerts/active?area=KS&severity=Severe"

# Alerts for multiple states
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/alerts/active?area=NC,SC,VA"
```

## CAP Format

Alerts use the Common Alerting Protocol (CAP) format, an international standard for emergency alerts.

For more details on CAP, see: https://vlab.noaa.gov/web/nws-common-alerting-protocol/cap-documentation

## Polling for Updates

To monitor for new alerts:

1. **Poll every 1-5 minutes** for critical applications
2. **Cache the alert IDs** to detect new alerts
3. **Check expiration times** to remove old alerts
```python
import time
from datetime import datetime, timezone

last_alert_ids = set()

while True:
    alerts = get_active_alerts(lat, lon)
    
    # Drop alerts that have already expired
    now = datetime.now(timezone.utc)
    alerts = [a for a in alerts
              if datetime.fromisoformat(a['properties']['expires']) > now]
    
    current_alert_ids = {a['id'] for a in alerts}
    
    # Find new alerts
    new_alerts = current_alert_ids - last_alert_ids
    
    if new_alerts:
        print(f"🚨 {len(new_alerts)} new alert(s)!")
        for alert in alerts:
            if alert['id'] in new_alerts:
                print(f"  - {alert['properties']['event']}")
    
    last_alert_ids = current_alert_ids
    
    time.sleep(300)  # Wait 5 minutes
```

## Best Practices

1. **Don't poll too frequently** - Once every 1-5 minutes is sufficient
2. **Cache alert data** - Reduce API calls by caching for 1-2 minutes
3. **Show the most severe alerts first** - Sort by severity
4. **Include expiration times** - Tell users when alerts expire
5. **Provide full text** - Don't truncate descriptions or instructions
6. **Test with historical data** - Use `/alerts?area=KS` to see recent alerts

## Next Steps

- [Code Examples](./code-examples.md) - Complete working applications
- [Error Handling](./error-handling.md) - Handle common issues gracefully
