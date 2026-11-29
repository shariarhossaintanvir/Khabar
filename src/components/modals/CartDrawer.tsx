import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Tag,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { FoodImage } from '../common/FoodImage';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { resolveDeliveryPricing } from '../../security/orderEngine';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    addToCart,
    subtotal,
    discount,
    deliveryFee,
    vat,
    total,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    navigateTo,
    formatBDT,
    selectedLocation,
    restaurants,
    language,
    t,
  } = useKhabar();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const dialogRef = useDialogA11y(isCartOpen, () => setIsCartOpen(false));
  const isBn = language === 'bn';

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    if (!res.success) {
      setCouponError(res.message);
      setTimeout(() => setCouponError(''), 4000);
    } else {
      setCouponInput('');
      setCouponError('');
    }
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigateTo('checkout');
  };

  const restaurantName = cart[0]?.restaurantName || '';
  const targetRestaurant =
    restaurants.find((r) => r.id === cart[0]?.restaurantId) || restaurants[0];

  const deliveryPricing = resolveDeliveryPricing({
    restaurant: targetRestaurant,
    subtotal,
    locationDeliveryFee: selectedLocation.deliveryFee,
    isCouponFreeDelivery: appliedCoupon?.discountType === 'FREE_DELIVERY',
  });
  const freeDeliveryThreshold = deliveryPricing.freeDeliveryThreshold;
  const amountNeededForFreeShip = deliveryPricing.amountNeededForFreeDelivery;
  const freeShipPercent = deliveryPricing.isFreeDelivery
    ? 100
    : Math.min(100, (subtotal / freeDeliveryThreshold) * 100);

  // Real items from the active restaurant menu not yet in the bag
  const cartMenuIds = new Set(cart.map((c) => c.menuItem.id));
  const menuSuggestions = targetRestaurant
    ? targetRestaurant.menuItems.filter((m) => m.isAvailable !== false && !cartMenuIds.has(m.id)).slice(0, 3)
    : [];

  const unavailableCartItemIds = new Set(
    cart
      .filter((ci) => {
        const rest = restaurants.find((r) => r.id === ci.restaurantId);
        const dish = rest?.menuItems.find((m) => m.id === ci.menuItem.id);
        return !dish || dish.isAvailable === false;
      })
      .map((ci) => ci.id)
  );
  const hasUnavailableItems = unavailableCartItemIds.size > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-charcoal-900/55 backdrop-blur-xs animate-khabar-backdrop-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setIsCartOpen(false);
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        tabIndex={-1}
        className="w-full max-w-md h-full bg-surface-50 shadow-modal flex flex-col justify-between border-l border-ink/10 animate-khabar-drawer-in"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-ink/10 flex items-center justify-between bg-surface-warm">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 border border-brand-200 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="min-w-0">
              <h3 id="cart-drawer-title" className={`font-semibold text-base text-ink ${isBn ? 'font-bengali' : 'font-sans'}`}>
                {t.bag}
              </h3>
              {cart.length > 0 && (
                <span className="text-xs text-ink-muted block truncate">
                  {isBn ? targetRestaurant?.bengaliName || restaurantName : restaurantName}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs text-ink-muted hover:text-rose-700 font-medium px-3 min-h-[44px] rounded-lg hover:bg-surface-100 transition-colors"
              >
                {t.clearLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              aria-label={isBn ? 'ব্যাগ বন্ধ করুন' : 'Close bag'}
              className="w-11 h-11 rounded-xl text-ink-muted hover:text-ink hover:bg-surface-100 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5 stroke-[1.5]" />
            </button>
          </div>
        </div>

        {/* Free Delivery Progress */}
        {cart.length > 0 && (
          <div className="bg-surface-50 border-b border-ink/10 px-4 py-2.5 text-xs">
            <div className="flex justify-between items-center mb-1.5 tabular-nums">
              {amountNeededForFreeShip > 0 ? (
                <span className="text-ink-light">
                  {isBn
                    ? `ফ্রি ডেলিভারির জন্য আরও ${formatBDT(amountNeededForFreeShip)} যোগ করুন`
                    : `Add ${formatBDT(amountNeededForFreeShip)} more for free delivery`}
                </span>
              ) : (
                <span className="text-emerald-800 font-medium inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 stroke-[1.75]" />
                  <span>
                    {deliveryPricing.freeReason === 'RESTAURANT_OFFER'
                      ? isBn
                        ? `${targetRestaurant?.bengaliName || restaurantName}-এর ফ্রি ডেলিভারি অফার`
                        : `Free delivery with ${restaurantName}`
                      : deliveryPricing.freeReason === 'COUPON'
                        ? isBn
                          ? 'প্রোমো কোডে ফ্রি ডেলিভারি চালু হয়েছে'
                          : 'Free delivery unlocked with promo'
                        : isBn
                          ? 'ফ্রি ডেলিভারি চালু হয়েছে'
                          : 'Free delivery unlocked'}
                  </span>
                </span>
              )}
              <span className="font-medium text-ink-muted">{Math.round(freeShipPercent)}%</span>
            </div>
            <div className="w-full bg-surface-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-brand-600 h-1.5 rounded-full transition-all"
                style={{ width: `${freeShipPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 divide-y divide-ink/10">
          {cart.length === 0 ? (
            <div className="py-16 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-xl bg-surface-100 text-ink-muted flex items-center justify-center mb-3 border border-ink/10">
                <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
              </div>
              <h4 className={`font-semibold text-base text-ink ${isBn ? 'font-bengali' : 'font-sans'}`}>
                {t.emptyBagTitle}
              </h4>
              <p className="text-xs text-ink-muted mt-1 max-w-xs leading-relaxed">
                {t.emptyBagSub}
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigateTo('restaurants');
                }}
                className="mt-5 px-5 min-h-[40px] rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-medium text-xs transition-colors"
              >
                {t.exploreFood}
              </button>
            </div>
          ) : (
            <>
              {cart.map((item) => (
                <div key={item.id} className="pt-3 first:pt-0 flex items-start justify-between gap-3">
                  <FoodImage
                    src={item.menuItem.image}
                    alt={item.menuItem.name}
                    className="w-14 h-14 rounded-xl object-cover border border-ink/10 shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <h4
                      lang={isBn ? 'bn' : 'en'}
                      className={`font-medium text-sm text-ink leading-snug ${isBn ? 'font-bengali' : 'font-sans'
                        }`}
                    >
                      {isBn ? item.menuItem.bengaliName : item.menuItem.name}
                    </h4>

                    <div className="flex flex-wrap gap-1 mt-1">
                      {item.selectedSize && (
                        <span className="text-[11px] font-medium text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded">
                          {item.selectedSize}
                        </span>
                      )}
                      {item.selectedSauces && item.selectedSauces.length > 0 && (
                        <span className="text-[11px] text-ink-light bg-surface-100 px-1.5 py-0.5 rounded">
                          {item.selectedSauces.join(', ')}
                        </span>
                      )}
                      {item.selectedAddOns.map((addon) => (
                        <span
                          key={addon.id}
                          className="text-[11px] text-ink-light bg-surface-100 px-1.5 py-0.5 rounded tabular-nums"
                        >
                          +{addon.name} ({formatBDT(addon.price)})
                        </span>
                      ))}
                    </div>

                    {item.specialInstructions && (
                      <p className="text-[11px] text-ink-muted mt-1">
                        {isBn ? 'নোট:' : 'Note:'} {item.specialInstructions}
                      </p>
                    )}

                    {unavailableCartItemIds.has(item.id) && (
                      <p role="alert" className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2 py-1 mt-1.5">
                        {isBn ? 'এই পদটি বর্তমানে শেষ — অর্ডার করতে সরান' : 'Sold out — remove before checkout'}
                      </p>
                    )}

                    <div className="flex items-center gap-2 mt-2.5">
                      <div className="inline-flex items-center border border-ink/15 rounded-lg bg-surface-warm text-xs">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.menuItem.name}`}
                          className="w-11 h-11 flex items-center justify-center text-ink-light hover:text-ink"
                        >
                          <Minus className="w-3.5 h-3.5 stroke-[1.75]" />
                        </button>
                        <span className="font-medium text-ink px-2 tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.menuItem.name}`}
                          className="w-11 h-11 flex items-center justify-center text-ink-light hover:text-ink"
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[1.75]" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.menuItem.name}`}
                        className="w-11 h-11 rounded-lg flex items-center justify-center text-ink-muted hover:text-rose-700 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4 stroke-[1.5]" />
                      </button>
                    </div>
                  </div>

                  <span className="font-semibold text-sm text-ink tabular-nums shrink-0">
                    {formatBDT(item.itemTotal)}
                  </span>
                </div>
              ))}

              {/* Real Menu Suggestions from Same Kitchen */}
              {menuSuggestions.length > 0 && (
                <div className="pt-4 mt-4 border-t border-ink/10">
                  <span className="font-medium text-xs text-ink block mb-2.5">
                    {isBn ? `${targetRestaurant.bengaliName}-এর আরও পদ` : `More from ${targetRestaurant.name}`}
                  </span>
                  <div className="flex gap-2.5 overflow-x-auto pb-1 hide-scrollbar">
                    {menuSuggestions.map((dish) => (
                      <div
                        key={dish.id}
                        className="shrink-0 w-36 p-2.5 rounded-xl bg-surface-warm border border-ink/10 flex flex-col justify-between gap-2"
                      >
                        <div>
                          <FoodImage
                            src={dish.image}
                            alt={dish.name}
                            className="w-full h-16 object-cover rounded-lg mb-1.5"
                          />
                          <span className="text-xs font-medium text-ink line-clamp-1 block">
                            {isBn ? dish.bengaliName : dish.name}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-ink/10">
                          <span className="text-xs font-semibold text-ink tabular-nums">
                            {formatBDT(dish.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => addToCart(dish, targetRestaurant, 1)}
                            className="px-2.5 min-h-[30px] rounded-md bg-brand-600 hover:bg-brand-700 text-white font-medium text-[11px]"
                          >
                            + {t.addToBag}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Summary & Checkout */}
        {cart.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-ink/10 bg-surface-warm space-y-3.5 shrink-0">
            <div>
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  <span>
                    {isBn ? 'কোড' : 'Code'} <strong className="font-mono">{appliedCoupon.code}</strong>{' '}
                    ({appliedCoupon.badge})
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-emerald-800 hover:text-rose-700 font-medium px-3 min-h-[44px]"
                  >
                    {isBn ? 'সরান' : 'Remove'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-3.5 stroke-[1.5]" />
                    <input
                      type="text"
                      aria-label={t.enterPromoCode}
                      placeholder={t.enterPromoCode}
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="w-full pl-9 pr-3 h-11 rounded-xl bg-surface-50 border border-ink/15 text-xs uppercase font-medium text-ink placeholder:text-ink-muted placeholder:normal-case focus:outline-none focus:border-brand-600"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 h-11 rounded-xl bg-charcoal-900 hover:bg-charcoal-800 text-white text-xs font-medium transition-colors"
                  >
                    {t.applyCoupon}
                  </button>
                </form>
              )}

              {couponError && (
                <p role="alert" className="text-xs text-rose-700 mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 stroke-[1.75]" />
                  <span>{couponError}</span>
                </p>
              )}
            </div>

            <div className="space-y-1.5 text-xs text-ink-light tabular-nums">
              <div className="flex justify-between">
                <span>{t.subtotal}</span>
                <span className="font-medium text-ink">{formatBDT(subtotal)}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-800 font-medium">
                  <span>{t.discount}</span>
                  <span>-{formatBDT(discount)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>
                  {t.deliveryFee} ({isBn ? selectedLocation.bengaliName : selectedLocation.name})
                </span>
                <span className="font-medium text-ink">
                  {deliveryFee === 0 ? (
                    <span className="text-emerald-800">{t.freeDelivery}</span>
                  ) : (
                    formatBDT(deliveryFee)
                  )}
                </span>
              </div>

              <div className="flex justify-between text-ink-muted">
                <span>{t.vatTax}</span>
                <span>{formatBDT(vat)}</span>
              </div>

              <div className="pt-2 border-t border-ink/10 flex justify-between items-baseline text-ink">
                <span className="font-semibold text-sm">{t.total}</span>
                <span className="font-semibold text-lg text-ink tabular-nums">
                  {formatBDT(total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={hasUnavailableItems}
              onClick={handleCheckout}
              className="w-full min-h-[46px] px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-medium text-sm flex items-center justify-between transition-colors disabled:opacity-50"
            >
              <span>{t.proceedToCheckout}</span>
              <span className="inline-flex items-center gap-2">
                <span className="tabular-nums font-semibold bg-white/15 px-2.5 py-0.5 rounded-md text-xs">
                  {formatBDT(total)}
                </span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" />
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
