import React from 'react';
import {
  MapPin,
  Bookmark,
  BookmarkCheck,
  Droplets,
  Wind,
  Compass,
  Gauge,
  Sun,
  Eye,
  ArrowUp,
  ArrowDown,
  Cloud,
} from 'lucide-react';
import { WeatherDataResponse, TemperatureUnit, SavedLocation } from '../types/weather';
import { getWMOCondition } from '../utils/wmoCodes';
import { convertTemp, formatWindSpeed, formatVisibility, getWindDirectionLabel } from '../services/weatherApi';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherCardProps {
  data: WeatherDataResponse;
  locationName: string;
  countryName?: string;
  admin1?: string;
  unit: TemperatureUnit;
  isSaved: boolean;
  onToggleSave: () => void;
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({
  data,
  locationName,
  countryName,
  admin1,
  unit,
  isSaved,
  onToggleSave,
}) => {
  const current = data.current;
  const daily = data.daily;
  const condition = getWMOCondition(current.weather_code, current.is_day);

  const mainTemp = convertTemp(current.temperature_2m, unit);
  const apparentTemp = convertTemp(current.apparent_temperature, unit);
  const maxTemp = daily.temperature_2m_max?.[0] !== undefined ? convertTemp(daily.temperature_2m_max[0], unit) : null;
  const minTemp = daily.temperature_2m_min?.[0] !== undefined ? convertTemp(daily.temperature_2m_min[0], unit) : null;

  // Format local date and time
  const dateObj = new Date();
  const formattedDate = dateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const windLabel = getWindDirectionLabel(current.wind_direction_10m);
  const uvMaxToday = daily.uv_index_max?.[0] ?? 0;

  return (
    <div className={`relative overflow-hidden rounded-3xl p-6 sm:p-8 transition-all duration-300 ${condition.bgTheme.cardBg} shadow-xl`}>
      {/* Background Decorative Glow */}
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-br from-sky-400/20 via-blue-500/10 to-transparent blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col gap-6">
        
        {/* Top Header: Location + Save Button */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-sky-500 shrink-0" />
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                {locationName}
              </h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 pl-7">
              {[admin1, countryName].filter(Boolean).join(', ')} • <span className="font-medium">{formattedDate}</span>
            </p>
          </div>

          <button
            onClick={onToggleSave}
            className={`p-3 rounded-2xl border transition-all duration-200 flex items-center gap-2 text-xs font-semibold ${
              isSaved
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20'
                : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span className="hidden sm:inline">Saved</span>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" />
                <span className="hidden sm:inline">Bookmark</span>
              </>
            )}
          </button>
        </div>

        {/* Main Temperature Hero Display */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 py-2 border-y border-slate-200/50 dark:border-slate-800/50">
          
          <div className="flex items-center gap-6">
            <div className="p-4 rounded-3xl bg-gradient-to-br from-sky-500/10 to-blue-600/10 dark:from-sky-500/20 dark:to-blue-600/20 border border-sky-500/20 shrink-0">
              <WeatherIcon name={condition.icon} className={`w-16 h-16 sm:w-20 sm:h-20 ${condition.bgTheme.accentColor}`} />
            </div>

            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-5xl sm:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                  {mainTemp}
                </span>
                <span className="text-2xl sm:text-3xl font-bold text-sky-500">
                  °{unit}
                </span>
              </div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
                Feels like <span className="font-semibold text-slate-800 dark:text-slate-200">{apparentTemp}°{unit}</span>
              </p>
            </div>
          </div>

          <div className="text-center md:text-right flex flex-col items-center md:items-end">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800/90 text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">
              {condition.label}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
              {condition.description}
            </p>
            
            {maxTemp !== null && minTemp !== null && (
              <div className="flex items-center gap-3 mt-3 text-xs font-semibold">
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                  <ArrowUp className="w-3 h-3" /> High: {maxTemp}°{unit}
                </span>
                <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-lg">
                  <ArrowDown className="w-3 h-3" /> Low: {minTemp}°{unit}
                </span>
              </div>
            )}
          </div>

        </div>

        {/* Detailed Weather Parameters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          
          {/* Humidity */}
          <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Humidity</span>
              <Droplets className="w-4 h-4 text-sky-500" />
            </div>
            <div className="mt-2">
              <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {current.relative_humidity_2m}%
              </span>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-1 overflow-hidden">
                <div
                  className="bg-sky-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, current.relative_humidity_2m)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Wind Speed & Direction */}
          <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Wind</span>
              <Wind className="w-4 h-4 text-blue-500" />
            </div>
            <div className="mt-2">
              <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {formatWindSpeed(current.wind_speed_10m, 'km/h')}
              </span>
              <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                <Compass className="w-3 h-3 text-sky-500" style={{ transform: `rotate(${current.wind_direction_10m}deg)` }} />
                <span>{windLabel} ({current.wind_direction_10m}°)</span>
              </div>
            </div>
          </div>

          {/* Air Pressure */}
          <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Pressure</span>
              <Gauge className="w-4 h-4 text-purple-500" />
            </div>
            <div className="mt-2">
              <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {Math.round(current.pressure_msl)} hPa
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {current.pressure_msl > 1013 ? 'High pressure' : 'Low pressure'}
              </p>
            </div>
          </div>

          {/* UV Index */}
          <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>UV Index</span>
              <Sun className="w-4 h-4 text-amber-500" />
            </div>
            <div className="mt-2">
              <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {uvMaxToday.toFixed(1)}
              </span>
              <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
                {uvMaxToday >= 8 ? 'Very High' : uvMaxToday >= 6 ? 'High' : uvMaxToday >= 3 ? 'Moderate' : 'Low'}
              </p>
            </div>
          </div>

          {/* Cloud Cover */}
          <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Cloud Cover</span>
              <Cloud className="w-4 h-4 text-teal-500" />
            </div>
            <div className="mt-2">
              <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {current.cloud_cover}%
              </span>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-1 overflow-hidden">
                <div
                  className="bg-teal-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, current.cloud_cover)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Visibility */}
          <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Visibility</span>
              <Eye className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="mt-2">
              <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {data.hourly?.visibility?.[0] ? formatVisibility(data.hourly.visibility[0]) : '10 km'}
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Clear sight range
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
