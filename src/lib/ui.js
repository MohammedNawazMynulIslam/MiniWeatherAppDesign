export function iconForCondition(condition) {
  const c = (condition || '').toLowerCase();
  if (c.includes('rain') || c.includes('drizzle')) return '🌧️';
  if (c.includes('storm') || c.includes('thunder')) return '⛈️';
  if (c.includes('snow')) return '❄️';
  if (c.includes('cloud')) return '☁️';
  if (c.includes('wind')) return '🌬️';
  return '☀️';
}

export function suggestAccessories(condition, tempC, precipitationPct) {
  const items = [];
  const c = (condition || '').toLowerCase();

  const isCold = tempC <= 10;
  const isCool = tempC > 10 && tempC <= 18;
  const isHot = tempC >= 28;
  const willRain = (precipitationPct ?? 0) >= 40 || c.includes('rain') || c.includes('drizzle') || c.includes('storm');
  const isSnow = c.includes('snow');
  const isSunny = c.includes('sun') || (!c.includes('cloud') && !willRain && !isSnow);

  if (willRain) items.push('☔ Umbrella', '🧥 Raincoat');
  if (isSnow || isCold) items.push('🧥 Jacket', '🧣 Scarf', '🧤 Gloves');
  else if (isCool) items.push('🧥 Light Jacket');
  if (isSunny) items.push('🕶️ Sunglasses');
  if (isHot) items.push('🧴 Sunscreen', '💧 Water Bottle');

  return Array.from(new Set(items));
}

export function getBackgroundClasses(condition, isDark) {
  const c = (condition || '').toLowerCase();
  const light = {
    sunny: 'bg-gradient-to-br from-amber-100 to-sky-100',
    cloudy: 'bg-gradient-to-br from-slate-100 to-slate-200',
    rainy: 'bg-gradient-to-br from-slate-200 to-sky-200',
    storm: 'bg-gradient-to-br from-slate-300 to-slate-500',
    snow: 'bg-gradient-to-br from-slate-50 to-blue-100',
    windy: 'bg-gradient-to-br from-cyan-100 to-sky-100',
    default: 'bg-gradient-to-br from-sky-50 to-blue-100',
  };
  const dark = {
    sunny: 'bg-gradient-to-br from-slate-900 to-slate-950',
    cloudy: 'bg-gradient-to-br from-slate-900 to-black',
    rainy: 'bg-gradient-to-br from-slate-900 to-slate-950',
    storm: 'bg-gradient-to-br from-slate-950 to-black',
    snow: 'bg-gradient-to-br from-slate-900 to-slate-950',
    windy: 'bg-gradient-to-br from-slate-900 to-slate-950',
    default: 'bg-gradient-to-br from-slate-900 to-slate-950',
  };
  const palette = isDark ? dark : light;
  if (c.includes('storm') || c.includes('thunder')) return palette.storm;
  if (c.includes('rain') || c.includes('drizzle')) return palette.rainy;
  if (c.includes('snow')) return palette.snow;
  if (c.includes('cloud')) return palette.cloudy;
  if (c.includes('wind')) return palette.windy;
  if (c.includes('sun') || c.includes('clear')) return palette.sunny;
  return palette.default;
}


