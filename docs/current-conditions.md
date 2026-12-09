---
sidebar_position: 5
---

import UserAgentNote from './_user-agent-note.mdx';
import PythonSession from './_python-session.mdx';

# Current Weather Conditions

Get real-time weather observations from nearby weather stations.

<UserAgentNote />

<PythonSession />

## Overview

Current conditions come from actual weather stations (airports, NOAA facilities, etc.) that report observations every hour or more frequently.

Unlike forecasts which predict future weather, observations report what's actually happening right now.

## Finding Weather Stations

You can't get observations directly from coordinates. You must first find nearby weather stations.

### Method 1: From /points Response

The `/points` endpoint includes a link to nearby stations:
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/points/35.9940,-78.8986"
```

Response includes:
```json
{
  "properties": {
    "observationStations": "https://api.weather.gov/gridpoints/RAH/73,57/stations"
  }
}
```

### Method 2: Direct Station Lookup

If you know the station ID (e.g., KRDU for Raleigh-Durham airport):
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/stations/KRDU"
```

## Get List of Nearby Stations

### Endpoint
```
GET /gridpoints/{office}/{x},{y}/stations
```

### Example Request
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/gridpoints/RAH/73,57/stations"
```

### Response
```json
{
  "features": [
    {
      "properties": {
        "stationIdentifier": "KRDU",
        "name": "Raleigh-Durham International Airport",
        "timeZone": "America/New_York",
        "forecast": "https://api.weather.gov/zones/forecast/NCZ041",
        "county": "https://api.weather.gov/zones/county/NCC183"
      }
    },
    {
      "properties": {
        "stationIdentifier": "KTTA",
        "name": "Sanford-Lee County Regional Airport"
      }
    }
    // ... more stations
  ]
}
```

Stations are ordered by distance (closest first).

## Get Latest Observation

### Endpoint
```
GET /stations/{stationId}/observations/latest
```

### Example Request
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/stations/KRDU/observations/latest"
```

### Response
```json
{
  "properties": {
    "timestamp": "2026-02-20T15:51:00+00:00",
    "textDescription": "Partly Cloudy",
    "icon": "https://api.weather.gov/icons/land/day/sct?size=medium",
    "temperature": {
      "unitCode": "wmoUnit:degC",
      "value": 20.0,
      "qualityControl": "V"
    },
    "dewpoint": {
      "unitCode": "wmoUnit:degC",
      "value": 8.9,
      "qualityControl": "V"
    },
    "windDirection": {
      "unitCode": "wmoUnit:degree_(angle)",
      "value": 180,
      "qualityControl": "V"
    },
    "windSpeed": {
      "unitCode": "wmoUnit:km_h-1",
      "value": 14.8,
      "qualityControl": "V"
    },
    "windGust": {
      "unitCode": "wmoUnit:km_h-1",
      "value": null,
      "qualityControl": "Z"
    },
    "barometricPressure": {
      "unitCode": "wmoUnit:Pa",
      "value": 101930,
      "qualityControl": "V"
    },
    "seaLevelPressure": {
      "unitCode": "wmoUnit:Pa",
      "value": 102100,
      "qualityControl": "V"
    },
    "visibility": {
      "unitCode": "wmoUnit:m",
      "value": 16090,
      "qualityControl": "C"
    },
    "relativeHumidity": {
      "unitCode": "wmoUnit:percent",
      "value": 52.4,
      "qualityControl": "C"
    },
    "windChill": {
      "unitCode": "wmoUnit:degC",
      "value": null,
      "qualityControl": "V"
    },
    "heatIndex": {
      "unitCode": "wmoUnit:degC",
      "value": null,
      "qualityControl": "V"
    },
    "cloudLayers": [
      {
        "base": {
          "unitCode": "wmoUnit:m",
          "value": 1370
        },
        "amount": "SCT"
      }
    ]
  }
}
```

### Key Response Fields

| Field | Description |
|-------|-------------|
| `timestamp` | When observation was recorded (ISO 8601) |
| `textDescription` | Human-readable conditions |
| `temperature` | Current temperature |
| `dewpoint` | Dew point temperature |
| `windDirection` | Wind direction in degrees (0-360) |
| `windSpeed` | Wind speed |
| `windGust` | Wind gust speed (if present) |
| `barometricPressure` | Atmospheric pressure |
| `visibility` | Visibility distance |
| `relativeHumidity` | Humidity percentage |
| `windChill` | Wind chill temperature (winter) |
| `heatIndex` | Heat index (summer) |
| `cloudLayers` | Cloud coverage information |

### Understanding Units

All measurements use WMO (World Meteorological Organization) units:

| Field | WMO Unit | Conversion to US Units |
|-------|----------|------------------------|
| Temperature | Celsius | (C × 9/5) + 32 = °F |
| Wind Speed | km/h | km/h × 0.621371 = mph |
| Pressure | Pascals | Pa ÷ 3386.39 = inHg |
| Visibility | meters | m × 0.000621371 = miles |

## Code Examples

### Python: Get Current Conditions
```python
import requests

USER_AGENT = "(myweatherapp.com, contact@example.com)"
headers = {"User-Agent": USER_AGENT}

def celsius_to_fahrenheit(celsius):
    """Convert Celsius to Fahrenheit."""
    if celsius is None:
        return None
    return (celsius * 9/5) + 32

def kmh_to_mph(kmh):
    """Convert km/h to mph."""
    if kmh is None:
        return None
    return kmh * 0.621371

def get_current_conditions(lat, lon):
    """Get current weather conditions for a location."""
    
    # Step 1: Get grid information
    points_url = f"https://api.weather.gov/points/{lat},{lon}"
    points_response = requests.get(points_url, headers=headers)
    
    if points_response.status_code != 200:
        return None
    
    # Step 2: Get nearest stations
    stations_url = points_response.json()['properties']['observationStations']
    stations_response = requests.get(stations_url, headers=headers)
    
    if stations_response.status_code != 200:
        return None
    
    # Step 3: Get first (closest) station
    stations = stations_response.json()['features']
    if not stations:
        return None
    
    station_id = stations[0]['properties']['stationIdentifier']
    
    # Step 4: Get latest observation
    obs_url = f"https://api.weather.gov/stations/{station_id}/observations/latest"
    obs_response = requests.get(obs_url, headers=headers)
    
    if obs_response.status_code != 200:
        return None
    
    return obs_response.json()

# Usage
conditions = get_current_conditions(35.9940, -78.8986)

if conditions:
    props = conditions['properties']
    
    # Convert units
    temp_c = props['temperature']['value']
    temp_f = celsius_to_fahrenheit(temp_c)
    
    wind_kmh = props['windSpeed']['value']
    wind_mph = kmh_to_mph(wind_kmh)
    
    humidity = props['relativeHumidity']['value']
    
    print("Current Conditions:")
    print(f"  Temperature: {temp_f:.1f}°F")
    print(f"  Conditions: {props['textDescription']}")
    print(f"  Humidity: {humidity:.0f}%")
    print(f"  Wind: {wind_mph:.0f} mph")
```

### Python: Complete Current Weather Function
```python
def get_formatted_conditions(lat, lon):
    """Get current conditions with user-friendly formatting."""
    
    conditions = get_current_conditions(lat, lon)
    if not conditions:
        return None
    
    props = conditions['properties']
    
    # Extract and convert values
    temp_c = props['temperature']['value']
    temp_f = celsius_to_fahrenheit(temp_c) if temp_c is not None else None
    
    dewpoint_c = props['dewpoint']['value']
    dewpoint_f = celsius_to_fahrenheit(dewpoint_c) if dewpoint_c is not None else None
    
    wind_kmh = props['windSpeed']['value']
    wind_mph = kmh_to_mph(wind_kmh) if wind_kmh is not None else None
    
    pressure_pa = props['barometricPressure']['value']
    pressure_inhg = pressure_pa / 3386.39 if pressure_pa is not None else None
    
    visibility_m = props['visibility']['value']
    visibility_mi = visibility_m * 0.000621371 if visibility_m is not None else None
    
    wind_dir = props['windDirection']['value']
    
    # Convert wind direction to cardinal
    def deg_to_cardinal(deg):
        if deg is None:
            return "Unknown"
        directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
        idx = round(deg / 45) % 8
        return directions[idx]
    
    return {
        "temperature": temp_f,
        "conditions": props['textDescription'],
        "humidity": props['relativeHumidity']['value'],
        "dewpoint": dewpoint_f,
        "wind_speed": wind_mph,
        "wind_direction": deg_to_cardinal(wind_dir),
        "pressure_inhg": pressure_inhg,
        "visibility_miles": visibility_mi,
        "timestamp": props['timestamp']
    }

# Usage
weather = get_formatted_conditions(35.9940, -78.8986)

def show(label, value, fmt, unit=""):
    """Print a value, or N/A when the station didn't report it."""
    print(f"{label}: {value:{fmt}}{unit}" if value is not None else f"{label}: N/A")

if weather:
    show("Temperature", weather['temperature'], ".1f", "°F")
    print(f"Conditions: {weather['conditions']}")
    show("Humidity", weather['humidity'], ".0f", "%")
    show(f"Wind ({weather['wind_direction']})", weather['wind_speed'], ".0f", " mph")
    show("Pressure", weather['pressure_inhg'], ".2f", " inHg")
```

### JavaScript: Get Current Conditions
```javascript
async function getCurrentConditions(lat, lon) {
  const headers = {
    'User-Agent': '(myweatherapp.com, contact@example.com)'
  };
  
  try {
    // Get grid information
    const pointsUrl = `https://api.weather.gov/points/${lat},${lon}`;
    const pointsResponse = await fetch(pointsUrl, { headers });
    const pointsData = await pointsResponse.json();
    
    // Get stations
    const stationsUrl = pointsData.properties.observationStations;
    const stationsResponse = await fetch(stationsUrl, { headers });
    const stationsData = await stationsResponse.json();
    
    // Get first station
    const stationId = stationsData.features[0].properties.stationIdentifier;
    
    // Get latest observation
    const obsUrl = `https://api.weather.gov/stations/${stationId}/observations/latest`;
    const obsResponse = await fetch(obsUrl, { headers });
    const observation = await obsResponse.json();
    
    return observation;
  } catch (error) {
    console.error('Error:', error);
    return null;
  }
}

// Helper functions
function celsiusToFahrenheit(celsius) {
  return celsius != null ? (celsius * 9/5) + 32 : null;
}

function kmhToMph(kmh) {
  return kmh != null ? kmh * 0.621371 : null;
}

// Usage
getCurrentConditions(35.9940, -78.8986).then(conditions => {
  if (conditions) {
    const props = conditions.properties;
    const tempF = celsiusToFahrenheit(props.temperature.value);
    const windMph = kmhToMph(props.windSpeed.value);
    
    console.log(`Temperature: ${tempF != null ? tempF.toFixed(1) + '°F' : 'N/A'}`);
    console.log(`Conditions: ${props.textDescription}`);
    console.log(`Wind: ${windMph != null ? windMph.toFixed(0) + ' mph' : 'N/A'}`);
  }
});
```

## Get Observation History

You can retrieve past observations from a station.

### Endpoint
```
GET /stations/{stationId}/observations
```

Optional query parameters:
- `start` - Start time (ISO 8601)
- `end` - End time (ISO 8601)
- `limit` - Number of observations (max 500)

### Example: Last 24 Hours
```python
from datetime import datetime, timedelta

def get_observation_history(station_id, hours=24):
    """Get observation history for a station."""
    
    end = datetime.utcnow()
    start = end - timedelta(hours=hours)
    
    url = f"https://api.weather.gov/stations/{station_id}/observations"
    params = {
        "start": start.isoformat() + "Z",
        "end": end.isoformat() + "Z"
    }
    
    response = session.get(url, params=params)
    
    if response.status_code != 200:
        return None
    
    return response.json()

# Usage
history = get_observation_history("KRDU", hours=24)

if history:
    for obs in history['features']:
        props = obs['properties']
        time = props['timestamp']
        temp = celsius_to_fahrenheit(props['temperature']['value'])
        print(f"{time}: {temp:.1f}°F")
```

## Quality Control Codes

Each measurement includes a `qualityControl` field:

| Code | Meaning |
|------|---------|
| `V` | Verified - passed QC levels 1, 2 and 3 |
| `S` | Screened - passed QC levels 1 and 2 |
| `C` | Coarse pass - passed QC level 1 |
| `G` | Subjective good - manually accepted |
| `Q` | Questioned - passed level 1, failed level 2 or 3 |
| `X` | Rejected/erroneous - failed level 1 |
| `B` | Subjective bad - manually rejected |
| `Z` | Preliminary - no QC applied yet |
| `T` | Virtual temperature could not be calculated; QC-passing air temperature returned instead |

Level 1 checks that a value is within valid limits, level 2 checks it against the station's other values and its recent history, and level 3 checks it against nearby stations. These are the [MADIS quality control flags](https://madis.ncep.noaa.gov/madis_sfc_qc_notes.shtml).

**For most applications, use values with `V`, `S`, `C` or `G` quality control.**

## Null Values

Many fields can be `null`:
- `windGust` - Only present during gusty conditions
- `windChill` - Only calculated in cold weather
- `heatIndex` - Only calculated in hot weather
- `cloudLayers` - May be missing in clear conditions

Always check for `null` before using values:
```python
temp = props['temperature']['value']
if temp is not None:
    temp_f = celsius_to_fahrenheit(temp)
else:
    print("Temperature not available")
```

## Station Information

Get details about a specific station:

### Endpoint
```
GET /stations/{stationId}
```

### Example
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/stations/KRDU"
```

Returns:
- Station name and location
- Timezone
- Elevation
- Station type (ASOS, AWOS, etc.)

## Common Issues

### No Recent Observations

Some stations report infrequently or may be offline. If observations are old:
```python
from datetime import datetime, timedelta

def is_observation_recent(observation, max_age_hours=3):
    """Check if observation is recent."""
    timestamp = datetime.fromisoformat(observation['properties']['timestamp'].replace('Z', '+00:00'))
    age = datetime.now(timestamp.tzinfo) - timestamp
    return age < timedelta(hours=max_age_hours)

conditions = get_current_conditions(lat, lon)
if conditions and is_observation_recent(conditions):
    # Use observation
    pass
else:
    print("No recent observations available")
```

### Null Temperature

Occasionally, key values like temperature may be `null` due to equipment issues:
```python
temp = props['temperature']['value']
if temp is None:
    print("Temperature sensor offline - using forecast instead")
    # Fall back to forecast data
```

### Finding Alternative Stations

If the closest station isn't reporting:
```python
def get_working_station(lat, lon):
    """Find nearest station with recent data."""
    
    # Get stations list
    points_response = session.get(
        f"https://api.weather.gov/points/{lat},{lon}"
    )
    stations_url = points_response.json()['properties']['observationStations']
    stations_response = session.get(stations_url)
    stations = stations_response.json()['features']
    
    # Try each station until we find recent data
    for station in stations:
        station_id = station['properties']['stationIdentifier']
        obs_url = f"https://api.weather.gov/stations/{station_id}/observations/latest"
        obs_response = session.get(obs_url)
        
        if obs_response.status_code == 200:
            observation = obs_response.json()
            if is_observation_recent(observation):
                return observation
    
    return None
```

## Caching Recommendations

- **Observations:** Cache for 10-15 minutes (stations typically report hourly)
- **Station lists:** Cache for hours/days (rarely change)

## Next Steps

- [Alerts](./alerts.md) - Get weather warnings and advisories
- [Code Examples](./code-examples.md) - Complete application examples
- [Error Handling](./error-handling.md) - Handle common issues
