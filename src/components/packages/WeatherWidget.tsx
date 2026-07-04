import { Sun, Cloud, CloudRain, CloudSnow, CloudLightning, Wind } from "lucide-react";

const WEATHER_ICON: Record<number, { icon: typeof Sun; label: string }> = {
  0: { icon: Sun, label: "Clear sky" },
  1: { icon: Sun, label: "Mostly clear" },
  2: { icon: Cloud, label: "Partly cloudy" },
  3: { icon: Cloud, label: "Overcast" },
  45: { icon: Cloud, label: "Fog" },
  61: { icon: CloudRain, label: "Light rain" },
  63: { icon: CloudRain, label: "Rain" },
  71: { icon: CloudSnow, label: "Snow" },
  95: { icon: CloudLightning, label: "Thunderstorm" },
};

async function getWeather(lat: number, lng: number) {
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code,wind_speed_10m&temperature_unit=celsius`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.current as {
      temperature_2m: number;
      weather_code: number;
      wind_speed_10m: number;
    };
  } catch {
    return null;
  }
}

export default async function WeatherWidget({
  latitude,
  longitude,
  destinationName,
}: {
  latitude: number | null;
  longitude: number | null;
  destinationName: string;
}) {
  if (latitude == null || longitude == null) return null;

  const weather = await getWeather(latitude, longitude);
  if (!weather) return null;

  const info = WEATHER_ICON[weather.weather_code] ?? { icon: Cloud, label: "Variable" };
  const Icon = info.icon;

  return (
    <div className="glass rounded-2xl p-6 flex items-center gap-5">
      <div className="w-12 h-12 rounded-xl bg-gold-500/15 flex items-center justify-center shrink-0">
        <Icon className="w-6 h-6 text-gold-400" />
      </div>
      <div>
        <p className="text-white font-display text-2xl font-bold">
          {Math.round(weather.temperature_2m)}&deg;C
        </p>
        <p className="text-white/50 text-xs">
          {info.label} in {destinationName} right now
        </p>
      </div>
      <div className="ml-auto flex items-center gap-1.5 text-white/40 text-xs">
        <Wind className="w-3.5 h-3.5" /> {Math.round(weather.wind_speed_10m)} km/h
      </div>
    </div>
  );
}
