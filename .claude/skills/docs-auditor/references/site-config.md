# Site configuration

Site-specific details for the docs auditor. To audit a different Docusaurus
site, replace this file and leave SKILL.md and checks.md unchanged.

## Site

- Live site: https://noaadocs.rubystudio.com
- Docs folders (local mode): docs/
  - Also audit versioned_docs/ if it exists.
- Skip these paths on the live site: /search, /blog
  <!-- Edit: list any non-docs sections your site has, or remove this line. -->

## API

- API base URL: https://api.weather.gov
- OpenAPI specification: https://api.weather.gov/openapi.json
  - This is the only off-site URL the auditor may fetch. Fetch it once per
    audit.

## Required headers

Every request to the API must include:

- `User-Agent`: identifies the application and a contact. The API
  rejects requests without it.

Standard value for code samples: `(myweatherapp.com, contact@example.com)`

A code sample that calls the API without this header is Broken. One that
sets a different value is Inconsistent.

## Canonical endpoint forms

Write endpoints exactly like this everywhere. Any other form of the same
endpoint is Inconsistent.

<!-- Edit: match this list to the endpoints your docs cover and the
placeholder names they use. -->

| Endpoint | Canonical form |
|---|---|
| Point metadata | `/points/{lat},{lon}` |
| Gridpoint data | `/gridpoints/{office}/{x},{y}` |
| Forecast (12-hour periods) | `/gridpoints/{office}/{x},{y}/forecast` |
| Hourly forecast | `/gridpoints/{office}/{x},{y}/forecast/hourly` |
| Stations for a gridpoint | `/gridpoints/{office}/{x},{y}/stations` |
| Latest observation | `/stations/{stationId}/observations/latest` |
| Active alerts | `/alerts/active` |
| Active alerts for a state | `/alerts/active?area={state}` |
| Forecast office | `/offices/{officeId}` |
| Zone | `/zones/{type}/{zoneId}` |

## Placeholder conventions

- Coordinates: `{lat},{lon}`, comma-separated, no space, rounded to four
  decimal places in examples.
- Grid: `{office}` is the three-letter forecast office ID (for example RAH);
  `{x},{y}` are grid coordinates, comma-separated.
- Use curly braces for placeholders in paths, never angle brackets or
  colons (not `<lat>` or `:lat`).
