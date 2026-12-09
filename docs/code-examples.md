---
sidebar_position: 7
---

# Complete Code Examples

Full working examples you can use in your applications.

:::note
Every request needs a `User-Agent` header, or the API rejects it with 403 Forbidden. The examples on this page include one; see [Getting Started](./getting-started.md#required-user-agent-header) for the format.
:::

## Python: Complete Weather App

A comprehensive example showing forecast, current conditions, and alerts:
```python
import requests
from datetime import datetime
import time

USER_AGENT = "(myweatherapp.com, contact@example.com)"
headers = {"User-Agent": USER_AGENT}

class NOAAWeather:
    """Complete NOAA Weather API client."""
    
    def __init__(self, lat, lon):
        self.lat = lat
        self.lon = lon
        self._grid_data = None
        self._grid_fetched_at = None
        self.GRID_CACHE_DURATION = 86400  # 24 hours
        
    def _get_grid_data(self):
        """Get and cache grid information."""
        # Return cached data if fresh
        if self._grid_data and self._grid_fetched_at:
            age = time.time() - self._grid_fetched_at
            if age < self.GRID_CACHE_DURATION:
                return self._grid_data
        
        # Fetch fresh grid data
        url = f"https://api.weather.gov/points/{self.lat},{self.lon}"
        response = requests.get(url, headers=headers, timeout=10)
        
        if response.status_code != 200:
            raise Exception(f"Failed to get grid data: {response.status_code}")
        
        self._grid_data = response.json()['properties']
        self._grid_fetched_at = time.time()
        
        return self._grid_data
    
    def get_forecast(self, hourly=False):
        """Get weather forecast.
        
        Args:
            hourly: If True, return hourly forecast. Otherwise 12-hour periods.
        
        Returns:
            List of forecast periods
        """
        grid_data = self._get_grid_data()
        
        if hourly:
            forecast_url = grid_data['forecastHourly']
        else:
            forecast_url = grid_data['forecast']
        
        response = requests.get(forecast_url, headers=headers, timeout=10)
        
        if response.status_code != 200:
            raise Exception(f"Failed to get forecast: {response.status_code}")
        
        return response.json()['properties']['periods']
    
    def get_current_conditions(self):
        """Get current weather conditions.
        
        Returns:
            Dict with current conditions (temperature, wind, etc.)
        """
        grid_data = self._get_grid_data()
        
        # Get observation stations
        stations_url = grid_data['observationStations']
        stations_response = requests.get(stations_url, headers=headers, timeout=10)
        
        if stations_response.status_code != 200:
            raise Exception(f"Failed to get stations: {stations_response.status_code}")
        
        stations = stations_response.json()['features']
        if not stations:
            raise Exception("No observation stations found")
        
        # Get latest observation from closest station
        station_id = stations[0]['properties']['stationIdentifier']
        obs_url = f"https://api.weather.gov/stations/{station_id}/observations/latest"
        obs_response = requests.get(obs_url, headers=headers, timeout=10)
        
        if obs_response.status_code != 200:
            raise Exception(f"Failed to get observation: {obs_response.status_code}")
        
        obs = obs_response.json()['properties']
        
        # Convert to imperial units
        temp_c = obs['temperature']['value']
        temp_f = (temp_c * 9/5) + 32 if temp_c is not None else None
        
        dewpoint_c = obs['dewpoint']['value']
        dewpoint_f = (dewpoint_c * 9/5) + 32 if dewpoint_c is not None else None
        
        wind_kmh = obs['windSpeed']['value']
        wind_mph = wind_kmh * 0.621371 if wind_kmh is not None else None
        
        return {
            'station': station_id,
            'timestamp': obs['timestamp'],
            'description': obs['textDescription'],
            'temperature': round(temp_f, 1) if temp_f else None,
            'dewpoint': round(dewpoint_f, 1) if dewpoint_f else None,
            'humidity': obs['relativeHumidity']['value'],
            'wind_speed': round(wind_mph, 0) if wind_mph else None,
            'wind_direction': obs['windDirection']['value'],
            'visibility': obs['visibility']['value'],
            'pressure': obs['barometricPressure']['value']
        }
    
    def get_alerts(self):
        """Get active weather alerts.
        
        Returns:
            List of active alerts
        """
        url = f"https://api.weather.gov/alerts/active?point={self.lat},{self.lon}"
        response = requests.get(url, headers=headers, timeout=10)
        
        if response.status_code != 200:
            raise Exception(f"Failed to get alerts: {response.status_code}")
        
        return response.json()['features']
    
    def print_summary(self):
        """Print a complete weather summary."""
        print(f"\n{'='*60}")
        print(f"Weather Summary for {self.lat}, {self.lon}")
        print(f"{'='*60}\n")
        
        # Current Conditions
        try:
            print("CURRENT CONDITIONS")
            print("-" * 60)
            current = self.get_current_conditions()
            print(f"Station: {current['station']}")
            print(f"Observed: {datetime.fromisoformat(current['timestamp'].replace('Z', '+00:00')).strftime('%I:%M %p %Z')}")
            print(f"Temperature: {current['temperature']}°F")
            print(f"Conditions: {current['description']}")
            print(f"Humidity: {current['humidity']}%")
            print(f"Wind: {current['wind_speed']} mph")
            print()
        except Exception as e:
            print(f"Error getting current conditions: {e}\n")
        
        # Forecast
        try:
            print("7-DAY FORECAST")
            print("-" * 60)
            forecast = self.get_forecast()
            for period in forecast[:6]:  # Show first 3 days (6 periods)
                print(f"{period['name']}:")
                print(f"  {period['temperature']}°{period['temperatureUnit']} - {period['shortForecast']}")
                if period.get('probabilityOfPrecipitation', {}).get('value'):
                    pop = period['probabilityOfPrecipitation']['value']
                    print(f"  Chance of precipitation: {pop}%")
            print()
        except Exception as e:
            print(f"Error getting forecast: {e}\n")
        
        # Alerts
        try:
            print("ACTIVE ALERTS")
            print("-" * 60)
            alerts = self.get_alerts()
            if alerts:
                for alert in alerts:
                    props = alert['properties']
                    print(f"⚠️  {props['event']}")
                    print(f"   Severity: {props['severity']}")
                    print(f"   {props['headline']}")
                    print(f"   Expires: {datetime.fromisoformat(props['expires']).strftime('%I:%M %p')}")
                    print()
            else:
                print("No active alerts\n")
        except Exception as e:
            print(f"Error getting alerts: {e}\n")


# Usage
if __name__ == "__main__":
    # Durham, NC
    weather = NOAAWeather(35.9940, -78.8986)
    weather.print_summary()
```

## JavaScript: Weather Widget

A complete browser-based weather widget:
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>NOAA Weather Widget</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
        }
        .weather-widget {
            border: 1px solid #ddd;
            border-radius: 8px;
            padding: 20px;
            background: linear-gradient(to bottom, #4a90e2, #63b3ed);
            color: white;
        }
        .current {
            margin-bottom: 20px;
        }
        .current h2 {
            margin: 0 0 10px 0;
        }
        .temp {
            font-size: 48px;
            font-weight: bold;
        }
        .forecast {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 10px;
            margin-top: 20px;
        }
        .forecast-period {
            background: rgba(255, 255, 255, 0.2);
            padding: 10px;
            border-radius: 5px;
            text-align: center;
        }
        .alert {
            background: #e53e3e;
            border-left: 4px solid #9b2c2c;
            padding: 15px;
            margin-bottom: 15px;
            border-radius: 4px;
        }
        .loading {
            text-align: center;
            padding: 40px;
            color: #666;
        }
        .error {
            background: #fed7d7;
            color: #9b2c2c;
            padding: 15px;
            border-radius: 4px;
            margin-bottom: 15px;
        }
    </style>
</head>
<body>
    <div id="weather-widget"></div>

    <script>
        class NOAAWeatherWidget {
            constructor(lat, lon, containerId) {
                this.lat = lat;
                this.lon = lon;
                this.container = document.getElementById(containerId);
                this.headers = {
                    'User-Agent': '(myweatherapp.com, contact@example.com)'
                };
            }

            async init() {
                this.showLoading();
                try {
                    await this.loadWeather();
                } catch (error) {
                    this.showError(error.message);
                }
            }

            showLoading() {
                this.container.innerHTML = '<div class="loading">Loading weather data...</div>';
            }

            showError(message) {
                this.container.innerHTML = `<div class="error">Error: ${message}</div>`;
            }

            async loadWeather() {
                // Get grid data
                const pointsUrl = `https://api.weather.gov/points/${this.lat},${this.lon}`;
                const pointsResponse = await fetch(pointsUrl, { headers: this.headers });
                const pointsData = await pointsResponse.json();
                const props = pointsData.properties;

                // Fetch all data in parallel
                const [currentData, forecastData, alertsData] = await Promise.all([
                    this.getCurrentConditions(props.observationStations),
                    this.getForecast(props.forecast),
                    this.getAlerts()
                ]);

                this.render(currentData, forecastData, alertsData);
            }

            async getCurrentConditions(stationsUrl) {
                const stationsResponse = await fetch(stationsUrl, { headers: this.headers });
                const stationsData = await stationsResponse.json();
                const stationId = stationsData.features[0].properties.stationIdentifier;

                const obsUrl = `https://api.weather.gov/stations/${stationId}/observations/latest`;
                const obsResponse = await fetch(obsUrl, { headers: this.headers });
                const obs = await obsResponse.json();

                const props = obs.properties;
                const tempC = props.temperature.value;
                const tempF = tempC ? Math.round((tempC * 9/5) + 32) : null;

                return {
                    temperature: tempF,
                    description: props.textDescription,
                    humidity: props.relativeHumidity.value,
                    windSpeed: props.windSpeed.value ? Math.round(props.windSpeed.value * 0.621371) : null,
                    icon: props.icon
                };
            }

            async getForecast(forecastUrl) {
                const response = await fetch(forecastUrl, { headers: this.headers });
                const data = await response.json();
                return data.properties.periods.slice(0, 5);
            }

            async getAlerts() {
                const url = `https://api.weather.gov/alerts/active?point=${this.lat},${this.lon}`;
                const response = await fetch(url, { headers: this.headers });
                const data = await response.json();
                return data.features;
            }

            render(current, forecast, alerts) {
                let html = '<div class="weather-widget">';

                // Alerts
                if (alerts.length > 0) {
                    alerts.forEach(alert => {
                        const props = alert.properties;
                        html += `
                            <div class="alert">
                                <strong>⚠️ ${props.event}</strong>
                                <p>${props.headline}</p>
                            </div>
                        `;
                    });
                }

                // Current conditions
                html += `
                    <div class="current">
                        <h2>Current Conditions</h2>
                        <div class="temp">${current.temperature}°F</div>
                        <div>${current.description}</div>
                        <div>Humidity: ${current.humidity}% | Wind: ${current.windSpeed} mph</div>
                    </div>
                `;

                // Forecast
                html += '<div class="forecast">';
                forecast.forEach(period => {
                    html += `
                        <div class="forecast-period">
                            <div><strong>${period.name}</strong></div>
                            <img src="${period.icon}" alt="${period.shortForecast}" style="width: 50px;">
                            <div>${period.temperature}°${period.temperatureUnit}</div>
                            <div style="font-size: 14px;">${period.shortForecast}</div>
                        </div>
                    `;
                });
                html += '</div>';

                html += '</div>';
                this.container.innerHTML = html;
            }
        }

        // Initialize widget
        const widget = new NOAAWeatherWidget(35.9940, -78.8986, 'weather-widget');
        widget.init();
    </script>
</body>
</html>
```

## Python: Weather Monitoring Script

Monitor weather and send alerts:
```python
import requests
import time
from datetime import datetime

USER_AGENT = "(myweatherapp.com, contact@example.com)"
headers = {"User-Agent": USER_AGENT}

class WeatherMonitor:
    """Monitor weather and trigger alerts."""
    
    def __init__(self, lat, lon):
        self.lat = lat
        self.lon = lon
        self.last_alerts = set()
    
    def get_alerts(self):
        """Get active alerts."""
        url = f"https://api.weather.gov/alerts/active?point={self.lat},{self.lon}"
        response = requests.get(url, headers=headers)
        
        if response.status_code == 200:
            return response.json()['features']
        return []
    
    def get_current_temp(self):
        """Get current temperature."""
        # Get grid data
        points_url = f"https://api.weather.gov/points/{self.lat},{self.lon}"
        points_response = requests.get(points_url, headers=headers)
        
        if points_response.status_code != 200:
            return None
        
        # Get stations
        stations_url = points_response.json()['properties']['observationStations']
        stations_response = requests.get(stations_url, headers=headers)
        
        if stations_response.status_code != 200:
            return None
        
        stations = stations_response.json()['features']
        if not stations:
            return None
        
        # Get observation
        station_id = stations[0]['properties']['stationIdentifier']
        obs_url = f"https://api.weather.gov/stations/{station_id}/observations/latest"
        obs_response = requests.get(obs_url, headers=headers)
        
        if obs_response.status_code != 200:
            return None
        
        temp_c = obs_response.json()['properties']['temperature']['value']
        if temp_c is None:
            return None
        
        return round((temp_c * 9/5) + 32, 1)
    
    def check_alerts(self):
        """Check for new alerts."""
        alerts = self.get_alerts()
        current_alert_ids = {a['id'] for a in alerts}
        
        # Find new alerts
        new_alerts = current_alert_ids - self.last_alerts
        
        if new_alerts:
            print(f"\n🚨 NEW ALERTS ({len(new_alerts)})")
            for alert in alerts:
                if alert['id'] in new_alerts:
                    props = alert['properties']
                    print(f"  {props['event']}")
                    print(f"  Severity: {props['severity']}")
                    print(f"  {props['headline']}")
                    # Here you could send email, SMS, push notification, etc.
        
        self.last_alerts = current_alert_ids
    
    def check_temperature(self, threshold_high=95, threshold_low=32):
        """Check for extreme temperatures."""
        temp = self.get_current_temp()
        
        if temp is None:
            return
        
        if temp >= threshold_high:
            print(f"🌡️  EXTREME HEAT: {temp}°F")
            # Trigger alert
        elif temp <= threshold_low:
            print(f"❄️  FREEZING: {temp}°F")
            # Trigger alert
    
    def monitor(self, interval=300):
        """Monitor weather continuously.
        
        Args:
            interval: Check interval in seconds (default 5 minutes)
        """
        print(f"Starting weather monitor for {self.lat}, {self.lon}")
        print(f"Checking every {interval} seconds")
        print("Press Ctrl+C to stop\n")
        
        try:
            while True:
                timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                print(f"[{timestamp}] Checking weather...")
                
                self.check_alerts()
                self.check_temperature()
                
                time.sleep(interval)
        except KeyboardInterrupt:
            print("\nMonitoring stopped")


# Usage
if __name__ == "__main__":
    monitor = WeatherMonitor(35.9940, -78.8986)
    monitor.monitor(interval=300)  # Check every 5 minutes
```

## Python: Flask API Wrapper

Create your own REST API wrapper:
```python
from flask import Flask, jsonify, request
import requests

app = Flask(__name__)

USER_AGENT = "(myweatherapp.com, contact@example.com)"
headers = {"User-Agent": USER_AGENT}

# Flask route syntax for this app's own URL, not a NOAA endpoint
@app.route('/weather/<lat>,<lon>')
def get_weather(lat, lon):
    """Get complete weather data for a location."""
    try:
        # Get grid data
        points_url = f"https://api.weather.gov/points/{lat},{lon}"
        points_response = requests.get(points_url, headers=headers)
        
        if points_response.status_code != 200:
            return jsonify({"error": "Invalid location"}), 400
        
        props = points_response.json()['properties']
        
        # Get forecast
        forecast_response = requests.get(props['forecast'], headers=headers)
        forecast = forecast_response.json()['properties']['periods'] if forecast_response.status_code == 200 else []
        
        # Get alerts
        alerts_url = f"https://api.weather.gov/alerts/active?point={lat},{lon}"
        alerts_response = requests.get(alerts_url, headers=headers)
        alerts = alerts_response.json()['features'] if alerts_response.status_code == 200 else []
        
        return jsonify({
            "location": {
                "lat": float(lat),
                "lon": float(lon)
            },
            "forecast": forecast[:5],
            "alerts": [
                {
                    "event": a['properties']['event'],
                    "severity": a['properties']['severity'],
                    "headline": a['properties']['headline']
                }
                for a in alerts
            ]
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/alerts/<state>')
def get_state_alerts(state):
    """Get alerts for a state."""
    try:
        url = f"https://api.weather.gov/alerts/active?area={state.upper()}"
        response = requests.get(url, headers=headers)
        
        if response.status_code != 200:
            return jsonify({"error": "Invalid state"}), 400
        
        alerts = response.json()['features']
        
        return jsonify({
            "state": state.upper(),
            "count": len(alerts),
            "alerts": [
                {
                    "event": a['properties']['event'],
                    "severity": a['properties']['severity'],
                    "areas": a['properties']['areaDesc'],
                    "headline": a['properties']['headline']
                }
                for a in alerts
            ]
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    # Keep debug off: Flask's debugger allows arbitrary code execution if exposed
    app.run(debug=False, port=5000)
```

Run the API:
```bash
python app.py
```

Access:
- `http://localhost:5000/weather/35.9940,-78.8986`
- `http://localhost:5000/alerts/NC`

## Next Steps

- [Error Handling](./error-handling.md) - Learn to handle errors gracefully
- Modify these examples for your specific needs
- Add caching to reduce API calls
- Implement proper error logging
