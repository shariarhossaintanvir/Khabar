import React, { useState } from 'react';
import { RefreshCw, Database, AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';

export const DatabaseStatusBanner: React.FC = () => {
  const {
    isSupabaseConfigured,
    catalogLoading,
    catalogError,
    isFromSupabase,
    retryFetchCatalog,
    dismissCatalogError,
    language,
  } = useKhabar();

  const [isRetrying, setIsRetrying] = useState(false);
  const isBn = language === 'bn';

  if (!isSupabaseConfigured) {
    // Unconfigured: run silently on demo catalog without annoying banners
    return null;
  }

  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      await retryFetchCatalog();
    } finally {
      setIsRetrying(false);
    }
  };

  if (catalogLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="w-full bg-surface-100 border-b border-ink/10 px-4 py-2 text-xs flex items-center justify-center gap-2 text-ink-light"
      >
        <RefreshCw className="w-3.5 h-3.5 animate-spin text-brand-600 stroke-[2]" />
        <span>
          {isBn
            ? 'খাবার ডাটাবেজের (khabar-dev) সাথে সংযুক্ত হচ্ছে...'
            : 'Connecting to Khabar database (khabar-dev)...'}
        </span>
      </div>
    );
  }

  if (catalogError) {
    return (
      <aside
        role="alert"
        aria-live="assertive"
        className="w-full bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-900"
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 stroke-[2]" />
            <div className="min-w-0">
              <span className="font-semibold text-amber-950">
                {isBn ? 'ডাটাবেজ সংযোগে সমস্যা:' : 'Database connection failure:'}
              </span>{' '}
              <span className="text-amber-800 break-words">{catalogError}</span>{' '}
              <span className="text-amber-700 font-medium">
                ({isBn ? 'ডেমো ক্যাটালগ দেখানো হচ্ছে' : 'serving fallback demo catalog'})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            <button
              type="button"
              onClick={handleRetry}
              disabled={isRetrying}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium text-[11px] transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 stroke-[2] ${isRetrying ? 'animate-spin' : ''}`} />
              <span>{isBn ? 'পুনরায় চেষ্টা করুন' : 'Retry connection'}</span>
            </button>
            <button
              type="button"
              onClick={dismissCatalogError}
              aria-label={isBn ? 'বিজ্ঞপ্তি বন্ধ করুন' : 'Dismiss notice'}
              className="w-6 h-6 rounded-md hover:bg-amber-100 text-amber-800 flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5 stroke-[2]" />
            </button>
          </div>
        </div>
      </aside>
    );
  }

  if (isFromSupabase) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="w-full bg-emerald-50 border-b border-emerald-200 px-4 py-1.5 text-[11px] text-emerald-900 flex items-center justify-center gap-1.5"
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 stroke-[2]" />
        <span>
          {isBn
            ? 'সুপাবেজ (khabar-dev) লাইভ ডাটাবেজের সাথে সফলভাবে সংযুক্ত'
            : 'Connected to Supabase live database (khabar-dev)'}
        </span>
      </div>
    );
  }

  return null;
};
