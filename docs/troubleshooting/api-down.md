---
sidebar_position: 5
---

import UserAgentNote from '../_user-agent-note.mdx';
import PythonSession from '../_python-session.mdx';

# Is the API Down?

<UserAgentNote />

<PythonSession />

## Quick Check

If **all** your requests are failing, the API may be down or experiencing issues.

### ✅ 1-Minute Test

Run this test to verify API availability:
```python
import requests

def check_api_status():
    """Quick API health check."""
    try:
        response = requests.get(
            "https://api.weather.gov/points/39.7456,-97.0892",
            headers={"User-Agent": "(myweatherapp.com, contact@example.com)"},
            timeout=10
        )
        
        if response.status_code == 200:
            print("✅ API is working")
            return True
        elif response.status_code == 503:
            print("❌ API is down (503 Service Unavailable)")
            return False
        elif response.status_code == 500:
            print("⚠️  API has errors (500 Internal Server Error)")
            return False
        else:
            print(f"⚠️  Unexpected status: {response.status_code}")
            return False
    
    except requests.exceptions.Timeout:
        print("❌ API timed out (likely down)")
        return False
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect (check your internet or API is down)")
        return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

check_api_status()
```

## Common Symptoms

### 503 Service Unavailable

**Error:**
```json
{
  "correlationId": "abc123",
  "title": "Service Unavailable",
  "status": 503
}
```

**Causes:**
- Scheduled maintenance
- System overload
- Upstream data source unavailable

### 500 Internal Server Error

**Error:**
```json
{
  "correlationId": "def456",
  "title": "Unexpected Problem",
  "status": 500
}
```

**Causes:**
- Temporary API bug
- Forecast data being updated
- Backend system issue

### Connection Timeouts

**Error:**
```
requests.exceptions.ConnectTimeout: HTTPSConnectionPool...
```

**Causes:**
- API servers not responding
- Network issue between you and API
- High API load

## Official Status Checks

### NOAA Operational Status

Check official NOAA status messages:

**Primary:** https://www.nco.ncep.noaa.gov/status/messages/

These messages announce:
- Scheduled maintenance windows
- System outages
- Performance issues
- Recovery status

### Service Change Notices

Check for planned changes:

**URL:** https://www.weather.gov/notification/

Announces upcoming:
- API updates
- Feature changes
- Deprecations

## Automated Monitoring

### Simple Status Checker

Monitor API health over time:
```python
import requests
import time
from datetime import datetime

def monitor_api(check_interval=60, duration_minutes=60):
    """Monitor API status over time.
    
    Args:
        check_interval: Seconds between checks (default 60)
        duration_minutes: How long to monitor (default 60)
    """
    headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}
    url = "https://api.weather.gov/points/39.7456,-97.0892"
    
    end_time = time.time() + (duration_minutes * 60)
    results = {"success": 0, "failure": 0, "timeout": 0}
    
    print(f"Monitoring API for {duration_minutes} minutes...")
    print(f"Checking every {check_interval} seconds\n")
    
    while time.time() < end_time:
        timestamp = datetime.now().strftime("%H:%M:%S")
        
        try:
            response = requests.get(url, headers=headers, timeout=10)
            
            if response.status_code == 200:
                print(f"[{timestamp}] ✅ OK")
                results["success"] += 1
            else:
                print(f"[{timestamp}] ❌ Error {response.status_code}")
                results["failure"] += 1
        
        except requests.exceptions.Timeout:
            print(f"[{timestamp}] ⏱️  Timeout")
            results["timeout"] += 1
        
        except Exception as e:
            print(f"[{timestamp}] ❌ {type(e).__name__}")
            results["failure"] += 1
        
        time.sleep(check_interval)
    
    # Summary
    total = sum(results.values())
    success_rate = (results["success"] / total * 100) if total > 0 else 0
    
    print(f"\n{'='*50}")
    print(f"Results:")
    print(f"  Success: {results['success']} ({success_rate:.1f}%)")
    print(f"  Failures: {results['failure']}")
    print(f"  Timeouts: {results['timeout']}")
    print(f"{'='*50}")

# Usage: Monitor for 10 minutes, checking every 30 seconds
monitor_api(check_interval=30, duration_minutes=10)
```

### Uptime Checker Script

Save this as `check_noaa_api.py`:
```python
#!/usr/bin/env python3
"""
NOAA API Uptime Checker
Usage: python check_noaa_api.py
"""

import requests
import sys
from datetime import datetime

def check_api():
    """Check API and exit with appropriate code."""
    headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}
    url = "https://api.weather.gov/points/39.7456,-97.0892"
    
    try:
        response = requests.get(url, headers=headers, timeout=10)
        
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        if response.status_code == 200:
            print(f"[{timestamp}] API UP - Status 200")
            sys.exit(0)  # Success
        else:
            print(f"[{timestamp}] API ISSUE - Status {response.status_code}")
            sys.exit(1)  # Failure
    
    except requests.exceptions.Timeout:
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{timestamp}] API DOWN - Timeout")
        sys.exit(1)
    
    except Exception as e:
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{timestamp}] API DOWN - {e}")
        sys.exit(1)

if __name__ == "__main__":
    check_api()
```

Run via cron every 5 minutes:
```bash
*/5 * * * * /usr/bin/python3 /path/to/check_noaa_api.py >> /var/log/noaa_api.log 2>&1
```

## What to Do When API is Down

### 1. Verify It's Not Your Network
```python
def check_network():
    """Verify you can reach the internet."""
    test_sites = [
        "https://www.google.com",
        "https://www.github.com",
        "https://www.noaa.gov"
    ]
    
    for site in test_sites:
        try:
            response = requests.get(site, timeout=5)
            if response.status_code == 200:
                print(f"✅ Can reach {site}")
                return True
        except:
            print(f"❌ Cannot reach {site}")
    
    print("Network appears to be down")
    return False

if not check_network():
    print("Check your internet connection first")
```

### 2. Implement Retry Logic
```python
import time

def request_with_retry(url, max_retries=3, backoff=2):
    """Make request with exponential backoff retry."""
    
    for attempt in range(max_retries):
        try:
            response = session.get(url, timeout=10)
            
            if response.status_code == 200:
                return response
            
            # Server errors - retry
            if response.status_code >= 500:
                if attempt < max_retries - 1:
                    wait_time = backoff ** attempt
                    print(f"Server error, retrying in {wait_time}s...")
                    time.sleep(wait_time)
                    continue
            
            # Other errors - don't retry
            return response
        
        except requests.exceptions.Timeout:
            if attempt < max_retries - 1:
                wait_time = backoff ** attempt
                print(f"Timeout, retrying in {wait_time}s...")
                time.sleep(wait_time)
            else:
                raise
    
    raise Exception("Max retries exceeded")

# Usage
try:
    response = request_with_retry(url)
    data = response.json()
except Exception as e:
    print(f"Request failed after retries: {e}")
```

### 3. Use Cached Data
```python
import json
import time
from pathlib import Path

class CachedWeatherAPI:
    """API client with caching for outages."""
    
    def __init__(self, cache_dir="weather_cache"):
        self.cache_dir = Path(cache_dir)
        self.cache_dir.mkdir(exist_ok=True)
        self.headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}
    
    def _cache_path(self, lat, lon, endpoint):
        """Get cache file path."""
        key = f"{lat}_{lon}_{endpoint}"
        return self.cache_dir / f"{key}.json"
    
    def get_forecast(self, lat, lon, max_cache_age=3600):
        """Get forecast with caching.
        
        Args:
            lat: Latitude
            lon: Longitude
            max_cache_age: Max age of cache in seconds (default 1 hour)
        
        Returns:
            Forecast data or cached data if API is down
        """
        cache_file = self._cache_path(lat, lon, "forecast")
        
        # Try API first
        try:
            # Get grid info
            points_url = f"https://api.weather.gov/points/{lat},{lon}"
            points_response = requests.get(points_url, headers=self.headers, timeout=10)
            
            if points_response.status_code == 200:
                forecast_url = points_response.json()['properties']['forecast']
                forecast_response = requests.get(forecast_url, headers=self.headers, timeout=10)
                
                if forecast_response.status_code == 200:
                    data = forecast_response.json()
                    
                    # Cache the result
                    with open(cache_file, 'w') as f:
                        json.dump({
                            'data': data,
                            'cached_at': time.time()
                        }, f)
                    
                    return data, 'live'
        
        except Exception as e:
            print(f"API request failed: {e}")
        
        # Fall back to cache
        if cache_file.exists():
            with open(cache_file, 'r') as f:
                cached = json.load(f)
                age = time.time() - cached['cached_at']
                
                if age < max_cache_age:
                    print(f"Using cache ({age/60:.0f} minutes old)")
                    return cached['data'], 'cached'
                else:
                    print(f"Cache too old ({age/3600:.1f} hours)")
        
        return None, 'unavailable'

# Usage
api = CachedWeatherAPI()
forecast, source = api.get_forecast(39.7456, -97.0892)

if forecast:
    print(f"Got forecast from {source}")
else:
    print("No data available")
```

### 4. Provide User-Friendly Message
```python
def get_weather_with_messaging(lat, lon):
    """Get weather with user-friendly error messages."""
    
    try:
        weather = get_weather(lat, lon)
        return weather
    
    except requests.exceptions.Timeout:
        return {
            "error": True,
            "message": "Weather service is temporarily slow. Please try again in a few moments.",
            "retry_after": 30
        }
    
    except requests.exceptions.ConnectionError:
        return {
            "error": True,
            "message": "Cannot connect to weather service. Please check your internet connection.",
            "retry_after": 60
        }
    
    except Exception as e:
        if "503" in str(e):
            return {
                "error": True,
                "message": "Weather service is temporarily unavailable. This usually resolves within a few minutes.",
                "retry_after": 300
            }
        elif "500" in str(e):
            return {
                "error": True,
                "message": "Weather service is experiencing technical difficulties. Please try again shortly.",
                "retry_after": 60
            }
        else:
            return {
                "error": True,
                "message": "Unable to retrieve weather data. Please try again later.",
                "retry_after": 300
            }

# Usage
result = get_weather_with_messaging(lat, lon)
if result.get('error'):
    print(result['message'])
    print(f"Suggested retry: {result['retry_after']} seconds")
```

## Expected Downtime

### Maintenance Windows

NOAA typically performs maintenance:
- **Early morning hours** (2-6 AM EST) 
- **Weekdays** more common than weekends
- **Advance notice** via status page

### Peak Load Times

API may be slower during:
- **Severe weather events** - High traffic
- **Hurricane season** - Increased usage
- **Winter storms** - Many simultaneous requests

## Alternative Data Sources

If NOAA API is down for extended period:

### Temporary Alternatives

1. **National Weather Service website** - https://www.weather.gov
   - Manual fallback
   - Always available
   
2. **Weather.gov mobile site** - Can scrape in emergency
   - Not ideal, but works
   - Use only as temporary solution

3. **Commercial APIs** - For mission-critical apps
   - OpenWeatherMap
   - WeatherAPI
   - AccuWeather

**Note:** This guide focuses on NOAA API. Commercial APIs are not free and require API keys.

## Reporting Issues

If you believe there's an API issue:

1. **Verify with test script** above
2. **Check official status** page
3. **Wait 5-10 minutes** (may be temporary)
4. **Report persistent issues** to: nco.ops@noaa.gov

Include:
- Timestamp of issue
- Your location/IP
- Example failing request
- Error messages

## Related Issues

- [Slow Requests](./slow-requests.md) - Timeout problems
- [500 Errors](../error-handling.md#500-internal-server-error) - Server errors
- [Diagnostic Flowchart](./diagnostic-flowchart.md) - Full troubleshooting guide
