import React, { useState } from 'react';
import { ArrowRight, Check, Copy, Tag, Ticket } from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { BEST_DEALS } from '../../data/khabarData';
import { RestaurantCard } from '../common/RestaurantCard';
import { FoodImage } from '../common/FoodImage';
import { EmptyState } from '../common/EmptyState';

export const OffersView: React.FC = () => {
  const {
    coupons,
    appliedCoupon,
    applyCoupon,
    cartCount,
    restaurants,
    openRestaurantDetail,
    navigateTo,
    showToast,
    formatBDT,
    language,
    t,
  } = useKhabar();

  const isBn = language === 'bn';
  const [couponTab, setCouponTab] = useState<'AVAILABLE' | 'USED' | 'EXPIRED'>('AVAILABLE');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const filteredCoupons = coupons.filter((c) => c.status === couponTab);
  const freeDeliveryKitchens = restaurants.filter((r) => r.freeDelivery || r.deliveryFee === 0);

  const handleCopy = (code: string) => {
    try {
      navigator.clipboard?.writeText(code);
    } catch {}
    setCopiedCode(code);
    setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 2000);
    showToast(isBn ? `কুপন ${code} কপি করা হয়েছে` : `Copied voucher code ${code}`, 'success');
  };

  const handleApplyVoucher = (code: string) => {
    if (cartCount === 0) {
      handleCopy(code);
      showToast(
        isBn
          ? `কোড ${code} কপি হয়েছে। কার্টে খাবার যোগ করে প্রয়োগ করুন।`
          : `Copied ${code}. Add items to your bag to apply it at checkout.`,
        'info'
      );
      return;
    }
    const res = applyCoupon(code);
    showToast(res.message, res.success ? 'success' : 'error');
  };

  const tabOptions: { id: 'AVAILABLE' | 'USED' | 'EXPIRED'; en: string; bn: string }[] = [
    { id: 'AVAILABLE', en: 'Available', bn: 'ব্যবহারযোগ্য' },
    { id: 'USED', en: 'Used', bn: 'ব্যবহৃত' },
    { id: 'EXPIRED', en: 'Expired', bn: 'মেয়াদোত্তীর্ণ' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-10 pb-28 md:pb-12">
      {/* Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">
            {isBn ? 'অফার ও কুপন ভাউচার' : 'Offers & vouchers'}
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            {isBn
              ? 'কার্টে কুপন কোড যোগ করে সাশ্রয় করুন অথবা ফ্রি ডেলিভারি রেস্তোরাঁ দেখুন।'
              : 'Apply promo vouchers to eligible orders or browse partner meal deals across Dhaka.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigateTo('restaurants')}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-border bg-surface-50 text-xs sm:text-sm font-semibold text-ink hover:border-border-strong transition-colors"
        >
          <span>{t.seeAllRestaurants}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </header>

      {/* Section 1: Promo Vouchers */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-ink flex items-center gap-2">
            <Ticket className="w-5 h-5 text-brand-700 stroke-[1.75]" />
            <span>{isBn ? 'প্রোমো কোড' : 'Promo vouchers'}</span>
          </h2>

          <div className="flex items-center gap-1.5" role="tablist" aria-label={isBn ? 'ভাউচার ধরন' : 'Voucher status'}>
            {tabOptions.map((tab) => {
              const active = couponTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCouponTab(tab.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-ink text-surface-50 border-ink'
                      : 'bg-surface-50 text-ink-muted border-border hover:text-ink'
                  }`}
                >
                  {isBn ? tab.bn : tab.en}
                </button>
              );
            })}
          </div>
        </div>

        {filteredCoupons.length === 0 ? (
          <EmptyState
            type="vouchers"
            title={isBn ? 'এই তালিকায় কোনো ভাউচার নেই' : 'No vouchers in this category'}
            description={
              isBn
                ? 'বর্তমানে চালু অফারগুলো দেখতে "ব্যবহারযোগ্য" ট্যাবে ফিরে যান।'
                : 'Check the Available tab for active promo codes.'
            }
            actionText={isBn ? 'চালু ভাউচার দেখুন' : 'View available vouchers'}
            onAction={() => setCouponTab('AVAILABLE')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCoupons.map((coupon) => {
              const isApplied = appliedCoupon?.code === coupon.code;
              const isAvailable = coupon.status === 'AVAILABLE';
              return (
                <article
                  key={coupon.code}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 ${
                    isAvailable ? 'bg-surface-50 border-border' : 'bg-surface-100/70 border-border/70 opacity-75'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 border border-brand-200">
                        <Tag className="w-3.5 h-3.5" />
                        <span>{coupon.badge}</span>
                      </span>
                      <span className="text-xs text-ink-muted">{coupon.validUntil}</span>
                    </div>

                    <p className="text-sm font-semibold text-ink leading-snug">{coupon.description}</p>
                    <p className="text-xs text-ink-muted tabular-nums">
                      {isBn
                        ? `সর্বনিম্ন অর্ডার: ${formatBDT(coupon.minOrder)}`
                        : `Minimum order: ${formatBDT(coupon.minOrder)}`}
                      {coupon.maxDiscount
                        ? isBn
                          ? ` · সর্বোচ্চ ছাড় ${formatBDT(coupon.maxDiscount)}`
                          : ` · Max discount ${formatBDT(coupon.maxDiscount)}`
                        : ''}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(coupon.code)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-surface-100 border border-border font-mono text-xs font-bold text-ink inline-flex items-center gap-1.5 hover:border-border-strong transition-colors"
                    >
                      <span>{coupon.code}</span>
                      {copiedCode === coupon.code ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-ink-muted" />
                      )}
                    </button>

                    {isAvailable ? (
                      <button
                        type="button"
                        onClick={() => handleApplyVoucher(coupon.code)}
                        disabled={isApplied}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                          isApplied
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-brand-600 text-white hover:bg-brand-700'
                        }`}
                      >
                        {isApplied
                          ? isBn
                            ? 'প্রয়োগকৃত'
                            : 'Applied'
                          : isBn
                          ? 'প্রয়োগ করুন'
                          : 'Apply voucher'}
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-ink-subtle">
                        {coupon.status === 'USED'
                          ? isBn
                            ? 'ব্যবহৃত'
                            : 'Used'
                          : isBn
                          ? 'মেয়াদ শেষ'
                          : 'Expired'}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 2: Partner Restaurant Deals */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-ink">
          {isBn ? 'রেস্তোরাঁ ভিত্তিক বিশেষ ডিল' : 'Featured restaurant deals'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BEST_DEALS.map((deal) => (
            <article
              key={deal.id}
              className="khabar-card rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-36 bg-surface-100">
                  <FoodImage src={deal.image} alt={deal.title} className="w-full h-full object-cover" />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-surface-50/95 border border-border text-xs font-bold text-brand-700">
                    {deal.badge}
                  </span>
                </div>
                <div className="p-4 space-y-1.5">
                  <p className="text-xs font-medium text-ink-muted">{deal.restaurantName}</p>
                  <h3 className="text-sm font-bold text-ink leading-snug">{deal.title}</h3>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {isBn ? `সর্বনিম্ন ${formatBDT(deal.minOrder)}` : `Min ${formatBDT(deal.minOrder)}`} · {deal.validity}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(deal.code)}
                  className="min-h-[38px] px-2.5 py-1 rounded-lg bg-surface-100 border border-border font-mono text-xs font-semibold text-ink"
                >
                  {deal.code}
                </button>
                <button
                  type="button"
                  onClick={() => openRestaurantDetail(deal.restaurantId)}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-ink text-surface-50 text-xs font-semibold hover:bg-ink/90 transition-colors"
                >
                  {isBn ? 'মেনু দেখুন' : 'Open menu'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 3: Free Delivery Kitchens */}
      {freeDeliveryKitchens.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-ink">
            {isBn ? 'ফ্রি ডেলিভারি রেস্তোরাঁ' : 'Free delivery kitchens'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {freeDeliveryKitchens.map((rest) => (
              <RestaurantCard key={rest.id} restaurant={rest} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
