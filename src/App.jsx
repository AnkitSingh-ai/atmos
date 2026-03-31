import { useEffect, useState } from 'react';
import LoadingSpinner from './components/common/LoadingSpinner';
import DailyView from './pages/DailyView';
import HistoricalView from './pages/HistoricalView';

// Default to Ghaziabad if geolocation fails or isn't available
const FALLBACK_LOCATION = { lat: 28.6692, lon: 77.4538 };
const FALLBACK_LOCATION_NAME = 'Ghaziabad, IN';

function NavButton({ isActive, onClick, label }) {
  return (
    <button
      className={`rounded-lg px-3 py-2 text-xs font-medium transition-all sm:px-4 sm:text-sm ${
        isActive ? 'bg-accent text-white shadow-lg' : 'text-t2 hover:bg-card2 hover:text-t1'
      }`}
      type="button"
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function App() {
  const [activeView, setActiveView] = useState('daily');
  const [location, setLocation] = useState(null);
  const [locationName, setLocationName] = useState('');

  useEffect(() => {
    const setFallbackLocation = () => {
      setLocation(FALLBACK_LOCATION);
      setLocationName(FALLBACK_LOCATION_NAME);
    };

    if (!navigator.geolocation) {
      setFallbackLocation();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lon: longitude });

        fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`)
          .then((response) => response.json())
          .then((data) => {
            const city = data.address?.city || data.address?.town || data.address?.village || '';
            const countryCode = (data.address?.country_code || '').toUpperCase();
            setLocationName(`${city}${countryCode ? `, ${countryCode}` : ''}`);
          })
          .catch(() => setLocationName(`${latitude.toFixed(2)}, ${longitude.toFixed(2)}`));
      },
      setFallbackLocation,
      { timeout: 6000 }
    );
  }, []);

  if (!location) return <LoadingSpinner text="Getting your location..." />;

  return (
    <div className="flex min-h-screen flex-col">
      <nav
        className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3 border-b border-white/[.06] px-4 py-3.5 sm:px-7"
        style={{ background: 'rgba(9,9,15,.9)', backdropFilter: 'blur(18px)' }}
      >
        <span className="grad-text font-display text-xl font-extrabold tracking-tight sm:text-2xl">
          atmos
          <span style={{ color: '#4f8ef7', WebkitTextFillColor: '#4f8ef7' }}>.</span>
        </span>

        <div className="flex gap-2">
          <NavButton isActive={activeView === 'daily'} onClick={() => setActiveView('daily')} label="Daily View" />
          <NavButton isActive={activeView === 'history'} onClick={() => setActiveView('history')} label="History" />
        </div>

        <div className="hidden items-center gap-2 text-xs text-t2 sm:flex">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span>{locationName || `${location.lat.toFixed(2)}, ${location.lon.toFixed(2)}`}</span>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-5 sm:px-7">
        {activeView === 'daily' ? (
          <DailyView lat={location.lat} lon={location.lon} />
        ) : (
          <HistoricalView lat={location.lat} lon={location.lon} />
        )}
      </main>
    </div>
  );
}

export default App;
