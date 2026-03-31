import { useEffect, useState } from 'react';
import ZoomChartCard from '../components/charts/ZoomChartCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { fetchAirQualityRange, fetchWeatherRange } from '../services/weatherApi';
import { addDays, degToDirection, todayString } from '../utils/weatherUtils';

function HistoricalView({ lat, lon }) {
  const [startDate, setStartDate] = useState(addDays(todayString(), -365));
  const [endDate, setEndDate] = useState(todayString());
  const [error, setError] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [airData, setAirData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const dayDiff = (start, end) => Math.round((new Date(end) - new Date(start)) / 86400000);

  const validateRange = () => {
    if (!startDate || !endDate) return 'Pick both start and end dates';
    if (new Date(startDate) > new Date(endDate)) return 'Start has to come before end';
    if (dayDiff(startDate, endDate) > 730) return 'Max 2 years of data';
    return '';
  };

  const fetchRangeData = async () => {
    const validationError = validateRange();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setIsLoading(true);
    setWeatherData(null);
    setAirData(null);

    try {
      const [weatherResponse, airResponse] = await Promise.all([
        fetchWeatherRange(lat, lon, startDate, endDate),
        fetchAirQualityRange(lat, lon, startDate, endDate),
      ]);

      if (weatherResponse?.error) {
        setError(`API: ${weatherResponse.reason || 'error'}`);
        setIsLoading(false);
        return;
      }

      setWeatherData(weatherResponse);
      setAirData(airResponse);
    } catch (err) {
      console.error('Data fetch failed:', err);
      setError('Network error—check your connection and try again');
    }

    setIsLoading(false);
  };

  useEffect(() => {
    fetchRangeData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const daily = weatherData?.daily;
  const airDaily = airData?.daily;

  const shortLabel = (dateValue) =>
    new Date(`${dateValue}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
    });

  const labels = (daily?.time || []).map(shortLabel);
  const airLabels = (airDaily?.time || []).map(shortLabel);
  const chartWidth = (series) => Math.max(320, (series || []).length * 8);

  const toISTMinutes = (isoValue) => {
    if (!isoValue) return null;
    const utcDate = new Date(isoValue);
    return ((utcDate.getUTCHours() * 60 + utcDate.getUTCMinutes()) + 330) % (24 * 60);
  };

  const temperatureChart =
    daily &&
    {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Mean (deg C)',
            data: daily.temperature_2m_mean,
            borderColor: '#f0c060',
            backgroundColor: '#f0c06015',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.3,
            fill: true,
          },
          {
            label: 'Max (deg C)',
            data: daily.temperature_2m_max,
            borderColor: '#f06060',
            backgroundColor: 'transparent',
            borderWidth: 1.5,
            pointRadius: 0,
            tension: 0.3,
            borderDash: [4, 3],
          },
          {
            label: 'Min (deg C)',
            data: daily.temperature_2m_min,
            borderColor: '#4f8ef7',
            backgroundColor: 'transparent',
            borderWidth: 1.5,
            pointRadius: 0,
            tension: 0.3,
            borderDash: [4, 3],
          },
        ],
      },
    };

  const sunriseSunsetChart =
    daily &&
    {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Sunrise',
            data: (daily.sunrise || []).map(toISTMinutes),
            borderColor: '#f0c060',
            backgroundColor: 'transparent',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.2,
          },
          {
            label: 'Sunset',
            data: (daily.sunset || []).map(toISTMinutes),
            borderColor: '#f06060',
            backgroundColor: 'transparent',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.2,
          },
        ],
      },
      options: {
        scales: {
          y: {
            ticks: {
              callback: (value) => {
                const hour = Math.floor(value / 60) % 24;
                const minute = value % 60;
                const formattedHour = (hour % 12 || 12).toString().padStart(2, '0');
                const formattedMinute = minute.toString().padStart(2, '0');
                return `${formattedHour}:${formattedMinute} ${hour >= 12 ? 'PM' : 'AM'}`;
              },
            },
          },
        },
      },
    };

  const precipitationChart =
    daily &&
    {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Precipitation (mm)',
            data: daily.precipitation_sum,
            backgroundColor: '#4f8ef755',
            borderColor: '#4f8ef7',
            borderWidth: 1,
            borderRadius: 2,
          },
        ],
      },
    };

  const windChart =
    daily &&
    {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Max Wind Speed (km/h)',
            data: daily.windspeed_10m_max,
            borderColor: '#38d9a9',
            backgroundColor: '#38d9a915',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.3,
            fill: true,
            yAxisID: 'y',
          },
          {
            label: 'Dominant Direction (deg)',
            data: daily.winddirection_10m_dominant,
            borderColor: '#f0c060',
            backgroundColor: 'transparent',
            borderWidth: 1.5,
            pointRadius: 0,
            tension: 0.1,
            fill: false,
            yAxisID: 'y1',
            borderDash: [4, 3],
          },
        ],
      },
      options: {
        scales: {
          y: { position: 'left' },
          y1: {
            position: 'right',
            grid: { drawOnChartArea: false },
            ticks: {
              color: '#5c5c80',
              callback: (value) => `${degToDirection(value)} ${value}deg`,
            },
          },
        },
      },
    };

  const pmChart =
    airDaily?.pm10_max &&
    {
      type: 'line',
      data: {
        labels: airLabels,
        datasets: [
          {
            label: 'PM10 max (ug/m3)',
            data: airDaily.pm10_max,
            borderColor: '#f0a44f',
            backgroundColor: '#f0a44f15',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.3,
            fill: true,
          },
          {
            label: 'PM2.5 max (ug/m3)',
            data: airDaily.pm25_max,
            borderColor: '#c060f0',
            backgroundColor: '#c060f015',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.3,
            fill: false,
          },
        ],
      },
    };

  const inputClass =
    'w-full cursor-pointer rounded-xl border border-white/10 bg-card px-3 py-2 text-sm text-t1 outline-none transition-colors focus:border-accent';

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end gap-4 rounded-2xl border border-white/[.07] bg-card p-5">
        <div className="flex min-w-[130px] flex-1 flex-col gap-2">
          <label className="text-xs font-medium text-t2">Start Date</label>
          <input
            type="date"
            className={inputClass}
            value={startDate}
            max={endDate}
            onChange={(event) => setStartDate(event.target.value)}
          />
        </div>

        <div className="flex min-w-[130px] flex-1 flex-col gap-2">
          <label className="text-xs font-medium text-t2">End Date</label>
          <input
            type="date"
            className={inputClass}
            value={endDate}
            max={todayString()}
            onChange={(event) => setEndDate(event.target.value)}
          />
        </div>

        <div className="flex flex-col justify-end gap-1">
          {error && <span className="text-xs text-danger">{error}</span>}
          <button
            className="cursor-pointer rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-white transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            type="button"
            onClick={fetchRangeData}
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : 'Load'}
          </button>
        </div>

        {daily && !isLoading && <span className="ml-auto self-center text-xs text-t3">{`${(daily.time || []).length} days`}</span>}
      </div>

      {isLoading && <LoadingSpinner text="Fetching historical data..." />}

      {!isLoading && daily && (
        <div className="fu flex flex-col gap-4">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-t3">Zoom/pan: scroll or pinch, then drag</p>
          <ZoomChartCard title="Mean, Max & Min Temperature" badge="deg C" config={temperatureChart} height={240} minWidth={chartWidth(daily.time)} />
          <ZoomChartCard title="Sunrise & Sunset (IST)" badge="time" config={sunriseSunsetChart} height={240} minWidth={chartWidth(daily.time)} />
          <ZoomChartCard title="Total Precipitation" badge="mm" config={precipitationChart} height={220} minWidth={chartWidth(daily.time)} />
          <ZoomChartCard title="Max Wind Speed & Direction" badge="km/h" config={windChart} height={240} minWidth={chartWidth(daily.time)} />
          <ZoomChartCard title="PM10 & PM2.5 Trends" badge="ug/m3" config={pmChart} height={240} minWidth={chartWidth(airDaily?.time)} />
        </div>
      )}

      {!isLoading && !daily && (
        <div className="flex h-56 items-center justify-center text-sm italic text-t3">Select dates and load to see history</div>
      )}
    </div>
  );
}

export default HistoricalView;
