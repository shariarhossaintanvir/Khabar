import React, { useState } from 'react';
import {
  Flag,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Utensils,
} from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { AppShell, NavItemConfig } from '../shared/AppShell';

export const ModeratorDashboardView: React.FC = () => {
  const {
    authenticatedUser,
    setPortalMode,
    refreshSessionPermissions,
    language,
    showToast,
  } = useKhabar();

  const [activeNav, setActiveNav] = useState<'menu-submissions' | 'flagged-reviews'>('menu-submissions');
  const [refreshing, setRefreshing] = useState(false);

  const isBn = language === 'bn';
  const isAuthorized =
    authenticatedUser?.role === 'MODERATOR' || authenticatedUser?.role === 'ADMIN';

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-surface-warm">
        <div className="max-w-md w-full bg-surface border border-border rounded-2xl p-6 text-center shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-lg text-ink">
            {isBn ? 'মডারেটর ওয়ার্কস্পেসে প্রবেশাধিকার নেই' : 'Moderator Workspace Access Denied'}
          </h2>
          <p className="text-sm text-ink-muted">
            {isBn
              ? 'এই ওয়ার্কস্পেসে প্রবেশের জন্য অনুমোদিত মডারেটর বা অ্যাডমিন অ্যাকাউন্ট দিয়ে সাইন ইন করুন।'
              : 'Please sign in with an authorized Moderator or Admin account to access the moderation workspace.'}
          </p>
          <button
            type="button"
            onClick={() => setPortalMode('customer')}
            className="px-5 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold transition-colors"
          >
            {isBn ? 'স্টোরফ্রন্টে ফিরে যান' : 'Return to Storefront'}
          </button>
        </div>
      </div>
    );
  }

  const navItems: NavItemConfig[] = [
    {
      id: 'menu-submissions',
      label: isBn ? 'মেনু সাবমিশন' : 'Menu submissions',
      icon: <Utensils className="w-4 h-4" />,
      badge: 0,
    },
    {
      id: 'flagged-reviews',
      label: isBn ? 'ফ্ল্যাগ করা রিভিউ' : 'Flagged reviews',
      icon: <Flag className="w-4 h-4" />,
      badge: 0,
    },
  ];

  const handleRefreshPermissions = async () => {
    setRefreshing(true);
    try {
      const updated = await refreshSessionPermissions();
      if (!updated || (updated.role !== 'MODERATOR' && updated.role !== 'ADMIN')) {
        showToast(
          isBn
            ? 'আপনার মডারেটর অ্যাক্সেস বাতিল করা হয়েছে।'
            : 'Your Moderator access has been revoked.',
          'error'
        );
      } else {
        showToast(
          isBn ? 'অনুমতি যাচাই সম্পন্ন হয়েছে।' : 'Permissions refreshed from database.'
        );
      }
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <AppShell
      portal="admin"
      portalBadge={isBn ? 'মডারেটর' : 'Moderator'}
      portalTitle={isBn ? 'মডারেশন ওয়ার্কস্পেস' : 'Moderation Workspace'}
      navItems={navItems}
      activeNavId={activeNav}
      onNavSelect={(id) => setActiveNav(id as 'menu-submissions' | 'flagged-reviews')}
      headerControls={
        <button
          type="button"
          onClick={handleRefreshPermissions}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-border bg-surface-warm hover:bg-surface-100 text-xs font-semibold text-ink transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{isBn ? 'অনুমতি রিফ্রেশ' : 'Refresh access'}</span>
        </button>
      }
    >
      <div className="space-y-6">
        {/* Scope & Limits Banner */}
        <div className="p-4 rounded-2xl bg-surface border border-border flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="text-xs space-y-1">
            <p className="font-bold text-ink">
              {isBn
                ? 'সীমিত মডারেটর অ্যাক্সেস (শুধুমাত্র রিভিউ কিউ)'
                : 'Limited Moderator Access (Review Queues Only)'}
            </p>
            <p className="text-ink-muted leading-relaxed">
              {isBn
                ? 'মডারেটররা শুধুমাত্র মেনু সাবমিশন এবং ফ্ল্যাগ করা রিভিউ পর্যালোচনা করতে পারেন। অ্যাডমিন কনসোল, রোল ম্যানেজমেন্ট, সরাসরি ক্যাটালগ পরিবর্তন এবং গ্রাহকের ব্যক্তিগত বা অর্ডার ডেটায় কোনো অ্যাক্সেস নেই।'
                : 'Moderators can review restaurant menu submissions and flagged customer reviews only. Admin Console, role management, direct catalog writes, and private customer or order data remain restricted.'}
            </p>
          </div>
        </div>

        {/* Queue Content */}
        {activeNav === 'menu-submissions' ? (
          <div className="bg-surface border border-border rounded-2xl p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-surface-warm text-ink-muted flex items-center justify-center mx-auto">
              <Utensils className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-base text-ink">
              {isBn ? 'কোনো মেনু সাবমিশন অপেক্ষমাণ নেই' : 'No menu submissions in queue'}
            </h3>
            <p className="text-sm text-ink-muted max-w-md mx-auto">
              {isBn
                ? 'রেস্তোরাঁ মেনু সাবমিশন কিউ এখনো সংযুক্ত করা হয়নি। পয়েন্ট ১১-এর সাথে মেনু সাবমিশন অনুমোদন/প্রত্যাখ্যান ওয়ার্কফ্লো চালু করা হবে।'
                : 'The restaurant menu submission queue is not connected yet. Submission approval and rejection workflows will be enabled with Point 11.'}
            </p>
          </div>
        ) : (
          <div className="bg-surface border border-border rounded-2xl p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-surface-warm text-ink-muted flex items-center justify-center mx-auto">
              <Flag className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-base text-ink">
              {isBn ? 'কোনো ফ্ল্যাগ করা রিভিউ নেই' : 'No flagged reviews in queue'}
            </h3>
            <p className="text-sm text-ink-muted max-w-md mx-auto">
              {isBn
                ? 'ফ্ল্যাগ করা কাস্টমার রিভিউ কিউ এখনো সংযুক্ত করা হয়নি। পয়েন্ট ১২-এর সাথে রিভিউ মডারেশন ওয়ার্কফ্লো চালু করা হবে।'
                : 'The flagged customer review queue is not connected yet. Review moderation workflows will be enabled with Point 12.'}
            </p>
          </div>
        )}
      </div>
    </AppShell>
  );
};
