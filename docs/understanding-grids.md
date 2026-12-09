---
sidebar_position: 3
---

# Understanding Grids

Learn how the National Weather Service organizes forecast data and why the grid system matters.

:::note
Every request needs a `User-Agent` header, or the API rejects it with 403 Forbidden. The examples on this page include one; see [Getting Started](./getting-started.md#required-user-agent-header) for the format.
:::

## Why Grids?

The NWS doesn't create separate forecasts for every city or address. Instead:

1. The U.S. is divided into **122 forecast regions**, each managed by a Weather Forecast Office (WFO)
2. Each WFO creates forecasts on a **grid** covering their region
3. Grid cells are approximately **2.5km x 2.5km** (about 1.5 miles square)

This approach ensures:
- Consistent, high-resolution forecasts
- Efficient data generation
- Local forecaster expertise for each region

## The Three-Part System

Every forecast location is identified by three pieces of information:

### 1. Weather Forecast Office (WFO)

A three-letter identifier for the office that creates forecasts for that region.

**Examples:**
- **RAH** - Raleigh, NC
- **TOP** - Topeka, KS  
- **LOT** - Chicago, IL
- **SEW** - Seattle, WA

[View all 122 WFO locations](https://www.weather.gov/srh/nwsoffices)

### 2. Grid X Coordinate

The horizontal (east-west) position on the office's grid. Ranges from 0 to ~150 depending on office.

### 3. Grid Y Coordinate

The vertical (north-south) position on the office's grid. Ranges from 0 to ~150 depending on office.

## Example: Durham, NC

For Durham, North Carolina (35.9940°N, 78.8986°W):
```
Office:  RAH (Raleigh Weather Forecast Office)
Grid X:  73
Grid Y:  57
```

This means Durham is in grid cell (73, 57) of the Raleigh office's forecast area.

**Forecast URL:**
```
https://api.weather.gov/gridpoints/RAH/73,57/forecast
```

## How to Get Grid Coordinates

You never need to calculate grid coordinates manually. The `/points` endpoint does this for you:
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/points/35.9940,-78.8986"
```

**Response includes:**
```json
{
  "properties": {
    "gridId": "RAH",
    "gridX": 73,
    "gridY": 57
  }
}
```

## Grid Boundaries

Grid boundaries occasionally change when:
- WFO service areas are reorganized
- Grid definitions are updated
- Forecast systems are upgraded

**This is rare** (happens every few years), but it's why you should:
- ✅ Cache grid coordinates for hours/days, not forever
- ✅ Recheck `/points` periodically (weekly or monthly)
- ✅ Handle 404 errors by refreshing grid information

## Visual Understanding

Think of it like a spreadsheet:
```
     X →  70   71   72   73   74   75
  Y
  ↓
  59      [  ] [  ] [  ] [  ] [  ] [  ]
  58      [  ] [  ] [  ] [  ] [  ] [  ]
  57      [  ] [  ] [  ] [🎯] [  ] [  ]  ← Durham is here
  56      [  ] [  ] [  ] [  ] [  ] [  ]
  55      [  ] [  ] [  ] [  ] [  ] [  ]
```

Each cell represents a ~2.5km x 2.5km area with its own forecast.

## Why This Matters for Developers

### 1. Workflow Understanding

You can't just pass coordinates directly to a forecast endpoint. You must:

**Step 1:** Convert coordinates → grid  
**Step 2:** Use grid → get forecast

### 2. Caching Strategy

Since grid coordinates rarely change:
```python
# Good: Cache the grid for a location
grid_cache[location] = {
    "office": "RAH",
    "x": 73,
    "y": 57,
    "cached_at": time.time()
}

# Then use cached values
forecast_url = f"https://api.weather.gov/gridpoints/{office}/{x},{y}/forecast"
```

### 3. Multiple Locations

If you're tracking multiple cities, you need grid coordinates for each:
```python
locations = {
    "Durham, NC": {"office": "RAH", "x": 73, "y": 57},
    "Seattle, WA": {"office": "SEW", "x": 124, "y": 67},
    "Miami, FL": {"office": "MFL", "x": 110, "y": 50}
}
```

## Common Confusion Points

### "Can I skip the /points step?"

**No.** You need grid coordinates to fetch forecasts. The `/points` endpoint is the official way to get them.

### "Can I calculate grid coordinates myself?"

**Not recommended.** The projection and coordinate system are complex. Use `/points` instead.

### "Do grid coordinates change?"

**Rarely.** They're stable for months or years, but can change. Check periodically.

### "What if my location is between grid cells?"

The `/points` endpoint automatically assigns you to the nearest grid cell. NWS forecasters understand this and create forecasts that work for the entire cell.

## Grid-Based Endpoints

All these endpoints use the grid system. In each path, `{office}`, `{x}` and `{y}` are the `gridId`, `gridX` and `gridY` values returned by `/points`:

| Endpoint | Purpose |
|----------|---------|
| `/gridpoints/{office}/{x},{y}/forecast` | 12-hour period forecasts |
| `/gridpoints/{office}/{x},{y}/forecast/hourly` | Hourly forecasts |
| `/gridpoints/{office}/{x},{y}` | Raw forecast data (temperature, precipitation, etc.) |
| `/gridpoints/{office}/{x},{y}/stations` | Nearby weather stations |

## Working Example

Here's a complete workflow showing grid usage:
```python
import requests

USER_AGENT = "(myweatherapp.com, contact@example.com)"
headers = {"User-Agent": USER_AGENT}

def get_forecast_for_location(lat, lon):
    """Get forecast using the grid system."""
    
    # Step 1: Convert coordinates to grid
    points_url = f"https://api.weather.gov/points/{lat},{lon}"
    points_response = requests.get(points_url, headers=headers)
    
    if points_response.status_code != 200:
        print(f"Error getting grid: {points_response.status_code}")
        return None
    
    # Extract grid information
    data = points_response.json()
    office = data['properties']['gridId']
    grid_x = data['properties']['gridX']
    grid_y = data['properties']['gridY']
    
    print(f"Location is in grid: {office} ({grid_x}, {grid_y})")
    
    # Step 2: Get forecast using grid coordinates
    forecast_url = f"https://api.weather.gov/gridpoints/{office}/{grid_x},{grid_y}/forecast"
    forecast_response = requests.get(forecast_url, headers=headers)
    
    if forecast_response.status_code != 200:
        print(f"Error getting forecast: {forecast_response.status_code}")
        return None
    
    return forecast_response.json()

# Usage
forecast = get_forecast_for_location(35.9940, -78.8986)

if forecast:
    for period in forecast['properties']['periods'][:3]:
        print(f"\n{period['name']}:")
        print(f"  Temperature: {period['temperature']}°{period['temperatureUnit']}")
        print(f"  {period['shortForecast']}")
```

## Grid Data vs Forecast

The API provides two levels of detail:

### Forecast Endpoints (User-Friendly)
```
/gridpoints/{office}/{x},{y}/forecast
/gridpoints/{office}/{x},{y}/forecast/hourly
```

Returns human-readable forecast periods with descriptions:
- "Partly sunny, with a high near 68"
- Easy to display to users
- Pre-formatted text

### Grid Data Endpoint (Detailed)
```
/gridpoints/{office}/{x},{y}
```

Returns raw numerical data:
- Temperature values for every hour
- Precipitation probability arrays
- Wind speed/direction arrays
- Designed for advanced visualizations

**Most developers want the forecast endpoints.**

## Coastal Marine Grids

For coastal waters, NWS also creates marine forecast grids. These work the same way but cover ocean areas instead of land.

Access via:
```
/gridpoints/{office}/{x},{y}
```

Look for `forecastOffice` values like:
- **OKX** - New York (covers Atlantic waters)
- **SEW** - Seattle (covers Pacific waters)

## Next Steps

Now that you understand grids, you're ready to:
- [Forecast](./forecast.md) - Get detailed weather forecasts
- [Current Conditions](./current-conditions.md) - Real-time observations
- [Code Examples](./code-examples.md) - Complete working examples
