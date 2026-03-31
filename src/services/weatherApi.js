import { addDays, todayString } from '../utils/weatherUtils';

// Request fields for both forecast and archive endpoints
const DAILY_FIELDS = [
  'temperature_2m_max',
  'temperature_2m_min',
  'temperature_2m_mean',
  'sunrise',
  'sunset',
  'precipitation_sum',
  'windspeed_10m_max',
  'winddirection_10m_dominant',
].join(',');

// Data older than 6 days comes from the archive API
const cutoffDate = () => addDays(todayString(), -6);

// Fetch historical weather from archive API
const fetchArchiveRange = async (lat, lon, startDate, endDate) => {
  const response = await fetch(
    `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&daily=${DAILY_FIELDS}&timezone=Asia%2FKolkata&start_date=${startDate}&end_date=${endDate}`
  );
  return response.json();
};

// Fetch forecasted weather from forecast API
const fetchForecastRange = async (lat, lon, startDate, endDate) => {
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=${DAILY_FIELDS}&timezone=Asia%2FKolkata&start_date=${startDate}&end_date=${endDate}`
  );
  return response.json();
};

// Merge archive and forecast data into a single response
const mergeDailyPayload = (archiveData, forecastData) => {
  if (!archiveData?.daily) return forecastData;
  if (!forecastData?.daily) return archiveData;

  const merged = { ...archiveData, daily: {} };
  const keys = new Set([...Object.keys(archiveData.daily), ...Object.keys(forecastData.daily)]);

  for (const key of keys) {
    merged.daily[key] = [...(archiveData.daily[key] || []), ...(forecastData.daily[key] || [])];
  }

  return merged;
};

// Intelligently fetch historical + forecast based on date range
export const fetchWeatherRange = async (lat, lon, startDate, endDate) => {
  const cutoff = cutoffDate();

  if (endDate <= cutoff) return fetchArchiveRange(lat, lon, startDate, endDate);
  if (startDate > cutoff) return fetchForecastRange(lat, lon, startDate, endDate);

  const [archiveData, forecastData] = await Promise.all([
    fetchArchiveRange(lat, lon, startDate, cutoff),
    fetchForecastRange(lat, lon, addDays(cutoff, 1), endDate),
  ]);

  return mergeDailyPayload(archiveData, forecastData);
};

// Get detailed hourly forecast for a specific date
export const fetchWeatherDay = async (lat, lon, date) => {
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,windspeed_10m_max,uv_index_max,precipitation_probability_max` +
      `&hourly=temperature_2m,relativehumidity_2m,precipitation,visibility,windspeed_10m` +
      `&current_weather=true&timezone=Asia%2FKolkata&start_date=${date}&end_date=${date}`
  );
  return response.json();
};

// Get hourly air quality data for a specific date
export const fetchAirQualityDay = async (lat, lon, date) => {
  const response = await fetch(
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}` +
      `&hourly=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,european_aqi` +
      `&timezone=Asia%2FKolkata&start_date=${date}&end_date=${date}`
  );
  return response.json();
};

// Get historical PM data, grouped by day
export const fetchAirQualityRange = async (lat, lon, startDate, endDate) => {
  const cutoff = cutoffDate();
  const finalDate = endDate <= cutoff ? endDate : cutoff;

  try {
    const response = await fetch(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&hourly=pm10,pm2_5&timezone=Asia%2FKolkata&start_date=${startDate}&end_date=${finalDate}`
    );
    const payload = await response.json();

    if (!payload?.hourly?.time) return {};

    const groupedByDate = {};
    const times = payload.hourly.time;
    const pm10 = payload.hourly.pm10 || [];
    const pm25 = payload.hourly.pm2_5 || [];

    for (let i = 0; i < times.length; i += 1) {
      const date = times[i].slice(0, 10);
      if (!groupedByDate[date]) groupedByDate[date] = { p10: [], p25: [] };
      if (pm10[i] != null) groupedByDate[date].p10.push(pm10[i]);
      if (pm25[i] != null) groupedByDate[date].p25.push(pm25[i]);
    }

    const days = Object.keys(groupedByDate).sort();

    return {
      daily: {
        time: days,
        pm10_max: days.map((day) => (groupedByDate[day].p10.length ? Math.max(...groupedByDate[day].p10) : null)),
        pm25_max: days.map((day) => (groupedByDate[day].p25.length ? Math.max(...groupedByDate[day].p25) : null)),
      },
    };
  } catch {
    return {};
  }
};
