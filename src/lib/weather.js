const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const REVERSE_URL = 'https://geocoding-api.open-meteo.com/v1/reverse';

export async function searchCity(query) {
  const url = new URL(GEOCODE_URL);
  url.searchParams.set('name', query);
  url.searchParams.set('count', '1');
  url.searchParams.set('language', 'en');
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error('Failed to search city');
  const data = await res.json();
  if (!data.results || data.results.length === 0) throw new Error('City not found');
  const c = data.results[0];
  return { name: c.name, country: c.country, latitude: c.latitude, longitude: c.longitude, timezone: c.timezone };
}

export async function fetchForecast({ latitude, longitude, timezone }) {
  const url = new URL(FORECAST_URL);
  url.searchParams.set('latitude', latitude);
  url.searchParams.set('longitude', longitude);
  url.searchParams.set('timezone', timezone || 'auto');
  url.searchParams.set('current', ['temperature_2m', 'apparent_temperature', 'relative_humidity_2m', 'is_day', 'weather_code', 'wind_speed_10m', 'precipitation'].join(','));
  url.searchParams.set('hourly', ['temperature_2m', 'weather_code', 'precipitation_probability'].join(','));
  url.searchParams.set('daily', ['weather_code', 'temperature_2m_max', 'temperature_2m_min', 'precipitation_probability_max'].join(','));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error('Failed to fetch forecast');
  return await res.json();
}

export function mapWeatherCode(code) {
  const groups = {
    0: 'Clear',
    1: 'Mainly Clear',
    2: 'Partly Cloudy',
    3: 'Cloudy',
    45: 'Foggy',
    48: 'Depositing Rime Fog',
    51: 'Light Drizzle', 53: 'Drizzle', 55: 'Heavy Drizzle',
    56: 'Freezing Drizzle', 57: 'Freezing Drizzle',
    61: 'Light Rain', 63: 'Rain', 65: 'Heavy Rain',
    66: 'Freezing Rain', 67: 'Freezing Rain',
    71: 'Light Snow', 73: 'Snow', 75: 'Heavy Snow',
    77: 'Snow Grains',
    80: 'Rain Showers', 81: 'Rain Showers', 82: 'Violent Rain Showers',
    85: 'Snow Showers', 86: 'Snow Showers',
    95: 'Thunderstorm', 96: 'Thunderstorm with Hail', 99: 'Severe Thunderstorm'
  };
  return groups[code] || 'Unknown';
}

export async function reverseGeocode(lat, lon) {
  // Try Open‑Meteo reverse first
  try {
    const url = new URL(REVERSE_URL);
    url.searchParams.set('latitude', lat);
    url.searchParams.set('longitude', lon);
    url.searchParams.set('language', 'en');
    const res = await fetch(url.toString());
    if (res.ok) {
      const data = await res.json();
      if (data.results && data.results.length > 0) {
        const r = data.results[0];
        return { name: r.name || r.city || r.admin1 || 'Your Location', country: r.country || '' };
      }
    }
  } catch (_) {
    // ignore and fall through to fallback
  }

  // Fallback: BigDataCloud Reverse Geocoding (no API key required)
  try {
    const bdc = new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
    bdc.searchParams.set('latitude', lat);
    bdc.searchParams.set('longitude', lon);
    bdc.searchParams.set('localityLanguage', 'en');
    const res = await fetch(bdc.toString());
    if (res.ok) {
      const j = await res.json();
      const city = j.city || j.locality || j.principalSubdivision || j.localityInfo?.administrative?.[0]?.name;
      const country = j.countryName || '';
      if (city) return { name: city, country };
    }
  } catch (_) {
    // ignore
  }

  // Last resort: show coordinates short
  return { name: `${Number(lat).toFixed(2)}, ${Number(lon).toFixed(2)}` };
}



