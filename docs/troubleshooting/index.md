---
sidebar_position: 1
---

# Troubleshooting Guide

Quick solutions to common NOAA Weather API problems.

## 🚨 Most Common Issues

<div class="problem-grid">
<div>
    <h3>🔒 403 Forbidden Error</h3>
    <strong>Symptom:</strong> Every request returns 403<br/>
    <strong>Quick Fix:</strong> Add User-Agent header<br/>
    <a href="./forbidden">➜ Full Solution</a>
</div>

<div>
    <h3>📍 404 Not Found</h3>
    <strong>Symptom:</strong> Can't get forecast for location<br/>
    <strong>Quick Fix:</strong> Check coordinates are in U.S.<br/>
    <a href="./not-found">➜ Full Solution</a>
</div>

<div>
    <h3>❌ Null/Missing Values</h3>
    <strong>Symptom:</strong> Temperature or other data is null<br/>
    <strong>Quick Fix:</strong> Check quality control flags<br/>
    <a href="./null-values">➜ Full Solution</a>
</div>

</div>

## 🎯 Not Sure What's Wrong?

Use our [Diagnostic Flowchart](./diagnostic-flowchart.md) to identify your issue.

## 💡 Quick Checks

Before diving into troubleshooting, verify these basics:

### ✅ Request Checklist

- [ ] User-Agent header is present
- [ ] Coordinates are valid (-90 to 90 lat, -180 to 180 lon)
- [ ] Request timeout is set (10 seconds recommended)
- [ ] URL is properly formatted
- [ ] Using HTTPS (not HTTP)

### ✅ Response Checklist

- [ ] Check HTTP status code first
- [ ] Read the error message in response body
- [ ] Verify you're parsing JSON correctly
- [ ] Check for null values before using data

## 🔍 Search by Error Message

| Error Message | Likely Cause | Solution |
|---------------|--------------|----------|
| "Unexpected Problem" | Missing User-Agent | [Add User-Agent](./forbidden.md) |
| "Data Unavailable" | Invalid location | [Check coordinates](./not-found.md) |
| Connection timeout | Network or API issue | [Add timeout handling](./slow-requests.md) |
| "Invalid coordinates" | Lat/lon out of range | [Validate inputs](./not-found.md#coordinate-validation) |

## 📊 By HTTP Status Code

| Code | Meaning | Common Cause |
|------|---------|--------------|
| 403 | Forbidden | [Missing User-Agent](./forbidden.md) |
| 404 | Not Found | [Invalid location](./not-found.md) |
| 500 | Server Error | [Temporary API issue](./api-down.md) |
| 503 | Service Unavailable | [API maintenance](./api-down.md) |

## 🛠️ Testing Your Setup

Use this simple test to verify your configuration:
```python
import requests

# Test request
response = requests.get(
    "https://api.weather.gov/points/39.7456,-97.0892",
    headers={"User-Agent": "(test, test@example.com)"},
    timeout=10
)

print(f"Status: {response.status_code}")
print(f"Success: {response.status_code == 200}")
```

**Expected result:** Status 200, Success: True

If this test fails, start with the [Diagnostic Flowchart](./diagnostic-flowchart.md).

## 🆘 Still Stuck?

If you've tried everything and still can't resolve your issue:

1. **Check official status:** https://www.nco.ncep.noaa.gov/status/messages/
2. **Review API specification:** https://api.weather.gov/openapi.json
3. **Report operational issues:** Email nco.ops@noaa.gov
4. **Community help:** https://weather-gov.github.io/api/

## 📚 Related Documentation

- [Error Handling Guide](../error-handling.md) - Comprehensive error handling patterns
- [Getting Started](../getting-started.md) - Basic setup instructions
- [Making Requests](./diagnostic-flowchart.md) - Request structure and parameters
