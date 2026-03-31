import { useCallback, useEffect, useState } from 'react';
import ZoomChartCard from '../components/charts/ZoomChartCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SectionTitle from '../components/common/SectionTitle';
import { fetchAirQualityDay, fetchWeatherDay } from '../services/weatherApi';
import { aqiLevel, avg, fmt, formatTimeIST, toF, todayString } from '../utils/weatherUtils';

function DailyView({ lat, lon }) {
  const [date, setDate] = useState(todayString());
  const [weatherData, setWeatherData] = useState(null);
  const [airQualityData, setAirQualityData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [unit, setUnit] = useState('C');

  // Helper to avoid repeating the C/F conversion logic everywhere
  const formatTemperature = useCallback(
    (value, digits = 1) => (unit === 'C' ? fmt(value, digits) : fmt(toF(value), digits)),
    [unit]
  );

  const temperatureUnit = unit === 'C' ? '°C' : '°F';

  const loadDayData = useCallback(
    async (selectedDate) => {
      setIsLoading(true);
      setError(null);

      try {
        const [weatherResponse, airQualityResponse] = await Promise.all([
          fetchWeatherDay(lat, lon, selectedDate),
          fetchAirQualityDay(lat, lon, selectedDate),
        ]);

        setWeatherData(weatherResponse);
        setAirQualityData(airQualityResponse);
      } catch (err) {
        console.error('Weather API error:', err);
        setError('Something went wrong. Try a different date?');
      }

      setIsLoading(false);
    },
    [lat, lon]
  );

  useEffect(() => {
    loadDayData(date);
  }, [date, loadDayData]);

  if (isLoading) return <LoadingSpinner text="Loading weather data..." />;

  if (error) {
    return (
      <div className="mx-auto mt-16 max-w-md rounded-2xl border border-danger/25 bg-danger/10 p-6 text-center text-danger">
        <h3 className="mb-2 font-display font-bold">Oops</h3>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  if (!weatherData) return null; // shouldn't happen, but just in case

  const daily = weatherData.daily || {};
  const hourly = weatherData.hourly || {};
  const currentWeather = weatherData.current_weather || {};
  const airHourly = airQualityData?.hourly || {};

  const tempMax = daily.temperature_2m_max?.[0];
  const tempMin = daily.temperature_2m_min?.[0];
  const precipitation = daily.precipitation_sum?.[0];
  const sunrise = daily.sunrise?.[0];
  const sunset = daily.sunset?.[0];
  const maxWind = daily.windspeed_10m_max?.[0];
  const uvIndex = daily.uv_index_max?.[0];
  const precipProbability = daily.precipitation_probability_max?.[0];

  const hours = hourly.time || [];
  const currentHourPrefix = new Date().toISOString().slice(0, 13);
  let currentIndex = hours.findIndex((value) => value.startsWith(currentHourPrefix));
  if (currentIndex < 0) currentIndex = 0;

  const currentTemp = hourly.temperature_2m?.[currentIndex];
  const humidity = hourly.relativehumidity_2m?.[currentIndex];

  const pm10Average = avg(airHourly.pm10);
  const pm25Average = avg(airHourly.pm2_5);
  const coAverage = avg(airHourly.carbon_monoxide);
  const no2Average = avg(airHourly.nitrogen_dioxide);
  const so2Average = avg(airHourly.sulphur_dioxide);
  const aqiAverage = avg(airHourly.european_aqi);
  const aqiMeta = aqiLevel(aqiAverage ? Math.round(aqiAverage) : null);

  const hourLabels = hours.map((value) => `${new Date(value).getHours().toString().padStart(2, '0')}:00`);
  const airLabels = (airHourly.time || []).map(
    (value) => `${new Date(value).getHours().toString().padStart(2, '0')}:00`
  );

  const isToday = date === todayString();
  const temperatureData = unit === 'C' ? hourly.temperature_2m : (hourly.temperature_2m || []).map(toF);
  const temperatureLabel = unit === 'C' ? 'Temperature (deg C)' : 'Temperature (deg F)';
  const temperatureBadge = temperatureUnit;

  const temperatureToggle = (
    <button
      className="flex items-center gap-1 overflow-hidden rounded-lg border border-white/10 text-xs"
      type="button"
      onClick={() => setUnit((prev) => (prev === 'C' ? 'F' : 'C'))}
    >
      <span className={`px-2 py-0.5 transition-colors ${unit === 'C' ? 'bg-accent text-white' : 'text-t2'}`}>deg C</span>
      <span className={`px-2 py-0.5 transition-colors ${unit === 'F' ? 'bg-accent text-white' : 'text-t2'}`}>deg F</span>
    </button>
  );

  const temperatureChart = {
    type: 'line',
    data: {
      labels: hourLabels,
      datasets: [
        {
          label: temperatureLabel,
          data: temperatureData,
          borderColor: '#f06060',
          backgroundColor: '#f0606022',
          borderWidth: 2,
          pointRadius: 2,
          tension: 0.4,
          fill: true,
        },
      ],
    },
  };

  const makeLineChart = (label, data, color, valueUnit) => ({
    type: 'line',
    data: {
      labels: hourLabels,
      datasets: [
        {
          label: `${label} (${valueUnit})`,
          data,
          borderColor: color,
          backgroundColor: `${color}22`,
          borderWidth: 2,
          pointRadius: 2,
          tension: 0.4,
          fill: true,
        },
      ],
    },
  });

  const hourlyCharts = [
    {
      title: 'Temperature',
      badge: temperatureBadge,
      config: temperatureChart,
      extra: temperatureToggle,
    },
    {
      title: 'Relative Humidity',
      badge: '%',
      config: makeLineChart('Relative Humidity', hourly.relativehumidity_2m, '#4f8ef7', '%'),
    },
    {
      title: 'Precipitation',
      badge: 'mm',
      config: {
        type: 'bar',
        data: {
          labels: hourLabels,
          datasets: [
            {
              label: 'Precipitation (mm)',
              data: hourly.precipitation,
              backgroundColor: '#4f8ef7aa',
              borderColor: '#4f8ef7',
              borderWidth: 1,
              borderRadius: 4,
            },
          ],
        },
      },
    },
    {
      title: 'Visibility',
      badge: 'km',
      config: makeLineChart(
        'Visibility',
        (hourly.visibility || []).map((value) => (value != null ? +(value / 1000).toFixed(2) : null)),
        '#38d9a9',
        'km'
      ),
    },
    {
      title: 'Wind Speed (10m)',
      badge: 'km/h',
      config: makeLineChart('Wind Speed', hourly.windspeed_10m, '#f0a44f', 'km/h'),
    },
    {
      title: 'PM10 & PM2.5',
      badge: 'ug/m3',
      config: {
        type: 'line',
        data: {
          labels: airLabels,
          datasets: [
            {
              label: 'PM10 (ug/m3)',
              data: airHourly.pm10,
              borderColor: '#f0a44f',
              backgroundColor: '#f0a44f22',
              borderWidth: 2,
              pointRadius: 2,
              tension: 0.4,
              fill: false,
            },
            {
              label: 'PM2.5 (ug/m3)',
              data: airHourly.pm2_5,
              borderColor: '#c060f0',
              backgroundColor: '#c060f022',
              borderWidth: 2,
              pointRadius: 2,
              tension: 0.4,
              fill: false,
            },
          ],
        },
      },
    },
  ];

  const variableCards = [
    {
      icon: '🌡️',
      label: 'Current Temp',
      unit: temperatureUnit,
      sub: 'Right now',
      displayValue: formatTemperature(currentTemp ?? currentWeather.temperature),
    },
    {
      icon: '🔺',
      label: 'Max Temp',
      unit: temperatureUnit,
      sub: 'Today high',
      displayValue: formatTemperature(tempMax),
    },
    {
      icon: '🔻',
      label: 'Min Temp',
      unit: temperatureUnit,
      sub: 'Today low',
      displayValue: formatTemperature(tempMin),
    },
    { icon: '🌧', label: 'Precipitation', unit: 'mm', sub: 'Daily total', displayValue: fmt(precipitation) },
    { icon: '💧', label: 'Humidity', unit: '%', sub: 'Relative', displayValue: fmt(humidity, 0) },
    {
      icon: '☀️',
      label: 'UV Index',
      unit: '',
      sub: uvIndex >= 8 ? 'Very High' : uvIndex >= 6 ? 'High' : uvIndex >= 3 ? 'Moderate' : 'Low',
      displayValue: fmt(uvIndex, 1),
    },
    { icon: '💨', label: 'Max Wind', unit: 'km/h', sub: 'At 10m', displayValue: fmt(maxWind, 1) },
    { icon: '🌂', label: 'Precip. Prob.', unit: '%', sub: 'Max probability', displayValue: fmt(precipProbability, 0) },
  ];

  const airCards = [
    {
      label: 'AQI',
      value: aqiAverage ? String(Math.round(aqiAverage)) : '\u2014',
      unit: '',
      max: 300,
      color: aqiMeta.color,
      sub: aqiMeta.label,
    },
    { label: 'PM10', value: fmt(pm10Average, 1), unit: 'ug/m3', max: 150, color: '#f0a44f' },
    { label: 'PM2.5', value: fmt(pm25Average, 1), unit: 'ug/m3', max: 75, color: '#c060f0' },
    { label: 'Carbon Monoxide', value: fmt(coAverage, 1), unit: 'ug/m3', max: 10000, color: '#f06060' },
    { label: 'Carbon Dioxide', value: '~415', unit: 'ppm', max: 500, color: '#f0c060' },
    { label: 'Nitrogen Dioxide', value: fmt(no2Average, 1), unit: 'ug/m3', max: 200, color: '#4f8ef7' },
    { label: 'Sulphur Dioxide', value: fmt(so2Average, 1), unit: 'ug/m3', max: 350, color: '#38d9a9' },
  ];

  const inputClass =
    'cursor-pointer rounded-xl border border-white/[.07] bg-card px-3 py-2 text-sm text-t1 outline-none transition-colors focus:border-accent';

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium text-t2">Date</span>
        <input
          type="date"
          className={inputClass}
          value={date}
          max={todayString()}
          onChange={(event) => setDate(event.target.value)}
        />
        {!isToday && (
          <button
            className="cursor-pointer rounded-lg border border-white/10 bg-card2 px-3 py-1.5 text-xs font-medium text-t2 transition-all hover:border-accent hover:text-t1"
            type="button"
            onClick={() => setDate(todayString())}
          >
            Today
          </button>
        )}
      </div>

      <div className="fu mb-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="relative overflow-hidden rounded-2xl border border-white/[.07] bg-card p-5">
          <div
            className="absolute -right-10 -top-10 h-40 w-40 rounded-full"
            style={{ background: 'radial-gradient(circle,rgba(79,142,247,.1) 0%,transparent 70%)' }}
          />
          <p className="mb-1 text-[11px] font-medium uppercase tracking-widest text-t3">Current Temperature</p>
          <div
            className="grad-text mb-4 font-display font-extrabold leading-none"
            style={{ fontSize: 'clamp(2.6rem,8vw,4.2rem)', letterSpacing: '-2px' }}
          >
            {formatTemperature(currentTemp ?? currentWeather.temperature)}
            <span style={{ fontSize: 'clamp(1.2rem,3vw,1.8rem)', fontWeight: 400 }}> {temperatureUnit}</span>
          </div>
          <div className="flex gap-5">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase tracking-wider text-t3">Min</span>
              <span className="text-lg font-semibold text-accent">{`${formatTemperature(tempMin)}${temperatureUnit}`}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase tracking-wider text-t3">Max</span>
              <span className="text-lg font-semibold text-danger">{`${formatTemperature(tempMax)}${temperatureUnit}`}</span>
            </div>
          </div>
          <div className="absolute right-4 top-4 flex overflow-hidden rounded-lg border border-white/10 text-xs">
            <button
              className={`px-2 py-1 transition-colors ${unit === 'C' ? 'bg-accent text-white' : 'text-t2'}`}
              type="button"
              onClick={() => setUnit('C')}
            >
              deg C
            </button>
            <button
              className={`px-2 py-1 transition-colors ${unit === 'F' ? 'bg-accent text-white' : 'text-t2'}`}
              type="button"
              onClick={() => setUnit('F')}
            >
              deg F
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-around gap-3 rounded-2xl border border-white/[.07] bg-card p-5">
          <div className="flex flex-col items-center gap-2">
            <span className="text-4xl">🌅</span>
            <span className="text-[11px] uppercase tracking-wider text-t3">Sunrise</span>
            <span className="text-xl font-bold text-t1 font-display">{formatTimeIST(sunrise)}</span>
          </div>
          <div className="h-14 w-px bg-white/[.07]" />
          <div className="flex flex-col items-center gap-2">
            <span className="text-4xl">🌇</span>
            <span className="text-[11px] uppercase tracking-wider text-t3">Sunset</span>
            <span className="text-xl font-bold text-t1 font-display">{formatTimeIST(sunset)}</span>
          </div>
        </div>
      </div>

      <SectionTitle>Weather metrics</SectionTitle>
      <div className="fu1 mb-2 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {variableCards.map((card) => (
          <div
            key={card.label}
            className="flex flex-col gap-1.5 rounded-xl border border-white/[.07] bg-card p-3 transition-colors hover:border-white/[.12]"
          >
            <span className="text-xl leading-none">{card.icon}</span>
            <span className="leading-tight text-[10px] font-medium uppercase tracking-wide text-t3">{card.label}</span>
            <div className="text-lg font-bold leading-none text-t1 font-display">
              {card.displayValue}
              <span className="ml-0.5 text-xs font-normal text-t2">{card.unit}</span>
            </div>
            <span className="text-[10px] text-t3">{card.sub || ''}</span>
          </div>
        ))}
      </div>

      <SectionTitle>Air quality</SectionTitle>
      <div className="fu2 mb-2 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {airCards.map((card) => {
          const percent = Math.min(100, (parseFloat(card.value) / card.max) * 100) || 0;

          return (
            <div key={card.label} className="flex flex-col gap-1 rounded-xl border border-white/[.07] bg-card p-3">
              <span className="leading-tight text-[10px] uppercase tracking-wide text-t3">{card.label}</span>
              <div className="text-xl font-bold font-display" style={{ color: card.color }}>
                {card.value}
                <span className="ml-0.5 text-xs font-normal text-t2">{card.unit}</span>
              </div>
              {card.sub && (
                <span className="text-[10px] font-medium" style={{ color: card.color }}>
                  {card.sub}
                </span>
              )}
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${percent}%`, background: card.color }} />
              </div>
            </div>
          );
        })}
      </div>

      <SectionTitle>Hourly breakdown</SectionTitle>
      <p className="mb-3 flex items-center gap-1.5 text-xs text-t3">Scroll or pinch to zoom, drag to pan around</p>
      <div className="fu3 flex flex-col gap-4">
        {hourlyCharts.map((chart) => (
          <ZoomChartCard
            key={chart.title}
            title={chart.title}
            badge={chart.badge}
            config={chart.config}
            height={210}
            minWidth={300}
            extra={chart.extra}
          />
        ))}
      </div>
    </div>
  );
}

export default DailyView;
