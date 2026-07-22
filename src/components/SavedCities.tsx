import React from 'react';
import { Bookmark, MapPin, X, Trash2, ChevronRight } from 'lucide-react';
import { SavedLocation } from '../types/weather';

interface SavedCitiesProps {
  isOpen: boolean;
  onClose: () => void;
  savedLocations: SavedLocation[];
  onSelectLocation: (location: SavedLocation) => void;
  onRemoveLocation: (id: string) => void;
}

export const SavedCities: React.FC<SavedCitiesProps> = ({
  isOpen,
  onClose,
  savedLocations,
  onSelectLocation,
  onRemoveLocation,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md h-full bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between overflow-y-auto">
        
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-amber-500 fill-amber-500/20" />
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                Saved Locations
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* List */}
          <div className="mt-6 space-y-3">
            {savedLocations.length === 0 ? (
              <div className="text-center py-12 px-4">
                <MapPin className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  No saved locations yet
                </p>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                  Click the bookmark button on any city card to save it for quick weather checks.
                </p>
              </div>
            ) : (
              savedLocations.map((loc) => (
                <div
                  key={loc.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between group hover:border-sky-500/50 transition-all duration-200"
                >
                  <button
                    onClick={() => {
                      onSelectLocation(loc);
                      onClose();
                    }}
                    className="flex-1 text-left flex items-center gap-3"
                  >
                    <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 text-sky-500 shadow-sm border border-slate-200/50 dark:border-slate-700">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-sky-500 transition-colors">
                        {loc.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onRemoveLocation(loc.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                      title="Remove location"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-sky-500 transition-colors" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 text-center">
          <p className="text-xs text-slate-400">
            Powered by Open-Meteo Weather Services
          </p>
        </div>

      </div>
    </div>
  );
};
