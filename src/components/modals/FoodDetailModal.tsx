import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Minus, Check, Flame, MessageSquare, AlertCircle } from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { AddOnOption } from '../../data/khabarData';
import { FoodImage } from '../common/FoodImage';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { getRestockDisplayState, useNowTick } from '../../utils/restockTiming';

export const FoodDetailModal: React.FC = () => {
  const { inspectingFood, closeFoodModal, addToCart, formatBDT, language, t, restaurants } = useKhabar();

  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string>('Regular');
  const [sizeExtraPrice, setSizeExtraPrice] = useState(0);
  const [selectedSauces, setSelectedSauces] = useState<string[]>([]);
  const [selectedAddOns, setSelectedAddOns] = useState<AddOnOption[]>([]);
  const [instructions, setInstructions] = useState('');
  const [isPressingAdd, setIsPressingAdd] = useState(false);
  const [priceHighlightKey, setPriceHighlightKey] = useState(0);
  const prevSinglePriceRef = useRef<number | null>(null);

  const dialogRef = useDialogA11y(!!inspectingFood, closeFoodModal);
  const isBn = language === 'bn';

  const liveRestaurantForTick = inspectingFood
    ? restaurants.find((r) => r.id === inspectingFood.restaurant.id) || inspectingFood.restaurant
    : null;
  const liveDishForTick = inspectingFood && liveRestaurantForTick
    ? liveRestaurantForTick.menuItems.find((m) => m.id === inspectingFood.item.id) || inspectingFood.item
    : null;
  const hasActiveRestockCountdown = Boolean(
    liveDishForTick && liveDishForTick.isAvailable === false && liveDishForTick.restockAt
  );
  const nowMs = useNowTick(hasActiveRestockCountdown);

  useEffect(() => {
    if (inspectingFood) {
      setQuantity(1);
      const defaultSize = inspectingFood.item.sizes?.[0];
      setSelectedSize(defaultSize ? defaultSize.name : 'Regular');
      setSizeExtraPrice(defaultSize ? defaultSize.extraPrice : 0);
      setSelectedSauces(inspectingFood.item.sauces?.slice(0, 1) || []);
      setSelectedAddOns([]);
      setInstructions('');
      setIsPressingAdd(false);
      setPriceHighlightKey(0);
      const basePrice = inspectingFood.item.price + (defaultSize ? defaultSize.extraPrice : 0);
      prevSinglePriceRef.current = basePrice;
    }
  }, [inspectingFood]);

  const addOnTotal = selectedAddOns.reduce((sum, a) => sum + a.price, 0);
  const singlePrice = inspectingFood
    ? inspectingFood.item.price + sizeExtraPrice + addOnTotal
    : 0;
  const totalPrice = singlePrice * quantity;

  useEffect(() => {
    if (!inspectingFood) {
      prevSinglePriceRef.current = null;
      return;
    }
    if (prevSinglePriceRef.current !== null && prevSinglePriceRef.current !== singlePrice) {
      setPriceHighlightKey((k) => k + 1);
    }
    prevSinglePriceRef.current = singlePrice;
  }, [inspectingFood, singlePrice]);

  if (!inspectingFood) return null;

  const { item, restaurant } = inspectingFood;
  const liveRestaurant = restaurants.find((r) => r.id === restaurant.id) || restaurant;
  const liveDish = liveRestaurant.menuItems.find((m) => m.id === item.id) || item;
  const isSoldOut = liveDish.isAvailable === false;
  const restockState = getRestockDisplayState(liveDish, nowMs, language);

  const toggleSauce = (sauce: string) => {
    setSelectedSauces((prev) =>
      prev.includes(sauce) ? prev.filter((s) => s !== sauce) : [...prev, sauce]
    );
  };

  const toggleAddOn = (addon: AddOnOption) => {
    setSelectedAddOns((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const handleAdd = () => {
    if (isSoldOut) return;
    addToCart(
      liveDish,
      restaurant,
      quantity,
      item.sizes?.length ? selectedSize : undefined,
      selectedSauces,
      selectedAddOns,
      instructions
    );
  };

  const effectiveAddOns =
    item.addOns && item.addOns.length > 0
      ? item.addOns
      : [
        { id: 'cheese', name: 'Extra Melted Cheese', price: 30 },
        { id: 'extra-meat', name: 'Extra Patty / Meat Portion', price: 80 },
        { id: 'fries', name: 'Crispy French Fries Side', price: 60 },
      ];

  const selectionParts: string[] = [];
  if (item.sizes && item.sizes.length > 0) selectionParts.push(selectedSize);
  if (selectedSauces.length > 0) selectionParts.push(`${selectedSauces.length} ${isBn ? 'সস' : 'sauce'}`);
  if (selectedAddOns.length > 0) selectionParts.push(`+${selectedAddOns.length} ${isBn ? 'টপিং' : 'add-on'}`);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-charcoal-900/55 backdrop-blur-xs animate-khabar-backdrop-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeFoodModal();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="food-modal-title"
        tabIndex={-1}
        className="relative w-full max-w-lg bg-surface-50 rounded-t-2xl sm:rounded-2xl shadow-modal overflow-hidden flex flex-col max-h-[92vh] border border-ink/10 animate-khabar-sheet-up sm:animate-khabar-dialog-in"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={closeFoodModal}
          aria-label={isBn ? 'বন্ধ করুন' : 'Close dish options'}
          className="absolute top-3 right-3 z-20 w-11 h-11 rounded-xl bg-surface-50/95 hover:bg-white text-ink border border-ink/15 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5 stroke-[1.75]" />
        </button>

        {/* Scrollable Content with Sticky Selection Bar */}
        <div className="flex-1 overflow-y-auto">
          {/* Dish Photo */}
          <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-surface-100">
            <FoodImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/55 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
              <span className="text-xs font-medium bg-charcoal-900/85 px-2.5 py-1 rounded-lg">
                {isBn ? restaurant.bengaliName : restaurant.name}
              </span>
              {item.rating && (
                <span className="text-xs font-medium bg-surface-50 text-ink px-2 py-0.5 rounded-md tabular-nums">
                  {item.rating}
                </span>
              )}
            </div>
          </div>

          {/* Sticky Selection Summary Strip (stays visible when scrolling options) */}
          <div className="sticky top-0 z-10 bg-surface-50/95 backdrop-blur-sm border-b border-ink/10 px-5 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3
                id="food-modal-title"
                lang={isBn ? 'bn' : 'en'}
                className={`font-semibold text-base sm:text-lg text-ink truncate ${isBn ? 'font-bengali' : 'font-sans'
                  }`}
              >
                {isBn ? item.bengaliName : item.name}
              </h3>
              <p
                lang={isBn ? 'en' : 'bn'}
                className={`text-xs text-ink-muted truncate ${selectionParts.length > 0 ? '' : isBn ? 'font-sans' : 'font-bengali'
                  }`}
              >
                {selectionParts.length > 0
                  ? selectionParts.join(' · ')
                  : isBn
                    ? item.name
                    : item.bengaliName}
              </p>
            </div>
            <div className="text-right shrink-0 tabular-nums">
              <span
                key={priceHighlightKey}
                className={`font-semibold text-base sm:text-lg text-ink block px-1.5 py-0.5 rounded-md ${priceHighlightKey > 0 ? 'animate-khabar-price-highlight' : ''
                  }`}
              >
                {formatBDT(singlePrice)}
              </span>
              {item.originalPrice != null && item.originalPrice > item.price && sizeExtraPrice === 0 && addOnTotal === 0 && (
                <span className="text-xs text-ink-muted line-through block">
                  {formatBDT(item.originalPrice)}
                </span>
              )}
            </div>
          </div>

          <div className="p-5 space-y-5">
            <div>
              <p
                lang={isBn ? 'en' : 'bn'}
                className={`text-xs text-brand-700 font-medium mb-1 ${isBn ? 'font-sans' : 'font-bengali'
                  }`}
              >
                {isBn ? item.name : item.bengaliName}
              </p>
              <p className="text-xs sm:text-sm text-ink-light leading-relaxed">
                {item.description}
              </p>
              {item.isSpicy && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md mt-2.5">
                  <Flame className="w-3.5 h-3.5 text-amber-700 stroke-[1.75]" />
                  <span>{isBn ? 'ঝাল স্বাদ' : 'Spicy'}</span>
                </span>
              )}

              {isSoldOut && (
                <div
                  data-testid="food-modal-restock-banner"
                  className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-800 text-xs font-medium"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 stroke-[2] mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="block font-semibold">
                      {isBn
                        ? 'এই পদটি বর্তমানে স্টক শেষ।'
                        : 'This item is currently sold out and cannot be ordered right now.'}
                    </span>
                    <span className="block text-rose-700" data-testid="food-modal-restock-status">
                      {restockState.label}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 1. Size Selection */}
            {item.sizes && item.sizes.length > 0 && (
              <div className="border-t border-ink/10 pt-4">
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="font-medium text-sm text-ink">
                    {isBn ? 'পরিমাণ / সাইজ' : 'Portion size'}
                  </h4>
                  <span className="text-xs text-brand-700 font-medium">
                    {isBn ? 'আবশ্যক' : 'Required'}
                  </span>
                </div>
                <div className="space-y-2" role="radiogroup" aria-label={isBn ? 'পরিমাণ / সাইজ' : 'Portion size'}>
                  {item.sizes.map((s) => {
                    const checked = selectedSize === s.name;
                    const fullSizePrice = item.price + s.extraPrice;
                    const parenMatch = s.name.match(/^(.+?)\s*\((.+)\)\s*$/);
                    const sizeTitle = parenMatch ? parenMatch[1].trim() : s.name;
                    const sizeDetails = parenMatch ? parenMatch[2].trim() : null;
                    return (
                      <button
                        type="button"
                        key={s.id}
                        role="radio"
                        aria-checked={checked}
                        onClick={() => {
                          setSelectedSize(s.name);
                          setSizeExtraPrice(s.extraPrice);
                        }}
                        className={`w-full flex items-center justify-between gap-3 p-3 min-h-[48px] rounded-xl border text-left transition-colors ${checked
                          ? 'border-brand-600 bg-brand-50/60 text-ink'
                          : 'border-ink/15 bg-surface-50 hover:border-ink/30 text-ink'
                          }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className={`w-4 h-4 mt-0.5 rounded-full border flex items-center justify-center shrink-0 ${checked ? 'border-brand-600 bg-brand-600' : 'border-ink/30'
                              }`}
                          >
                            {checked && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </span>
                          <div className="min-w-0">
                            <span className="text-xs sm:text-sm font-semibold text-ink block">{sizeTitle}</span>
                            {sizeDetails && (
                              <span className="text-xs text-ink-muted block mt-0.5">{sizeDetails}</span>
                            )}
                          </div>
                        </div>
                        <div className="text-right tabular-nums shrink-0">
                          <span className="text-sm font-semibold text-ink block">
                            {formatBDT(fullSizePrice)}
                          </span>
                          {s.extraPrice > 0 && (
                            <span className="text-[11px] text-ink-muted block">
                              +{formatBDT(s.extraPrice)}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. Sauces */}
            {item.sauces && item.sauces.length > 0 && (
              <div className="border-t border-ink/10 pt-4">
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="font-medium text-sm text-ink">
                    {isBn ? 'সস পছন্দ করুন' : 'Sauces'}
                  </h4>
                  <span className="text-xs text-ink-muted">{isBn ? 'ঐচ্ছিক' : 'Optional'}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {item.sauces.map((sauce) => {
                    const isChecked = selectedSauces.includes(sauce);
                    return (
                      <button
                        type="button"
                        key={sauce}
                        aria-pressed={isChecked}
                        onClick={() => toggleSauce(sauce)}
                        className={`px-3 py-2.5 min-h-[42px] rounded-xl border text-left text-xs font-medium flex items-center justify-between gap-2 transition-colors ${isChecked
                          ? 'border-brand-600 bg-brand-50/60 text-ink'
                          : 'border-ink/15 bg-surface-50 text-ink-light hover:border-ink/30'
                          }`}
                      >
                        <span className="truncate">{sauce}</span>
                        {isChecked && <Check className="w-4 h-4 text-brand-700 shrink-0 stroke-[2]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. Add-ons */}
            <div className="border-t border-ink/10 pt-4">
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="font-medium text-sm text-ink">
                  {isBn ? 'অতিরিক্ত টপিং' : 'Add-ons'}
                </h4>
                <span className="text-xs text-ink-muted">{isBn ? 'ঐচ্ছিক' : 'Optional'}</span>
              </div>

              <div className="space-y-2">
                {effectiveAddOns.map((addon) => {
                  const isSelected = selectedAddOns.some((a) => a.id === addon.id);
                  return (
                    <button
                      type="button"
                      key={addon.id}
                      role="checkbox"
                      aria-checked={isSelected}
                      onClick={() => toggleAddOn(addon)}
                      className={`w-full flex items-center justify-between p-3 min-h-[44px] rounded-xl border text-left transition-colors ${isSelected
                        ? 'border-brand-600 bg-brand-50/60 text-ink'
                        : 'border-ink/15 bg-surface-50 hover:border-ink/30 text-ink'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${isSelected ? 'border-brand-600 bg-brand-600 text-white' : 'border-ink/30 bg-white'
                            }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[2.25]" />}
                        </span>
                        <span className="text-xs sm:text-sm font-medium">{addon.name}</span>
                      </div>
                      <span className="text-xs font-medium text-ink-light tabular-nums">
                        +{formatBDT(addon.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Kitchen Note */}
            <div className="border-t border-ink/10 pt-4">
              <label
                htmlFor="food-instructions"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink mb-2"
              >
                <MessageSquare className="w-3.5 h-3.5 text-ink-muted stroke-[1.5]" />
                <span>{isBn ? 'রান্নাঘরের জন্য বিশেষ নির্দেশনা' : 'Kitchen instructions'}</span>
              </label>
              <textarea
                id="food-instructions"
                rows={2}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder={isBn ? 'যেমন: ঝাল কম দেবেন, সস আলাদা প্যাকেটে দিন' : 'e.g. Less spicy, sauce on the side'}
                className="w-full p-3 rounded-xl border border-ink/15 bg-surface-warm focus:bg-surface-50 text-xs sm:text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-brand-600 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Sticky Footer CTA */}
        <div className="p-4 border-t border-ink/10 bg-surface-50 shrink-0 flex items-center gap-3">
          <div className="inline-flex items-center gap-1 bg-surface-100 p-1 rounded-xl border border-ink/10 shrink-0">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={isSoldOut || quantity <= 1}
              aria-label={isBn ? 'পরিমাণ কমান' : 'Decrease quantity'}
              className="w-11 h-11 rounded-lg bg-surface-50 text-ink disabled:opacity-40 flex items-center justify-center active:scale-95 transition-transform duration-100"
            >
              <Minus className="w-4 h-4 stroke-[1.75]" />
            </button>
            <span className="w-7 text-center font-medium text-sm text-ink tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(50, q + 1))}
              disabled={isSoldOut || quantity >= 50}
              aria-label={isBn ? 'পরিমাণ বাড়ান' : 'Increase quantity'}
              className="w-11 h-11 rounded-lg bg-surface-50 text-ink disabled:opacity-40 flex items-center justify-center active:scale-95 transition-transform duration-100"
            >
              <Plus className="w-4 h-4 stroke-[1.75]" />
            </button>
          </div>

          <button
            type="button"
            disabled={isSoldOut}
            onClick={handleAdd}
            onPointerDown={() => !isSoldOut && setIsPressingAdd(true)}
            onPointerUp={() => setIsPressingAdd(false)}
            onPointerCancel={() => setIsPressingAdd(false)}
            onPointerLeave={() => setIsPressingAdd(false)}
            className={`flex-1 min-h-[46px] px-4 rounded-xl font-medium text-sm flex items-center justify-between transition-colors ${isSoldOut
              ? 'bg-ink/30 cursor-not-allowed text-white/70'
              : 'bg-brand-600 hover:bg-brand-700 text-white'
              }`}
          >
            <span>{isSoldOut ? (isBn ? 'পদটি শেষ' : 'Sold Out') : t.addToCartBtn}</span>
            <span
              className={`tabular-nums font-semibold bg-white/15 px-2.5 py-0.5 rounded-md text-xs sm:text-sm transition-transform duration-100 ${isPressingAdd ? 'scale-x-105 scale-y-95' : ''
                }`}
            >
              {formatBDT(totalPrice)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
