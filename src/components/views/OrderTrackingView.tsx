import React, { useState } from 'react';
import {
  ArrowLeft,
  Bike,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  HelpCircle,
  KeyRound,
  MapPin,
  MessageSquare,
  Phone,
  ReceiptText,
  Send,
  Star,
  Store,
  X,
  XCircle,
} from 'lucide-react';
import { useKhabar, OrderRecord } from '../../context/KhabarContext';
import { OrderStatus } from '../../security/orderEngine';
import { EmptyState } from '../common/EmptyState';
import { useDialogA11y } from '../../hooks/useDialogA11y';

export const OrderTrackingView: React.FC = () => {
  const {
    activeTrackingOrder,
    orders,
    setActiveTrackingOrder,
    updateOrderStatus,
    cancelOrder,
    openReviewModal,
    formatBDT,
    navigateTo,
    showToast,
    language,
    t,
  } = useKhabar();

  const isBn = language === 'bn';
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{ sender: 'user' | 'rider'; text: string; time: string }[]>([
    {
      sender: 'rider',
      text: isBn
        ? 'আসসালামু আলাইকুম! আমি আপনার খাবার নিয়ে বের হয়েছি, আনুমানিক সময়েই পৌঁছে যাব।'
        : 'Assalamu Alaikum! I have picked up your order and am heading toward your area.',
      time: 'Now',
    },
  ]);

  const chatDialogRef = useDialogA11y<HTMLDivElement>(isChatOpen, () => setIsChatOpen(false));

  const order: OrderRecord | null = activeTrackingOrder || orders[0] || null;

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <EmptyState
          type="orders"
          title={isBn ? 'ট্র্যাক করার মতো কোনো অর্ডার নেই' : 'No active order to track'}
          description={
            isBn
              ? 'রেস্তোরাঁ থেকে পছন্দের খাবার অর্ডার করলে এখানে লাইভ অগ্রগতি দেখতে পাবেন।'
              : 'Place a demo order from any restaurant menu to view stage updates here.'
          }
          actionText={t.exploreFood}
          onAction={() => navigateTo('home')}
        />
      </div>
    );
  }

  const stages: {
    key: OrderStatus;
    labelEn: string;
    labelBn: string;
    subEn: string;
    subBn: string;
    icon: React.ReactNode;
  }[] = [
      {
        key: 'CONFIRMED',
        labelEn: 'Order Confirmed',
        labelBn: 'অর্ডার নিশ্চিত হয়েছে',
        subEn: 'Kitchen received your ticket',
        subBn: 'রেস্তোরাঁ অর্ডার গ্রহণ করেছে',
        icon: <CheckCircle2 className="w-4 h-4 stroke-[1.75]" />,
      },
      {
        key: 'PREPARING',
        labelEn: 'Preparing Food',
        labelBn: 'খাবার তৈরি হচ্ছে',
        subEn: 'Chefs are packing your meal',
        subBn: 'রান্নাঘরে খাবার প্রস্তুত ও প্যাক হচ্ছে',
        icon: <ChefHat className="w-4 h-4 stroke-[1.75]" />,
      },
      {
        key: 'PICKED_UP',
        labelEn: 'Rider Picked Up',
        labelBn: 'রাইডার খাবার নিয়েছেন',
        subEn: 'Handed over to courier',
        subBn: 'রাইডার রেস্তোরাঁ থেকে বের হয়েছেন',
        icon: <Bike className="w-4 h-4 stroke-[1.75]" />,
      },
      {
        key: 'ON_THE_WAY',
        labelEn: 'On the Way',
        labelBn: 'পথে আছেন',
        subEn: `Heading to ${order.deliveryArea}`,
        subBn: `${order.deliveryArea} এলাকায় আসছেন`,
        icon: <MapPin className="w-4 h-4 stroke-[1.75]" />,
      },
      {
        key: 'DELIVERED',
        labelEn: 'Delivered',
        labelBn: 'ডেলিভারি সম্পন্ন',
        subEn: 'Enjoy your meal',
        subBn: 'খাবার পৌঁছে দেওয়া হয়েছে',
        icon: <Check className="w-4 h-4 stroke-[1.75]" />,
      },
    ];

  const isCancelled = order.status === 'CANCELLED';
  const currentStageIdx = isCancelled ? -1 : stages.findIndex((s) => s.key === order.status);
  const currentStage = currentStageIdx >= 0 ? stages[currentStageIdx] : stages[0];
  const nextStage = currentStageIdx >= 0 && currentStageIdx < stages.length - 1 ? stages[currentStageIdx + 1] : null;
  const routeProgress = isCancelled ? 0 : Math.min(100, Math.round(((Math.max(0, currentStageIdx) + 1) / stages.length) * 100));

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatMessage.trim();
    if (!trimmed) return;
    setChatHistory((prev) => [
      ...prev,
      { sender: 'user', text: trimmed, time: 'Just now' },
      {
        sender: 'rider',
        text: isBn
          ? 'জি, বার্তা পেয়েছি। লোকেশনে পৌঁছেই কল দেব।'
          : 'Got it. I will call you as soon as I reach the building gate.',
        time: 'Just now',
      },
    ]);
    setChatMessage('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5 pb-28 md:pb-12">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigateTo('orders')}
          className="inline-flex items-center gap-2 min-h-[40px] px-3 py-2 rounded-xl border border-border bg-surface-50 text-sm font-medium text-ink hover:border-border-strong transition-colors"
        >
          <ArrowLeft className="w-4 h-4 stroke-[1.75]" />
          <span>{isBn ? 'সব অর্ডার' : 'All orders'}</span>
        </button>

        {orders.length > 1 && (
          <div className="flex items-center gap-2">
            <label htmlFor="track-order-select" className="text-xs font-medium text-ink-muted">
              {isBn ? 'অর্ডার বদলান' : 'Switch order'}
            </label>
            <select
              id="track-order-select"
              value={order.id}
              onChange={(e) => {
                const found = orders.find((o) => o.id === e.target.value);
                if (found) setActiveTrackingOrder(found);
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-border bg-surface-50 text-xs sm:text-sm font-mono font-semibold text-ink focus:outline-none focus:border-brand-600"
            >
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  #{o.id} · {o.restaurantName}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Primary Status Hero Card — Stage & Next Step Immediate */}
      <section className="rounded-2xl border border-border bg-surface-50 p-4 sm:p-6 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-md bg-surface-100 text-ink border border-border tabular-nums">
                #{order.id}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md ${isCancelled
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : order.status === 'DELIVERED'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-brand-50 text-brand-700 border border-brand-200'
                  }`}
              >
                {isCancelled ? <XCircle className="w-3.5 h-3.5" /> : currentStage.icon}
                <span>
                  {isCancelled
                    ? isBn
                      ? 'বাতিল হয়েছে'
                      : 'Cancelled'
                    : isBn
                      ? currentStage.labelBn
                      : currentStage.labelEn}
                </span>
              </span>
              <span className="text-xs text-ink-subtle">
                {isBn ? 'ডেমো অর্ডার · সিমুলেটেড ট্র্যাকিং' : 'Demo order · Simulated status'}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-ink leading-snug pt-0.5">
              {isCancelled
                ? isBn
                  ? 'এই অর্ডারটি বাতিল করা হয়েছে'
                  : 'This order was cancelled'
                : order.status === 'DELIVERED'
                  ? isBn
                    ? `${order.restaurantName} থেকে খাবার পৌঁছে গেছে`
                    : `Delivered from ${order.restaurantName}`
                  : isBn
                    ? `${order.restaurantName}: ${currentStage.labelBn}`
                    : `${order.restaurantName}: ${currentStage.labelEn}`}
            </h1>

            {!isCancelled && nextStage && (
              <p className="text-sm text-ink-muted">
                <span className="font-medium text-ink">
                  {isBn ? 'পরবর্তী ধাপ: ' : 'Next step: '}
                </span>
                {isBn ? `${nextStage.labelBn} (${nextStage.subBn})` : `${nextStage.labelEn} — ${nextStage.subEn}`}
              </p>
            )}
          </div>

          {/* Delivery ETA + Handover OTP PIN */}
          {!isCancelled && (
            <div className="flex sm:flex-col items-stretch sm:items-end justify-between gap-2.5 shrink-0">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-100 border border-border">
                <Clock className="w-4 h-4 text-brand-700 shrink-0" />
                <div className="text-left">
                  <p className="text-[11px] text-ink-muted leading-none">
                    {order.status === 'DELIVERED'
                      ? isBn
                        ? 'অবস্থা'
                        : 'Status'
                      : isBn
                        ? 'আনুমানিক সময়'
                        : 'Estimated arrival'}
                  </p>
                  <p className="text-sm font-bold text-ink tabular-nums mt-0.5">
                    {order.status === 'DELIVERED'
                      ? isBn
                        ? 'সম্পন্ন'
                        : 'Completed'
                      : `${order.estimatedDeliveryMin} ${isBn ? 'মিনিট' : 'mins'}`}
                  </p>
                </div>
              </div>

              {order.orderDeliveryOTP && order.status !== 'DELIVERED' && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-brand-50 border border-brand-200">
                  <KeyRound className="w-4 h-4 text-brand-700 shrink-0" />
                  <div>
                    <p className="text-[11px] font-medium text-brand-800 leading-none">
                      {isBn ? 'ডেলিভারি পিন' : 'Handover PIN'}
                    </p>
                    <p className="font-mono text-base font-bold text-brand-800 tabular-nums mt-0.5">
                      {order.orderDeliveryOTP}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Simulated Route Progress Bar + Compact Map */}
        {!isCancelled && (
          <div className="mt-5 pt-4 border-t border-border">
            <div className="flex items-center justify-between text-xs text-ink-muted mb-2 gap-2">
              <span className="inline-flex items-center gap-1.5 font-medium text-ink truncate">
                <Store className="w-3.5 h-3.5 text-brand-700 shrink-0" />
                <span className="truncate">{order.restaurantName}</span>
              </span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface-100 border border-border shrink-0">
                {isBn ? 'সিমুলেটেড রুট' : 'Simulated route'}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-ink truncate">
                <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span className="truncate">{order.deliveryArea}</span>
              </span>
            </div>

            <div className="relative h-2.5 w-full rounded-full bg-surface-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-brand-600 transition-[width] duration-300"
                style={{ width: `${routeProgress}%` }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between text-xs text-ink-subtle tabular-nums">
              <span>{order.placedAt}</span>
              <span>
                {isBn ? `ধাপ ${Math.max(1, currentStageIdx + 1)} / ${stages.length}` : `Step ${Math.max(1, currentStageIdx + 1)} of ${stages.length}`}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Stage Timeline + Rider Contact */}
        <div className="lg:col-span-7 space-y-5">
          {/* 6-Stage Timeline */}
          <section className="rounded-2xl border border-border bg-surface-50 p-4 sm:p-5">
            <h2 className="text-base font-bold text-ink mb-4">
              {isBn ? 'অর্ডারের ধাপসমূহ' : 'Order timeline'}
            </h2>

            {isCancelled ? (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3">
                <XCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-900">
                    {isBn ? 'অর্ডার বাতিল করা হয়েছে' : 'Order cancelled'}
                  </p>
                  <p className="text-xs text-red-700 mt-1">
                    {isBn
                      ? 'প্রয়োজনে সহায়তা কেন্দ্র থেকে বাটন চাপুন অথবা নতুন করে অর্ডার করুন।'
                      : 'Contact support if you need help or place a new order from the menu.'}
                  </p>
                </div>
              </div>
            ) : (
              <ol className="space-y-3">
                {stages.map((stage, idx) => {
                  const isDone = idx <= currentStageIdx;
                  const isCurrent = idx === currentStageIdx;
                  return (
                    <li
                      key={stage.key}
                      className={`flex items-start gap-3.5 p-3 rounded-xl border transition-colors ${isCurrent
                        ? 'bg-brand-50/60 border-brand-200'
                        : isDone
                          ? 'bg-surface-50 border-border'
                          : 'bg-surface-100/50 border-border/60 opacity-75'
                        }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${isCurrent
                          ? 'bg-brand-600 text-white border-brand-600'
                          : isDone
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-surface-50 text-ink-subtle border-border'
                          }`}
                      >
                        {isDone && !isCurrent ? <Check className="w-4 h-4 stroke-[2]" /> : stage.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className={`text-sm font-semibold ${isDone ? 'text-ink' : 'text-ink-muted'}`}>
                            {isBn ? stage.labelBn : stage.labelEn}
                          </p>
                          {isCurrent && (
                            <span className="text-[11px] font-semibold text-brand-700 px-2 py-0.5 rounded bg-surface-50 border border-brand-200 shrink-0">
                              {isBn ? 'চলমান' : 'Current'}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-ink-muted mt-0.5">
                          {isBn ? stage.subBn : stage.subEn}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}

            {/* Demo Stage Controls */}
            {!isCancelled && (
              <div className="mt-5 pt-4 border-t border-border">
                <p className="text-xs font-medium text-ink-muted mb-2.5">
                  {isBn
                    ? 'ডেমো ট্র্যাকিং নিয়ন্ত্রণ (লোকাল স্টেট পরীক্ষা করুন):'
                    : 'Demo stage controls (test local status progression):'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {stages.map((st) => {
                    const active = order.status === st.key;
                    return (
                      <button
                        key={st.key}
                        type="button"
                        onClick={() => updateOrderStatus(order.id, st.key)}
                        className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${active
                          ? 'bg-ink text-surface-50 border-ink'
                          : 'bg-surface-50 text-ink-muted border-border hover:text-ink hover:border-border-strong'
                          }`}
                      >
                        {isBn ? st.labelBn : st.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Rider Contact Card */}
          <section className="rounded-2xl border border-border bg-surface-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-full bg-surface-100 border border-border flex items-center justify-center shrink-0">
                <Bike className="w-5 h-5 text-ink stroke-[1.75]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-ink-muted">
                  {isBn ? 'ডেলিভারি রাইডার' : 'Assigned rider'}
                </p>
                <p className="text-sm font-bold text-ink truncate">
                  {order.riderName || 'Rakibul Islam'}
                </p>
                <p className="text-xs text-ink-muted truncate">
                  {order.riderVehicle || 'Yamaha FZS · Dhaka Metro-La-24-5190'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  showToast(
                    isBn
                      ? `ডেমো কল: ${order.riderPhone || '+880 1712-998877'}`
                      : `Simulated call to ${order.riderPhone || '+880 1712-998877'}`,
                    'info'
                  )
                }
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-border bg-surface-50 text-xs sm:text-sm font-semibold text-ink hover:border-border-strong transition-colors"
              >
                <Phone className="w-4 h-4 stroke-[1.75]" />
                <span>{isBn ? 'কল' : 'Call'}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsChatOpen(true)}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-brand-600 text-white text-xs sm:text-sm font-semibold hover:bg-brand-700 transition-colors"
              >
                <MessageSquare className="w-4 h-4 stroke-[1.75]" />
                <span>{isBn ? 'বার্তা' : 'Message'}</span>
              </button>
            </div>
          </section>
        </div>

        {/* Right: Delivery Address, Items, Receipt & Actions */}
        <aside className="lg:col-span-5 space-y-5">
          <section className="rounded-2xl border border-border bg-surface-50 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
              <h2 className="text-base font-bold text-ink flex items-center gap-2">
                <ReceiptText className="w-4 h-4 text-brand-700 stroke-[1.75]" />
                <span>{isBn ? 'অর্ডারের বিবরণ' : 'Order summary'}</span>
              </h2>
              <span className="text-xs font-medium px-2 py-0.5 rounded bg-surface-100 border border-border text-ink-muted">
                {order.paymentMethod}
              </span>
            </div>

            <div className="space-y-1 text-xs sm:text-sm">
              <p className="font-semibold text-ink">{order.customerName}</p>
              <p className="text-ink-muted">{order.deliveryAddress}, {order.deliveryArea}</p>
              {order.landmark && (
                <p className="text-ink-subtle">
                  {isBn ? 'ল্যান্ডমার্ক: ' : 'Landmark: '}
                  {order.landmark}
                </p>
              )}
              {order.deliveryInstructions && (
                <p className="text-ink-subtle">
                  {isBn ? 'নির্দেশনা: ' : 'Note: '}
                  {order.deliveryInstructions}
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-border space-y-2.5">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-ink">
                      <span className="font-semibold tabular-nums mr-1.5">{item.quantity}x</span>
                      {isBn && item.menuItem.bengaliName ? item.menuItem.bengaliName : item.menuItem.name}
                    </p>
                    {(item.selectedSize || item.selectedAddOns.length > 0 || item.specialInstructions) && (
                      <p className="text-xs text-ink-muted mt-0.5">
                        {[
                          item.selectedSize,
                          ...item.selectedAddOns.map((a) => a.name),
                          item.specialInstructions ? `"${item.specialInstructions}"` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}
                  </div>
                  <span className="font-semibold text-ink tabular-nums shrink-0">
                    {formatBDT(item.itemTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-border space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>{t.subtotal}</span>
                <span className="tabular-nums">{formatBDT(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-muted">
                <span>{t.deliveryFee}</span>
                <span className="tabular-nums">
                  {order.deliveryFee === 0 ? t.freeDelivery : formatBDT(order.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-ink-muted">
                <span>{t.vatTax}</span>
                <span className="tabular-nums">{formatBDT(order.vat)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>{t.discount}</span>
                  <span className="tabular-nums">-{formatBDT(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-border font-bold text-ink text-base">
                <span>{t.total}</span>
                <span className="tabular-nums">{formatBDT(order.total)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 flex flex-col gap-2">
              {order.status === 'DELIVERED' && !order.hasReview && (
                <button
                  type="button"
                  onClick={() => openReviewModal(order)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Star className="w-4 h-4 stroke-[1.75]" />
                  <span>{isBn ? 'অর্ডার রিভিউ দিন' : 'Rate this order'}</span>
                </button>
              )}

              {order.status === 'CONFIRMED' && (
                <button
                  type="button"
                  onClick={() => cancelOrder(order.id)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm font-semibold hover:bg-red-100 transition-colors"
                >
                  {isBn ? 'অর্ডার বাতিল করুন' : 'Cancel order'}
                </button>
              )}

              <button
                type="button"
                onClick={() => navigateTo('help-center')}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-border bg-surface-50 text-ink text-sm font-semibold hover:border-border-strong transition-colors inline-flex items-center justify-center gap-2"
              >
                <HelpCircle className="w-4 h-4 stroke-[1.75]" />
                <span>{isBn ? 'অর্ডার সহায়তা নিন' : 'Need help with this order?'}</span>
              </button>
            </div>
          </section>
        </aside>
      </div>

      {/* Simulated Rider Chat Dialog */}
      {isChatOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/45"
          onClick={() => setIsChatOpen(false)}
        >
          <div
            ref={chatDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="rider-chat-title"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-surface-50 border border-border shadow-floating overflow-hidden flex flex-col max-h-[82vh] focus:outline-none"
          >
            <div className="px-4 py-3.5 border-b border-border flex items-center justify-between gap-3">
              <div>
                <h3 id="rider-chat-title" className="text-sm font-bold text-ink">
                  {order.riderName || 'Rakibul Islam'}
                </h3>
                <p className="text-xs text-ink-muted">
                  {isBn ? 'সিমুলেটেড রাইডার চ্যাট · ডেমো' : 'Simulated courier chat · Local demo'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                aria-label={isBn ? 'বন্ধ করুন' : 'Close chat'}
                className="w-11 h-11 rounded-xl border border-border flex items-center justify-center text-ink-muted hover:text-ink shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-surface-warm">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[82%] rounded-xl px-3.5 py-2.5 text-sm ${msg.sender === 'user'
                      ? 'bg-brand-600 text-white'
                      : 'bg-surface-50 border border-border text-ink'
                      }`}
                  >
                    <p>{msg.text}</p>
                    <p
                      className={`text-[11px] mt-1 ${msg.sender === 'user' ? 'text-white/80' : 'text-ink-subtle'
                        }`}
                    >
                      {msg.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChat} className="p-3 border-t border-border bg-surface-50 flex items-center gap-2">
              <label htmlFor="rider-chat-input" className="sr-only">
                {isBn ? 'বার্তা লিখুন' : 'Message courier'}
              </label>
              <input
                id="rider-chat-input"
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder={isBn ? 'নির্দেশনা লিখুন (যেমন: গেটে কল দিন)...' : 'Write a delivery note...'}
                className="flex-1 min-h-[42px] px-3.5 rounded-xl border border-border bg-surface-warm text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-brand-600"
              />
              <button
                type="submit"
                aria-label={isBn ? 'পাঠান' : 'Send message'}
                className="min-w-[42px] min-h-[42px] rounded-xl bg-brand-600 text-white flex items-center justify-center hover:bg-brand-700 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
