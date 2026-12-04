import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Store,
  Bike,
  Lock,
  Mail,
  X,
  AlertCircle,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import { UserRole } from '../../security/rbac';
import { useKhabar } from '../../context/KhabarContext';
import { isSupabaseConfigured } from '../../lib/supabase';

interface RoleGateModalProps {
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
  }
> = {
  ADMIN: {
    titleEn: 'Operations Admin Console',
    titleBn: 'অপারেশনস অ্যাডমিন কনসোল',
    subtitleEn: 'Authorized Khabar Operations personnel only',
    subtitleBn: 'শুধুমাত্র অনুমোদিত খাবার অপারেশনস টিমের জন্য',
  },
  RESTAURANT: {
    titleEn: 'Restaurant Partner Kitchen',
    titleBn: 'রেস্তোরাঁ পার্টনার কিচেন',
    subtitleEn: 'Sign in with your assigned restaurant staff account',
    subtitleBn: 'আপনার নির্ধারিত রেস্তোরাঁ স্টাফ অ্যাকাউন্ট দিয়ে সাইন ইন করুন',
  },
  RIDER: {
    titleEn: 'Courier & Rider Hub',
    titleBn: 'কুরিয়ার ও রাইডার হাব',
    subtitleEn: 'Sign in with your registered Khabar Rider account',
    subtitleBn: 'আপনার নিবন্ধিত খাবার রাইডার অ্যাকাউন্ট দিয়ে প্রবেশ করুন',
  },
  MODERATOR: {
    titleEn: 'Moderation Workspace',
    titleBn: 'মডারেশন ওয়ার্কস্পেস',
    subtitleEn: 'Sign in with an authorized Moderator or Admin account',
    subtitleBn: 'অনুমোদিত মডারেটর বা অ্যাডমিন অ্যাকাউন্ট দিয়ে সাইন ইন করুন',
  },
  CUSTOMER: {
    titleEn: 'Customer Sign In',
    titleBn: 'কাস্টমার সাইন ইন',
    subtitleEn: 'Sign in to your Khabar account',
    subtitleBn: 'আপনার খাবার অ্যাকাউন্টে সাইন ইন করুন',
  },
};

export const RoleGateModal: React.FC<RoleGateModalProps> = ({
  isOpen,
  targetRole,
  onClose,
  onSuccess,
}) => {
  const { loginWithRoleCredentials, authenticatedUser, language } = useKhabar();
  const isBn = language === 'bn';
  const meta = ROLE_META[targetRole];
  const supabaseReady = isSupabaseConfigured();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIdentifier('');
      setPassword('');
      setErrorMsg(null);
    }
  }, [isOpen, targetRole]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const result = await loginWithRoleCredentials(identifier, password, targetRole);
      if (result.success) {
        onSuccess();
      } else {
        setErrorMsg(
          result.error ||
            (isBn ? 'অবৈধ পোর্টাল ক্রেডেনশিয়াল। অ্যাক্সেস অনুমোদিত নয়।' : 'Invalid portal credentials. Access denied.')
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const RoleIcon =
    targetRole === 'ADMIN'
      ? ShieldCheck
      : targetRole === 'RESTAURANT'
      ? Store
      : targetRole === 'RIDER'
      ? Bike
      : UserCheck;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-border">
        {/* Header */}
        <div className="relative p-6 bg-slate-900 text-white">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close security gate"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-brand-600/20 border border-brand-500/40 flex items-center justify-center text-brand-400">
              <RoleIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-brand-400 mb-0.5">
                {isBn ? 'রোল-ভিত্তিক প্রবেশাধিকার' : 'Role-Based Access Gate'}
              </div>
              <h2 className="font-display font-extrabold text-lg leading-tight">
                {isBn ? meta.titleBn : meta.titleEn}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                {isBn ? meta.subtitleBn : meta.subtitleEn}
              </p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {!supabaseReady && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {isBn
                  ? 'অ্যাকাউন্ট সেবা বর্তমানে অনুপলব্ধ। স্টাফ ও অ্যাডমিন পোর্টাল সাইন ইন করা যাচ্ছে না।'
                  : 'Account service is currently unavailable. Staff and admin portal sign-in is disabled.'}
              </span>
            </div>
          )}

          {authenticatedUser && authenticatedUser.role !== targetRole && authenticatedUser.role !== 'ADMIN' && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {isBn
                  ? `আপনি বর্তমানে ${authenticatedUser.role} হিসেবে সাইন ইন আছেন। এই পোর্টালে প্রবেশ করতে ${targetRole} অ্যাকাউন্ট দিয়ে সাইন ইন করুন।`
                  : `You are currently signed in as ${authenticatedUser.role}. Sign in with ${targetRole} credentials to switch portals.`}
              </span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              {isBn ? 'অনুমোদিত স্টাফ ইমেইল' : 'Authorized Staff Email'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="staff@restaurant.com"
                autoComplete="email"
                className="w-full pl-10 pr-4 py-2.5 bg-surface-warm border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              {isBn ? 'পাসওয়ার্ড' : 'Password'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full pl-10 pr-4 py-2.5 bg-surface-warm border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !supabaseReady}
            className="w-full py-3 bg-brand-700 hover:bg-brand-800 text-white font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>
              {isLoading
                ? isBn
                  ? 'যাচাই করা হচ্ছে...'
                  : 'Verifying Role...'
                : isBn
                ? 'যাচাই করে প্রবেশ করুন'
                : `Verify & Enter ${targetRole} Portal`}
            </span>
            {!isLoading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
};
