import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { isSupabaseConfigured } from '../../lib/supabase';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authMode,
    setAuthMode,
    loginWithPassword,
    registerCustomer,
    requestPasswordReset,
    updateRecoveredPassword,
    authLinkError,
    clearAuthLinkError,
    language,
  } = useKhabar();

  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const isBn = language === 'bn';
  const supabaseReady = isSupabaseConfigured();

  useEffect(() => {
    if (!isAuthModalOpen) {
      setErrorMsg(null);
      setInfoMsg(null);
      setPassword('');
      setConfirmPassword('');
    }
  }, [isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const switchMode = (nextMode: 'login' | 'signup' | 'reset' | 'update-password') => {
    setAuthMode(nextMode);
    setErrorMsg(null);
    setInfoMsg(null);
    clearAuthLinkError();
  };

  const handleClose = () => {
    clearAuthLinkError();
    if (authMode === 'reset' || authMode === 'update-password') {
      setAuthMode('login');
    }
    setIsAuthModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    clearAuthLinkError();
    setIsLoading(true);

    try {
      if (authMode === 'login') {
        const res = await loginWithPassword(email, password);
        if (!res.success) {
          setErrorMsg(res.error || (isBn ? 'সাইন ইন ব্যর্থ হয়েছে।' : 'Sign in failed.'));
        }
      } else if (authMode === 'signup') {
        if (!name.trim()) {
          setErrorMsg(isBn ? 'অনুগ্রহ করে আপনার পুরো নাম লিখুন।' : 'Please enter your full name.');
          return;
        }
        const res = await registerCustomer(name, email, phone, password);
        if (!res.success) {
          setErrorMsg(res.error || (isBn ? 'অ্যাকাউন্ট তৈরি করা যায়নি।' : 'Could not create account.'));
        } else if (res.needsEmailConfirmation) {
          setInfoMsg(
            res.message ||
              (isBn
                ? 'আপনার ইমেইলে নিশ্চিতকরণ লিংক পাঠানো হয়েছে। ইমেইল যাচাই করে সাইন ইন করুন।'
                : 'Confirmation email sent. Please verify your inbox before signing in.')
          );
          setPassword('');
        }
      } else if (authMode === 'reset') {
        const res = await requestPasswordReset(email);
        if (!res.success) {
          setErrorMsg(res.error || (isBn ? 'রিসেট লিংক পাঠানো যায়নি।' : 'Could not send reset link.'));
        } else {
          setInfoMsg(
            res.message ||
              (isBn
                ? 'পাসওয়ার্ড রিসেট লিংক আপনার ইমেইলে পাঠানো হয়েছে।'
                : 'Password reset link sent to your email.')
          );
        }
      } else if (authMode === 'update-password') {
        if (password !== confirmPassword) {
          setErrorMsg(isBn ? 'পাসওয়ার্ড দুটি মিলছে না।' : 'Passwords do not match.');
          return;
        }
        const res = await updateRecoveredPassword(password);
        if (!res.success) {
          setErrorMsg(res.error || (isBn ? 'পাসওয়ার্ড আপডেট করা যায়নি।' : 'Could not update password.'));
        } else {
          setInfoMsg(res.message || (isBn ? 'পাসওয়ার্ড আপডেট হয়েছে।' : 'Password updated.'));
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const titleText =
    authMode === 'login'
      ? isBn
        ? 'খাবারে সাইন ইন'
        : 'Sign in to KHABAR'
      : authMode === 'signup'
      ? isBn
        ? 'নতুন অ্যাকাউন্ট খুলুন'
        : 'Create your account'
      : authMode === 'reset'
      ? isBn
        ? 'পাসওয়ার্ড রিসেট করুন'
        : 'Reset your password'
      : isBn
      ? 'নতুন পাসওয়ার্ড সেট করুন'
      : 'Set a new password';

  const subtitleText =
    authMode === 'login'
      ? isBn
        ? 'আপনার ইমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ করুন'
        : 'Sign in with your verified email and password'
      : authMode === 'signup'
      ? isBn
        ? 'ঢাকা ও বাংলাদেশের সেরা খাবারের অভিজ্ঞতা নিন'
        : 'Join KHABAR for faster checkout and order tracking'
      : authMode === 'reset'
      ? isBn
        ? 'আপনার অ্যাকাউন্টের ইমেইল দিন, আমরা রিসেট লিংক পাঠাব'
        : 'Enter your account email and we will send a recovery link'
      : isBn
      ? 'আপনার অ্যাকাউন্টের জন্য নতুন পাসওয়ার্ড লিখুন'
      : 'Choose a new password for your KHABAR account';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-border">
        {/* Header */}
        <div className="relative p-6 pb-4 bg-brand-700 text-white">
          <button
            type="button"
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close authentication modal"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center font-display font-extrabold text-xl">
              K
            </div>
            <div>
              <h2 className="font-display font-extrabold text-xl tracking-tight">{titleText}</h2>
              <p className="text-xs text-white/80">{subtitleText}</p>
            </div>
          </div>
        </div>

        {/* Mode Switch Tabs */}
        {(authMode === 'login' || authMode === 'signup') && (
          <div className="flex border-b border-border bg-surface-warm p-1.5 gap-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                authMode === 'login'
                  ? 'bg-surface text-brand-700 shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {isBn ? 'সাইন ইন' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                authMode === 'signup'
                  ? 'bg-surface text-brand-700 shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {isBn ? 'অ্যাকাউন্ট খুলুন' : 'Create Account'}
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {!supabaseReady && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {isBn
                  ? 'অ্যাকাউন্ট সেবা বর্তমানে অনুপলব্ধ। আপনি অতিথি হিসেবে রেস্তোরাঁ ও মেনু ব্রাউজ করতে পারেন।'
                  : 'Account service is currently unavailable. You can continue browsing restaurants and menus as a guest.'}
              </span>
            </div>
          )}

          {(authLinkError || errorMsg) && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg || authLinkError}</span>
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          {authMode === 'signup' && (
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                {isBn ? 'পুরো নাম' : 'Full Name'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isBn ? 'আপনার নাম' : 'e.g. Ayesha Rahman'}
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-warm border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600"
                  required
                />
              </div>
            </div>
          )}

          {(authMode === 'login' || authMode === 'signup' || authMode === 'reset') && (
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                {isBn ? 'ইমেইল ঠিকানা' : 'Email Address'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-warm border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600"
                  required
                />
              </div>
            </div>
          )}

          {authMode === 'signup' && (
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                {isBn ? 'ফোন নম্বর (ঐচ্ছিক)' : 'Phone Number (Optional)'}
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 17XX-XXXXXX"
                  autoComplete="tel"
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-warm border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600"
                />
              </div>
            </div>
          )}

          {(authMode === 'login' || authMode === 'signup' || authMode === 'update-password') && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-ink">
                  {authMode === 'update-password'
                    ? isBn
                      ? 'নতুন পাসওয়ার্ড'
                      : 'New Password'
                    : isBn
                    ? 'পাসওয়ার্ড'
                    : 'Password'}
                </label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="text-xs font-semibold text-brand-700 hover:underline"
                  >
                    {isBn ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot password?'}
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-warm border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600"
                  required
                />
              </div>
            </div>
          )}

          {authMode === 'update-password' && (
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                {isBn ? 'নতুন পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm New Password'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  className="w-full pl-10 pr-4 py-2.5 bg-surface-warm border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600"
                  required
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || !supabaseReady}
            className="w-full py-3 bg-brand-700 hover:bg-brand-800 text-white font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isLoading
              ? isBn
                ? 'অপেক্ষা করুন...'
                : 'Please wait...'
              : authMode === 'login'
              ? isBn
                ? 'সাইন ইন'
                : 'Sign In'
              : authMode === 'signup'
              ? isBn
                ? 'অ্যাকাউন্ট তৈরি করুন'
                : 'Create Account'
              : authMode === 'reset'
              ? isBn
                ? 'রিসেট লিংক পাঠান'
                : 'Send Reset Link'
              : isBn
              ? 'পাসওয়ার্ড আপডেট করুন'
              : 'Update Password'}
          </button>

          {(authMode === 'reset' || authMode === 'update-password') && (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="w-full py-2 text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
            >
              {isBn ? 'সাইন ইন-এ ফিরে যান' : 'Back to Sign In'}
            </button>
          )}
        </form>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-surface-warm border-t border-border flex items-center justify-center gap-2 text-[11px] text-ink-muted">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>
            {isBn
              ? 'সুরক্ষিত Supabase অ্যাকাউন্ট প্রমাণীকরণ'
              : 'Secured with Supabase account authentication'}
          </span>
        </div>
      </div>
    </div>
  );
};
