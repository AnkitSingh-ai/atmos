// Convert Celsius to Fahrenheit
export const toF = (celsius) => {
  if (celsius == null || Number.isNaN(celsius)) return null;
  return +(celsius * 9 / 5 + 32).toFixed(1);
};

// Format a numeric value to a fixed decimal string, or just return a dash if null
export const fmt = (value, digits = 1) => {
  if (value == null || Number.isNaN(value)) return '\u2014';
  return Number(value).toFixed(digits);
};

// Get today's date in YYYY-MM-DD format for API calls and form inputs
export const todayString = () => new Date().toISOString().slice(0, 10);

// Simple date arithmetic
export const addDays = (date, days) => {
  const target = new Date(date);
  target.setDate(target.getDate() + days);
  return target.toISOString().slice(0, 10);
};

// Format ISO timestamp to human-readable IST time
export const formatTimeIST = (isoValue) => {
  if (!isoValue) return '\u2014';
  return new Date(isoValue).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });
};

// Convert degrees to compass direction (N, NE, E, etc.)
export const degToDirection = (deg) => {
  if (deg == null) return '\u2014';
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return directions[Math.round(deg / 22.5) % 16];
};

// Calculate average, treating nulls as 0
export const avg = (arr) => {
  if (!arr?.length) return null;
  return arr.reduce((sum, value) => sum + (value || 0), 0) / arr.length;
};

// Map AQI value to a readable label and color
export const aqiLevel = (aqi) => {
  if (!aqi) return { label: '\u2014', color: '#5c5c80' };
  if (aqi <= 50) return { label: 'Good', color: '#38d9a9' };
  if (aqi <= 100) return { label: 'Moderate', color: '#f0c060' };
  if (aqi <= 150) return { label: 'Unhealthy (Sensitive)', color: '#f0a44f' };
  if (aqi <= 200) return { label: 'Unhealthy', color: '#f06060' };
  if (aqi <= 300) return { label: 'Very unhealthy', color: '#c060f0' };
  return { label: 'Hazardous', color: '#a00000' };
};

// Deep merge objects recursively (for chart config merging)
export const deepMerge = (...objects) => {
  const out = {};

  for (const obj of objects) {
    if (!obj) continue;

    for (const key of Object.keys(obj)) {
      const value = obj[key];
      const shouldMerge = value && typeof value === 'object' && !Array.isArray(value);
      out[key] = shouldMerge ? deepMerge(out[key], value) : value;
    }
  }

  return out;
};
