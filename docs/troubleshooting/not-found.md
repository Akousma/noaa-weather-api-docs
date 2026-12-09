---
sidebar_position: 3
---

# 404 Not Found

## Problem

Requests return HTTP 404 Not Found:
```json
{
  "correlationId": "xyz789",
  "title": "Data Unavailable",
  "type": "https://api.weather.gov/problems/DataUnavailable",
  "status": 404,
  "detail": "Unable to provide data for requested point"
}
```

## Common Causes

### 1. Coordinates Outside U.S. Territory

**Problem:** Location is outside areas covered by NOAA
```python
# ❌ London, UK - outside NOAA coverage
lat, lon = 51.5074, -0.1278
```

**Solution:** Use locations within U.S. states and territories
```python
# ✅ New York, USA
lat, lon = 40.7128, -74.0060
```

**NOAA Coverage:**
- 50 U.S. states
- Puerto Rico, U.S. Virgin Islands
- Guam, American Samoa
- Northern Mariana Islands
- Some Pacific territories

### 2. Invalid Coordinate Format

**Problem:** Coordinates out of valid range
```python
# ❌ Invalid latitude (must be -90 to 90)
lat = 91.5

# ❌ Invalid longitude (must be -180 to 180)
lon = 200.0

# ❌ Swapped coordinates
lat, lon = -74.0060, 40.7128  # lon, lat instead of lat, lon
```

**Solution:** Validate before making requests
```python
def validate_coordinates(lat, lon):
    """Validate latitude and longitude."""
    if not (-90 <= lat <= 90):
        raise ValueError(f"Latitude {lat} invalid (must be -90 to 90)")
    
    if not (-180 <= lon <= 180):
        raise ValueError(f"Longitude {lon} invalid (must be -180 to 180)")
    
    return True

# Usage
try:
    validate_coordinates(lat, lon)
    weather = get_weather(lat, lon)
except ValueError as e:
    print(f"Invalid coordinates: {e}")
```

### 3. Invalid Grid Coordinates

**Problem:** Attempting to use grid coordinates that don't exist
```python
# ❌ Grid coordinates don't exist
url = "https://api.weather.gov/gridpoints/RAH/999,999/forecast"
```

**Solution:** Always use `/points` endpoint first
```python
# ✅ Get valid grid coordinates
points_url = f"https://api.weather.gov/points/{lat},{lon}"
response = requests.get(points_url, headers=headers)
forecast_url = response.json()['properties']['forecast']
```

### 4. Ocean or Remote Locations

**Problem:** Coordinates in ocean or remote area with no nearby weather office
```python
# ❌ Middle of Pacific Ocean
lat, lon = 0.0, -160.0
```

**Solution:** Use coordinates near populated areas
```python
# ✅ Coastal city
lat, lon = 21.3099, -157.8581  # Honolulu
```

## ✅ Solutions

### Coordinate Validation

Complete validation function:
```python
def validate_us_coordinates(lat, lon):
    """Validate coordinates are in U.S. territory."""
    
    # Basic range check
    if not (-90 <= lat <= 90):
        return False, "Latitude out of range"
    
    if not (-180 <= lon <= 180):
        return False, "Longitude out of range"
    
    # Rough U.S. bounds check
    # Continental US + Alaska + Hawaii + Puerto Rico/USVI + Pacific territories
    in_americas = (17 <= lat <= 72) and (-180 <= lon <= -64)
    in_pacific = (5 <= lat <= 22) and (140 <= lon <= 180)
    if not (in_americas or in_pacific):
        return False, "Coordinates appear outside U.S. territory"
    
    return True, "Valid"

# Usage
valid, message = validate_us_coordinates(lat, lon)
if not valid:
    print(f"Invalid: {message}")
```

### Safe Request Pattern

Handle 404s gracefully:
```python
def get_forecast_safe(lat, lon):
    """Get forecast with 404 handling."""
    
    # Validate first
    valid, message = validate_us_coordinates(lat, lon)
    if not valid:
        return None, f"Validation failed: {message}"
    
    # Get grid information
    points_url = f"https://api.weather.gov/points/{lat},{lon}"
    
    try:
        response = requests.get(points_url, headers=headers, timeout=10)
        
        if response.status_code == 404:
            return None, "Location not found - may be outside NOAA coverage area"
        
        if response.status_code != 200:
            return None, f"Error {response.status_code}"
        
        # Get forecast
        forecast_url = response.json()['properties']['forecast']
        forecast_response = requests.get(forecast_url, headers=headers, timeout=10)
        
        if forecast_response.status_code == 404:
            return None, "Forecast not available for this grid"
        
        if forecast_response.status_code == 200:
            return forecast_response.json(), "Success"
        
        return None, f"Forecast error {forecast_response.status_code}"
        
    except Exception as e:
        return None, f"Request failed: {e}"

# Usage
forecast, message = get_forecast_safe(lat, lon)
if forecast:
    print("Got forecast!")
else:
    print(f"Failed: {message}")
```

## Testing Your Coordinates

### Test Known-Good Location

Use this test to verify your setup works:
```python
def test_known_location():
    """Test with location known to work."""
    # Near Lebanon, Kansas - geographic center of the contiguous US
    lat, lon = 39.7456, -97.0892
    
    response = requests.get(
        f"https://api.weather.gov/points/{lat},{lon}",
        headers={"User-Agent": "(myweatherapp.com, contact@example.com)"},
        timeout=10
    )
    
    if response.status_code == 200:
        print("✅ API working correctly")
        return True
    else:
        print(f"❌ API issue: {response.status_code}")
        return False

test_known_location()
```

If this test **passes** but your coordinates **fail**, the issue is likely your specific location.

### Check Coverage

Quick check if coordinates are likely in coverage:
```python
def check_likely_coverage(lat, lon):
    """Quick check if coordinates likely in NOAA coverage."""
    
    # Continental US (24°N reaches the Florida Keys)
    if (24 <= lat <= 49) and (-125 <= lon <= -66):
        return True, "Continental US"
    
    # Alaska
    if (51 <= lat <= 72) and (-180 <= lon <= -130):
        return True, "Alaska"
    
    # Hawaii
    if (18 <= lat <= 23) and (-161 <= lon <= -154):
        return True, "Hawaii"
    
    # Puerto Rico / Virgin Islands
    if (17 <= lat <= 19) and (-68 <= lon <= -64):
        return True, "Puerto Rico/USVI"
    
    # Guam / Pacific territories
    if (5 <= lat <= 22) and (140 <= lon <= 180):
        return True, "Pacific territories"
    
    return False, "Likely outside coverage"

# Usage
covered, region = check_likely_coverage(lat, lon)
if covered:
    print(f"✅ Coordinates in {region}")
else:
    print(f"⚠️  {region}")
```

## Common Coordinate Issues

### Issue: Decimal Degrees vs DMS

**Problem:** Using Degrees/Minutes/Seconds format
```
❌ 40°42'46"N, 74°0'21"W
```

**Solution:** Convert to decimal degrees
```python
✅ 40.7128, -74.0060
```

**Conversion formula:**
```python
def dms_to_decimal(degrees, minutes, seconds, direction):
    """Convert DMS to decimal degrees."""
    decimal = degrees + (minutes / 60) + (seconds / 3600)
    
    # Make negative for South/West
    if direction in ['S', 'W']:
        decimal = -decimal
    
    return decimal

# Example: 40°42'46"N, 74°0'21"W
lat = dms_to_decimal(40, 42, 46, 'N')  # 40.7128
lon = dms_to_decimal(74, 0, 21, 'W')   # -74.0060
```

### Issue: Address Instead of Coordinates

**Problem:** Trying to use street address
```python
❌ "123 Main St, New York, NY"
```

**Solution:** Use geocoding service first
```python
# Option 1: Use a geocoding service
import requests

def geocode_address(address):
    """Convert address to coordinates using OpenStreetMap."""
    url = "https://nominatim.openstreetmap.org/search"
    params = {
        "q": address,
        "format": "json",
        "limit": 1
    }
    headers = {
        "User-Agent": "(myweatherapp.com, contact@example.com)"
    }
    
    response = requests.get(url, params=params, headers=headers)
    
    if response.status_code == 200 and response.json():
        data = response.json()[0]
        return float(data['lat']), float(data['lon'])
    
    return None, None

# Usage
lat, lon = geocode_address("Empire State Building, New York, NY")
if lat and lon:
    forecast = get_weather(lat, lon)
```

## Diagnostic Steps

If you're getting 404s, follow these steps:

### Step 1: Verify Coordinates
```python
print(f"Latitude: {lat}")
print(f"Longitude: {lon}")
print(f"Valid range: {-90 <= lat <= 90 and -180 <= lon <= 180}")
```

### Step 2: Test with Known Location
```python
# Try the center of the contiguous US (near Lebanon, Kansas)
test_response = requests.get(
    "https://api.weather.gov/points/39.7456,-97.0892",
    headers=headers
)
print(f"Test status: {test_response.status_code}")
```

If test works but yours doesn't → coordinate issue  
If test also fails → API or network issue

### Step 3: Check API Response
```python
response = requests.get(url, headers=headers)
print(f"Status: {response.status_code}")
print(f"Body: {response.text}")
```

Look for error details in the response body.

### Step 4: Verify URL Format
```python
# Correct formats
points_url = f"https://api.weather.gov/points/{lat},{lon}"
grid_url = "https://api.weather.gov/gridpoints/RAH/73,57/forecast"

# Note: No spaces, comma between lat/lon
```

## Related Issues

- [403 Forbidden](./forbidden.md) - User-Agent problems
- [Null Values](./null-values.md) - Data quality issues
- [Diagnostic Flowchart](./diagnostic-flowchart.md) - Full troubleshooting decision tree
