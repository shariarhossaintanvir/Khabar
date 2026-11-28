import React, { useState } from 'react';
import { KeyRound, Lock, Mail, Phone, User, X } from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { useDialogA11y } from '../../hooks/useDialogA11y';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authMode,
    setAuthMode,
    loginWithPassword,
    registerCustomer,
    requestOTP,
    verifyOTP,
    language,
    showToast,
  } = useKhabar();

  const isBn = language === 'bn';
  const dialogRef = useDialogA11y<HTMLDivElement>(isAuthModalOpen, () => setIsAuthModalOpen(false));

  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSentPreview, setOtpSentPreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleClose = () => {
    setErrorMsg(null);
    setIsAuthModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (authMode === 'login') {
      if (!identifier.trim() || !password) {
        setErrorMsg(
          isBn ? 'ইমেইল বা ফোন এবং পাসওয়ার্ড দিন।' : 'Enter your email or phone number and password.'
        );
        return;
      }
      setIsSubmitting(true);
      const res = await loginWithPassword(identifier.trim(), password);
      setIsSubmitting(false);
      if (res.success) {
        handleClose();
      } else {
        setErrorMsg(res.error || (isBn ? 'লগইন ব্যর্থ হয়েছে।' : 'Sign in failed.'));
      }
      return;
    }

    if (authMode === 'signup') {
      if (name.trim().length < 2 || !identifier.trim() || password.length < 6) {
        setErrorMsg(
          isBn
            ? 'নাম, মোবাইল নম্বর এবং অন্তত ৬ অক্ষরের পাসওয়ার্ড দিন।'
            : 'Enter your name, valid phone number, and a password (6+ characters).'
        );
        return;
      }
      setIsSubmitting(true);
      const res = await registerCustomer(name.trim(), identifier.trim(), password);
      setIsSubmitting(false);
      if (res.success) {
        handleClose();
      } else {
        setErrorMsg(res.error || (isBn ? 'অ্যাকাউন্ট তৈরি করা যায়নি।' : 'Could not create account.'));
      }
      return;
    }

    // OTP Flow
    if (!otpSentPreview) {
      if (!identifier.trim()) {
        setErrorMsg(isBn ? 'মোবাইল নম্বর লিখুন।' : 'Enter your phone number to request a demo OTP.');
        return;
      }
      const res = requestOTP(identifier.trim());
      if (res.success) {
        setOtpSentPreview(res.otpPreview || '4821');
        showToast(res.message || 'Demo OTP generated', 'info');
      } else {
        setErrorMsg(res.error || (isBn ? 'ওটিপি পাঠানো যায়নি।' : 'Could not generate OTP.'));
      }
    } else {
      const res = verifyOTP(identifier.trim(), otpCode.trim());
      if (res.success) {
        handleClose();
      } else {
        setErrorMsg(res.error || (isBn ? 'ভুল ওটিপি কোড।' : 'Invalid OTP code.'));
      }
    }
  };

  const fillDemoCustomer = () => {
    setAuthMode('login');
    setIdentifier('tanvir@khabar.com');
    setPassword('Khabar@2026');
    setErrorMsg(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/45"
      onClick={handleClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-surface-50 border border-border shadow-floating overflow-hidden focus:outline-none"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h2 id="auth-modal-title" className="text-lg font-bold text-ink">
              {authMode === 'signup'
                ? isBn
                  ? 'নতুন অ্যাকাউন্ট'
                  : 'Create account'
                : authMode === 'otp'
                  ? isBn
                    ? 'ওটিপি দিয়ে লগইন'
                    : 'Sign in with OTP'
                  : isBn
                    ? 'খাবার-এ সাইন ইন করুন'
                    : 'Sign in to Khabar'}
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              {isBn ? 'লোকাল ডেমো সেশন অথেনটিকেশন' : 'Local demo session authentication'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={isBn ? 'বন্ধ করুন' : 'Close dialog'}
            className="w-11 h-11 rounded-xl border border-border flex items-center justify-center text-ink-muted hover:text-ink"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-4 flex gap-2" role="tablist">
          {[
            { id: 'login' as const, en: 'Password', bn: 'পাসওয়ার্ড' },
            { id: 'otp' as const, en: 'Phone OTP', bn: 'ওটিপি' },
            { id: 'signup' as const, en: 'Sign up', bn: 'নিবন্ধন' },
          ].map((tab) => {
            const active = authMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setAuthMode(tab.id);
                  setErrorMsg(null);
                  setOtpSentPreview(null);
                }}
                className={`flex-1 min-h-[38px] rounded-xl text-xs font-semibold border transition-colors ${active
                    ? 'bg-ink text-surface-50 border-ink'
                    : 'bg-surface-warm text-ink-muted border-border hover:text-ink'
                  }`}
              >
                {isBn ? tab.bn : tab.en}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4" noValidate>
          {authMode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-ink mb-1.5">
                {isBn ? 'পূর্ণ নাম' : 'Full name'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tanvir Ahmed"
                  className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-border bg-surface-warm text-sm text-ink focus:outline-none focus:border-brand-600"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-identifier" className="block text-xs font-semibold text-ink mb-1.5">
              {authMode === 'login'
                ? isBn
                  ? 'ইমেইল বা মোবাইল নম্বর'
                  : 'Email or phone number'
                : isBn
                  ? 'বাংলাদেশি মোবাইল নম্বর'
                  : 'Bangladesh phone number'}
            </label>
            <div className="relative">
              {authMode === 'login' ? (
                <Mail className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
              ) : (
                <Phone className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
              )}
              <input
                id="auth-identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={authMode === 'login' ? 'tanvir@khabar.com' : '01712345678'}
                className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-border bg-surface-warm text-sm text-ink focus:outline-none focus:border-brand-600"
              />
            </div>
          </div>

          {authMode !== 'otp' && (
            <div>
              <label htmlFor="auth-password" className="block text-xs font-semibold text-ink mb-1.5">
                {isBn ? 'পাসওয়ার্ড' : 'Password'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-border bg-surface-warm text-sm text-ink focus:outline-none focus:border-brand-600"
                />
              </div>
            </div>
          )}

          {authMode === 'otp' && otpSentPreview && (
            <div className="space-y-2">
              <div className="px-3 py-2 rounded-xl bg-brand-50 border border-brand-200 text-xs text-brand-800">
                {isBn ? 'ডেমো ওটিপি কোড:' : 'Demo OTP code:'}{' '}
                <strong className="font-mono">{otpSentPreview}</strong>
              </div>
              <label htmlFor="auth-otp" className="block text-xs font-semibold text-ink">
                {isBn ? '৪ সংখ্যার ওটিপি লিখুন' : 'Enter 4-digit OTP'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-otp"
                  type="text"
                  inputMode="numeric"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="4821"
                  className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-border bg-surface-warm font-mono text-sm text-ink focus:outline-none focus:border-brand-600"
                />
              </div>
            </div>
          )}

          {errorMsg && (
            <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[44px] px-4 rounded-xl border border-border bg-surface-50 text-sm font-semibold text-ink hover:border-border-strong transition-colors"
            >
              {isBn ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 min-h-[46px] rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors disabled:opacity-60"
            >
              {isSubmitting
                ? isBn
                  ? 'অপেক্ষা করুন...'
                  : 'Please wait...'
                : authMode === 'signup'
                ? isBn
                  ? 'অ্যাকাউন্ট তৈরি করুন'
                  : 'Create account'
                : authMode === 'otp'
                ? otpSentPreview
                  ? isBn
                    ? 'যাচাই করে সাইন ইন'
                    : 'Verify & sign in'
                  : isBn
                  ? 'ডেমো ওটিপি পাঠান'
                  : 'Send demo OTP'
                : isBn
                ? 'সাইন ইন করুন'
                : 'Sign in'}
            </button>
          </div>

          <div className="pt-2 border-t border-border flex items-center justify-between gap-2 text-xs text-ink-muted">
            <span className="truncate">tanvir@khabar.com · Khabar@2026</span>
            <button
              type="button"
              onClick={fillDemoCustomer}
              className="font-semibold text-brand-700 hover:underline shrink-0"
            >
              {isBn ? 'ডেমো তথ্য বসান' : 'Use demo customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
