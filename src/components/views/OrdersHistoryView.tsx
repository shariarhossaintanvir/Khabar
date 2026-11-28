import React, { useState } from 'react';
import {
  Clock,
  HelpCircle,
  KeyRound,
  MapPin,
  ReceiptText,
  RotateCcw,
  Star,
} from 'lucide-react';
import { useKhabar, OrderRecord } from '../../context/KhabarContext';
import { EmptyState } from '../common/EmptyState';
import { FoodImage } from '../common/FoodImage';

export const OrdersHistoryView: React.FC = () => {
  const {
    orders,
    setActiveTrackingOrder,
    navigateTo,
    reorder,
    cancelOrder,
    openReviewModal,
    formatBDT,
    language,
    t,
  } = useKhabar();

  const isBn = language === 'bn';
  const [filterTab, setFilterTab] = useState<'ALL' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'>('ALL');

  const counts = {
    ALL: orders.length,
    ACTIVE: orders.filter((o) => !['DELIVERED', 'CANCELLED'].includes(o.status)).length,
    COMPLETED: orders.filter((o) => o.status === 'DELIVERED').length,
    CANCELLED: orders.filter((o) => o.status === 'CANCELLED').length,
  };

  const filteredOrders = orders.filter((o) => {
    if (filterTab === 'ACTIVE') return !['DELIVERED', 'CANCELLED'].includes(o.status);
    if (filterTab === 'COMPLETED') return o.status === 'DELIVERED';
    if (filterTab === 'CANCELLED') return o.status === 'CANCELLED';
    return true;
  });

  const getStatusLabel = (status: OrderRecord['status']) => {
    switch (status) {
      case 'CONFIRMED':
        return isBn ? 'নিশ্চিত' : 'Confirmed';
      case 'PREPARING':
        return isBn ? 'প্রস্তুত হচ্ছে' : 'Preparing';
      case 'PICKED_UP':
        return isBn ? 'রাইডার নিয়েছেন' : 'Picked up';
      case 'ON_THE_WAY':
        return isBn ? 'পথে আছেন' : 'On the way';
      case 'DELIVERED':
        return isBn ? 'সম্পন্ন' : 'Delivered';
      case 'CANCELLED':
        return isBn ? 'বাতিল' : 'Cancelled';
      default:
        return status;
    }
  };

  const getStatusBadgeClasses = (status: OrderRecord['status']) => {
    if (status === 'DELIVERED') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    if (status === 'CANCELLED') return 'bg-red-50 text-red-700 border-red-200';
    return 'bg-brand-50 text-brand-700 border-brand-200';
  };

  const tabs: { id: typeof filterTab; labelEn: string; labelBn: string }[] = [
    { id: 'ALL', labelEn: 'All', labelBn: 'সবগুলো' },
    { id: 'ACTIVE', labelEn: 'Active', labelBn: 'চলমান' },
    { id: 'COMPLETED', labelEn: 'Completed', labelBn: 'সম্পন্ন' },
    { id: 'CANCELLED', labelEn: 'Cancelled', labelBn: 'বাতিল' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 pb-28 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">{t.myOrders}</h1>
          <p className="text-sm text-ink-muted mt-1">
            {isBn
              ? 'আপনার চলমান ও পূর্ববর্তী অর্ডারের তালিকা, পিন এবং পুনঃঅর্ডার।'
              : 'Track active dispatches, check handover PINs, or reorder past meals.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('help-center')}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-border bg-surface-50 text-xs sm:text-sm font-semibold text-ink hover:border-border-strong transition-colors"
        >
          <HelpCircle className="w-4 h-4 stroke-[1.75]" />
          <span>{t.helpCenter}</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label={t.myOrders}>
        {tabs.map((tab) => {
          const active = filterTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilterTab(tab.id)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border whitespace-nowrap inline-flex items-center gap-2 transition-colors ${active
                ? 'bg-ink text-surface-50 border-ink'
                : 'bg-surface-50 text-ink-muted border-border hover:text-ink hover:border-border-strong'
                }`}
            >
              <span>{isBn ? tab.labelBn : tab.labelEn}</span>
              <span
                className={`font-mono text-xs px-1.5 py-0.5 rounded tabular-nums ${active ? 'bg-surface-50/15 text-surface-50' : 'bg-surface-100 text-ink-muted'
                  }`}
              >
                {counts[tab.id]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <EmptyState
          type="orders"
          title={isBn ? 'এই তালিকায় কোনো অর্ডার নেই' : 'No orders in this filter'}
          description={
            isBn
              ? 'সব অর্ডার দেখতে ফিল্টার বদলান অথবা নতুন অর্ডার করুন।'
              : 'Switch filters or order fresh food from a Dhaka restaurant.'
          }
          actionText={filterTab !== 'ALL' ? (isBn ? 'সবগুলো দেখুন' : 'Show all orders') : t.exploreFood}
          onAction={() => (filterTab !== 'ALL' ? setFilterTab('ALL') : navigateTo('home'))}
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isActive = !['DELIVERED', 'CANCELLED'].includes(order.status);
            return (
              <article
                key={order.id}
                className="rounded-2xl border border-border bg-surface-50 p-4 sm:p-5 space-y-4"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-surface-100 border border-border shrink-0">
                      <FoodImage
                        src={order.restaurantLogo}
                        alt={order.restaurantName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-ink truncate">{order.restaurantName}</h2>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${getStatusBadgeClasses(
                            order.status
                          )}`}
                        >
                          {getStatusLabel(order.status)}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted mt-1">
                        <span className="font-mono font-semibold text-ink">#{order.id}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {order.placedAt}
                        </span>
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          {order.deliveryArea}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-baseline sm:items-end justify-between gap-2 shrink-0">
                    <p className="text-lg font-bold text-ink tabular-nums">{formatBDT(order.total)}</p>
                    <p className="text-xs text-ink-muted">{order.paymentMethod}</p>
                  </div>
                </div>

                {/* Items Preview + PIN */}
                <div className="rounded-xl bg-surface-warm border border-border/80 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <ul className="space-y-1 text-xs sm:text-sm text-ink min-w-0">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex items-baseline gap-2">
                        <span className="font-semibold tabular-nums shrink-0">{item.quantity}x</span>
                        <span className="truncate">
                          {isBn && item.menuItem.bengaliName ? item.menuItem.bengaliName : item.menuItem.name}
                          {item.selectedSize ? ` (${item.selectedSize})` : ''}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {isActive && order.orderDeliveryOTP && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-brand-50 border border-brand-200 text-xs font-semibold text-brand-800 shrink-0 self-start sm:self-center">
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>{isBn ? 'পিন:' : 'PIN:'}</span>
                      <span className="font-mono font-bold tabular-nums">{order.orderDeliveryOTP}</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {isActive && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTrackingOrder(order);
                          navigateTo('tracking');
                        }}
                        className="min-h-[40px] px-3.5 py-2 rounded-xl bg-brand-600 text-white text-xs sm:text-sm font-semibold hover:bg-brand-700 transition-colors inline-flex items-center gap-1.5"
                      >
                        <ReceiptText className="w-4 h-4 stroke-[1.75]" />
                        <span>{t.trackOrder}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => reorder(order)}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl border border-border bg-surface-50 text-xs sm:text-sm font-semibold text-ink hover:border-border-strong transition-colors inline-flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-4 h-4 stroke-[1.75]" />
                      <span>{isBn ? 'আবার অর্ডার' : 'Reorder'}</span>
                    </button>

                    {order.status === 'DELIVERED' && !order.hasReview && (
                      <button
                        type="button"
                        onClick={() => openReviewModal(order)}
                        className="min-h-[40px] px-3.5 py-2 rounded-xl bg-surface-100 border border-border text-xs sm:text-sm font-semibold text-ink hover:border-border-strong transition-colors inline-flex items-center gap-1.5"
                      >
                        <Star className="w-4 h-4 stroke-[1.75] text-amber-600" />
                        <span>{isBn ? 'রিভিউ দিন' : 'Rate & review'}</span>
                      </button>
                    )}

                    {order.status === 'DELIVERED' && order.hasReview && order.rating && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted px-2.5 py-1.5 rounded-lg bg-surface-100">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        <span>{isBn ? `রেটিং ${order.rating}/৫` : `Rated ${order.rating}/5`}</span>
                      </span>
                    )}
                  </div>

                  {order.status === 'CONFIRMED' && (
                    <button
                      type="button"
                      onClick={() => cancelOrder(order.id)}
                      className="min-h-[40px] px-3 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs sm:text-sm font-semibold hover:bg-red-100 transition-colors"
                    >
                      {isBn ? 'বাতিল করুন' : 'Cancel'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
