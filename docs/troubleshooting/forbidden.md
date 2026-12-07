---
sidebar_position: 2
---

# 403 Forbidden Error

## Problem

Every API request returns HTTP 403 Forbidden:
```json
{
  "correlationId": "abc123",
  "title": "Unexpected Problem",
  "type": "https://api.weather.gov/problems/UnexpectedProblem",
  "status": 403
}
```

## Cause

The NOAA API requires a User-Agent header identifying your application. Requests without this header are rejected with 403.

## ✅ Solution

Add a User-Agent header to every request:

### Python
```python
import requests

headers = {"User-Agent": "(myweatherapp.com, contact@example.com)"}
response = requests.get(
    "https://api.weather.gov/points/39.7456,-97.0892",
    headers=headers
)
```

### JavaScript (Node.js)
```javascript
// Node.js 18+ has fetch built in, so no extra package is needed
const headers = {
  'User-Agent': '(myweatherapp.com, contact@example.com)'
};

async function main() {
  const response = await fetch(
    'https://api.weather.gov/points/39.7456,-97.0892',
    { headers }
  );
  console.log(response.status);
}

main();
```

### cURL
```bash
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/points/39.7456,-97.0892"
```

## User-Agent Format

The User-Agent should identify your application:

**Good examples:**
```
(myweatherapp.com, support@myweatherapp.com)
(MyWeatherApp/1.0, github.com/user/repo)
MyCompany WeatherBot/2.0 (contact@company.com)
```

**Bad examples:**
```
Mozilla/5.0...  (don't pretend to be a browser)
Python-urllib/3.8  (too generic)
(empty string)
```

## Common Mistakes

### 1. Empty or Missing Header
```python
# ❌ WRONG - no User-Agent
response = requests.get(url)

# ✅ CORRECT
response = requests.get(url, headers={"User-Agent": "(app, email)"})
```

### 2. Typo in Header Name
```python
# ❌ WRONG - typo
headers = {"User_Agent": "..."}  # underscore instead of hyphen

# ✅ CORRECT
headers = {"User-Agent": "..."}  # hyphen
```

### 3. Not Setting for All Requests
```python
# ❌ WRONG - only set for first request
response1 = requests.get(points_url, headers=headers)  # Works
response2 = requests.get(forecast_url)  # FAILS - no headers

# ✅ CORRECT - headers on every request
response1 = requests.get(points_url, headers=headers)
response2 = requests.get(forecast_url, headers=headers)
```

## Testing Your Fix

Run this test to verify your User-Agent is working:
```python
import requests

def test_user_agent():
    headers = {"User-Agent": "(test, test@example.com)"}
    
    try:
        response = requests.get(
            "https://api.weather.gov/points/39.7456,-97.0892",
            headers=headers,
            timeout=10
        )
        
        if response.status_code == 200:
            print("✅ User-Agent working correctly")
            return True
        elif response.status_code == 403:
            print("❌ Still getting 403 - check User-Agent format")
            return False
        else:
            print(f"⚠️  Unexpected status: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

test_user_agent()
```

## Why Does NOAA Require This?

The User-Agent header serves several purposes:

1. **Contact information** - NOAA can reach you if there's an issue with your application
2. **Abuse prevention** - Helps identify and block malicious traffic
3. **Usage tracking** - Helps NOAA understand API usage patterns
4. **Security events** - Allows NOAA to notify you if your application is compromised

## Still Getting 403?

If you're still seeing 403 errors after adding User-Agent:

1. **Verify the header is actually being sent**
```python
   print(f"Headers: {response.request.headers}")
```

2. **Check for proxy issues** - Some proxies strip headers
3. **Try a different User-Agent string** - Ensure it's not empty
4. **Check for firewall/antivirus interference**

## Related Issues

- [404 Not Found](./not-found.md) - Location problems
- [Slow Requests](./slow-requests.md) - Timeout issues
- [Getting Started](../getting-started.md) - Basic setup guide
