---
sidebar_position: 4
---

import UserAgentNote from './_user-agent-note.mdx';
import PythonSession from './_python-session.mdx';

# Weather Forecasts

Get 7-day weather forecasts with 12-hour periods or hourly intervals.

<UserAgentNote />

<PythonSession />

## Overview

The NOAA API provides forecasts in two formats:

1. **12-hour periods** - Standard forecast (Today, Tonight, Tomorrow, etc.)
2. **Hourly** - Hour-by-hour forecast for the next 6-7 days (~156 hours)

Both cover about a week into the future and are updated several times daily by NWS forecasters.

## Forecast Periods (12-Hour)

### Endpoint
```
GET /gridpoints/{office}/{x},{y}/forecast
```

### Getting the URL

Don't construct this URL manually. Get it from `/points`:
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/points/35.9940,-78.8986"
```

Response includes:
```json
{
  "properties": {
    "forecast": "https://api.weather.gov/gridpoints/RAH/73,57/forecast"
  }
}
```

### Example Request
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/gridpoints/RAH/73,57/forecast"
```

### Response Structure
```json
{
  "properties": {
    "updated": "2026-02-20T10:15:00+00:00",
    "units": "us",
    "forecastGenerator": "BaselineForecastGenerator",
    "periods": [
      {
        "number": 1,
        "name": "This Afternoon",
        "startTime": "2026-02-20T14:00:00-05:00",
        "endTime": "2026-02-20T18:00:00-05:00",
        "isDaytime": true,
        "temperature": 68,
        "temperatureUnit": "F",
        "temperatureTrend": null,
        "probabilityOfPrecipitation": {
          "unitCode": "wmoUnit:percent",
          "value": 20
        },
        "dewpoint": {
          "unitCode": "wmoUnit:degC",
          "value": 8.333333333333334
        },
        "relativeHumidity": {
          "unitCode": "wmoUnit:percent",
          "value": 55
        },
        "windSpeed": "5 to 10 mph",
        "windDirection": "S",
        "icon": "https://api.weather.gov/icons/land/day/sct?size=medium",
        "shortForecast": "Partly Sunny",
        "detailedForecast": "Partly sunny, with a high near 68. South wind 5 to 10 mph."
      },
      {
        "number": 2,
        "name": "Tonight",
        "startTime": "2026-02-20T18:00:00-05:00",
        "endTime": "2026-02-21T06:00:00-05:00",
        "isDaytime": false,
        "temperature": 52,
        "temperatureUnit": "F",
        "windSpeed": "5 mph",
        "windDirection": "S",
        "shortForecast": "Mostly Cloudy",
        "detailedForecast": "Mostly cloudy, with a low around 52."
      }
      // ... more periods (typically 14 periods = 7 days)
    ]
  }
}
```

### Key Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `number` | integer | Period sequence number (1, 2, 3...) |
| `name` | string | Period name ("This Afternoon", "Tonight", "Monday") |
| `startTime` | ISO 8601 | When this period begins |
| `endTime` | ISO 8601 | When this period ends |
| `isDaytime` | boolean | true for daytime periods, false for night |
| `temperature` | integer | Temperature value |
| `temperatureUnit` | string | "F" (Fahrenheit) or "C" (Celsius) |
| `temperatureTrend` | string | "rising", "falling", or null |
| `probabilityOfPrecipitation` | object | Chance of rain/snow (0-100%) |
| `windSpeed` | string | Wind speed with unit (e.g., "5 to 10 mph") |
| `windDirection` | string | Compass direction ("N", "S", "SE", "NW") |
| `shortForecast` | string | Brief description ("Partly Sunny") |
| `detailedForecast` | string | Complete forecast text |
| `icon` | string | URL to weather icon image |

## Hourly Forecast

### Endpoint
```
GET /gridpoints/{office}/{x},{y}/forecast/hourly
```

### Getting the URL

From `/points` response:
```json
{
  "properties": {
    "forecastHourly": "https://api.weather.gov/gridpoints/RAH/73,57/forecast/hourly"
  }
}
```

### Example Request
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/gridpoints/RAH/73,57/forecast/hourly"
```

### Response Structure

Similar to 12-hour forecast, but with ~156 periods (one per hour for 6-7 days):
```json
{
  "properties": {
    "periods": [
      {
        "number": 1,
        "name": "",
        "startTime": "2026-02-20T14:00:00-05:00",
        "endTime": "2026-02-20T15:00:00-05:00",
        "isDaytime": true,
        "temperature": 66,
        "temperatureUnit": "F",
        "probabilityOfPrecipitation": {
          "unitCode": "wmoUnit:percent",
          "value": 20
        },
        "windSpeed": "7 mph",
        "windDirection": "S",
        "shortForecast": "Partly Sunny",
        "detailedForecast": ""
      },
      {
        "number": 2,
        "startTime": "2026-02-20T15:00:00-05:00",
        "endTime": "2026-02-20T16:00:00-05:00",
        "temperature": 67,
        "shortForecast": "Partly Sunny"
      }
      // ... ~156 more hourly periods
    ]
  }
}
```

**Note:** Hourly forecasts have empty `name` and `detailedForecast` fields. Use `shortForecast` instead.

## Code Examples

### Python: Get 12-Hour Forecast
```python
import requests
from datetime import datetime

USER_AGENT = "(myweatherapp.com, contact@example.com)"
headers = {"User-Agent": USER_AGENT}

def get_forecast(lat, lon):
    """Get 7-day forecast with 12-hour periods."""
    
    # Get grid information
    points_url = f"https://api.weather.gov/points/{lat},{lon}"
    points_response = requests.get(points_url, headers=headers)
    
    if points_response.status_code != 200:
        return None
    
    # Get forecast URL
    forecast_url = points_response.json()['properties']['forecast']
    
    # Fetch forecast
    forecast_response = requests.get(forecast_url, headers=headers)
    
    if forecast_response.status_code != 200:
        return None
    
    return forecast_response.json()

# Usage
forecast = get_forecast(35.9940, -78.8986)

if forecast:
    print("7-Day Forecast:\n")
    for period in forecast['properties']['periods']:
        print(f"{period['name']}:")
        print(f"  {period['temperature']}°{period['temperatureUnit']}")
        print(f"  {period['shortForecast']}")
        print(f"  {period['detailedForecast']}\n")
```

### Python: Get Hourly Forecast
```python
def get_hourly_forecast(lat, lon, hours=24):
    """Get hourly forecast for next N hours."""
    
    # Get grid information
    points_url = f"https://api.weather.gov/points/{lat},{lon}"
    points_response = session.get(points_url)
    
    if points_response.status_code != 200:
        return None
    
    # Get hourly forecast URL
    forecast_url = points_response.json()['properties']['forecastHourly']
    
    # Fetch forecast
    forecast_response = session.get(forecast_url)
    
    if forecast_response.status_code != 200:
        return None
    
    # Return only requested number of hours
    forecast_data = forecast_response.json()
    forecast_data['properties']['periods'] = forecast_data['properties']['periods'][:hours]
    
    return forecast_data

# Usage
forecast = get_hourly_forecast(35.9940, -78.8986, hours=12)

if forecast:
    print("Next 12 Hours:\n")
    for period in forecast['properties']['periods']:
        time = datetime.fromisoformat(period['startTime'].replace('Z', '+00:00'))
        print(f"{time.strftime('%I:%M %p')}: {period['temperature']}°F, {period['shortForecast']}")
```

### JavaScript: Display Forecast
```javascript
async function displayForecast(lat, lon) {
  const headers = {
    'User-Agent': '(myweatherapp.com, contact@example.com)'
  };
  
  try {
    // Get grid information
    const pointsUrl = `https://api.weather.gov/points/${lat},${lon}`;
    const pointsResponse = await fetch(pointsUrl, { headers });
    const pointsData = await pointsResponse.json();
    
    // Get forecast
    const forecastUrl = pointsData.properties.forecast;
    const forecastResponse = await fetch(forecastUrl, { headers });
    const forecast = await forecastResponse.json();
    
    // Display forecast
    const forecastDiv = document.getElementById('forecast');
    forecast.properties.periods.forEach(period => {
      const periodDiv = document.createElement('div');
      periodDiv.className = 'forecast-period';
      periodDiv.innerHTML = `
        <h3>${period.name}</h3>
        <img src="${period.icon}" alt="${period.shortForecast}">
        <p class="temp">${period.temperature}°${period.temperatureUnit}</p>
        <p>${period.shortForecast}</p>
        <p class="wind">Wind: ${period.windSpeed} ${period.windDirection}</p>
      `;
      forecastDiv.appendChild(periodDiv);
    });
  } catch (error) {
    console.error('Error:', error);
  }
}

// Usage
displayForecast(35.9940, -78.8986);
```

## Common Use Cases

### Get Today's High and Tonight's Low
```python
def get_today_temps(lat, lon):
    forecast = get_forecast(lat, lon)
    if not forecast:
        return None
    
    periods = forecast['properties']['periods']
    
    # First period is typically daytime (high)
    # Second period is typically nighttime (low)
    high = periods[0]['temperature'] if periods[0]['isDaytime'] else periods[1]['temperature']
    low = periods[1]['temperature'] if not periods[1]['isDaytime'] else periods[0]['temperature']
    
    return {"high": high, "low": low}

temps = get_today_temps(35.9940, -78.8986)
print(f"Today: High {temps['high']}°F, Low {temps['low']}°F")
```

### Check for Rain
```python
def will_it_rain(lat, lon, hours=24):
    """Check if rain is likely in next N hours."""
    forecast = get_hourly_forecast(lat, lon, hours)
    if not forecast:
        return None
    
    rain_hours = []
    for period in forecast['properties']['periods']:
        if period.get('probabilityOfPrecipitation', {}).get('value', 0) > 50:
            time = datetime.fromisoformat(period['startTime'].replace('Z', '+00:00'))
            rain_hours.append(time.strftime('%I:%M %p'))
    
    return rain_hours

rain_times = will_it_rain(35.9940, -78.8986, hours=12)
if rain_times:
    print(f"Rain likely at: {', '.join(rain_times)}")
else:
    print("No significant rain expected")
```

### Find Warmest Day This Week
```python
def find_warmest_day(lat, lon):
    forecast = get_forecast(lat, lon)
    if not forecast:
        return None
    
    # Filter to daytime periods only
    daytime_periods = [p for p in forecast['properties']['periods'] if p['isDaytime']]
    
    # Find period with highest temperature
    warmest = max(daytime_periods, key=lambda p: p['temperature'])
    
    return {
        "day": warmest['name'],
        "temperature": warmest['temperature'],
        "forecast": warmest['shortForecast']
    }

warmest = find_warmest_day(35.9940, -78.8986)
print(f"Warmest day: {warmest['day']} - {warmest['temperature']}°F, {warmest['forecast']}")
```

## Weather Icons

Each forecast period includes an icon URL:
```
https://api.weather.gov/icons/land/day/sct?size=medium
```

**Icon sizes:**
- `small` - Small icon
- `medium` - Medium icon (default)
- `large` - Large icon

:::note
The API's OpenAPI specification marks the `/icons` endpoints as deprecated and doesn't list the `size` option, but the API still returns icon URLs ending in `?size=medium` and accepts `small` and `large`. Use the icon URL from the response rather than building your own, so your app keeps working if this changes.
:::

**Icon codes** (in URL):
- `skc` - Clear
- `few` - Few clouds
- `sct` - Scattered clouds
- `bkn` - Broken clouds
- `ovc` - Overcast
- `rain` - Rain
- `snow` - Snow
- `tsra` - Thunderstorm
- And many more, such as `fzra` (freezing rain), `rain_showers` and `wind_sct` (partly cloudy and windy). `GET /icons` lists every code with a description; the spec marks it as deprecated, but it still works.

A code can end with a comma and a number: the chance of precipitation, rounded to the nearest 10%. For example, `rain,80` means rain with an 80% chance.

If the forecast changes during the period, the URL has two codes, one for each part:
```
https://api.weather.gov/icons/land/day/rain,50/tsra_sct,30?size=medium
```
This is the icon for "Chance Light Rain then Chance Showers And Thunderstorms".

## Forecast Updates

Forecasts are updated multiple times per day:
- Typically every 1-3 hours
- More frequently during active weather
- Check the `updated` field in response for last update time

**Caching recommendation:** Cache forecasts for 30-60 minutes.

## Next Steps

- [Current Conditions](./current-conditions.md) - Get real-time observations
- [Alerts](./alerts.md) - Weather warnings and watches
- [Code Examples](./code-examples.md) - Complete working applications
