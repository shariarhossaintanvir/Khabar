import React, { useState, useRef, useEffect } from 'react';
import {
  MapPin,
  Phone,
  User,
  Banknote,
  Smartphone,
  ShieldCheck,
  ArrowLeft,
  ShoppingBag,
  Check,
  Clock,
  AlertCircle,
  Info,
} from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { BANGLADESH_LOCATIONS, SavedAddress } from '../../data/khabarData';
import { validateBDPhone } from '../../security/validation';

interface FieldErrors {
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  bkashNumber?: string;
}

export const CheckoutView: React.FC = () => {
  const {
    cart,
    subtotal,
    discount,
    deliveryFee,
    vat,
    total,
    appliedCoupon,
    restaurants,
    placeOrder,
    navigateTo,
    selectedLocation,
    changeLocation,
    formatBDT,
    savedAddresses,
    user,
    t,
    language,
  } = useKhabar();

  const isBn = language === 'bn';

  const [selectedAddressId, setSelectedAddressId] = useState<string>(savedAddresses[0]?.id || 'addr-1');
  const [customerName, setCustomerName] = useState(user.name || 'Tanvir Ahmed');
  const [customerPhone, setCustomerPhone] = useState(user.phone || '+880 1712-345678');
  const [deliveryArea, setDeliveryArea] = useState(`${selectedLocation.name}, ${selectedLocation.city}`);

  useEffect(() => {
    setDeliveryArea(`${selectedLocation.name}, ${selectedLocation.city}`);
  }, [selectedLocation]);

  const syncSelectedLocationFromArea = (areaValue: string) => {
    const matched = BANGLADESH_LOCATIONS.find(
      (loc) =>
        `${loc.name}, ${loc.city}` === areaValue ||
        loc.name === areaValue ||
        areaValue.toLowerCase().includes(loc.name.toLowerCase()) ||
        areaValue.toLowerCase().includes(loc.id.toLowerCase())
    );
    if (matched && matched.id !== selectedLocation.id) {
      changeLocation(matched, { silent: true });
    }
  };
  const [deliveryAddress, setDeliveryAddress] = useState(
    savedAddresses[0]?.address || 'House 42, Flat 5B, Road 11'
  );
  const [landmark, setLandmark] = useState('Near Dhanmondi Lake');
  const [deliveryInstructions, setDeliveryInstructions] = useState(
    savedAddresses[0]?.instructions || 'Ring the bell twice, lift is on the right.'
  );

  const [deliveryOption, setDeliveryOption] = useState<'ASAP' | 'SCHEDULED'>('ASAP');
  const [scheduledSlot, setScheduledSlot] = useState('7:30 PM – 8:00 PM Tonight');

  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'bKash' | 'Nagad' | 'Card'>('bKash');
  const [bkashNumber, setBkashNumber] = useState('01712345678');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const idempotencyKeyRef = useRef<string>(`idem-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`);
  const isSubmittingRef = useRef<boolean>(false);
  const cartSignature = cart.map((c) => `${c.id}:${c.quantity}`).join('|');

  useEffect(() => {
    idempotencyKeyRef.current = `idem-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    isSubmittingRef.current = false;
  }, [cartSignature, paymentMethod]);

  const unavailableCartItems = cart.filter((ci) => {
    const rest = restaurants.find((r) => r.id === ci.restaurantId);
    const dish = rest?.menuItems.find((m) => m.id === ci.menuItem.id);
    return !dish || dish.isAvailable === false;
  });

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-xl bg-surface-100 border border-ink/10 flex items-center justify-center text-ink-muted mb-4">
          <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
        </div>
        <h2 className="font-display font-semibold text-xl text-ink">{t.emptyBagTitle}</h2>
        <p className="text-sm text-ink-muted mt-1 max-w-sm">{t.emptyBagSub}</p>
        <button
          type="button"
          onClick={() => navigateTo('restaurants')}
          className="mt-5 px-5 min-h-[42px] rounded-xl bg-brand-600 text-white font-medium text-sm hover:bg-brand-700 transition-colors"
        >
          {t.exploreFood}
        </button>
      </div>
    );
  }

  const handleSelectSavedAddress = (addr: SavedAddress) => {
    setSelectedAddressId(addr.id);
    setCustomerName(addr.name);
    setCustomerPhone(addr.phone);
    setDeliveryAddress(addr.address);
    const nextArea = `${addr.area}, ${addr.city}`;
    setDeliveryArea(nextArea);
    syncSelectedLocationFromArea(nextArea);
    if (addr.instructions) setDeliveryInstructions(addr.instructions);
    setErrors({});
  };

  const validateFields = (): boolean => {
    const nextErrors: FieldErrors = {};
    if (!customerName.trim()) {
      nextErrors.customerName = isBn ? 'গ্রহীতার নাম দিন' : 'Recipient name is required';
    }
    const phoneCheck = validateBDPhone(customerPhone);
    if (!phoneCheck.isValid) {
      nextErrors.customerPhone = isBn
        ? 'সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন 01712345678)'
        : 'Enter a valid Bangladesh mobile number (e.g. 01712-345678)';
    }
    if (!deliveryAddress.trim()) {
      nextErrors.deliveryAddress = isBn ? 'বাড়ি/ফ্ল্যাট/রোডের ঠিকানা দিন' : 'Street address is required';
    }
    if ((paymentMethod === 'bKash' || paymentMethod === 'Nagad') && !validateBDPhone(bkashNumber).isValid) {
      nextErrors.bkashNumber = isBn
        ? 'সঠিক ওয়ালেট মোবাইল নম্বর দিন'
        : 'Enter a valid 11-digit mobile wallet number';
    }
    setErrors(nextErrors);
    const firstInvalid = (['customerName', 'customerPhone', 'deliveryAddress', 'bkashNumber'] as const).find(
      (k) => Boolean(nextErrors[k])
    );
    if (firstInvalid) {
      const idMap: Record<keyof FieldErrors, string> = {
        customerName: 'checkout-name',
        customerPhone: 'checkout-phone',
        deliveryAddress: 'checkout-address',
        bkashNumber: 'checkout-bkash',
      };
      const el = document.getElementById(idMap[firstInvalid]);
      if (el) {
        el.focus({ preventScroll: false });
        el.classList.remove('animate-khabar-nudge-x');
        void el.offsetWidth;
        el.classList.add('animate-khabar-nudge-x');
      }
      return false;
    }
    return true;
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isSubmittingRef.current) return;
    if (!validateFields()) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    const submissionKey = idempotencyKeyRef.current;
    setTimeout(() => {
      const placed = placeOrder({
        customerName,
        customerPhone,
        deliveryArea,
        deliveryAddress: `${deliveryAddress}, ${deliveryArea}`,
        landmark,
        deliveryInstructions,
        deliverySchedule: deliveryOption,
        scheduledTime: deliveryOption === 'SCHEDULED' ? scheduledSlot : undefined,
        paymentMethod,
        idempotencyKey: submissionKey,
      });
      if (!placed) {
        isSubmittingRef.current = false;
        setIsSubmitting(false);
        return;
      }
      setIsSubmitting(false);
    }, 350);
  };

  const restaurantName = cart[0]?.restaurantName || 'Restaurant';

  return (
    <div className="min-h-screen bg-surface-warm py-6 sm:py-8 px-4 sm:px-6 pb-32 md:pb-16">
      <div className="max-w-6xl mx-auto space-y-5">
        <button
          type="button"
          onClick={() => navigateTo('restaurants')}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-ink-light hover:text-brand-700 transition-colors min-h-[36px]"
        >
          <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
          <span>{isBn ? 'মেনুতে ফিরুন' : 'Back to restaurants'}</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h1 className={`font-display font-semibold text-2xl sm:text-3xl text-ink ${isBn ? 'font-bengali-heading' : ''}`}>
            {isBn ? 'চেকআউট' : 'Checkout'}
          </h1>
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
            <Info className="w-3.5 h-3.5 stroke-[1.5]" />
            <span>{t.demoOrderNotice}</span>
          </span>
        </div>

        <form id="checkout-form" onSubmit={handleSubmitOrder} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-5">
            {/* Step 1: Delivery Address */}
            <section className="bg-surface-50 rounded-2xl p-5 sm:p-6 border border-ink/10 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-ink/10 gap-2">
                <div className="flex items-center gap-2 text-ink font-display font-semibold text-base">
                  <MapPin className="w-4 h-4 text-brand-600 stroke-[1.75]" />
                  <span>{t.stepAddress}</span>
                </div>
                <span className="text-xs text-ink-muted shrink-0 tabular-nums">1 / 3</span>
              </div>

              {/* Saved Addresses */}
              <div>
                <span className="text-xs font-medium text-ink-muted block mb-2">
                  {isBn ? 'সংরক্ষিত ঠিকানা' : 'Saved addresses'}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {savedAddresses.map((addr) => (
                    <button
                      type="button"
                      key={addr.id}
                      onClick={() => handleSelectSavedAddress(addr)}
                      className={`p-3 rounded-xl border text-left transition-colors ${
                        selectedAddressId === addr.id
                          ? 'border-brand-600 bg-brand-50/60 text-ink'
                          : 'border-ink/15 hover:border-ink/30 text-ink'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium">{addr.type}</span>
                        {selectedAddressId === addr.id && (
                          <Check className="w-3.5 h-3.5 text-brand-700 stroke-[2]" />
                        )}
                      </div>
                      <span className="text-xs text-ink-muted block truncate mt-0.5">
                        {addr.address}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-name" className="block text-xs font-medium text-ink mb-1.5">
                    {isBn ? 'গ্রহীতার নাম' : 'Recipient name'}
                  </label>
                  <div className="relative flex items-center">
                    <User className="w-4 h-4 text-ink-muted absolute left-3 stroke-[1.5]" />
                    <input
                      id="checkout-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (errors.customerName) setErrors((p) => ({ ...p, customerName: undefined }));
                      }}
                      aria-invalid={!!errors.customerName}
                      className={`w-full pl-9 pr-3 h-11 rounded-xl border bg-surface-warm focus:bg-surface-50 text-sm text-ink focus:outline-none ${
                        errors.customerName ? 'border-rose-600' : 'border-ink/15 focus:border-brand-600'
                      }`}
                    />
                  </div>
                  {errors.customerName && (
                    <p role="alert" className="text-xs text-rose-700 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.customerName}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="block text-xs font-medium text-ink mb-1.5">
                    {isBn ? 'মোবাইল নম্বর' : 'Mobile phone'}
                  </label>
                  <div className="relative flex items-center">
                    <Phone className="w-4 h-4 text-ink-muted absolute left-3 stroke-[1.5]" />
                    <input
                      id="checkout-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value);
                        if (errors.customerPhone) setErrors((p) => ({ ...p, customerPhone: undefined }));
                      }}
                      aria-invalid={!!errors.customerPhone}
                      className={`w-full pl-9 pr-3 h-11 rounded-xl border bg-surface-warm focus:bg-surface-50 text-sm text-ink focus:outline-none ${
                        errors.customerPhone ? 'border-rose-600' : 'border-ink/15 focus:border-brand-600'
                      }`}
                    />
                  </div>
                  {errors.customerPhone && (
                    <p role="alert" className="text-xs text-rose-700 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.customerPhone}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-area" className="block text-xs font-medium text-ink mb-1.5">
                    {isBn ? 'এলাকা / থানা' : 'Delivery area'}
                  </label>
                  <select
                    id="checkout-area"
                    value={deliveryArea}
                    onChange={(e) => {
                      const nextArea = e.target.value;
                      setDeliveryArea(nextArea);
                      syncSelectedLocationFromArea(nextArea);
                    }}
                    className="w-full px-3 h-11 rounded-xl border border-ink/15 text-sm text-ink bg-surface-warm focus:bg-surface-50 focus:outline-none focus:border-brand-600"
                  >
                    {BANGLADESH_LOCATIONS.map((loc) => (
                      <option key={loc.id} value={`${loc.name}, ${loc.city}`}>
                        {loc.name}, {loc.city} ({loc.bengaliName})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="checkout-landmark" className="block text-xs font-medium text-ink mb-1.5">
                    {isBn ? 'নিকটস্থ পরিচিত স্থান (ঐচ্ছিক)' : 'Landmark (optional)'}
                  </label>
                  <input
                    id="checkout-landmark"
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    className="w-full px-3 h-11 rounded-xl border border-ink/15 bg-surface-warm focus:bg-surface-50 text-sm text-ink focus:outline-none focus:border-brand-600"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-xs font-medium text-ink mb-1.5">
                  {isBn ? 'বাড়ি / ফ্ল্যাট / রোড ঠিকানা' : 'Street address'}
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => {
                    setDeliveryAddress(e.target.value);
                    if (errors.deliveryAddress) setErrors((p) => ({ ...p, deliveryAddress: undefined }));
                  }}
                  aria-invalid={!!errors.deliveryAddress}
                  placeholder="House 42, Flat 5B, Road 11"
                  className={`w-full px-3 h-11 rounded-xl border bg-surface-warm focus:bg-surface-50 text-sm text-ink focus:outline-none ${
                    errors.deliveryAddress ? 'border-rose-600' : 'border-ink/15 focus:border-brand-600'
                  }`}
                />
                {errors.deliveryAddress && (
                  <p role="alert" className="text-xs text-rose-700 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.deliveryAddress}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-note" className="block text-xs font-medium text-ink mb-1.5">
                  {isBn ? 'রাইডারের জন্য নির্দেশনা (ঐচ্ছিক)' : 'Rider note (optional)'}
                </label>
                <input
                  id="checkout-note"
                  type="text"
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  className="w-full px-3 h-11 rounded-xl border border-ink/15 bg-surface-warm focus:bg-surface-50 text-sm text-ink focus:outline-none focus:border-brand-600"
                />
              </div>
            </section>

            {/* Step 2: Delivery Time */}
            <section className="bg-surface-50 rounded-2xl p-5 sm:p-6 border border-ink/10 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-ink/10">
                <div className="flex items-center gap-2 text-ink font-display font-semibold text-base">
                  <Clock className="w-4 h-4 text-brand-600 stroke-[1.75]" />
                  <span>{t.stepDeliveryTime}</span>
                </div>
                <span className="text-xs text-ink-muted tabular-nums">2 / 3</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'ASAP' as const,
                    title: isBn ? 'তাৎক্ষণিক ডেলিভারি' : 'Standard delivery',
                    sub: isBn ? `আনুমানিক ${selectedLocation.deliveryTime}` : `Est. ${selectedLocation.deliveryTime}`,
                  },
                  {
                    id: 'SCHEDULED' as const,
                    title: isBn ? 'সময় নির্ধারণ করুন' : 'Schedule for later',
                    sub: isBn ? 'সুবিধামতো সময় বেছে নিন' : 'Choose a delivery slot',
                  },
                ].map((opt) => (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => setDeliveryOption(opt.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      deliveryOption === opt.id
                        ? 'border-brand-600 bg-brand-50/60'
                        : 'border-ink/15 hover:border-ink/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-ink">{opt.title}</span>
                      {deliveryOption === opt.id && <Check className="w-4 h-4 text-brand-700 stroke-[2]" />}
                    </div>
                    <span className="text-xs text-ink-muted block mt-0.5">{opt.sub}</span>
                  </button>
                ))}
              </div>

              {deliveryOption === 'SCHEDULED' && (
                <div>
                  <label htmlFor="checkout-slot" className="block text-xs font-medium text-ink mb-1.5">
                    {isBn ? 'ডেলিভারির সময়' : 'Delivery slot'}
                  </label>
                  <select
                    id="checkout-slot"
                    value={scheduledSlot}
                    onChange={(e) => setScheduledSlot(e.target.value)}
                    className="w-full px-3 h-11 rounded-xl border border-ink/15 text-sm bg-surface-warm text-ink"
                  >
                    <option value="7:30 PM – 8:00 PM Tonight">7:30 PM – 8:00 PM Tonight</option>
                    <option value="8:30 PM – 9:00 PM Tonight">8:30 PM – 9:00 PM Tonight</option>
                    <option value="1:00 PM – 1:30 PM Tomorrow Lunch">1:00 PM – 1:30 PM Tomorrow Lunch</option>
                  </select>
                </div>
              )}
            </section>

            {/* Step 3: Payment */}
            <section className="bg-surface-50 rounded-2xl p-5 sm:p-6 border border-ink/10 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-ink/10">
                <div className="flex items-center gap-2 text-ink font-display font-semibold text-base">
                  <Banknote className="w-4 h-4 text-brand-600 stroke-[1.75]" />
                  <span>{t.stepPayment}</span>
                </div>
                <span className="text-xs text-ink-muted tabular-nums">3 / 3</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'bKash' as const, label: t.bKashPayment, sub: isBn ? 'লোকাল স্যান্ডবক্স ডেমো' : 'Simulated local payment' },
                  { id: 'Cash on Delivery' as const, label: t.cashOnDelivery, sub: isBn ? 'খাবার হাতে পেয়ে পরিশোধ' : 'Pay rider on arrival' },
                  { id: 'Nagad' as const, label: t.nagadPayment, sub: isBn ? 'লোকাল স্যান্ডবক্স ডেমো' : 'Simulated local payment' },
                  { id: 'Card' as const, label: t.cardPayment, sub: isBn ? 'ভিসা / মাস্টারকার্ড ডেমো' : 'Simulated card checkout' },
                ].map((method) => (
                  <button
                    type="button"
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      paymentMethod === method.id
                        ? 'border-brand-600 bg-brand-50/60'
                        : 'border-ink/15 hover:border-ink/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-ink">{method.label}</span>
                      {paymentMethod === method.id && <Check className="w-4 h-4 text-brand-700 stroke-[2]" />}
                    </div>
                    <span className="text-xs text-ink-muted block mt-0.5">{method.sub}</span>
                  </button>
                ))}
              </div>

              {(paymentMethod === 'bKash' || paymentMethod === 'Nagad') && (
                <div className="p-4 rounded-xl bg-surface-warm border border-ink/10 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-ink">
                    <Smartphone className="w-4 h-4 text-brand-600 stroke-[1.5]" />
                    <span>
                      {paymentMethod} {isBn ? 'ডেমো ওয়ালেট (কোনো আসল চার্জ হবে না)' : 'sandbox demo (no real charge or PIN)'}
                    </span>
                  </div>
                  <div>
                    <label htmlFor="wallet-phone" className="text-xs text-ink-muted block mb-1">
                      {isBn ? 'ওয়ালেট নম্বর' : `${paymentMethod} account number`}
                    </label>
                    <input
                      id="wallet-phone"
                      type="tel"
                      value={bkashNumber}
                      onChange={(e) => {
                        setBkashNumber(e.target.value);
                        if (errors.bkashNumber) setErrors((p) => ({ ...p, bkashNumber: undefined }));
                      }}
                      className={`w-full px-3 h-10 rounded-xl border bg-surface-50 text-sm text-ink focus:outline-none ${
                        errors.bkashNumber ? 'border-rose-600' : 'border-ink/15 focus:border-brand-600'
                      }`}
                    />
                    {errors.bkashNumber && (
                      <p role="alert" className="text-xs text-rose-700 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.bkashNumber}</span>
                      </p>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-28">
            <div className="bg-surface-50 rounded-2xl p-5 sm:p-6 border border-ink/10 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-ink/10">
                <h2 className="font-display font-semibold text-base text-ink">
                  {t.orderSummary}
                </h2>
                <span className="text-xs text-ink-muted tabular-nums">
                  {cart.length} {cart.length === 1 ? (isBn ? 'পদ' : 'item') : isBn ? 'টি পদ' : 'items'}
                </span>
              </div>

              <div className="text-xs font-medium text-ink bg-surface-warm p-2.5 rounded-xl border border-ink/10 flex items-center justify-between">
                <span>{restaurantName}</span>
                <span className="text-ink-muted">{isBn ? selectedLocation.bengaliName : selectedLocation.name}</span>
              </div>

              <div className="divide-y divide-ink/10 max-h-60 overflow-y-auto pr-1 space-y-2.5">
                {cart.map((item) => (
                  <div key={item.id} className="pt-2.5 first:pt-0 flex justify-between gap-3 text-xs">
                    <div className="flex-1 min-w-0">
                      <span className="font-medium text-ink">
                        {item.quantity}x {isBn ? item.menuItem.bengaliName : item.menuItem.name}
                      </span>
                      {item.selectedSize && (
                        <span className="block text-ink-muted mt-0.5">{item.selectedSize}</span>
                      )}
                      {item.selectedAddOns.length > 0 && (
                        <span className="block text-ink-muted mt-0.5">
                          +{item.selectedAddOns.map((a) => a.name).join(', ')}
                        </span>
                      )}
                    </div>
                    <span className="font-medium text-ink tabular-nums shrink-0">
                      {formatBDT(item.itemTotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-ink/10 pt-3 space-y-2 text-xs text-ink-light tabular-nums">
                <div className="flex justify-between">
                  <span>{t.subtotal}</span>
                  <span className="font-medium text-ink">{formatBDT(subtotal)}</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-emerald-800 font-medium">
                    <span>
                      {t.discount} {appliedCoupon ? `(${appliedCoupon.code})` : ''}
                    </span>
                    <span>-{formatBDT(discount)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>
                    {t.deliveryFee} ({isBn ? selectedLocation.bengaliName : selectedLocation.name})
                  </span>
                  <span className="font-medium text-ink">
                    {deliveryFee === 0 ? t.freeDelivery : formatBDT(deliveryFee)}
                  </span>
                </div>

                <div className="flex justify-between text-ink-muted">
                  <span>{t.vatTax}</span>
                  <span>{formatBDT(vat)}</span>
                </div>

                <div className="pt-3 border-t border-ink/10 flex justify-between items-baseline text-ink">
                  <span className="font-display font-semibold text-sm">{t.total}</span>
                  <span className="font-display font-semibold text-xl text-brand-700">
                    {formatBDT(total)}
                  </span>
                </div>
              </div>

              {unavailableCartItems.length > 0 && (
                <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  {isBn
                    ? `ব্যাগের একটি পদ (${unavailableCartItems[0].menuItem.bengaliName}) বর্তমানে শেষ। অনুগ্রহ করে ব্যাগ থেকে সরান।`
                    : `${unavailableCartItems[0].menuItem.name} is currently sold out. Remove it from your bag before ordering.`}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || unavailableCartItems.length > 0}
                className="w-full min-h-[48px] px-5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <ShieldCheck className="w-4 h-4 stroke-[1.75]" />
                <span>
                  {isSubmitting
                    ? isBn
                      ? 'অর্ডার প্রক্রিয়া হচ্ছে...'
                      : 'Submitting demo order...'
                    : `${t.placeOrder} · ${formatBDT(total)}`}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
