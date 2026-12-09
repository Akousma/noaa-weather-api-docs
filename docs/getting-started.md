---
sidebar_position: 2
---

# Getting Started

Learn how to make your first successful API call and understand the basic workflow.

## No API Key Required

Unlike most weather APIs, the NOAA Weather.gov API requires **no API key or registration**. You can start making requests immediately.

However, you **must** include a User-Agent header identifying your application.

## Required: User-Agent Header

Every request must include a User-Agent that identifies your application:
```
User-Agent: (myweatherapp.com, contact@example.com)
```

**Why?** This helps NOAA:
- Contact you if there's an issue with your application
- Identify and address security events
- Track usage patterns

**Format:**
```
User-Agent: (your-website.com, your-email@example.com)
```

The API only checks that the header is present and not empty, so any string works. A unique one that includes contact information is recommended.

## The Two-Step Process

Getting a forecast requires two API calls:

1. **Convert location to forecast grid** - Use `/points/{lat},{lon}`
2. **Fetch the forecast** - Use the forecast URL from step 1

This two-step process exists because NWS organizes forecasts into grids managed by local Weather Forecast Offices (WFOs).

### Why Two Steps?

Each of the 122 NWS Weather Forecast Offices creates forecasts on their own grid. To get a forecast for a location, you first need to know:
- Which office covers that location
- Which grid cell contains that point

The `/points` endpoint does this conversion for you.

## Your First API Call

Let's get a forecast for Durham, North Carolina (35.9940°N, 78.8986°W).

### Step 1: Get Grid Information
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/points/35.9940,-78.8986"
```

**Response (abbreviated):**
```json
{
  "properties": {
    "gridId": "RAH",
    "gridX": 73,
    "gridY": 57,
    "forecast": "https://api.weather.gov/gridpoints/RAH/73,57/forecast",
    "forecastHourly": "https://api.weather.gov/gridpoints/RAH/73,57/forecast/hourly",
    "forecastGridData": "https://api.weather.gov/gridpoints/RAH/73,57"
  }
}
```

**Key fields:**
- `gridId` - The Weather Forecast Office (RAH = Raleigh)
- `gridX`, `gridY` - Grid coordinates
- `forecast` - URL for 12-hour forecast periods
- `forecastHourly` - URL for hourly forecast
- `forecastGridData` - URL for detailed grid data

### Step 2: Get the Forecast

Use the `forecast` URL from step 1:
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/gridpoints/RAH/73,57/forecast"
```

**Response (abbreviated):**
```json
{
  "properties": {
    "periods": [
      {
        "number": 1,
        "name": "This Afternoon",
        "temperature": 68,
        "temperatureUnit": "F",
        "windSpeed": "5 to 10 mph",
        "windDirection": "S",
        "shortForecast": "Partly Sunny",
        "detailedForecast": "Partly sunny, with a high near 68."
      },
      {
        "number": 2,
        "name": "Tonight",
        "temperature": 52,
        "temperatureUnit": "F",
        "windSpeed": "5 mph",
        "windDirection": "S",
        "shortForecast": "Mostly Cloudy",
        "detailedForecast": "Mostly cloudy, with a low around 52."
      }
      // ... more periods
    ]
  }
}
```

## Code Examples

### Python
```python
import requests

# Configuration
LAT = 35.9940
LON = -78.8986
USER_AGENT = "(myweatherapp.com, contact@example.com)"
headers = {"User-Agent": USER_AGENT}

# Step 1: Get grid information
points_url = f"https://api.weather.gov/points/{LAT},{LON}"
response = requests.get(points_url, headers=headers)

if response.status_code == 200:
    data = response.json()
    forecast_url = data['properties']['forecast']
    
    # Step 2: Get forecast
    forecast_response = requests.get(forecast_url, headers=headers)
    
    if forecast_response.status_code == 200:
        forecast = forecast_response.json()
        
        # Display first forecast period
        period = forecast['properties']['periods'][0]
        print(f"{period['name']}: {period['temperature']}°{period['temperatureUnit']}")
        print(f"{period['detailedForecast']}")
    else:
        print(f"Forecast error: {forecast_response.status_code}")
else:
    print(f"Points error: {response.status_code}")
```

### JavaScript (Node.js)
```javascript
// Node.js 18+ has fetch built in, so no extra package is needed

const LAT = 35.9940;
const LON = -78.8986;
const USER_AGENT = '(myweatherapp.com, contact@example.com)';
const headers = { 'User-Agent': USER_AGENT };

async function getForecast() {
  // Step 1: Get grid information
  const pointsUrl = `https://api.weather.gov/points/${LAT},${LON}`;
  const pointsResponse = await fetch(pointsUrl, { headers });
  
  if (!pointsResponse.ok) {
    console.error(`Points error: ${pointsResponse.status}`);
    return;
  }
  
  const pointsData = await pointsResponse.json();
  const forecastUrl = pointsData.properties.forecast;
  
  // Step 2: Get forecast
  const forecastResponse = await fetch(forecastUrl, { headers });
  
  if (!forecastResponse.ok) {
    console.error(`Forecast error: ${forecastResponse.status}`);
    return;
  }
  
  const forecast = await forecastResponse.json();
  
  // Display first forecast period
  const period = forecast.properties.periods[0];
  console.log(`${period.name}: ${period.temperature}°${period.temperatureUnit}`);
  console.log(period.detailedForecast);
}

getForecast();
```

### JavaScript (Browser)
```javascript
const LAT = 35.9940;
const LON = -78.8986;
const USER_AGENT = '(myweatherapp.com, contact@example.com)';

async function getForecast() {
  try {
    // Step 1: Get grid information
    const pointsUrl = `https://api.weather.gov/points/${LAT},${LON}`;
    const pointsResponse = await fetch(pointsUrl, {
      headers: { 'User-Agent': USER_AGENT }
    });
    
    const pointsData = await pointsResponse.json();
    const forecastUrl = pointsData.properties.forecast;
    
    // Step 2: Get forecast
    const forecastResponse = await fetch(forecastUrl, {
      headers: { 'User-Agent': USER_AGENT }
    });
    
    const forecast = await forecastResponse.json();
    
    // Display forecast
    forecast.properties.periods.forEach(period => {
      console.log(`${period.name}: ${period.temperature}°${period.temperatureUnit}`);
      console.log(period.shortForecast);
    });
  } catch (error) {
    console.error('Error:', error);
  }
}

getForecast();
```

## Understanding the Response

### Points Response

The `/points` response contains:

| Field | Description |
|-------|-------------|
| `gridId` | Weather Forecast Office identifier (e.g., "RAH", "TOP") |
| `gridX`, `gridY` | Grid coordinates for this location |
| `forecast` | URL for 12-hour period forecasts |
| `forecastHourly` | URL for hourly forecasts |
| `forecastGridData` | URL for raw forecast data |
| `observationStations` | URL for nearby weather stations |
| `forecastZone` | URL for forecast zone information |
| `county` | URL for county information |

### Forecast Response

Each forecast period includes:

| Field | Description |
|-------|-------------|
| `number` | Period number (1, 2, 3...) |
| `name` | Period name ("This Afternoon", "Tonight", "Monday") |
| `temperature` | Temperature value |
| `temperatureUnit` | "F" or "C" |
| `windSpeed` | Wind speed with unit (e.g., "5 to 10 mph") |
| `windDirection` | Wind direction (e.g., "S", "NW") |
| `shortForecast` | Brief description (e.g., "Partly Sunny") |
| `detailedForecast` | Full forecast text |

## Caching Grid Information

**Important:** The grid coordinates for a location rarely change, but they can. For this reason:

✅ **Do:** Cache grid information for hours or days to reduce API calls  
❌ **Don't:** Cache forever - check back periodically (e.g., weekly)

**Example caching strategy:**
```python
import time
import json

CACHE_FILE = "grid_cache.json"
CACHE_DURATION = 86400  # 24 hours

def get_cached_grid(lat, lon):
    try:
        with open(CACHE_FILE, 'r') as f:
            cache = json.load(f)
        
        key = f"{lat},{lon}"
        if key in cache:
            data, timestamp = cache[key]
            if time.time() - timestamp < CACHE_DURATION:
                return data
    except FileNotFoundError:
        pass
    
    return None

def cache_grid(lat, lon, data):
    try:
        with open(CACHE_FILE, 'r') as f:
            cache = json.load(f)
    except FileNotFoundError:
        cache = {}
    
    key = f"{lat},{lon}"
    cache[key] = (data, time.time())
    
    with open(CACHE_FILE, 'w') as f:
        json.dump(cache, f)
```

## Common Issues

### 403 Forbidden

**Cause:** Missing or empty User-Agent header

**Solution:** Make sure every request includes a User-Agent header:
```python
headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}
```

### 404 Not Found

**Cause:** Invalid coordinates or grid location

**Solution:** 
- Verify coordinates are in decimal format (35.9940, not 35°59'40")
- Ensure location is within U.S. territory
- Check for typos in lat/lon order

### 500 Internal Server Error

**Cause:** Temporary API issue (rare)

**Solution:** 
- Wait a few seconds and retry
- Check [NOAA status messages](https://www.nco.ncep.noaa.gov/status/messages/)

## Rate Limits

The API has undisclosed rate limits to prevent abuse. For typical use:

- **You won't hit limits** with normal application usage
- **Limits clear within ~5 seconds** if you do hit them
- **Cache responses** to minimize API calls

## Next Steps

- [Understanding Grids](./understanding-grids.md) - Learn how NWS organizes forecast data
- [Forecast](./forecast.md) - Detailed guide to forecast endpoints
- [Current Conditions](./current-conditions.md) - Get real-time weather observations
