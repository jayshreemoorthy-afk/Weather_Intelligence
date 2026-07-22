import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { SearchAutocomplete } from './components/SearchAutocomplete';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { HourlyForecast } from './components/HourlyForecast';
import { DailyForecast } from './components/DailyForecast';
import { SmartIntelligenceCard } from './components/SmartIntelligenceCard';
import { SavedCities } from './components/SavedCities';
import { WeatherSkeleton } from './components/WeatherSkeleton';
import { ToastAlert, ToastMessage } from './components/ToastAlert';
import { GeoLocationResult, WeatherDataResponse, TemperatureUnit, SavedLocation } from './types/weather';
import { fetchWeatherData } from './services/weatherApi';
import { generateWeatherIntelligence, WeatherIntelligence } from './utils/weatherAdvice';
import { getWMOCondition } from './utils/wmoCodes';
import { CloudSun, Sparkles, MapPin, RefreshCw } from 'lucide-react';

// Default initial city (London, UK)
const DEFAULT_CITY: GeoLocationResult = {
  id: 2643743,
  name: 'London',
  latitude: 51.5074,
  longitude: -0.1278,
  country: 'United Kingdom',
  admin1: 'England',
  timezone: 'Europe/London',
};

const DEFAULT_SAVED_LOCATIONS: SavedLocation[] = [
  { id: 'london', name: 'London', country: 'United Kingdom', admin1: 'England', latitude: 51.5074, longitude: -0.1278 },
  { id: 'newyork', name: 'New York', country: 'United States', admin1: 'New York', latitude: 40.7128, longitude: -74.0060 },
  { id: 'tokyo', name: 'Tokyo', country: 'Japan', admin1: 'Tokyo', latitude: 35.6762, longitude: 139.6503 },
  { id: 'paris', name: 'Paris', country: 'France', admin1: 'Île-de-France', latitude: 48.8566, longitude: 2.3522 },
];

export default function App() {
  const [currentCity, setCurrentCity] = useState<GeoLocationResult>(DEFAULT_CITY);
  const [weatherData, setWeatherData] = useState<WeatherDataResponse | null>(null);
  const [intelligence, setIntelligence] = useState<WeatherIntelligence | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [unit, setUnit] = useState<TemperatureUnit>('C');
  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState<boolean>(false);
  const [savedLocations, setSavedLocations] = useState<SavedLocation[]>(() => {
    try {
      const stored = localStorage.getItem('weather_intel_saved');
      return stored ? JSON.parse(stored) : DEFAULT_SAVED_LOCATIONS;
    } catch {
      return DEFAULT_SAVED_LOCATIONS;
    }
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Add Toast Notification
  const addToast = useCallback((type: 'error' | 'success' | 'info', title: string, message: string) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev.slice(-2), { id, type, title, message }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync saved locations to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('weather_intel_saved', JSON.stringify(savedLocations));
    } catch (err) {
      console.error('Failed to save locations to localStorage:', err);
    }
  }, [savedLocations]);

  // Load weather for location
  const loadWeather = useCallback(async (lat: number, lon: number, cityName: string) => {
    setIsLoading(true);
    try {
      const data = await fetchWeatherData(lat, lon);
      setWeatherData(data);
      const intel = generateWeatherIntelligence(data);
      setIntelligence(intel);
    } catch (err) {
      console.error('Weather load error:', err);
      addToast(
        'error',
        'Weather Request Failed',
        `Unable to fetch weather forecast for ${cityName}. Please check your internet connection.`
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [addToast]);

  // Initial load
  useEffect(() => {
    loadWeather(currentCity.latitude, currentCity.longitude, currentCity.name);
  }, []);

  // Handle City Selection
  const handleSelectCity = (city: GeoLocationResult) => {
    setCurrentCity(city);
    loadWeather(city.latitude, city.longitude, city.name);
  };

  // Handle Refresh
  const handleRefresh = () => {
    setIsRefreshing(true);
    loadWeather(currentCity.latitude, currentCity.longitude, currentCity.name);
  };

  // Handle Geolocation
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      addToast('error', 'Geolocation Unavailable', 'Your browser does not support GPS geolocation.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const myLocationCity: GeoLocationResult = {
          id: Date.now(),
          name: 'My Location',
          latitude,
          longitude,
          country: 'Local Coordinates',
        };
        setCurrentCity(myLocationCity);
        loadWeather(latitude, longitude, 'My Location');
        setIsLocating(false);
        addToast('success', 'Location Detected', 'Updated weather to your current GPS position.');
      },
      (error) => {
        console.error('GPS error:', error);
        setIsLocating(false);
        let errorText = 'Unable to acquire your position.';
        if (error.code === error.PERMISSION_DENIED) {
          errorText = 'Location access permission was denied by browser.';
        }
        addToast('error', 'GPS Error', errorText);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Bookmark / Save Location toggle
  const isCurrentSaved = savedLocations.some(
    (loc) => loc.latitude === currentCity.latitude && loc.longitude === currentCity.longitude
  );

  const handleToggleSaveCurrent = () => {
    if (isCurrentSaved) {
      setSavedLocations((prev) =>
        prev.filter((loc) => !(loc.latitude === currentCity.latitude && loc.longitude === currentCity.longitude))
      );
      addToast('info', 'Removed', `Removed ${currentCity.name} from saved locations.`);
    } else {
      const newSaved: SavedLocation = {
        id: `${currentCity.name}-${Date.now()}`,
        name: currentCity.name,
        country: currentCity.country,
        admin1: currentCity.admin1,
        latitude: currentCity.latitude,
        longitude: currentCity.longitude,
        timezone: currentCity.timezone,
      };
      setSavedLocations((prev) => [newSaved, ...prev]);
      addToast('success', 'Saved', `Added ${currentCity.name} to saved locations.`);
    }
  };

  const handleRemoveSavedLocation = (id: string) => {
    setSavedLocations((prev) => prev.filter((loc) => loc.id !== id));
  };

  const handleSelectSavedLocation = (loc: SavedLocation) => {
    const geoLoc: GeoLocationResult = {
      id: parseInt(loc.id) || Date.now(),
      name: loc.name,
      latitude: loc.latitude,
      longitude: loc.longitude,
      country: loc.country,
      admin1: loc.admin1,
      timezone: loc.timezone,
    };
    handleSelectCity(geoLoc);
  };

  // Dynamic Background Theme calculation
  const condition = weatherData?.current
    ? getWMOCondition(weatherData.current.weather_code, weatherData.current.is_day)
    : null;

  const bgGradient = condition
    ? condition.bgTheme.gradient
    : 'from-blue-50 via-sky-50 to-amber-50 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950';

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bgGradient} text-slate-900 dark:text-slate-100 font-sans transition-colors duration-500 pb-16`}>
      
      {/* Navbar */}
      <Navbar
        unit={unit}
        onToggleUnit={setUnit}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        savedCount={savedLocations.length}
        onToggleSavedDrawer={() => setIsSavedDrawerOpen(true)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        {/* City Search Bar */}
        <SearchAutocomplete
          onSelectCity={handleSelectCity}
          onUseCurrentLocation={handleUseCurrentLocation}
          isLocating={isLocating}
        />

        {/* Saved City Quick Pills Bar */}
        {savedLocations.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-amber-500" /> Quick Access:
            </span>
            {savedLocations.slice(0, 6).map((loc) => {
              const isActive = loc.latitude === currentCity.latitude && loc.longitude === currentCity.longitude;
              return (
                <button
                  key={loc.id}
                  onClick={() => handleSelectSavedLocation(loc)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 border ${
                    isActive
                      ? 'bg-sky-500 text-white border-sky-400 shadow-md shadow-sky-500/20'
                      : 'bg-white/80 dark:bg-slate-900/80 hover:bg-sky-50 dark:hover:bg-slate-800 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {loc.name}
                </button>
              );
            })}
          </div>
        )}

        {/* Loading Spinner or Weather Dashboard */}
        {isLoading ? (
          <WeatherSkeleton />
        ) : weatherData ? (
          <div className="space-y-6 animate-in fade-in duration-300">
            
            {/* Current Weather Hero Card */}
            <CurrentWeatherCard
              data={weatherData}
              locationName={currentCity.name}
              countryName={currentCity.country}
              admin1={currentCity.admin1}
              unit={unit}
              isSaved={isCurrentSaved}
              onToggleSave={handleToggleSaveCurrent}
            />

            {/* Smart Planning Intelligence Card */}
            {intelligence && (
              <SmartIntelligenceCard intelligence={intelligence} />
            )}

            {/* 24-Hour Forecast Timeline */}
            <HourlyForecast hourly={weatherData.hourly} unit={unit} />

            {/* 7-Day Daily Forecast */}
            <DailyForecast daily={weatherData.daily} unit={unit} />

          </div>
        ) : (
          /* Error / Empty Fallback State */
          <div className="text-center py-20 px-4 bg-white/80 dark:bg-slate-900/80 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg">
            <CloudSun className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">
              No Weather Data Available
            </h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-6">
              Please search for a city or click below to refresh weather forecast data.
            </p>
            <button
              onClick={handleRefresh}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-sky-500 text-white font-semibold text-sm hover:bg-sky-600 shadow-lg shadow-sky-500/20 transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          </div>
        )}

      </main>

      {/* Saved Locations Drawer */}
      <SavedCities
        isOpen={isSavedDrawerOpen}
        onClose={() => setIsSavedDrawerOpen(false)}
        savedLocations={savedLocations}
        onSelectLocation={handleSelectSavedLocation}
        onRemoveLocation={handleRemoveSavedLocation}
      />

      {/* Toast Error/Status Alerts */}
      <ToastAlert toasts={toasts} onDismiss={handleDismissToast} />

    </div>
  );
}
