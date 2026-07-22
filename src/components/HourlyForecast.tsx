import React from 'react';
import { Clock, Umbrella } from 'lucide-react';
import { HourlyForecastData, TemperatureUnit } from '../types/weather';
import { convertTemp } from '../services/weatherApi';
import { getWMOCondition } from '../utils/wmoCodes';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastProps {
  hourly: HourlyForecastData;
  unit: TemperatureUnit;
}

export const HourlyForecast: React.FC<HourlyForecastProps> = ({ hourly, unit }) => {
  if (!hourly || !hourly.time || hourly.time.length === 0) {
    return null;
  }

  // Display the next 24 hours starting from current hour
  const now = new Date();
  const currentISOIndex = hourly.time.findIndex((t) => new Date(t) >= now);
  const startIndex = currentISOIndex >= 0 ? currentISOIndex : 0;
  const hoursSlice = hourly.time.slice(startIndex, startIndex + 24);

  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800/80 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-sky-500" />
          <h3 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
            24-Hour Forecast
          </h3>
        </div>
        <span className="text-xs text-slate-400 font-medium">
          Hourly trends & precipitation
        </span>
      </div>

      {/* Horizontal Scroll Bar */}
      <div className="flex items-center gap-3 overflow-x-auto pb-3 pt-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
        {hoursSlice.map((timeStr, idx) => {
          const actualIndex = startIndex + idx;
          const temp = convertTemp(hourly.temperature_2m[actualIndex], unit);
          const pop = hourly.precipitation_probability[actualIndex] ?? 0;
          const code = hourly.weather_code[actualIndex] ?? 0;
          const isDay = hourly.is_day?.[actualIndex] ?? 1;

          const condition = getWMOCondition(code, isDay);
          const itemDate = new Date(timeStr);
          const isCurrentHour = idx === 0;

          // Hour formatting e.g., "1 PM" or "Now"
          const hourLabel = isCurrentHour
            ? 'Now'
            : itemDate.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });

          return (
            <div
              key={timeStr}
              className={`flex flex-col items-center justify-between p-3.5 min-w-[85px] rounded-2xl transition-all duration-200 ${
                isCurrentHour
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20 ring-2 ring-sky-400/50'
                  : 'bg-slate-50/80 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800/50 text-slate-700 dark:text-slate-200'
              }`}
            >
              <span className={`text-xs font-bold ${isCurrentHour ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                {hourLabel}
              </span>

              <div className="my-2 p-1.5 rounded-xl">
                <WeatherIcon
                  name={condition.icon}
                  className={`w-7 h-7 ${isCurrentHour ? 'text-white' : condition.bgTheme.accentColor}`}
                />
              </div>

              <span className="text-base font-extrabold tracking-tight">
                {temp}°
              </span>

              {/* Rain Probability Badge */}
              <div className="mt-1.5 h-4 flex items-center justify-center">
                {pop > 0 ? (
                  <span
                    className={`inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                      isCurrentHour
                        ? 'bg-white/20 text-white'
                        : pop > 50
                        ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                        : 'bg-slate-200/60 dark:bg-slate-700/60 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <Umbrella className="w-2.5 h-2.5" />
                    {pop}%
                  </span>
                ) : (
                  <span className="text-[10px] opacity-0">-</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
