import React from 'react';

export const WeatherSkeleton: React.FC = () => {
  return (
    <div className="w-full space-y-6 animate-pulse">
      
      {/* Current Weather Skeleton */}
      <div className="rounded-3xl bg-slate-200/70 dark:bg-slate-800/60 p-8 h-80 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div className="space-y-3">
            <div className="h-7 w-48 bg-slate-300 dark:bg-slate-700 rounded-xl" />
            <div className="h-4 w-32 bg-slate-300/60 dark:bg-slate-700/60 rounded-lg" />
          </div>
          <div className="h-10 w-24 bg-slate-300 dark:bg-slate-700 rounded-2xl" />
        </div>

        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-slate-300 dark:bg-slate-700" />
          <div className="space-y-2">
            <div className="h-16 w-36 bg-slate-300 dark:bg-slate-700 rounded-2xl" />
            <div className="h-4 w-28 bg-slate-300/60 dark:bg-slate-700/60 rounded-lg" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-16 rounded-2xl bg-slate-300/50 dark:bg-slate-700/50" />
          ))}
        </div>
      </div>

      {/* Hourly Skeleton */}
      <div className="rounded-3xl bg-slate-200/70 dark:bg-slate-800/60 p-6 h-48 space-y-4">
        <div className="h-6 w-40 bg-slate-300 dark:bg-slate-700 rounded-xl" />
        <div className="flex gap-3 overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="w-24 h-28 rounded-2xl bg-slate-300/50 dark:bg-slate-700/50 shrink-0" />
          ))}
        </div>
      </div>

      {/* Daily Skeleton */}
      <div className="rounded-3xl bg-slate-200/70 dark:bg-slate-800/60 p-6 h-96 space-y-3">
        <div className="h-6 w-40 bg-slate-300 dark:bg-slate-700 rounded-xl mb-4" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-14 rounded-2xl bg-slate-300/50 dark:bg-slate-700/50" />
        ))}
      </div>

    </div>
  );
};
