# Climate Analyzer

Analyzing climate and environmental data for any location worldwide. Built with Next.js, React, and TypeScript.

## Features

### Location Search
- **Photon API**: `https://photon.komoot.io/api` - Real-time location search with suggestions
- **Nominatim OpenStreetMap API**: `https://nominatim.openstreetmap.org/search` - Geocoding fallback
- Search for any city, place, or location globally
- Autocomplete suggestions as you type
- Quick location selection from search results

### Climate Data Analysis

The application provides detailed analysis across multiple categories:

1. **Weather Forecast**
   - API: `https://api.open-meteo.com/v1/forecast`
   - 7-day weather forecast
   - Maximum and minimum temperatures
   - Precipitation data
   - Wind speed and direction
   - UV index
   - Sunshine duration
   - Solar radiation

2. **Earthquake Data**
   - API: `https://earthquake.usgs.gov/fdsnws/event/1/query`
   - Recent earthquakes within 100km radius
   - Magnitude, depth, and location information
   - Timestamp of seismic events

3. **Flood Data**
   - API: `https://flood-api.open-meteo.com/v1/flood`
   - River discharge data
   - Mean, max, and min discharge values
   - 7-day flood forecast

4. **Air Quality**
   - API: `https://air-quality-api.open-meteo.com/v1/air-quality`
   - PM10 and PM2.5 levels
   - Ozone levels
   - European Air Quality Index (AQI)
   - Hourly air quality data

5. **Marine Conditions**
   - API: `https://marine-api.open-meteo.com/v1/marine`
   - Wave height predictions
   - Wind wave and swell wave data
   - Wave risk levels
   - Marine forecast data

6. **Climate Projections**
   - API: `https://climate-api.open-meteo.com/v1/climate`
   - Long-term climate models (2020-2030)
   - Multiple model predictions (CMCC, FGOALS, HiRAM)
   - Temperature trends
   - Precipitation patterns
   - Wind speed projections
   - Relative humidity data

7. **Satellite Data**
   - API: `https://satellite-api.open-meteo.com/v1/archive`
   - Solar radiation measurements
   - Shortwave, diffuse, and direct radiation
   - Terrestrial radiation data

8. **Emergency Resources**
   - API: `https://overpass-api.de/api/interpreter`
   - Nearby hospitals, fire stations, and police stations
   - Emergency contact information
   - Distance calculations to resources

## Tech Stack

- **Framework**: Next.js 15
- **Language**: TypeScript
# climate-analyzer
