import { useEffect, useState } from 'react';
import { getWeather } from '../services/api';

const WEATHER_ICONS = {
  0: '☀️',   // Clear sky
  1: '🌤️',  // Mainly clear
  2: '⛅',   // Partly cloudy
  3: '☁️',   // Overcast
  45: '🌫️', // Fog
  48: '🌫️', // Depositing rime fog
  51: '🌧️', // Light drizzle
  53: '🌧️', // Moderate drizzle
  55: '🌧️', // Dense drizzle
  61: '🌧️', // Slight rain
  63: '🌧️', // Moderate rain
  65: '🌧️', // Heavy rain
  71: '🌨️', // Slight snow
  73: '🌨️', // Moderate snow
  75: '🌨️', // Heavy snow
  80: '🌦️', // Slight rain showers
  81: '🌦️', // Moderate rain showers
  82: '🌦️', // Violent rain showers
  95: '⛈️', // Thunderstorm
  96: '⛈️', // Thunderstorm with slight hail
  99: '⛈️', // Thunderstorm with heavy hail
};

const WEATHER_DESC = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Foggy',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Dense drizzle',
  61: 'Light rain',
  63: 'Rain',
  65: 'Heavy rain',
  71: 'Light snow',
  73: 'Snow',
  75: 'Heavy snow',
  80: 'Rain showers',
  81: 'Mod. showers',
  82: 'Heavy showers',
  95: 'Thunderstorm',
  96: 'T-storm + hail',
  99: 'Severe storm',
};

function getDayLabel(dateStr, index) {
  if (index === 0) return 'Today';
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const d = new Date(dateStr);
  return days[d.getDay()];
}

export default function WeatherWidget({ lat, lon }) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!lat || !lon) return;

    const fetchWeather = async () => {
      try {
        setLoading(true);
        const res = await getWeather(lat, lon);
        setWeather(res.data);
      } catch {
        setWeather(null);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [lat, lon]);

  if (loading) {
    return (
      <div className="weather-widget">
        <p className="details-section-title">🌤️ Weather</p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Loading forecast...</p>
      </div>
    );
  }

  if (!weather || !weather.current_weather) return null;

  const current = weather.current_weather;
  const daily = weather.daily;

  return (
    <div className="weather-widget">
      <p className="details-section-title">🌤️ Weather</p>
      <div className="weather-current">
        <span style={{ fontSize: '2.5rem' }}>
          {WEATHER_ICONS[current.weathercode] || '🌡️'}
        </span>
        <div>
          <div className="weather-temp">{Math.round(current.temperature)}°C</div>
          <div className="weather-desc">{WEATHER_DESC[current.weathercode] || 'Unknown'}</div>
        </div>
      </div>
      {daily && daily.time && (
        <div className="weather-forecast">
          {daily.time.slice(0, 5).map((date, i) => (
            <div className="weather-day" key={date}>
              <div className="weather-day-label">{getDayLabel(date, i)}</div>
              <div style={{ fontSize: '1.2rem' }}>
                {WEATHER_ICONS[daily.weathercode?.[i]] || '🌡️'}
              </div>
              <div className="weather-day-temp">
                {Math.round(daily.temperature_2m_max?.[i])}°
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
