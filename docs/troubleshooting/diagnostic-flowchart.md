---
sidebar_position: 7
---

# Diagnostic Flowchart

Use this decision tree to identify and solve your NOAA API issue.

:::note
Every request needs a `User-Agent` header, or the API rejects it with 403 Forbidden. Short snippets on this page pass it as `headers`, meaning `headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}`; see [Getting Started](../getting-started.md#required-user-agent-header) for the format.
:::

## 🔍 Start Here
```mermaid
graph TD
    A[API Request Failing?] --> B{What's happening?}
    B -->|Getting an error code| C[Check HTTP Status Code]
    B -->|Request hangs/times out| D[Timeout Issues]
    B -->|Returns data but values are null| E[Null Values]
    B -->|Not sure| F[Run Basic Test]
    
    C --> C1{Which code?}
    C1 -->|403| G[403 Forbidden]
    C1 -->|404| H[404 Not Found]
    C1 -->|500/503| I[Server Error]
    C1 -->|Other| J[Check Error Message]
    
    D --> K[Slow/Timeout Guide]
    E --> L[Null Values Guide]
    F --> M[Basic Diagnostics]
    
    G --> G1[Missing User-Agent?]
    H --> H1[Invalid Coordinates?]
    I --> I1[API Down?]
    
    click G "/troubleshooting/forbidden/"
    click H "/troubleshooting/not-found/"
    click I "/troubleshooting/api-down/"
    click K "/troubleshooting/slow-requests/"
    click L "/troubleshooting/null-values/"
```

## Step-by-Step Diagnosis

### Step 1: Run Basic Test

Before diving into specific issues, verify your basic setup:
```python
import requests

def basic_diagnostic():
    """Run basic diagnostic test."""
    print("🔍 NOAA API Diagnostic Test\n")
    print("="*50)
    
    headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}

    # Test 1: Can we reach the API?
    print("\n1. Testing API connectivity...")
    try:
        response = requests.get(
            "https://api.weather.gov",
            headers=headers,
            timeout=10
        )
        print("   ✅ Can reach API")
    except:
        print("   ❌ Cannot reach API")
        print("   → Check your internet connection")
        return
    
    # Test 2: Is User-Agent set?
    print("\n2. Testing User-Agent header...")
    try:
        response = requests.get(
            "https://api.weather.gov/points/39.7456,-97.0892",
            headers=headers,
            timeout=10
        )
        if response.status_code == 200:
            print("   ✅ User-Agent working")
        elif response.status_code == 403:
            print("   ❌ User-Agent issue")
            print("   → See: 403 Forbidden guide")
            return
    except Exception as e:
        print(f"   ❌ Request failed: {e}")
        return
    
    # Test 3: Can we get forecast?
    print("\n3. Testing full workflow...")
    try:
        forecast_url = response.json()['properties']['forecast']
        forecast_response = requests.get(forecast_url, headers=headers, timeout=10)
        
        if forecast_response.status_code == 200:
            print("   ✅ Full workflow successful")
            print("\n" + "="*50)
            print("✅ Your setup is working correctly!")
            print("="*50)
        else:
            print(f"   ❌ Forecast failed: {forecast_response.status_code}")
    except Exception as e:
        print(f"   ❌ Forecast failed: {e}")
    
    print("\n" + "="*50)

# Run it
basic_diagnostic()
```

**If this test passes**, your setup is correct. Your specific issue is likely with:
- Specific coordinates you're using
- How you're parsing the response
- Handling null values

**If this test fails**, continue to Step 2.

---

### Step 2: Identify Error Type

Based on what's happening, jump to the appropriate section:

| Symptom | Likely Issue | Guide |
|---------|-------------|-------|
| Every request returns 403 | Missing User-Agent | [403 Guide](./forbidden.md) |
| Specific location returns 404 | Invalid coordinates | [404 Guide](./not-found.md) |
| Requests hang or timeout | Network/timeout issue | [Timeout Guide](./slow-requests.md) |
| Returns 500/503 errors | API issue | [API Down Guide](./api-down.md) |
| Data has null values | Normal - need handling | [Null Values Guide](./null-values.md) |
| Works sometimes, fails others | Intermittent issue | See below |

---

### Step 3: Intermittent Issues

If your issue is inconsistent, follow this diagnostic:
```python
def diagnose_intermittent():
    """Diagnose intermittent issues."""
    import time
    
    headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}
    url = "https://api.weather.gov/points/39.7456,-97.0892"
    
    results = {"success": 0, "403": 0, "404": 0, "500": 0, "timeout": 0}
    attempts = 10
    
    print(f"Testing {attempts} times...\n")
    
    for i in range(attempts):
        try:
            response = requests.get(url, headers=headers, timeout=10)
            
            if response.status_code == 200:
                results["success"] += 1
                print(f"Test {i+1}: ✅ Success")
            elif response.status_code == 403:
                results["403"] += 1
                print(f"Test {i+1}: ❌ 403 Forbidden")
            elif response.status_code == 404:
                results["404"] += 1
                print(f"Test {i+1}: ❌ 404 Not Found")
            elif response.status_code >= 500:
                results["500"] += 1
                print(f"Test {i+1}: ❌ {response.status_code} Server Error")
        
        except requests.exceptions.Timeout:
            results["timeout"] += 1
            print(f"Test {i+1}: ⏱️  Timeout")
        
        except Exception as e:
            print(f"Test {i+1}: ❌ {type(e).__name__}")
        
        time.sleep(1)  # Wait between requests
    
    # Analysis
    print("\n" + "="*50)
    print("Results:")
    print(f"  Success: {results['success']}/{attempts}")
    print(f"  403 errors: {results['403']}/{attempts}")
    print(f"  404 errors: {results['404']}/{attempts}")
    print(f"  Server errors: {results['500']}/{attempts}")
    print(f"  Timeouts: {results['timeout']}/{attempts}")
    print("="*50)
    
    # Diagnosis
    if results["success"] == attempts:
        print("\n✅ No issues detected - problem may be resolved")
    elif results["403"] > 0:
        print("\n⚠️  Intermittent 403 errors - User-Agent may not be set consistently")
        print("   → Verify User-Agent on ALL requests")
    elif results["500"] > 0 or results["timeout"] > 0:
        print("\n⚠️  API is experiencing issues")
        print("   → Implement retry logic")
        print("   → Check API status page")
    elif results["404"] > 0:
        print("\n⚠️  Location issues")
        print("   → Verify coordinates are valid")
    else:
        print("\n⚠️  Inconsistent errors - may be network related")

diagnose_intermittent()
```

---

## Quick Reference Guide

### "Request fails immediately with 403"

**Diagnosis:** Missing or empty User-Agent header

**Fix:**
```python
headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}
response = requests.get(url, headers=headers)
```

[→ Full 403 Guide](./forbidden.md)

---

### "Request fails with 404 for my location"

**Diagnosis:** Invalid coordinates or outside U.S.

**Fix:**
```python
# Validate coordinates
if not (-90 <= lat <= 90 and -180 <= lon <= 180):
    print("Invalid coordinate range")

# Check if in U.S. (including Alaska, Hawaii and the territories)
in_americas = (17 <= lat <= 72) and (-180 <= lon <= -64)
in_pacific = (5 <= lat <= 22) and (140 <= lon <= 180)
if not (in_americas or in_pacific):
    print("Outside likely NOAA coverage")
```

[→ Full 404 Guide](./not-found.md)

---

### "Request hangs forever"

**Diagnosis:** No timeout set

**Fix:**
```python
# Add timeout (10 seconds)
response = requests.get(url, headers=headers, timeout=10)
```

[→ Full Timeout Guide](./slow-requests.md)

---

### "Temperature is null"

**Diagnosis:** Normal - observations can have null values

**Fix:**
```python
temp = obs['temperature']['value']
if temp is not None:
    temp_f = (temp * 9/5) + 32
else:
    print("Temperature unavailable")
```

[→ Full Null Values Guide](./null-values.md)

---

### "All requests suddenly failing"

**Diagnosis:** API may be down

**Fix:**
1. Check https://www.nco.ncep.noaa.gov/status/messages/
2. Implement retry logic
3. Use cached data if available

[→ Full API Down Guide](./api-down.md)

---

### "Works locally but not in production"

**Diagnosis:** Environment differences

**Check:**
- User-Agent header set in production?
- Firewall blocking outbound HTTPS?
- Timeout too short for production network?
- Environment variables not set?

**Debug:**
```python
import os
print(f"User-Agent: {os.environ.get('USER_AGENT')}")
print(f"Timeout: {os.environ.get('TIMEOUT', 'not set')}")

# Test from production
response = requests.get(
    "https://api.weather.gov",
    headers={"User-Agent": os.environ["USER_AGENT"]},  # KeyError if unset
    timeout=10
)
print(f"Can reach API: {response.status_code}")
```

---

## Complete Diagnostic Script

Save this as `diagnose.py` for comprehensive testing:
```python
#!/usr/bin/env python3
"""
Complete NOAA API Diagnostic Script
Usage: python diagnose.py [lat] [lon]
"""

import sys
import requests
import time

def run_full_diagnostic(lat=39.7456, lon=-97.0892):
    """Run complete diagnostic suite."""
    print("="*60)
    print("NOAA API Complete Diagnostic")
    print("="*60)
    
    headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}
    
    # Test 1: Network connectivity
    print("\n[1/7] Testing network connectivity...")
    try:
        response = requests.get("https://www.google.com", timeout=5)
        print("      ✅ Internet connection working")
    except:
        print("      ❌ No internet connection")
        return
    
    # Test 2: Can reach API domain
    print("\n[2/7] Testing API domain...")
    try:
        response = requests.get("https://api.weather.gov", headers=headers, timeout=10)
        print("      ✅ Can reach api.weather.gov")
    except:
        print("      ❌ Cannot reach api.weather.gov")
        print("      → Check firewall or DNS settings")
        return
    
    # Test 3: User-Agent header
    print("\n[3/7] Testing User-Agent requirement...")
    try:
        # Without User-Agent
        response = requests.get(
            "https://api.weather.gov/points/39.7456,-97.0892",
            timeout=10
        )
        if response.status_code == 403:
            print("      ✅ User-Agent requirement confirmed (got 403)")
        
        # With User-Agent
        response = requests.get(
            "https://api.weather.gov/points/39.7456,-97.0892",
            headers=headers,
            timeout=10
        )
        if response.status_code == 200:
            print("      ✅ User-Agent header working")
        else:
            print(f"      ⚠️  Unexpected status: {response.status_code}")
    except Exception as e:
        print(f"      ❌ Error: {e}")
    
    # Test 4: Coordinate validation
    print(f"\n[4/7] Testing coordinates ({lat}, {lon})...")
    if -90 <= lat <= 90 and -180 <= lon <= 180:
        print(f"      ✅ Coordinates in valid range")
    else:
        print(f"      ❌ Coordinates out of range")
        return
    
    in_americas = (17 <= lat <= 72) and (-180 <= lon <= -64)
    in_pacific = (5 <= lat <= 22) and (140 <= lon <= 180)
    if in_americas or in_pacific:
        print(f"      ✅ Coordinates in U.S. territory (likely)")
    else:
        print(f"      ⚠️  Coordinates may be outside NOAA coverage")
    
    # Test 5: Get grid information
    print("\n[5/7] Testing /points endpoint...")
    try:
        points_url = f"https://api.weather.gov/points/{lat},{lon}"
        response = requests.get(points_url, headers=headers, timeout=10)
        
        if response.status_code == 200:
            print("      ✅ Successfully got grid information")
            data = response.json()
            office = data['properties']['gridId']
            grid_x = data['properties']['gridX']
            grid_y = data['properties']['gridY']
            print(f"      Grid: {office} ({grid_x}, {grid_y})")
        elif response.status_code == 404:
            print("      ❌ Location not found (404)")
            print("      → Check coordinates are in U.S. territory")
            return
        else:
            print(f"      ❌ Error: {response.status_code}")
            return
    except requests.exceptions.Timeout:
        print("      ❌ Request timed out")
        return
    except Exception as e:
        print(f"      ❌ Error: {e}")
        return
    
    # Test 6: Get forecast
    print("\n[6/7] Testing /forecast endpoint...")
    try:
        forecast_url = data['properties']['forecast']
        response = requests.get(forecast_url, headers=headers, timeout=10)
        
        if response.status_code == 200:
            print("      ✅ Successfully got forecast")
            forecast = response.json()
            first_period = forecast['properties']['periods'][0]
            print(f"      {first_period['name']}: {first_period['temperature']}°F")
        else:
            print(f"      ❌ Error: {response.status_code}")
            return
    except Exception as e:
        print(f"      ❌ Error: {e}")
        return
    
    # Test 7: Response time
    print("\n[7/7] Testing response times...")
    times = []
    for i in range(3):
        start = time.time()
        try:
            response = requests.get(points_url, headers=headers, timeout=10)
            elapsed = time.time() - start
            times.append(elapsed)
            print(f"      Request {i+1}: {elapsed:.2f}s")
        except:
            print(f"      Request {i+1}: Failed")
    
    if times:
        avg_time = sum(times) / len(times)
        print(f"      Average: {avg_time:.2f}s")
        
        if avg_time < 1:
            print("      ✅ Response times are good")
        elif avg_time < 3:
            print("      ⚠️  Response times are slow")
        else:
            print("      ❌ Response times are very slow")
    
    # Summary
    print("\n" + "="*60)
    print("✅ All tests passed! Your setup is working correctly.")
    print("="*60)

if __name__ == "__main__":
    if len(sys.argv) == 3:
        lat = float(sys.argv[1])
        lon = float(sys.argv[2])
        run_full_diagnostic(lat, lon)
    else:
        print("Usage: python diagnose.py [lat] [lon]")
        print("Running with default location (center of the contiguous US)...\n")
        run_full_diagnostic()
```

**Usage:**
```bash
# Default location
python diagnose.py

# Your location
python diagnose.py 35.9940 -78.8986
```

---

## Still Stuck?

If you've gone through this flowchart and still can't identify the issue:

1. **Run the complete diagnostic script** above
2. **Check the error-specific guides:**
   - [403 Forbidden](./forbidden.md)
   - [404 Not Found](./not-found.md)
   - [Slow/Timeout](./slow-requests.md)
   - [API Down](./api-down.md)
   - [Null Values](./null-values.md)

3. **Check official resources:**
   - [NOAA Status Page](https://www.nco.ncep.noaa.gov/status/messages/)
   - [Official API Docs](https://www.weather.gov/documentation/services-web-api)

4. **Report persistent issues:**
   - Email: nco.ops@noaa.gov
   - Include: timestamp, location, error messages, diagnostic results
