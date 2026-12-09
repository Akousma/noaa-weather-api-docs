---
sidebar_position: 1
slug: /
---

# NOAA Weather.gov API Guide

*An unofficial guide to the National Weather Service API*

:::note About This Guide
This is an **unofficial guide** created to make the NOAA Weather.gov API more accessible to developers. It is not affiliated with or endorsed by NOAA or the National Weather Service. For official documentation, visit [weather.gov](https://www.weather.gov/documentation/services-web-api).

The NOAA API and all data it provides are products of the U.S. government and are in the public domain.
:::

A clear, practical guide to using the National Weather Service API for weather forecasts, current conditions, and alerts.

## What is the NOAA Weather.gov API?

The National Weather Service (NWS) API provides free access to official U.S. government weather data, including:

- **Weather forecasts** - 7-day forecasts with 12-hour or hourly intervals
- **Current conditions** - Real-time observations from weather stations
- **Weather alerts** - Watches, warnings, and advisories
- **Radar status** - Information about weather radar stations

All data is provided by the National Weather Service, the authoritative source for U.S. weather information.

## Why Use This API?

**It's completely free:**
- No API key required
- No published rate limits (abuse limits exist, but normal use won't hit them)
- No registration needed

**It's authoritative:**
- Official U.S. government weather data
- Same data used by NWS forecasters
- Updated continuously

**It's comprehensive:**
- Covers all U.S. states and territories
- Includes detailed forecast grids at 2.5km resolution
- Alerts from the past 7 days, including expired ones

## Commercial Use

The NOAA Weather.gov API is **free for commercial use**. As U.S. government data in the public domain, you can:

- Build and sell paid applications
- Redistribute the data freely
- Use without attribution (though attribution is appreciated)
- Create commercial products and services

**What you cannot do:**
- Claim the data as your own copyrighted work
- Imply endorsement or partnership with NOAA/NWS
- Use NWS logos or trademarks without permission
- Abuse the service with excessive requests

This makes the NOAA API ideal for startups, commercial weather apps, and business applications without licensing fees.

For full legal details, see the [official NWS disclaimer](https://www.weather.gov/disclaimer).

## Who Should Use This Guide?

This guide is for developers who want to integrate NWS weather data into their applications. It's especially helpful if you're:

- Building a weather app or website
- Adding weather information to an existing service
- Learning how to work with weather APIs
- Looking for a free alternative to commercial weather APIs

## What's Different About This Guide?

The [official NOAA API documentation](https://www.weather.gov/documentation/services-web-api) is comprehensive but assumes significant technical knowledge. This guide focuses on:

- **Getting started quickly** - Make your first successful API call in 5 minutes
- **Understanding the workflow** - Clear explanation of the points → gridpoints process
- **Real code examples** - Python and JavaScript examples you can copy and use
- **Common use cases** - Focus on what most developers actually need
- **Better error handling** - Practical guidance for common issues

## What You'll Learn

This guide covers:

1. **Getting Started** - Your first API call and basic concepts
2. **Understanding Grids** - How NWS organizes forecast data
3. **Forecasts** - Getting 7-day weather forecasts
4. **Current Conditions** - Real-time weather observations
5. **Alerts** - Weather warnings and advisories
6. **Code Examples** - Complete, working examples
7. **Error Handling** - Common problems and solutions

## Prerequisites

To use this API effectively, you should have:

- Basic understanding of REST APIs
- Familiarity with JSON data
- Experience with HTTP requests
- Basic programming knowledge (Python or JavaScript examples provided)

## Key Differences from Commercial APIs

If you've used APIs like OpenWeatherMap, here are the main differences:

**No API key needed:**
- Start making requests immediately
- No registration required

**Two-step process:**
- First, convert coordinates to a forecast grid
- Then, fetch the forecast for that grid

**U.S. only:**
- Covers United States and territories
- Not suitable for international weather data

**Unique grid system:**
- Forecasts organized by Weather Forecast Office (WFO) and grid coordinates
- Requires understanding the grid concept (we explain this clearly)

## Quick Example

Here's what a simple request looks like:
```bash
# Step 1: Convert coordinates to forecast grid
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/points/35.9940,-78.8986"

# Step 2: Use the forecast URL from the response
curl -H "User-Agent: (myweatherapp.com, contact@example.com)" \
  "https://api.weather.gov/gridpoints/RAH/73,57/forecast"
```

This returns a 7-day forecast for Durham, North Carolina.

## API Base URL

All requests use:
```
https://api.weather.gov
```

## Important Notes

**User-Agent Required:**
The API requires a User-Agent header identifying your application:
```
User-Agent: (myweatherapp.com, contact@example.com)
```

**Rate Limiting:**
While there's no published rate limit, the API implements reasonable limits to prevent abuse. For typical applications, you won't hit these limits.

**Data Format:**
Most endpoints return GeoJSON by default, which includes geographic information. You can request different formats (JSON-LD, XML) using Accept headers.

## Next Steps

Start with [Getting Started](./getting-started.md) to make your first API call and understand the basic workflow.

## Additional Resources

- [Official NOAA API Documentation](https://www.weather.gov/documentation/services-web-api)
- [API OpenAPI Specification](https://api.weather.gov/openapi.json)
- [CAP Alert Documentation](https://vlab.noaa.gov/web/nws-common-alerting-protocol/cap-documentation)
- [Report Issues](mailto:nco.ops@noaa.gov)

## About This Guide

This is an unofficial guide created to make the NOAA Weather.gov API more accessible to developers. It is not affiliated with or endorsed by NOAA or the National Weather Service.

The NOAA API and all data it provides are products of the U.S. government and are in the public domain.
