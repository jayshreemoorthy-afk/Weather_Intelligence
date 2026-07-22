import React from 'react';
import {
  Sparkles,
  Umbrella,
  Shirt,
  Sun,
  ShieldAlert,
  CheckCircle,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { WeatherIntelligence } from '../utils/weatherAdvice';
import { WeatherIcon } from './WeatherIcon';

interface SmartIntelligenceCardProps {
  intelligence: WeatherIntelligence;
}

export const SmartIntelligenceCard: React.FC<SmartIntelligenceCardProps> = ({ intelligence }) => {
  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800/80 shadow-lg">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-amber-500/10 text-amber-500">
            <Sparkles className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
              Smart Weather Intelligence
            </h3>
            <p className="text-xs text-slate-400">AI-driven planning & activity recommendations</p>
          </div>
        </div>
      </div>

      {/* Alerts / Key Highlights */}
      <div className="space-y-2.5 mb-6">
        {intelligence.alerts.map((alert, idx) => (
          <div
            key={idx}
            className={`p-3.5 rounded-2xl border flex items-start gap-3 transition-colors ${
              alert.type === 'warning'
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-200'
                : alert.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                : 'bg-sky-500/10 border-sky-500/30 text-sky-800 dark:text-sky-200'
            }`}
          >
            {alert.type === 'warning' ? (
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            ) : alert.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="text-sm font-bold">{alert.title}</div>
              <div className="text-xs opacity-90 mt-0.5">{alert.description}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recommended Planning Cards: Clothing & Umbrella & UV */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        
        {/* Clothing Advice */}
        <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800/60">
          <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-bold text-xs uppercase tracking-wider mb-2">
            <Shirt className="w-4 h-4" />
            <span>What to Wear</span>
          </div>
          <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
            {intelligence.clothingRecommendation.title}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            {intelligence.clothingRecommendation.details}
          </p>
        </div>

        {/* Umbrella Needed */}
        <div className={`p-4 rounded-2xl border transition-colors ${
          intelligence.umbrellaNeeded
            ? 'bg-blue-500/10 border-blue-500/30'
            : 'bg-slate-50/80 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800/60'
        }`}>
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-wider mb-2">
            <Umbrella className="w-4 h-4" />
            <span>Umbrella Check</span>
          </div>
          <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
            {intelligence.umbrellaNeeded ? 'Umbrella Advised ☔' : 'No Umbrella Needed ☀️'}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            {intelligence.umbrellaReason}
          </p>
        </div>

        {/* UV Protection */}
        <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800/60">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs uppercase tracking-wider mb-2">
            <Sun className="w-4 h-4" />
            <span>UV Index ({intelligence.uvAdvice.value})</span>
          </div>
          <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
            {intelligence.uvAdvice.level} Risk Level
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            {intelligence.uvAdvice.action}
          </p>
        </div>

      </div>

      {/* Activity Suitability Grid */}
      <div>
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
          Outdoor Activity Planner
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {intelligence.activities.map((act) => {
            const statusColor =
              act.status === 'Ideal'
                ? 'bg-emerald-500 text-white'
                : act.status === 'Good'
                ? 'bg-sky-500 text-white'
                : act.status === 'Moderate'
                ? 'bg-amber-500 text-white'
                : 'bg-rose-500 text-white';

            return (
              <div
                key={act.name}
                className="p-3.5 rounded-2xl bg-slate-50/60 dark:bg-slate-800/30 border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-sm">
                        <WeatherIcon name={act.iconName} className="w-4 h-4 text-sky-500" />
                      </div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {act.name}
                      </span>
                    </div>

                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${statusColor}`}>
                      {act.status}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                    {act.reason}
                  </p>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400 mb-1">
                    <span>Score</span>
                    <span>{act.score} / 10</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-sky-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${act.score * 10}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
