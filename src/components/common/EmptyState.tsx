import React from 'react';
import { ShoppingBag, Search, Heart, ReceiptText, Ticket, CalendarX } from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';

interface EmptyStateProps {
  type: 'cart' | 'search' | 'favorites' | 'orders' | 'vouchers' | 'reservations';
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  type,
  title,
  description,
  actionText,
  onAction,
}) => {
  const { language } = useKhabar();
  const isBn = language === 'bn';

  const getIcon = () => {
    const cls = 'w-6 h-6 text-ink-muted stroke-[1.5]';
    switch (type) {
      case 'cart':
        return <ShoppingBag className={cls} />;
      case 'search':
        return <Search className={cls} />;
      case 'favorites':
        return <Heart className={cls} />;
      case 'orders':
        return <ReceiptText className={cls} />;
      case 'vouchers':
        return <Ticket className={cls} />;
      case 'reservations':
        return <CalendarX className={cls} />;
      default:
        return <ShoppingBag className={cls} />;
    }
  };

  const getDefaults = () => {
    switch (type) {
      case 'cart':
        return isBn
          ? {
              title: 'আপনার ব্যাগ খালি',
              description: 'ঢাকার পছন্দের রেস্তোরাঁ থেকে খাবার যোগ করে অর্ডার শুরু করুন।',
              actionText: 'রেস্তোরাঁ দেখুন',
            }
          : {
              title: 'Your food bag is empty',
              description: 'Browse Dhaka kitchens and add dishes to begin your order.',
              actionText: 'Browse restaurants',
            };
      case 'search':
        return isBn
          ? {
              title: 'কোনো রেস্তোরাঁ বা পদ পাওয়া যায়নি',
              description: 'বানান পরীক্ষা করুন অথবা বিরিয়ানি, বার্গার বা পিজ্জা লিখে খুঁজুন।',
              actionText: 'ফিল্টার মুছুন',
            }
          : {
              title: 'No matching kitchens found',
              description: 'Try checking your spelling or search for biryani, burgers, or pizza.',
              actionText: 'Reset filters',
            };
      case 'favorites':
        return isBn
          ? {
              title: 'কোনো পছন্দের তালিকা সংরক্ষিত নেই',
              description: 'দ্রুত খুঁজে পেতে যেকোনো রেস্তোরাঁর হার্ট আইকনে ট্যাপ করুন।',
              actionText: 'রেস্তোরাঁ দেখুন',
            }
          : {
              title: 'No saved favorites yet',
              description: 'Save restaurants you order from often for quick access.',
              actionText: 'Browse restaurants',
            };
      case 'orders':
        return isBn
          ? {
              title: 'কোনো অর্ডার পাওয়া যায়নি',
              description: 'প্রথম অর্ডার দেওয়ার পর এখানে লাইভ অবস্থা ও ইতিহাস দেখতে পাবেন।',
              actionText: 'খাবার দেখুন',
            }
          : {
              title: 'No orders in this list',
              description: 'Orders you place appear here with live status and reorder options.',
              actionText: 'Browse restaurants',
            };
      case 'vouchers':
        return isBn
          ? {
              title: 'এই মুহূর্তে কোনো ভাউচার নেই',
              description: 'নতুন ডিসকাউন্ট ও ডেলিভারি অফারের জন্য পরে আবার দেখুন।',
              actionText: 'সব অফার দেখুন',
            }
          : {
              title: 'No vouchers in this tab',
              description: 'Check active offers for current discounts and free delivery codes.',
              actionText: 'View offers',
            };
      case 'reservations':
        return isBn
          ? {
              title: 'কোনো টেবিল বুকিং নেই',
              description: 'পারিবারিক দাওয়াত বা ডিনারের জন্য আগে থেকে টেবিল বুক করে রাখুন।',
              actionText: 'টেবিল বুক করুন',
            }
          : {
              title: 'No table reservations yet',
              description: 'Reserve a table ahead of time at partnered Dhaka dining rooms.',
              actionText: 'Book a table',
            };
    }
  };

  const defaults = getDefaults();

  return (
    <div className="py-12 px-6 text-center max-w-md mx-auto flex flex-col items-center justify-center bg-surface-50 rounded-2xl border border-ink/10">
      <div className="w-12 h-12 rounded-xl bg-surface-100 border border-ink/10 flex items-center justify-center mb-4">
        {getIcon()}
      </div>
      <h3 className={`font-display font-semibold text-lg text-ink mb-1.5 ${isBn ? 'font-bengali-heading' : ''}`}>
        {title || defaults.title}
      </h3>
      <p className={`text-sm text-ink-muted mb-6 leading-relaxed ${isBn ? 'font-bengali' : ''}`}>
        {description || defaults.description}
      </p>
      {(actionText || defaults.actionText) && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="px-5 py-2.5 min-h-[40px] rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-medium text-sm transition-colors"
        >
          {actionText || defaults.actionText}
        </button>
      ) : null}
    </div>
  );
};
