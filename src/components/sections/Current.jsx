import { Card, CardContent } from "@/components/ui/card";
import { Calendar, CloudRain, Droplets, Thermometer, Wind } from "lucide-react";
import { iconForCondition } from "@/lib/ui";

export default function Current({ city, current, accessories, error }) {
  return (
    <Card className="mb-8 rounded-2xl">
      <CardContent className="flex flex-col md:flex-row justify-between items-center gap-6 p-6">
        <div>
          <h1 className="text-4xl font-bold">{city}</h1>
          <p className="text-slate-600 flex items-center gap-2 mt-1 dark:text-sky-200">
            <Calendar className="w-4 h-4" /> {current.date}
          </p>
          <p className="text-6xl font-bold mt-4">{current.tempC}°C</p>
          <p className="text-slate-600 dark:text-sky-300">{iconForCondition(current.condition)} {current.condition}</p>
          {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            {accessories.map((a) => (
              <span key={a} className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-3 py-1 text-xs font-medium text-sky-800 dark:bg-slate-800/80 dark:text-white">{a}</span>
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


