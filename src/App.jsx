import { useEffect, useMemo, useState } from "react";
import { Cloud } from "lucide-react";
import Navbar from "@/components/Navbar";
import SearchBar from "@/components/SearchBar";
import WeatherAnimation from "@/components/WeatherAnimation";
import Current from "@/components/sections/Current";
import Hourly from "@/components/sections/Hourly";
import Daily from "@/components/sections/Daily";
import { searchCity, fetchForecast, mapWeatherCode, reverseGeocode } from "@/lib/weather";
import { iconForCondition, getBackgroundClasses, suggestAccessories } from "@/lib/ui";

export default function WeatherApp() {
  const [city, setCity] = useState("San Francisco");
  const [isDark, setIsDark] = useState(() => {
    try {
      const stored = localStorage.getItem('theme');
      if (stored === 'dark') return true;
      if (stored === 'light') return false;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      try { localStorage.setItem('theme', 'dark'); } catch {}
    } else {
      root.classList.remove('dark');
      try { localStorage.setItem('theme', 'light'); } catch {}
    }
  }, [isDark]);

  useEffect(() => {
    // On mount, try to load cached city or use geolocation
    const cached = localStorage.getItem('lastCity');
    if (cached) {
      setCity(cached);
      handleSearchWith(cached);
      return;
    }
    if ('geolocation' in navigator) {
      setLoading(true);
      setCity('Locating...');
      navigator.geolocation.getCurrentPosition(async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const data = await fetchForecast({ latitude, longitude, timezone: 'auto' });
          const place = await reverseGeocode(latitude, longitude);
          const condition = mapWeatherCode(data.current.weather_code);
          setCity(place.name);
          try { localStorage.setItem('lastCity', place.name); } catch {}
          setCurrent({
            date: new Date(data.current.time).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }),
            tempC: Math.round(data.current.temperature_2m),
            condition,
            feelsLikeC: Math.round(data.current.apparent_temperature),
            humidity: Math.round(data.current.relative_humidity_2m),
            windKmh: Math.round(data.current.wind_speed_10m),
            precipitationPct: Math.round(data.current.precipitation ?? 0),
          });
          const hours = data.hourly.time.slice(0, 12).map((t, i) => ({
            time: new Date(t).toLocaleTimeString([], { hour: 'numeric' }),
            temp: `${Math.round(data.hourly.temperature_2m[i])}°C`,
            icon: iconForCondition(mapWeatherCode(data.hourly.weather_code[i])),
          }));
          setHourly(hours);
          const days = data.daily.time.slice(0, 7).map((d, i) => ({
            day: new Date(d).toLocaleDateString([], { weekday: 'short' }),
            icon: iconForCondition(mapWeatherCode(data.daily.weather_code[i])),
            high: `${Math.round(data.daily.temperature_2m_max[i])}°C`,
            low: `${Math.round(data.daily.temperature_2m_min[i])}°C`,
          }));
          setDaily(days);
        } catch (e) {
          console.error(e);
          setError('Could not load your location weather.');
        } finally {
          setLoading(false);
        }
      }, (err) => {
        console.warn('Geolocation denied', err);
        setLoading(false);
        setError('Location permission denied.');
      }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
    }
  }, []);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [current, setCurrent] = useState({
    date: "October 16, 2025",
    tempC: 24,
    condition: "Sunny",
    feelsLikeC: 25,
    humidity: 62,
    windKmh: 14,
    precipitationPct: 20,
  });

  const [hourly, setHourly] = useState([
    { time: "10 AM", temp: "19°C", icon: "☀️" },
    { time: "11 AM", temp: "21°C", icon: "🌤️" },
    { time: "12 PM", temp: "23°C", icon: "🌤️" },
    { time: "1 PM", temp: "24°C", icon: "☀️" },
    { time: "2 PM", temp: "25°C", icon: "☀️" },
  ]);

  const [daily, setDaily] = useState([
    { day: "Fri", icon: "☀️", high: "26°C", low: "18°C" },
    { day: "Sat", icon: "🌤️", high: "24°C", low: "17°C" },
    { day: "Sun", icon: "🌦️", high: "22°C", low: "16°C" },
    { day: "Mon", icon: "🌧️", high: "20°C", low: "15°C" },
    { day: "Tue", icon: "⛅", high: "23°C", low: "17°C" },
    { day: "Wed", icon: "☀️", high: "25°C", low: "18°C" },
    { day: "Thu", icon: "🌤️", high: "26°C", low: "19°C" },
  ]);

  async function handleSearch() { return handleSearchWith(city); }

  async function handleSearchWith(name) {
    if (!name || !name.trim()) return;
    setLoading(true);
    setError('');
    try {
      const place = await searchCity(name.trim());
      const data = await fetchForecast(place);
      const c = data.current;
      const condition = mapWeatherCode(c.weather_code);
      try { localStorage.setItem('lastCity', place.name); } catch {}
      setCurrent({
        date: new Date(data.current.time).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }),
        tempC: Math.round(c.temperature_2m),
        condition,
        feelsLikeC: Math.round(c.apparent_temperature),
        humidity: Math.round(c.relative_humidity_2m),
        windKmh: Math.round(c.wind_speed_10m),
        precipitationPct: Math.round(c.precipitation ?? 0),
      });

      // Hourly next 12
      const hours = data.hourly.time.slice(0, 12).map((t, i) => ({
        time: new Date(t).toLocaleTimeString([], { hour: 'numeric' }),
        temp: `${Math.round(data.hourly.temperature_2m[i])}°C`,
        icon: iconForCondition(mapWeatherCode(data.hourly.weather_code[i])),
      }));
      setHourly(hours);

      // Daily next 7
      const days = data.daily.time.slice(0, 7).map((d, i) => ({
        day: new Date(d).toLocaleDateString([], { weekday: 'short' }),
        icon: iconForCondition(mapWeatherCode(data.daily.weather_code[i])),
        high: `${Math.round(data.daily.temperature_2m_max[i])}°C`,
        low: `${Math.round(data.daily.temperature_2m_min[i])}°C`,
      }));
      setDaily(days);
    } catch (e) {
      setError(e.message || 'Failed to fetch weather');
    } finally {
      setLoading(false);
    }
  }

  const accessories = useMemo(() => suggestAccessories(current.condition, current.tempC, current.precipitationPct), [current.condition, current.tempC, current.precipitationPct]);

  // Background policy: dynamic by weather in light mode; solid dark in dark mode
  const bgClasses = useMemo(
    () => (isDark ? '' : getBackgroundClasses(current.condition, false)),
    [current.condition, isDark]
  );

  return (
    <div className={isDark ? "dark" : ""}>
      <div className={`relative overflow-hidden min-h-screen text-slate-800 p-6 flex flex-col transition-colors dark:text-white dark:bg-slate-950 ${bgClasses}`}>
        {/* Weather-based animation overlay (behind content) */}
        <div className="-z-10 pointer-events-none absolute inset-0">
          <WeatherAnimation condition={current.condition} />
        </div>
        {/* Decorative background blobs (behind content) */}
        <div aria-hidden className="-z-10 pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl dark:hidden" />
        <div aria-hidden className="-z-10 pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-sky-300/20 blur-3xl dark:hidden" />
        <div aria-hidden className="-z-10 pointer-events-none absolute -top-20 -right-20 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl hidden dark:block" />
        <div aria-hidden className="-z-10 pointer-events-none absolute -bottom-20 -left-20 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl hidden dark:block" />
        {/* Top mask to avoid overlapping navbar visuals */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/60 to-transparent dark:from-slate-950/80 to-80% z-0" />
        <div className="relative z-10">
        <Navbar isDark={isDark} onToggleTheme={() => setIsDark((v) => !v)} />

        <SearchBar value={city} onChange={setCity} onSubmit={handleSearch} loading={loading} />

        <Current city={city} current={current} accessories={accessories} error={error} />

        <Hourly items={hourly} />

        <Daily items={daily} />
        </div>
      </div>
    </div>
  );
}


