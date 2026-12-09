---
sidebar_position: 4
---

# Null or Missing Values

:::note
Every request needs a `User-Agent` header, or the API rejects it with 403 Forbidden. Short snippets on this page pass it as `headers`, meaning `headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}`; see [Getting Started](../getting-started.md#required-user-agent-header) for the format.
:::

## Problem

API returns data but some fields are `null`:
```json
{
  "properties": {
    "temperature": {
      "value": null,
      "qualityControl": "Z"
    },
    "windGust": {
      "value": null
    }
  }
}
```

## Why This Happens

Observation data can be null for several reasons:

1. **Sensor malfunction** - Equipment not working
2. **Not applicable** - E.g., wind chill in summer
3. **Quality control failure** - Data didn't pass validation
4. **Station doesn't measure** - Not all stations have all sensors
5. **Temporary data gap** - Brief outage in data transmission

## ✅ Solution: Check Before Using

### Always Handle Null Values
```python
# ❌ WRONG - will crash if null
temp_c = obs['properties']['temperature']['value']
temp_f = (temp_c * 9/5) + 32

# ✅ CORRECT - check for null
temp_c = obs['properties']['temperature']['value']
if temp_c is not None:
    temp_f = (temp_c * 9/5) + 32
else:
    temp_f = None
    print("Temperature data unavailable")
```

### Safe Value Extraction
```python
def safe_get_value(data_dict, key, converter=None):
    """Safely extract value from observation data.
    
    Args:
        data_dict: The data dictionary (e.g., obs['properties']['temperature'])
        key: Key to extract (usually 'value')
        converter: Optional function to convert value
    
    Returns:
        Converted value or None
    """
    value = data_dict.get(key)
    
    if value is None:
        return None
    
    if converter:
        try:
            return converter(value)
        except:
            return None
    
    return value

# Usage
def celsius_to_fahrenheit(c):
    return (c * 9/5) + 32

temp_f = safe_get_value(
    obs['properties']['temperature'],
    'value',
    celsius_to_fahrenheit
)

if temp_f is not None:
    print(f"Temperature: {temp_f:.1f}°F")
else:
    print("Temperature: N/A")
```

## Quality Control Flags

Each observation includes a `qualityControl` flag:

| Flag | Meaning | Action |
|------|---------|--------|
| `V` | Verified - passed QC levels 1, 2 and 3 | ✅ Use the data |
| `S` | Screened - passed QC levels 1 and 2 | ✅ Use the data |
| `C` | Coarse pass - passed QC level 1 | ✅ Use with caution |
| `G` | Subjective good - manually accepted | ✅ Use the data |
| `Q` | Questioned - passed level 1, failed level 2 or 3 | ⚠️ Use only if necessary |
| `X` | Rejected/erroneous - failed level 1 | ❌ Don't use |
| `B` | Subjective bad - manually rejected | ❌ Don't use |
| `Z` | Preliminary - no QC applied yet | ⚠️ Unchecked |

See [Current Conditions](../current-conditions.md#quality-control-codes) for the full list, including `T`.

### Check Quality Before Using
```python
def is_valid_observation(obs_value):
    """Check if observation value is usable.
    
    Args:
        obs_value: Dict with 'value' and 'qualityControl' keys
    
    Returns:
        True if value is usable, False otherwise
    """
    # Check if value exists
    if obs_value.get('value') is None:
        return False
    
    # Check quality control flag
    qc = obs_value.get('qualityControl', 'Z')
    
    # Accept values that passed QC: Verified, Screened, Coarse pass, Subjective good
    return qc in ['V', 'S', 'C', 'G']

# Usage
temp_data = obs['properties']['temperature']

if is_valid_observation(temp_data):
    temp_c = temp_data['value']
    temp_f = (temp_c * 9/5) + 32
    print(f"Temperature: {temp_f:.1f}°F")
else:
    print("Temperature: Not available or failed QC")
```

## Common Null Fields

### Wind Gust

Often null when winds are steady (no gusts):
```python
wind_speed = obs['properties']['windSpeed']['value']
wind_gust = obs['properties']['windGust']['value']

# The API reports wind speed in km/h
if wind_gust is not None:
    print(f"Wind: {wind_speed} km/h, gusts to {wind_gust} km/h")
else:
    print(f"Wind: {wind_speed} km/h")
```

### Wind Chill / Heat Index

Only applicable in certain conditions:
```python
temp = obs['properties']['temperature']['value']
wind_chill = obs['properties']['windChill']['value']
heat_index = obs['properties']['heatIndex']['value']

if wind_chill is not None:
    print(f"Feels like {wind_chill}°C (wind chill)")
elif heat_index is not None:
    print(f"Feels like {heat_index}°C (heat index)")
else:
    print(f"Temperature: {temp}°C")
```

### Precipitation

Null when no precipitation is occurring:
```python
precip_1h = obs['properties'].get('precipitationLastHour', {}).get('value')

if precip_1h is not None and precip_1h > 0:
    print(f"Precipitation: {precip_1h}mm in last hour")
else:
    print("No precipitation")
```

## Fallback Strategies

### Strategy 1: Use Forecast Data

If observations are missing, fall back to forecast. This example assumes the `get_current_conditions` and `get_forecast` helpers from the [Current Conditions](../current-conditions.md) and [Forecast](../forecast.md) guides:
```python
def get_temperature_with_fallback(lat, lon):
    """Get temperature, using forecast if observation unavailable."""
    
    # Try observation first
    current = get_current_conditions(lat, lon)
    if current:
        temp_c = current['properties']['temperature']['value']
        if temp_c is not None:
            return celsius_to_fahrenheit(temp_c), 'observed'
    
    # Fall back to forecast
    forecast = get_forecast(lat, lon)
    if forecast:
        return forecast['properties']['periods'][0]['temperature'], 'forecast'
    
    return None, 'unavailable'

# Usage
temp, source = get_temperature_with_fallback(lat, lon)
if temp is not None:
    print(f"Temperature: {temp}°F ({source})")
```

### Strategy 2: Try Multiple Stations

If closest station has null data, try the next station:
```python
def get_valid_observation(stations_list):
    """Try multiple stations until we get valid data."""
    
    for station in stations_list:
        station_id = station['properties']['stationIdentifier']
        
        try:
            obs_url = f"https://api.weather.gov/stations/{station_id}/observations/latest"
            response = requests.get(obs_url, headers=headers, timeout=5)
            
            if response.status_code == 200:
                obs = response.json()['properties']
                
                # Check if temperature is valid
                if is_valid_observation(obs['temperature']):
                    return obs, station_id
        
        except:
            continue
    
    return None, None

# Usage
obs, station = get_valid_observation(nearby_stations)
if obs:
    print(f"Data from station: {station}")
```

### Strategy 3: Use Older Observations

If latest observation is null, look at recent history:
```python
def get_recent_valid_observation(station_id, hours=3):
    """Get most recent valid observation within N hours."""
    from datetime import datetime, timedelta
    
    # Get observations from last N hours
    end_time = datetime.utcnow()
    start_time = end_time - timedelta(hours=hours)
    
    url = f"https://api.weather.gov/stations/{station_id}/observations"
    params = {
        'start': start_time.isoformat() + 'Z',
        'end': end_time.isoformat() + 'Z'
    }
    
    response = requests.get(url, params=params, headers=headers)
    
    if response.status_code == 200:
        observations = response.json()['features']
        
        # Find first valid observation
        for obs_feature in observations:
            obs = obs_feature['properties']
            if is_valid_observation(obs['temperature']):
                return obs
    
    return None

# Usage
obs = get_recent_valid_observation('KRDU', hours=6)
if obs:
    print(f"Temperature from {obs['timestamp']}")
```

## Display Strategy

### Show "N/A" Instead of Errors
```python
def format_observation_value(obs_value, unit='', converter=None):
    """Format observation value for display.
    
    Returns 'N/A' if value is null or invalid.
    """
    if not is_valid_observation(obs_value):
        return "N/A"
    
    value = obs_value['value']
    
    if converter:
        value = converter(value)
    
    if unit:
        return f"{value:.1f}{unit}"
    
    return f"{value:.1f}"

# Usage
print(f"Temperature: {format_observation_value(obs['temperature'], '°F', celsius_to_fahrenheit)}")
print(f"Humidity: {format_observation_value(obs['relativeHumidity'], '%')}")
print(f"Wind: {format_observation_value(obs['windSpeed'], ' mph', kmh_to_mph)}")
```

Output:
```
Temperature: 72.5°F
Humidity: 55.0%
Wind: N/A
```

## Complete Safe Observation Handler
```python
class SafeObservation:
    """Handle observations with null value protection."""
    
    def __init__(self, obs_data):
        self.data = obs_data
    
    def _get_value(self, field, converter=None, default=None):
        """Get value with null handling."""
        try:
            obs_value = self.data[field]
            
            if not is_valid_observation(obs_value):
                return default
            
            value = obs_value['value']
            
            if converter:
                return converter(value)
            
            return value
        except:
            return default
    
    @property
    def temperature_f(self):
        """Temperature in Fahrenheit or None."""
        return self._get_value(
            'temperature',
            lambda c: (c * 9/5) + 32
        )
    
    @property
    def humidity(self):
        """Humidity percentage or None."""
        return self._get_value('relativeHumidity')
    
    @property
    def wind_speed_mph(self):
        """Wind speed in mph or None."""
        return self._get_value(
            'windSpeed',
            lambda kmh: kmh * 0.621371
        )
    
    def display(self):
        """Display all available data."""
        temp = self.temperature_f
        humidity = self.humidity
        wind = self.wind_speed_mph
        
        print(f"Temperature: {temp:.1f}°F" if temp else "Temperature: N/A")
        print(f"Humidity: {humidity:.0f}%" if humidity else "Humidity: N/A")
        print(f"Wind: {wind:.0f} mph" if wind else "Wind: N/A")

# Usage
obs = SafeObservation(response.json()['properties'])
obs.display()
```

## Related Issues

- [404 Not Found](./not-found.md) - Location problems
- [API Down](./api-down.md) - Service outages
- [Getting Started](../getting-started.md) - Basic setup
