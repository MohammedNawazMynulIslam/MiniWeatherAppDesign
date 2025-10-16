export default function WeatherAnimation({ condition }) {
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
          style={{ left: `${(i * 97) % 100}%`, animation: `rainFall ${1.8 + (i % 10) * 0.05}s linear ${(i % 20) * 0.2}s infinite` }}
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
          style={{ left: `${(i * 67) % 100}%`, animation: `snowDrift ${3 + (i % 10) * 0.3}s linear ${(i % 20) * 0.25}s infinite` }}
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
          style={{ top: `${10 + (i % 3) * 18}%`, left: `-${20 + (i % 5) * 15}%`, animation: `cloudFloat ${30 + i * 3}s linear ${i * 2}s infinite` }}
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


