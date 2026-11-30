import React, { useState, useEffect } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { UserRole } from '../../security/rbac';
import { useKhabar } from '../../context/KhabarContext';
import { useDialogA11y } from '../../hooks/useDialogA11y';

export interface RoleGateModalProps {
  isOpen: boolean;
  targetRole: UserRole;
  onClose: () => void;
  onSuccess: () => void;
}

const ROLE_META: Record<
  UserRole,
  {
    titleEn: string;
    titleBn: string;
    subtitleEn: string;
    subtitleBn: string;
    demoEmail: string;
    demoPassword: string;
  }
> = {
  CUSTOMER: {
    titleEn: 'Customer Account',
    titleBn: 'গ্রাহক অ্যাকাউন্ট',
    subtitleEn: 'Sign in with customer demo access',
    subtitleBn: 'গ্রাহক ডেমো অ্যাকাউন্ট দিয়ে প্রবেশ করুন',
    demoEmail: 'tanvir@khabar.com',
    demoPassword: 'Khabar@2026',
  },
  ADMIN: {
    titleEn: 'Admin Operations Portal',
    titleBn: 'অ্যাডমিন অপারেশন পোর্টাল',
    subtitleEn: 'Platform dispatch, merchants, and finance controls',
    subtitleBn: 'অর্ডার ডিসপ্যাচ, রেস্তোরাঁ ও পেমেন্ট ব্যবস্থাপনা',
    demoEmail: 'admin@khabar.com',
    demoPassword: 'KhabarAdmin@2026',
  },
  RESTAURANT: {
    titleEn: 'Kitchen Partner Portal',
    titleBn: 'কিচেন পার্টনার পোর্টাল',
    subtitleEn: 'Live KDS queue, menu availability, and reservations',
    subtitleBn: 'লাইভ কিচেন অর্ডার কিউ, স্টক ও টেবিল বুকিং',
    demoEmail: 'partner@takeout.com',
    demoPassword: 'KhabarPartner@2026',
  },
  RIDER: {
    titleEn: 'Rider Delivery Portal',
    titleBn: 'রাইডার ডেলিভারি পোর্টাল',
    subtitleEn: 'Active pickup & drop-off tasks and OTP handoff',
    subtitleBn: 'চলমান পিকআপ ও ডেলিভারি টাস্ক এবং ওটিপি ভেরিফিকেশন',
    demoEmail: 'rider@khabar.com',
    demoPassword: 'KhabarRider@2026',
  },
};

export const RoleGateModal: React.FC<RoleGateModalProps> = ({
  isOpen,
  targetRole,
  onClose,
  onSuccess,
}) => {
  const { loginWithRoleCredentials, language } = useKhabar();
  const isBn = language === 'bn';
  const dialogRef = useDialogA11y<HTMLDivElement>(isOpen, onClose);

  const meta = ROLE_META[targetRole];
  const [identifier, setIdentifier] = useState(meta.demoEmail);
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIdentifier(ROLE_META[targetRole].demoEmail);
      setPassword('');
      setErrorMsg(null);
    }
  }, [isOpen, targetRole]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!identifier.trim() || !password) {
      setErrorMsg(isBn ? 'ইমেইল এবং পাসওয়ার্ড দিন।' : 'Enter portal email and password.');
      return;
    }

    setIsLoading(true);
    const res = await loginWithRoleCredentials(identifier.trim(), password, targetRole);
    setIsLoading(false);

    if (res.success) {
      onSuccess();
    } else {
      setErrorMsg(res.error || (isBn ? 'পোর্টাল যাচাইকরণ ব্যর্থ।' : 'Portal verification failed.'));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/45"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="role-gate-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-surface-50 border border-border shadow-floating overflow-hidden focus:outline-none"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-brand-700" />
            </span>
            <div className="min-w-0">
              <h2 id="role-gate-title" className="text-base font-bold text-ink truncate">
                {isBn ? meta.titleBn : meta.titleEn}
              </h2>
              <p className="text-xs text-ink-muted truncate">
                {isBn ? meta.subtitleBn : meta.subtitleEn}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isBn ? 'বন্ধ করুন' : 'Close portal gate'}
            className="w-11 h-11 rounded-xl border border-border flex items-center justify-center text-ink-muted hover:text-ink shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4" noValidate>
          {targetRole === 'RESTAURANT' ? (
            <div className="space-y-2">
              <div className="rounded-xl border border-border bg-surface-warm p-3 flex items-center justify-between gap-3">
                <div className="min-w-0 text-xs">
                  <p className="font-semibold text-ink">Takeout Kitchen Lead</p>
                  <p className="font-mono text-ink-muted truncate mt-0.5">partner@takeout.com · KhabarPartner@2026</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIdentifier('partner@takeout.com');
                    setPassword('KhabarPartner@2026');
                    setErrorMsg(null);
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-surface-50 border border-border text-xs font-semibold text-brand-700 hover:border-brand-600 shrink-0"
                >
                  {isBn ? 'টেকআউট' : 'Takeout'}
                </button>
              </div>
              <div className="rounded-xl border border-border bg-surface-warm p-3 flex items-center justify-between gap-3">
                <div className="min-w-0 text-xs">
                  <p className="font-semibold text-ink">Kacchi Bhai Kitchen Lead</p>
                  <p className="font-mono text-ink-muted truncate mt-0.5">partner@kacchibhai.com · KhabarPartner@2026</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIdentifier('partner@kacchibhai.com');
                    setPassword('KhabarPartner@2026');
                    setErrorMsg(null);
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-surface-50 border border-border text-xs font-semibold text-brand-700 hover:border-brand-600 shrink-0"
                >
                  {isBn ? 'কাচ্চি ভাই' : 'Kacchi Bhai'}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-surface-warm p-3 flex items-center justify-between gap-3">
              <div className="min-w-0 text-xs">
                <p className="font-semibold text-ink">
                  {isBn ? 'ডেমো পোর্টাল অ্যাক্সেস' : 'Demo portal credentials'}
                </p>
                <p className="font-mono text-ink-muted truncate mt-0.5">
                  {meta.demoEmail} · {meta.demoPassword}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIdentifier(meta.demoEmail);
                  setPassword(meta.demoPassword);
                  setErrorMsg(null);
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-surface-50 border border-border text-xs font-semibold text-brand-700 hover:border-brand-600 shrink-0"
              >
                {isBn ? 'বসান' : 'Fill demo'}
              </button>
            </div>
          )}

          <div>
            <label htmlFor="gate-email" className="block text-xs font-semibold text-ink mb-1.5">
              {isBn ? 'পোর্টাল ইমেইল' : 'Portal email'}
            </label>
            <input
              id="gate-email"
              type="email"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-border bg-surface-warm text-sm text-ink focus:outline-none focus:border-brand-600"
            />
          </div>

          <div>
            <label htmlFor="gate-password" className="block text-xs font-semibold text-ink mb-1.5">
              {isBn ? 'পাসওয়ার্ড' : 'Password'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="gate-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-border bg-surface-warm text-sm text-ink focus:outline-none focus:border-brand-600"
              />
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-border text-sm font-semibold text-ink"
            >
              {isBn ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors disabled:opacity-60"
            >
              {isLoading
                ? isBn
                  ? 'যাচাই হচ্ছে...'
                  : 'Verifying...'
                : isBn
                  ? 'পোর্টালে প্রবেশ করুন'
                  : 'Enter portal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
