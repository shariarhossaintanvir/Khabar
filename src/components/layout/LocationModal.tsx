import React, { useState } from 'react';
import { X, MapPin, Search, Check } from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { BANGLADESH_LOCATIONS, LocationItem } from '../../data/khabarData';
import { useDialogA11y } from '../../hooks/useDialogA11y';

export const LocationModal: React.FC = () => {
  const {
    isLocationModalOpen,
    setIsLocationModalOpen,
    selectedLocation,
    changeLocation,
    language,
    formatBDT,
  } = useKhabar();
  const [search, setSearch] = useState('');
  const dialogRef = useDialogA11y(isLocationModalOpen, () => setIsLocationModalOpen(false));
  const isBn = language === 'bn';

  if (!isLocationModalOpen) return null;

  const filtered = BANGLADESH_LOCATIONS.filter(
    (loc) =>
      loc.name.toLowerCase().includes(search.toLowerCase()) ||
      loc.city.toLowerCase().includes(search.toLowerCase()) ||
      loc.bengaliName.includes(search)
  );

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-charcoal-900/55 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setIsLocationModalOpen(false);
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="location-modal-title"
        tabIndex={-1}
        className="relative w-full max-w-md bg-surface-50 rounded-2xl shadow-modal overflow-hidden border border-ink/10"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-ink/10">
          <div className="flex items-center gap-2.5">
            <MapPin className="w-5 h-5 text-brand-600 stroke-[1.5]" />
            <h3
              id="location-modal-title"
              className={`font-display font-semibold text-base sm:text-lg text-ink ${isBn ? 'font-bengali-heading' : ''
                }`}
            >
              {isBn ? 'ডেলিভারি এলাকা বেছে নিন' : 'Choose delivery area'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsLocationModalOpen(false)}
            aria-label={isBn ? 'বন্ধ করুন' : 'Close location selector'}
            className="w-11 h-11 rounded-xl text-ink-muted hover:text-ink hover:bg-surface-100 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        {/* Search & Popular Chips */}
        <div className="p-4 border-b border-ink/10 bg-surface-warm space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-3 stroke-[1.5]" />
            <input
              type="text"
              aria-label={isBn ? 'এলাকা খুঁজুন' : 'Search delivery area'}
              placeholder={isBn ? 'ধানমন্ডি, গুলশান, মিরপুর...' : 'Search area (e.g. Dhanmondi, Gulshan)'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 h-10 rounded-xl bg-surface-50 border border-ink/15 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-brand-600 transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-medium text-ink-muted mr-1">
              {isBn ? 'জনপ্রিয়:' : 'Popular:'}
            </span>
            {BANGLADESH_LOCATIONS.filter((l) => l.isPopular)
              .slice(0, 5)
              .map((loc) => (
                <button
                  type="button"
                  key={loc.id}
                  onClick={() => changeLocation(loc)}
                  className={`px-2.5 min-h-[32px] rounded-lg text-xs font-medium transition-colors border ${selectedLocation.id === loc.id
                    ? 'bg-brand-600 border-brand-600 text-white'
                    : 'bg-surface-50 border-ink/15 text-ink hover:border-ink/30'
                    }`}
                >
                  {isBn ? loc.bengaliName : loc.name}
                </button>
              ))}
          </div>
        </div>

        {/* Location List */}
        <div className="max-h-[340px] overflow-y-auto divide-y divide-ink/10 p-2">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-ink-muted text-sm">
              {isBn ? 'কোনো এলাকা পাওয়া যায়নি' : 'No matching locations found'}
            </div>
          ) : (
            filtered.map((loc: LocationItem) => {
              const isSelected = selectedLocation.id === loc.id;
              return (
                <button
                  type="button"
                  key={loc.id}
                  onClick={() => changeLocation(loc)}
                  className={`w-full p-3 rounded-xl flex items-center justify-between text-left transition-colors ${isSelected ? 'bg-brand-50 text-ink' : 'hover:bg-surface-100 text-ink'
                    }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${isSelected ? 'bg-brand-600 text-white' : 'bg-surface-100 text-ink-muted'
                        }`}
                    >
                      <MapPin className="w-4 h-4 stroke-[1.5]" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm text-ink">
                          {isBn ? loc.bengaliName : loc.name}
                        </span>
                        <span className="text-xs text-ink-muted">
                          ({isBn ? loc.name : loc.bengaliName})
                        </span>
                      </div>
                      <span className="text-xs text-ink-muted tabular-nums block mt-0.5">
                        {loc.city} · {loc.deliveryTime} · {isBn ? 'চার্জ' : 'Fee'} {formatBDT(loc.deliveryFee)}
                      </span>
                    </div>
                  </div>

                  {isSelected && <Check className="w-4 h-4 text-brand-700 shrink-0 stroke-[2]" />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
