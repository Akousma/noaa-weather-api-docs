---
sidebar_position: 8
---

import UserAgentNote from './_user-agent-note.mdx';
import PythonSession from './_python-session.mdx';

# Error Handling

Learn how to handle common errors and build robust applications with the NOAA API.

<UserAgentNote />

<PythonSession />

## HTTP Status Codes

The API uses standard HTTP status codes:

| Code | Status | Meaning |
|------|--------|---------|
| 200 | OK | Request successful |
| 400 | Bad Request | Invalid parameters |
| 403 | Forbidden | Missing or empty User-Agent |
| 404 | Not Found | Resource not found |
| 500 | Internal Server Error | API server error |
| 503 | Service Unavailable | Temporary API outage |

## Common Errors

### 403 Forbidden - Missing User-Agent

**Error:** an HTML page, not JSON:
```html
<HTML><HEAD>
<TITLE>Access Denied</TITLE>
</HEAD><BODY>
<H1>Access Denied</H1>
You don't have permission to access "http://api.weather.gov/points/39.7456,-97.0892" on this server.
...
</BODY></HTML>
```

**Cause:** Missing or empty User-Agent header

**Solution:**
```python
# Always include User-Agent
headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}
response = requests.get(url, headers=headers)
```

### 404 Not Found - Invalid Location

**Error:**
```json
{
  "correlationId": "xyz789",
  "title": "Data Unavailable",
  "type": "https://api.weather.gov/problems/DataUnavailable",
  "status": 404
}
```

**Causes:**
- Coordinates outside U.S. territory
- Invalid lat/lon format
- Grid coordinates don't exist

**Solutions:**
```python
def validate_coordinates(lat, lon):
    """Validate coordinates before API call."""
    if not isinstance(lat, (int, float)) or not isinstance(lon, (int, float)):
        raise ValueError("Coordinates must be numbers")
    
    if not (-90 <= lat <= 90):
        raise ValueError(f"Latitude {lat} invalid (must be -90 to 90)")
    
    if not (-180 <= lon <= 180):
        raise ValueError(f"Longitude {lon} invalid (must be -180 to 180)")
    
    # Rough check for U.S. coverage: states, Puerto Rico/USVI, and Pacific territories
    in_americas = (17 <= lat <= 72) and (-180 <= lon <= -64)
    in_pacific = (5 <= lat <= 22) and (140 <= lon <= 180)
    if not (in_americas or in_pacific):
        raise ValueError("Coordinates appear to be outside U.S. territory")
    
    return True

try:
    validate_coordinates(lat, lon)
    weather = get_weather(lat, lon)
except ValueError as e:
    print(f"Invalid coordinates: {e}")
```

### 500 Internal Server Error

**Error:**
```json
{
  "correlationId": "def456",
  "title": "Unexpected Problem",
  "type": "https://api.weather.gov/problems/UnexpectedProblem",
  "status": 500
}
```

**Causes:**
- Temporary API issue
- Forecast data being updated
- Upstream system problem

**Solution:** Implement retry logic with exponential backoff
```python
import time

def make_request_with_retry(url, headers, max_retries=3):
    """Make request with retry on 500 errors."""
    for attempt in range(max_retries):
        try:
            response = requests.get(url, headers=headers, timeout=10)
            
            if response.status_code == 200:
                return response
            
            elif response.status_code >= 500:
                if attempt < max_retries - 1:
                    wait_time = 2 ** attempt  # 1s, 2s, 4s
                    print(f"Server error, retrying in {wait_time}s...")
                    time.sleep(wait_time)
                    continue
                else:
                    raise Exception(f"Server error after {max_retries} attempts")
            
            else:
                # Other errors, don't retry
                response.raise_for_status()
        
        except requests.exceptions.Timeout:
            if attempt < max_retries - 1:
                print(f"Timeout, retrying...")
                time.sleep(2 ** attempt)
            else:
                raise Exception("Request timed out after retries")
    
    raise Exception("Request failed")

# Usage
try:
    response = make_request_with_retry(url, headers)
    data = response.json()
except Exception as e:
    print(f"Error: {e}")
```

### 503 Service Unavailable

**Causes:**
- API maintenance
- System overload
- Upstream data source unavailable

**Solution:**
```python
def check_api_status():
    """Check if API is available."""
    try:
        response = session.get(
            "https://api.weather.gov",
            timeout=5
        )
        return response.status_code == 200
    except:
        return False

if not check_api_status():
    print("API appears to be down. Check https://www.nco.ncep.noaa.gov/status/messages/")
```

## Network Errors

### Connection Timeout
```python
import requests
from requests.exceptions import Timeout, ConnectionError

def safe_api_call(url, headers, timeout=10):
    """Make API call with timeout handling."""
    try:
        response = requests.get(url, headers=headers, timeout=timeout)
        return response.json()
    except Timeout:
        print("Request timed out")
        return None
    except ConnectionError:
        print("Connection failed. Check internet connection.")
        return None
    except Exception as e:
        print(f"Unexpected error: {e}")
        return None
```

### DNS Resolution Failure
```python
import socket

def check_network():
    """Check if we can reach the API."""
    try:
        socket.gethostbyname("api.weather.gov")
        return True
    except socket.gaierror:
        print("Cannot resolve api.weather.gov. Check network.")
        return False
```

## Data Errors

### Missing or Null Values

Observations often have null values:
```python
def safe_get_temp(obs_data):
    """Safely extract temperature."""
    temp_c = obs_data['properties']['temperature']['value']
    
    if temp_c is None:
        return None
    
    # Convert to Fahrenheit
    return round((temp_c * 9/5) + 32, 1)

# Usage
temp = safe_get_temp(observation)
if temp is not None:
    print(f"Temperature: {temp}°F")
else:
    print("Temperature data unavailable")
```

### Quality Control Flags

Check quality control before using data:
```python
def is_valid_observation(value_obj):
    """Check if observation value is reliable."""
    if value_obj['value'] is None:
        return False
    
    qc = value_obj.get('qualityControl', 'Z')
    return qc in ['V', 'S', 'C', 'G']  # Verified, Screened, Coarse pass, Subjective good

# Usage
temp_obj = obs['properties']['temperature']
if is_valid_observation(temp_obj):
    temp = temp_obj['value']
else:
    print("Temperature failed quality control")
```

## Comprehensive Error Handler
```python
import requests
import time
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class NOAAAPIError(Exception):
    """Base exception for NOAA API errors."""
    pass

class NOAAAPIClient:
    """Robust NOAA API client with error handling."""
    
    def __init__(self, user_agent):
        self.headers = {"User-Agent": user_agent}
        self.max_retries = 3
        self.timeout = 10
    
    def _make_request(self, url):
        """Make API request with error handling."""
        for attempt in range(self.max_retries):
            try:
                logger.debug(f"Requesting: {url} (attempt {attempt + 1})")
                
                response = requests.get(
                    url,
                    headers=self.headers,
                    timeout=self.timeout
                )
                
                if response.status_code == 200:
                    return response.json()
                
                elif response.status_code == 403:
                    raise NOAAAPIError("Access denied: missing or empty User-Agent header")
                
                elif response.status_code == 404:
                    raise NOAAAPIError("Resource not found (invalid location?)")
                
                elif response.status_code >= 500:
                    if attempt < self.max_retries - 1:
                        wait_time = 2 ** attempt
                        logger.warning(f"Server error {response.status_code}, retrying in {wait_time}s")
                        time.sleep(wait_time)
                        continue
                    else:
                        raise NOAAAPIError(f"Server error {response.status_code}")
                
                else:
                    raise NOAAAPIError(f"HTTP {response.status_code}")
            
            except requests.exceptions.Timeout:
                if attempt < self.max_retries - 1:
                    logger.warning("Request timeout, retrying...")
                    time.sleep(2 ** attempt)
                else:
                    raise NOAAAPIError("Request timed out")
            
            except requests.exceptions.ConnectionError:
                raise NOAAAPIError("Connection failed. Check network.")
            
            except requests.exceptions.RequestException as e:
                raise NOAAAPIError(f"Request failed: {e}")
        
        raise NOAAAPIError("Max retries exceeded")
    
    def get_forecast(self, lat, lon):
        """Get forecast with full error handling."""
        try:
            # Validate coordinates
            if not (-90 <= lat <= 90):
                raise ValueError("Invalid latitude")
            if not (-180 <= lon <= 180):
                raise ValueError("Invalid longitude")
            
            # Get grid data
            points_url = f"https://api.weather.gov/points/{lat},{lon}"
            points_data = self._make_request(points_url)
            
            # Get forecast
            forecast_url = points_data['properties']['forecast']
            forecast_data = self._make_request(forecast_url)
            
            return forecast_data['properties']['periods']
        
        except ValueError as e:
            logger.error(f"Validation error: {e}")
            return None
        except NOAAAPIError as e:
            logger.error(f"API error: {e}")
            return None
        except KeyError as e:
            logger.error(f"Unexpected response format: {e}")
            return None
        except Exception as e:
            logger.error(f"Unexpected error: {e}")
            return None


# Usage
client = NOAAAPIClient("(myweatherapp.com, contact@example.com)")
forecast = client.get_forecast(35.9940, -78.8986)

if forecast:
    for period in forecast[:3]:
        print(f"{period['name']}: {period['temperature']}°F")
else:
    print("Failed to get forecast")
```

## Best Practices

### 1. Always Set Timeouts
```python
# Bad - can hang forever
response = session.get(url)

# Good - fails after 10 seconds
response = session.get(url, timeout=10)
```

### 2. Log Errors Properly
```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    filename='weather_app.log'
)

logger = logging.getLogger(__name__)

try:
    weather = get_weather(lat, lon)
except Exception as e:
    logger.error(f"Failed to get weather: {e}", exc_info=True)
```

### 3. Provide User-Friendly Messages
```python
def get_weather_with_messages(lat, lon):
    """Get weather with user-friendly error messages."""
    try:
        return get_weather(lat, lon)
    except requests.exceptions.Timeout:
        return {"error": "Weather service is taking too long to respond. Please try again."}
    except requests.exceptions.ConnectionError:
        return {"error": "Cannot connect to weather service. Check your internet connection."}
    except NOAAAPIError as e:
        if "404" in str(e):
            return {"error": "Location not found. Please check your coordinates."}
        elif "403" in str(e):
            return {"error": "API access denied. This is likely a configuration error."}
        else:
            return {"error": "Weather service temporarily unavailable."}
    except Exception:
        return {"error": "An unexpected error occurred. Please try again later."}
```

### 4. Implement Circuit Breaker

For applications making many requests, implement a circuit breaker:
```python
class CircuitBreaker:
    """Simple circuit breaker pattern."""
    
    def __init__(self, failure_threshold=5, timeout=60):
        self.failure_threshold = failure_threshold
        self.timeout = timeout
        self.failures = 0
        self.last_failure_time = None
        self.state = 'CLOSED'  # CLOSED, OPEN, HALF_OPEN
    
    def call(self, func, *args, **kwargs):
        """Call function with circuit breaker protection."""
        if self.state == 'OPEN':
            if time.time() - self.last_failure_time > self.timeout:
                self.state = 'HALF_OPEN'
            else:
                raise Exception("Circuit breaker OPEN")
        
        try:
            result = func(*args, **kwargs)
            self.on_success()
            return result
        except Exception as e:
            self.on_failure()
            raise
    
    def on_success(self):
        """Reset on successful call."""
        self.failures = 0
        self.state = 'CLOSED'
    
    def on_failure(self):
        """Increment failures."""
        self.failures += 1
        self.last_failure_time = time.time()
        
        if self.failures >= self.failure_threshold:
            self.state = 'OPEN'

# Usage
breaker = CircuitBreaker(failure_threshold=3, timeout=60)

try:
    weather = breaker.call(get_weather, lat, lon)
except Exception as e:
    print(f"Circuit breaker: {e}")
```

## Monitoring API Health

Check the official NOAA status page for outages:

- Status messages: https://www.nco.ncep.noaa.gov/status/messages/
- Service change notices: https://www.weather.gov/notification/

## Summary

Key principles for robust error handling:

1. ✅ Always include User-Agent header
2. ✅ Set request timeouts (10 seconds recommended)
3. ✅ Validate inputs before API calls
4. ✅ Implement retry logic for 500 errors
5. ✅ Handle null/missing data gracefully
6. ✅ Log errors for debugging
7. ✅ Provide user-friendly error messages
8. ✅ Check quality control flags on observations
9. ✅ Implement caching to reduce failed requests
10. ✅ Monitor API health via official channels

Following these practices will make your application resilient and provide a better user experience.
