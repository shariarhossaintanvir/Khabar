import { useEffect, useState } from 'react';

export const DHAKA_TIME_ZONE = 'Asia/Dhaka';

export type RestockStatus = 'AVAILABLE' | 'ESTIMATED' | 'UNKNOWN' | 'PASSED';

export interface RestockDisplayState {
  status: RestockStatus;
  canOrder: boolean;
  label: string;
  estimatedTimeLabel?: string;
  countdownLabel?: string;
}

/**
 * Converts a `<input type="datetime-local">` value entered in Dhaka time (UTC+06:00)
 * into a canonical UTC ISO-8601 string for database storage.
 */
export function dhakaLocalInputToUtcIso(localDateTimeValue: string): string | null {
  const trimmed = localDateTimeValue.trim();
  if (!trimmed) return null;
  const normalized = trimmed.length === 16 ? `${trimmed}:00` : trimmed;
  const parsed = new Date(`${normalized}+06:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

/**
 * Converts a UTC ISO-8601 timestamp into a `YYYY-MM-DDTHH:mm` string in Dhaka time (UTC+06:00)
 * for `<input type="datetime-local">` editing in Kitchen Portal.
 */
export function utcIsoToDhakaInput(utcIso?: string | null): string {
  if (!utcIso) return '';
  const date = new Date(utcIso);
  if (Number.isNaN(date.getTime())) return '';
  const dhakaMs = date.getTime() + 6 * 60 * 60 * 1000;
  return new Date(dhakaMs).toISOString().slice(0, 16);
}

/**
 * Formats a UTC ISO timestamp in Asia/Dhaka local time for English or Bangla display.
 */
export function formatDhakaTime(utcIso: string, language: 'en' | 'bn'): string {
  const date = new Date(utcIso);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const dhakaDateFmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: DHAKA_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const isSameDhakaDay = dhakaDateFmt.format(date) === dhakaDateFmt.format(now);

  const locale = language === 'bn' ? 'bn-BD' : 'en-US';
  if (isSameDhakaDay) {
    return new Intl.DateTimeFormat(locale, {
      timeZone: DHAKA_TIME_ZONE,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  }

  return new Intl.DateTimeFormat(locale, {
    timeZone: DHAKA_TIME_ZONE,
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function formatCountdown(diffMs: number, language: 'en' | 'bn'): string {
  const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (language === 'bn') {
    const toBnDigits = (n: number) => n.toLocaleString('bn-BD');
    if (hours > 0) return `${toBnDigits(hours)} ঘ. ${toBnDigits(minutes)} মি.`;
    if (minutes > 0) return `${toBnDigits(minutes)} মি. ${toBnDigits(seconds)} সে.`;
    return `${toBnDigits(seconds)} সে.`;
  }

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

export function getRestockDisplayState(
  item: { isAvailable?: boolean; restockAt?: string | null },
  nowMs: number,
  language: 'en' | 'bn'
): RestockDisplayState {
  if (item.isAvailable !== false) {
    return {
      status: 'AVAILABLE',
      canOrder: true,
      label: '',
    };
  }

  // Sold-out items are NEVER orderable regardless of restockAt or countdown reaching zero.
  if (!item.restockAt) {
    return {
      status: 'UNKNOWN',
      canOrder: false,
      label: language === 'bn' ? 'কখন পাওয়া যাবে তা জানা নেই।' : 'Restock time unknown.',
    };
  }

  const targetMs = new Date(item.restockAt).getTime();
  if (Number.isNaN(targetMs)) {
    return {
      status: 'UNKNOWN',
      canOrder: false,
      label: language === 'bn' ? 'কখন পাওয়া যাবে তা জানা নেই।' : 'Restock time unknown.',
    };
  }

  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return {
      status: 'PASSED',
      canOrder: false,
      label: language === 'bn' ? 'স্টক আপডেটের অপেক্ষায়।' : 'Awaiting stock update.',
    };
  }

  const estimatedTimeLabel = formatDhakaTime(item.restockAt, language);
  const countdownLabel = formatCountdown(diffMs, language);

  return {
    status: 'ESTIMATED',
    canOrder: false,
    estimatedTimeLabel,
    countdownLabel,
    label:
      language === 'bn'
        ? `সম্ভাব্য সময়: ${estimatedTimeLabel} (${countdownLabel} বাকি)`
        : `Est. restock: ${estimatedTimeLabel} (${countdownLabel})`,
  };
}

/**
 * Shared 1-second ticker hook for live countdowns when at least one sold-out estimate is displayed.
 */
export function useNowTick(enabled: boolean, intervalMs = 1000): number {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled) return;
    setNowMs(Date.now());
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [enabled, intervalMs]);

  return nowMs;
}
