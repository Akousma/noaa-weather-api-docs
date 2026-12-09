---
sidebar_position: 6
---

# Slow or Timeout Errors

:::note
Every request needs a `User-Agent` header, or the API rejects it with 403 Forbidden. Short snippets on this page pass it as `headers`, meaning `headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}`; see [Getting Started](../getting-started.md#required-user-agent-header) for the format.
:::

## Problem

Requests are timing out or taking too long:
```
requests.exceptions.Timeout: HTTPSConnectionPool...
```

or
```
requests.exceptions.ConnectTimeout: ...
```

## Common Causes

### 1. No Timeout Set

**Problem:** Request waits forever
```python
# ❌ BAD - will hang indefinitely
response = requests.get(url, headers=headers)
```

**Solution:** Always set a timeout
```python
# ✅ GOOD - fails after 10 seconds
response = requests.get(url, headers=headers, timeout=10)
```

### 2. Timeout Too Short

**Problem:** Timeout set too aggressively
```python
# ❌ TOO SHORT - API needs time to respond
response = requests.get(url, headers=headers, timeout=1)
```

**Solution:** Use reasonable timeout (10+ seconds)
```python
# ✅ GOOD - gives API reasonable time
response = requests.get(url, headers=headers, timeout=10)
```

### 3. Network Issues

**Problem:** Slow internet connection or network path

**Test your connection:**
```python
import time
import requests

def test_connection_speed():
    """Test network speed to API."""
    url = "https://api.weather.gov"
    headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}
    
    start = time.time()
    try:
        response = requests.get(url, headers=headers, timeout=30)
        elapsed = time.time() - start
        
        print(f"Connection time: {elapsed:.2f}s")
        
        if elapsed < 1:
            print("✅ Connection is fast")
        elif elapsed < 3:
            print("⚠️  Connection is slow")
        else:
            print("❌ Connection is very slow")
        
        return elapsed
    
    except Exception as e:
        print(f"❌ Connection failed: {e}")
        return None

test_connection_speed()
```

### 4. API Under Load

**Problem:** API is experiencing high traffic

**Symptoms:**
- Normally fast requests become slow
- Intermittent timeouts
- Sometimes works, sometimes doesn't

**Solution:** Implement retry with backoff
```python
import time

def request_with_backoff(url, headers, max_retries=3):
    """Make request with exponential backoff."""
    
    for attempt in range(max_retries):
        try:
            timeout = 10 + (attempt * 5)  # Increase timeout each retry
            response = requests.get(url, headers=headers, timeout=timeout)
            return response
        
        except requests.exceptions.Timeout:
            if attempt < max_retries - 1:
                wait = 2 ** attempt  # 1s, 2s, 4s
                print(f"Timeout, retrying in {wait}s...")
                time.sleep(wait)
            else:
                raise
    
    raise Exception("Max retries exceeded")
```

## ✅ Solutions

### Set Appropriate Timeouts
```python
# Recommended timeout values
TIMEOUT_CONNECT = 10  # Time to establish connection
TIMEOUT_READ = 30     # Time to read response

# Use tuple for separate connect/read timeouts
response = requests.get(
    url,
    headers=headers,
    timeout=(TIMEOUT_CONNECT, TIMEOUT_READ)
)
```

### Handle Timeouts Gracefully
```python
def get_weather_safe(lat, lon, timeout=10):
    """Get weather with timeout handling."""
    
    try:
        points_url = f"https://api.weather.gov/points/{lat},{lon}"
        response = requests.get(
            points_url,
            headers=headers,
            timeout=timeout
        )
        
        if response.status_code == 200:
            return response.json(), None
        else:
            return None, f"HTTP {response.status_code}"
    
    except requests.exceptions.ConnectTimeout:
        return None, "Connection timeout - couldn't reach server"
    
    except requests.exceptions.ReadTimeout:
        return None, "Read timeout - server didn't respond in time"
    
    except requests.exceptions.Timeout:
        return None, "Request timeout"
    
    except Exception as e:
        return None, f"Error: {e}"

# Usage
data, error = get_weather_safe(lat, lon)
if data:
    print("Success!")
else:
    print(f"Failed: {error}")
```

### Use Connection Pooling

Reuse connections for faster requests:
```python
import requests

# Create a session for connection pooling
session = requests.Session()
session.headers.update({"User-Agent": "(myweatherapp.com, contact@example.com)"})

def get_weather_pooled(lat, lon):
    """Use session for connection reuse."""
    points_url = f"https://api.weather.gov/points/{lat},{lon}"
    
    # First request
    points_response = session.get(points_url, timeout=10)
    forecast_url = points_response.json()['properties']['forecast']
    
    # Second request reuses connection (faster!)
    forecast_response = session.get(forecast_url, timeout=10)
    return forecast_response.json()

# Much faster for multiple requests
for location in locations:
    weather = get_weather_pooled(location['lat'], location['lon'])
```

### Implement Caching

Reduce API calls with caching:
```python
import time

cache = {}
CACHE_DURATION = 600  # 10 minutes

def get_weather_cached(lat, lon):
    """Get weather with caching to reduce slow requests."""
    cache_key = f"{lat},{lon}"
    
    # Check cache
    if cache_key in cache:
        data, timestamp = cache[cache_key]
        age = time.time() - timestamp
        
        if age < CACHE_DURATION:
            print(f"Using cache ({age:.0f}s old)")
            return data
    
    # Make request
    try:
        data = get_weather(lat, lon)
        cache[cache_key] = (data, time.time())
        return data
    
    except requests.exceptions.Timeout:
        # Use stale cache if available
        if cache_key in cache:
            data, timestamp = cache[cache_key]
            print(f"Using stale cache due to timeout")
            return data
        raise

# Usage
weather = get_weather_cached(lat, lon)
```

### Async Requests for Multiple Locations

Use async for parallel requests:
```python
import asyncio
import aiohttp

async def get_weather_async(session, lat, lon):
    """Get weather asynchronously."""
    url = f"https://api.weather.gov/points/{lat},{lon}"
    headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}
    
    try:
        async with session.get(url, headers=headers, timeout=10) as response:
            if response.status == 200:
                data = await response.json()
                forecast_url = data['properties']['forecast']
                
                async with session.get(forecast_url, headers=headers, timeout=10) as forecast_response:
                    return await forecast_response.json()
    
    except asyncio.TimeoutError:
        print(f"Timeout for {lat},{lon}")
        return None

async def get_multiple_forecasts(locations):
    """Get forecasts for multiple locations in parallel."""
    async with aiohttp.ClientSession() as session:
        tasks = [
            get_weather_async(session, loc['lat'], loc['lon'])
            for loc in locations
        ]
        return await asyncio.gather(*tasks)

# Usage
locations = [
    {'lat': 40.7128, 'lon': -74.0060},  # NYC
    {'lat': 34.0522, 'lon': -118.2437}, # LA
    {'lat': 41.8781, 'lon': -87.6298},  # Chicago
]

forecasts = asyncio.run(get_multiple_forecasts(locations))
```

## Diagnostic Steps

### Step 1: Test Connection Speed
```python
import time
import requests

def diagnose_speed():
    """Diagnose connection speed issues."""
    headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}
    url = "https://api.weather.gov/points/39.7456,-97.0892"
    
    print("Testing connection speed...\n")
    
    # Test 1: Connect time
    start = time.time()
    try:
        response = requests.get(url, headers=headers, timeout=30)
        elapsed = time.time() - start
        
        print(f"✅ Request succeeded in {elapsed:.2f}s")
        
        if elapsed > 5:
            print("⚠️  Slow response (> 5s)")
            print("Possible causes:")
            print("  - Slow network connection")
            print("  - API under load")
            print("  - Geographic distance from servers")
    
    except requests.exceptions.Timeout:
        print("❌ Request timed out")
        print("Possible causes:")
        print("  - Network issues")
        print("  - API is down")
        print("  - Firewall blocking requests")

diagnose_speed()
```

### Step 2: Test Different Timeouts
```python
def find_optimal_timeout():
    """Find minimum working timeout."""
    headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}
    url = "https://api.weather.gov/points/39.7456,-97.0892"
    
    timeouts = [1, 3, 5, 10, 15, 30]
    
    for timeout in timeouts:
        try:
            start = time.time()
            response = requests.get(url, headers=headers, timeout=timeout)
            elapsed = time.time() - start
            
            print(f"✅ Timeout {timeout}s: Success ({elapsed:.2f}s)")
            
            if elapsed < timeout * 0.5:
                print(f"   Recommended timeout: {timeout}s")
                return timeout
        
        except requests.exceptions.Timeout:
            print(f"❌ Timeout {timeout}s: Failed")
    
    print("⚠️  All timeouts failed")
    return None

find_optimal_timeout()
```

### Step 3: Check for Rate Limiting
```python
def check_rate_limit():
    """Check if being rate limited."""
    headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}
    url = "https://api.weather.gov/points/39.7456,-97.0892"
    
    print("Making 10 rapid requests...\n")
    
    for i in range(10):
        try:
            start = time.time()
            response = requests.get(url, headers=headers, timeout=10)
            elapsed = time.time() - start
            
            print(f"Request {i+1}: {response.status_code} ({elapsed:.2f}s)")
            
            if response.status_code == 429:
                print("⚠️  Rate limited!")
                return
        
        except Exception as e:
            print(f"Request {i+1}: Error - {e}")

check_rate_limit()
```

## Best Practices

### 1. Always Set Timeouts
```python
# Default timeout for all requests
DEFAULT_TIMEOUT = 10

def make_api_request(url, headers):
    return requests.get(url, headers=headers, timeout=DEFAULT_TIMEOUT)
```

### 2. Use Retry Logic
```python
import requests
from urllib3.util.retry import Retry
from requests.adapters import HTTPAdapter

# Configure retry strategy
retry_strategy = Retry(
    total=3,
    backoff_factor=1,
    status_forcelist=[500, 502, 503, 504],
    allowed_methods=["GET"]
)

adapter = HTTPAdapter(max_retries=retry_strategy)
session = requests.Session()
session.headers.update({"User-Agent": "(myweatherapp.com, contact@example.com)"})
session.mount("https://", adapter)
session.mount("http://", adapter)

# Use session for all requests (User-Agent is sent automatically)
response = session.get(url, timeout=10)
```

### 3. Implement Circuit Breaker
```python
class CircuitBreaker:
    """Prevent repeated timeout attempts."""
    
    def __init__(self, failure_threshold=3, timeout_duration=60):
        self.failure_threshold = failure_threshold
        self.timeout_duration = timeout_duration
        self.failures = 0
        self.last_failure = None
        self.state = 'CLOSED'
    
    def call(self, func, *args, **kwargs):
        if self.state == 'OPEN':
            if time.time() - self.last_failure > self.timeout_duration:
                self.state = 'HALF_OPEN'
            else:
                raise Exception("Circuit breaker OPEN - too many recent failures")
        
        try:
            result = func(*args, **kwargs)
            self.on_success()
            return result
        except requests.exceptions.Timeout:
            self.on_failure()
            raise
    
    def on_success(self):
        self.failures = 0
        self.state = 'CLOSED'
    
    def on_failure(self):
        self.failures += 1
        self.last_failure = time.time()
        
        if self.failures >= self.failure_threshold:
            self.state = 'OPEN'
            print(f"Circuit breaker OPEN after {self.failures} failures")

# Usage
breaker = CircuitBreaker(failure_threshold=3, timeout_duration=60)

try:
    weather = breaker.call(get_weather, lat, lon)
except Exception as e:
    print(f"Circuit breaker prevented request: {e}")
```

## Related Issues

- [API Down](./api-down.md) - Service outages
- [Error Handling](../error-handling.md) - Comprehensive error handling
- [Diagnostic Flowchart](./diagnostic-flowchart.md) - Full troubleshooting guide
