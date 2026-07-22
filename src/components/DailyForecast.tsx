import React from 'react';
import { Calendar, Umbrella, Sunrise, Sunset, Sun, Wind } from 'lucide-react';
import { DailyForecastData, TemperatureUnit } from '../types/weather';
import { convertTemp } from '../services/weatherApi';
import { getWMOCondition } from '../utils/wmoCodes';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastProps {
  daily: DailyForecastData;
  unit: TemperatureUnit;
}

export const DailyForecast: React.FC<DailyForecastProps> = ({ daily, unit }) => {
  if (!daily || !daily.time || daily.time.length === 0) {
    return null;
  }

  // Calculate week min and week max for progress bar scaling
  const allMaxTemps = daily.temperature_2m_max.map((t) => convertTemp(t, unit));
  const allMinTemps = daily.temperature_2m_min.map((t) => convertTemp(t, unit));
  const weekMin = Math.min(...allMinTemps);
  const weekMax = Math.max(...allMaxTemps);
  const tempRange = Math.max(1, weekMax - weekMin);

  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800/80 shadow-lg">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-sky-500" />
          <h3 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
            7-Day Outlook
          </h3>
        </div>
        <span className="text-xs text-slate-400 font-medium">
          Extended weather predictions
        </span>
      </div>

      <div className="space-y-2.5">
        {daily.time.slice(0, 7).map((dateStr, idx) => {
          const maxT = convertTemp(daily.temperature_2m_max[idx], unit);
          const minT = convertTemp(daily.temperature_2m_min[idx], unit);
          const code = daily.weather_code[idx];
          const popMax = daily.precipitation_probability_max?.[idx] ?? 0;
          const rainSum = daily.precipitation_sum?.[idx] ?? 0;
          const condition = getWMOCondition(code, 1);

          const dateObj = new Date(dateStr + 'T00:00:00');
          const isToday = idx === 0;

          const dayName = isToday
            ? 'Today'
            : dateObj.toLocaleDateString('en-US', { weekday: 'short' });

          const dateLabel = dateObj.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          });

          // Calculate bar positions (left %, width %)
          const leftPercent = Math.max(0, Math.min(100, ((minT - weekMin) / tempRange) * 100));
          const rightPercent = Math.max(0, Math.min(100, ((maxT - weekMin) / tempRange) * 100));
          const barWidth = Math.max(10, rightPercent - leftPercent);

          const sunriseTime = daily.sunrise?.[idx]
            ? new Date(daily.sunrise[idx]).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
            : null;

          const sunsetTime = daily.sunset?.[idx]
            ? new Date(daily.sunset[idx]).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
            : null;

          return (
            <div
              key={dateStr}
              className={`p-3.5 sm:p-4 rounded-2xl transition-all duration-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                isToday
                  ? 'bg-sky-500/10 dark:bg-sky-950/40 border border-sky-500/30'
                  : 'bg-slate-50/70 dark:bg-slate-800/30 border border-slate-200/50 dark:border-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800/50'
              }`}
            >
              {/* Day & Date */}
              <div className="flex items-center gap-3 w-full sm:w-44 shrink-0">
                <div className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 shadow-sm">
                  <WeatherIcon name={condition.icon} className={`w-5 h-5 ${condition.bgTheme.accentColor}`} />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      {dayName}
                    </span>
                    {isToday && (
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-extrabold bg-sky-500 text-white">
                        NOW
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400 font-medium">
                    {dateLabel} • {condition.label}
                  </span>
                </div>
              </div>

              {/* Rain Chance & Sun times */}
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                {popMax > 0 ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold">
                    <Umbrella className="w-3 h-3" /> {popMax}% ({rainSum.toFixed(1)}mm)
                  </span>
                ) : (
                  <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">0% rain</span>
                )}

                {sunriseTime && (
                  <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Sunrise className="w-3 h-3 text-amber-500" /> {sunriseTime}
                  </span>
                )}
                {sunsetTime && (
                  <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Sunset className="w-3 h-3 text-indigo-400" /> {sunsetTime}
                  </span>
                )}
              </div>

              {/* Temperature Visual Progress Bar */}
              <div className="flex items-center gap-3 w-full sm:w-64 shrink-0">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 w-8 text-right">
                  {minT}°
                </span>

                <div className="relative flex-1 bg-slate-200 dark:bg-slate-700/80 h-2 rounded-full overflow-hidden">
                  <div
                    className="absolute h-full rounded-full bg-gradient-to-r from-blue-400 via-sky-400 to-amber-500"
                    style={{
                      left: `${leftPercent}%`,
                      width: `${barWidth}%`,
                    }}
                  />
                </div>

                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 w-8">
                  {maxT}°
                </span>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
};
