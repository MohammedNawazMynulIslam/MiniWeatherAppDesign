import { useEffect, useMemo, useState } from "react";
import { Cloud, Search, Wind, Droplets, Thermometer, Calendar, CloudRain, Moon, SunMedium } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { searchCity, fetchForecast, mapWeatherCode, reverseGeocode } from "@/lib/weather";
import { Button } from "@/components/ui/button";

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
        {/* Navbar */}
        <nav className="flex justify-between items-center mb-8">
          <div className="text-2xl font-semibold tracking-wide flex items-center gap-2">
            <Cloud className="w-6 h-6" /> <span className="bg-gradient-to-r from-sky-500 to-emerald-400 bg-clip-text text-transparent">SkyCast</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <a href="#" className="hover:text-sky-700 text-slate-700 dark:text-white/90 dark:hover:text-sky-300">Home</a>
            <a href="#" className="hover:text-sky-700 text-slate-700 dark:text-white/90 dark:hover:text-sky-300">Forecast</a>
            <a href="#" className="hover:text-sky-700 text-slate-700 dark:text-white/90 dark:hover:text-sky-300">Settings</a>
            <Button
              aria-label="Toggle theme"
              onClick={() => setIsDark((v) => !v)}
              className="ml-2 rounded-full bg-white/80 px-3 py-2 text-slate-800 hover:bg-white shadow-sm dark:bg-slate-900/60 dark:text-white dark:hover:bg-slate-900/80 border border-transparent dark:border-white/10"
            >
              {isDark ? <SunMedium className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
          </div>
        </nav>

        {/* Search */}
          <div className="flex items-center gap-2 mb-8 rounded-2xl p-2 bg-white/80 backdrop-blur-xl ring-1 ring-slate-200/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] dark:bg-slate-900/60 dark:ring-white/10">
          <Search className="text-sky-700 w-5 h-5 ml-2 dark:text-sky-200" />
          <input
            type="text"
            placeholder="Search city..."
            className="bg-transparent outline-none w-full placeholder-slate-500 text-slate-800 dark:text-white dark:placeholder-sky-300"
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
          />
          <Button onClick={handleSearch} className="bg-sky-600 hover:bg-sky-500 px-4 py-2 text-white rounded-xl shadow-sm focus:ring-2 focus:ring-sky-400">
            {loading ? 'Loading...' : 'Search'}
          </Button>
        </div>

        {/* Current Weather */}
        <Card className="mb-8 rounded-2xl border border-slate-200/60 bg-white/80 text-slate-800 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/60 dark:text-white">
          <CardContent className="flex flex-col md:flex-row justify-between items-center gap-6 p-6">
            <div>
              <h1 className="text-4xl font-bold">{city}</h1>
              <p className="text-slate-600 flex items-center gap-2 mt-1 dark:text-sky-200">
                <Calendar className="w-4 h-4" /> {current.date}
              </p>
              <p className="text-6xl font-bold mt-4">{current.tempC}°C</p>
              <p className="text-slate-600 dark:text-sky-300">{iconForCondition(current.condition)} {current.condition}</p>
              {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
              {/* Accessory Suggestions */}
              <div className="mt-4 flex flex-wrap gap-2">
                {accessories.map((a) => (
                  <span key={a} className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-3 py-1 text-xs font-medium text-sky-800 dark:bg-slate-800/80 dark:text-white">
                    {a}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6 sm:flex sm:gap-8">
              <WeatherStat icon={<Thermometer />} label="Feels Like" value={`${current.feelsLikeC}°C`} />
              <WeatherStat icon={<Droplets />} label="Humidity" value={`${current.humidity}%`} />
              <WeatherStat icon={<Wind />} label="Wind" value={`${current.windKmh} km/h`} />
              <WeatherStat icon={<CloudRain />} label="Precipitation" value={`${current.precipitationPct}%`} />
            </div>
          </CardContent>
        </Card>

        {/* Hourly Forecast */}
        <section className="mb-10">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-xl font-semibold bg-gradient-to-r from-sky-600 to-emerald-500 bg-clip-text text-transparent dark:from-sky-300 dark:to-emerald-300">Hourly Forecast</h2>
            <span className="text-xs text-slate-600 dark:text-sky-200">Next 12 hours</span>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {hourly.map((h) => (
              <Card key={h.time} className="min-w-[110px] rounded-2xl border border-slate-200/60 bg-white/80 text-slate-800 dark:border-white/10 dark:bg-slate-900/60 dark:text-white">
                <CardContent className="py-4 text-center">
                  <p className="text-xs text-slate-600 dark:text-sky-200">{h.time}</p>
                  <p className="text-2xl my-1">{h.icon}</p>
                  <p className="font-semibold">{h.temp}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* 7-Day Forecast */}
        <section>
          <h2 className="text-xl font-semibold mb-4 bg-gradient-to-r from-sky-600 to-emerald-500 bg-clip-text text-transparent dark:from-sky-300 dark:to-emerald-300">7-Day Forecast</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            {daily.map((d) => (
              <Card key={d.day} className="rounded-2xl text-center border border-slate-200/60 bg-white/80 dark:border-white/10 dark:bg-slate-900/60">
                <CardContent className="py-4">
                  <p className="font-semibold">{d.day}</p>
                  <p className="text-2xl my-1">{d.icon}</p>
                  <p className="text-sm text-slate-600 dark:text-sky-200">
                    {d.high} / {d.low}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
        </div>
      </div>
    </div>
  );
}

function WeatherStat({ icon, label, value }) {
  return (
    <div className="flex flex-col items-center">
      <div className="text-slate-700 mb-1 dark:text-sky-300">{icon}</div>
      <p className="text-sm text-slate-600 dark:text-white/90">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}

function iconForCondition(condition) {
  const c = condition.toLowerCase();
  if (c.includes("rain") || c.includes("drizzle")) return "🌧️";
  if (c.includes("storm") || c.includes("thunder")) return "⛈️";
  if (c.includes("snow")) return "❄️";
  if (c.includes("cloud")) return "☁️";
  if (c.includes("wind")) return "🌬️";
  return "☀️";
}

function suggestAccessories(condition, tempC, precipitationPct) {
  const items = [];
  const c = condition.toLowerCase();

  const isCold = tempC <= 10;
  const isCool = tempC > 10 && tempC <= 18;
  const isHot = tempC >= 28;
  const willRain = precipitationPct >= 40 || c.includes("rain") || c.includes("drizzle") || c.includes("storm");
  const isSnow = c.includes("snow");
  const isSunny = c.includes("sun") || (!c.includes("cloud") && !willRain && !isSnow);

  if (willRain) {
    items.push("☔ Umbrella", "🧥 Raincoat");
  }
  if (isSnow || isCold) {
    items.push("🧥 Jacket", "🧣 Scarf", "🧤 Gloves");
  } else if (isCool) {
    items.push("🧥 Light Jacket");
  }
  if (isSunny) {
    items.push("🕶️ Sunglasses");
  }
  if (isHot) {
    items.push("🧴 Sunscreen", "💧 Water Bottle");
  }

  // Deduplicate while keeping order
  return Array.from(new Set(items));
}

function getBackgroundClasses(condition, isDark) {
  const c = condition.toLowerCase();
  // Light theme backgrounds
  const light = {
    sunny: "bg-gradient-to-br from-amber-100 to-sky-100",
    cloudy: "bg-gradient-to-br from-slate-100 to-slate-200",
    rainy: "bg-gradient-to-br from-slate-200 to-sky-200",
    storm: "bg-gradient-to-br from-slate-300 to-slate-500",
    snow: "bg-gradient-to-br from-slate-50 to-blue-100",
    windy: "bg-gradient-to-br from-cyan-100 to-sky-100",
    default: "bg-gradient-to-br from-sky-50 to-blue-100",
  };
  // Dark theme backgrounds
  const dark = {
    sunny: "bg-gradient-to-br from-slate-900 to-slate-950",
    cloudy: "bg-gradient-to-br from-slate-900 to-black",
    rainy: "bg-gradient-to-br from-slate-900 to-slate-950",
    storm: "bg-gradient-to-br from-slate-950 to-black",
    snow: "bg-gradient-to-br from-slate-900 to-slate-950",
    windy: "bg-gradient-to-br from-slate-900 to-slate-950",
    default: "bg-gradient-to-br from-slate-900 to-slate-950",
  };

  const palette = isDark ? dark : light;

  if (c.includes("storm") || c.includes("thunder")) return palette.storm;
  if (c.includes("rain") || c.includes("drizzle")) return palette.rainy;
  if (c.includes("snow")) return palette.snow;
  if (c.includes("cloud")) return palette.cloudy;
  if (c.includes("wind")) return palette.windy;
  if (c.includes("sun") || c.includes("clear")) return palette.sunny;
  return palette.default;
}

function WeatherAnimation({ condition }) {
  const c = (condition || '').toLowerCase();
  if (c.includes('rain') || c.includes('drizzle')) return <Rain />;
  if (c.includes('snow')) return <Snow />;
  if (c.includes('storm') || c.includes('thunder')) return <Storm />;
  if (c.includes('cloud')) return <Clouds />;
  if (c.includes('wind')) return <Windy />;
  if (c.includes('sun') || c.includes('clear')) return <Sunny />;
  return null;
}

function Sunny() {
  return (
    <div className="wa-pointer-none absolute inset-0 flex items-start justify-end pr-8 pt-8">
      <div className="h-12 w-12 rounded-full bg-amber-300/70 blur-[1px] animate-[sunPulse_4s_ease-in-out_infinite]" />
    </div>
  );
}

function Rain() {
  const drops = Array.from({ length: 60 });
  return (
    <div className="wa-pointer-none absolute inset-0 overflow-hidden">
      {drops.map((_, i) => (
        <div
          key={i}
          className="absolute top-[-10%] h-10 w-px bg-sky-400/40 dark:bg-sky-300/30"
          style={{
            left: `${(i * 97) % 100}%`,
            animation: `rainFall ${1.8 + (i % 10) * 0.05}s linear ${(i % 20) * 0.2}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

function Snow() {
  const flakes = Array.from({ length: 40 });
  return (
    <div className="wa-pointer-none absolute inset-0 overflow-hidden">
      {flakes.map((_, i) => (
        <div
          key={i}
          className="absolute top-[-10%] h-2 w-2 rounded-full bg-white/70 dark:bg-white/60"
          style={{
            left: `${(i * 67) % 100}%`,
            animation: `snowDrift ${3 + (i % 10) * 0.3}s linear ${(i % 20) * 0.25}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

function Storm() {
  return (
    <div className="wa-pointer-none absolute inset-0">
      <div className="absolute inset-0 animate-pulse bg-white/0 dark:bg-white/0" />
    </div>
  );
}

function Clouds() {
  const clouds = Array.from({ length: 6 });
  return (
    <div className="wa-pointer-none absolute inset-0 overflow-hidden">
      {clouds.map((_, i) => (
        <div
          key={i}
          className="absolute top-[10%] h-10 w-28 rounded-full bg-white/40 blur-xl dark:bg-white/10"
          style={{
            top: `${10 + (i % 3) * 18}%`,
            left: `-${20 + (i % 5) * 15}%`,
            animation: `cloudFloat ${30 + i * 3}s linear ${i * 2}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

function Windy() {
  return (
    <div className="wa-pointer-none absolute inset-0">
      <div className="absolute right-0 top-1/3 h-24 w-1 bg-sky-300/20 animate-[windSway_2.6s_ease-in-out_infinite]" />
      <div className="absolute right-4 top-1/2 h-20 w-1 bg-sky-300/20 animate-[windSway_2.2s_ease-in-out_infinite]" />
      <div className="absolute right-8 top-[60%] h-16 w-1 bg-sky-300/20 animate-[windSway_1.8s_ease-in-out_infinite]" />
    </div>
  );
}
