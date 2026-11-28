import React, { useState, useEffect } from 'react';
import { Bike, ReceiptText, Search, Store, X } from 'lucide-react';
import { OrderRecord, useKhabar } from '../../context/KhabarContext';
import { MenuItem, PromoCoupon, Restaurant, RiderProfile } from '../../data/khabarData';
import { useDialogA11y } from '../../hooks/useDialogA11y';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: OrderRecord[];
  restaurants: Restaurant[];
  riders: RiderProfile[];
  onSelectOrder: (order: OrderRecord) => void;
  onSelectRestaurant: (rest: Restaurant) => void;
  onSelectRider: (rider: RiderProfile) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  orders,
  restaurants,
  riders,
  onSelectOrder,
  onSelectRestaurant,
  onSelectRider,
}) => {
  const { language } = useKhabar();
  const isBn = language === 'bn';
  const [query, setQuery] = useState('');
  const dialogRef = useDialogA11y<HTMLDivElement>(isOpen, onClose);

  useEffect(() => {
    if (isOpen) setQuery('');
  }, [isOpen]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const matchedOrders = orders
    .filter((o) => !q || o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q) || o.restaurantName.toLowerCase().includes(q))
    .slice(0, 4);
  const matchedRestaurants = restaurants
    .filter((r) => !q || r.name.toLowerCase().includes(q) || r.bengaliName.includes(query.trim()) || r.address.toLowerCase().includes(q))
    .slice(0, 4);
  const matchedRiders = riders
    .filter((r) => !q || r.name.toLowerCase().includes(q) || r.zone.toLowerCase().includes(q))
    .slice(0, 4);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-4 pt-12 sm:pt-16 bg-ink/45" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={isBn ? 'অ্যাডমিন দ্রুত অনুসন্ধান' : 'Global admin search'}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl bg-surface-50 border border-border shadow-floating overflow-hidden focus:outline-none"
      >
        <div className="p-3 border-b border-border flex items-center gap-2">
          <Search className="w-4 h-4 text-ink-subtle ml-1 shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={isBn ? 'অর্ডার, রেস্তোরাঁ বা রাইডার খুঁজুন' : 'Search order ID, restaurant, or rider'}
            placeholder={isBn ? 'অর্ডার আইডি, রেস্তোরাঁ বা রাইডার লিখুন...' : 'Search order ID, restaurant, or rider...'}
            className="flex-1 min-h-[44px] px-2 bg-transparent text-sm text-ink focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={isBn ? 'বন্ধ করুন' : 'Close search'}
            className="w-11 h-11 rounded-xl border border-border flex items-center justify-center text-ink-muted hover:text-ink shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {matchedOrders.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-ink-muted px-2 mb-1.5">
                {isBn ? 'অর্ডারসমূহ' : 'Orders'}
              </p>
              <div className="space-y-1">
                {matchedOrders.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => {
                      onSelectOrder(o);
                      onClose();
                    }}
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl hover:bg-surface-warm flex items-center justify-between gap-2 text-left"
                  >
                    <span className="inline-flex items-center gap-2 text-sm text-ink min-w-0">
                      <ReceiptText className="w-4 h-4 text-brand-700 shrink-0" />
                      <span className="font-mono font-semibold">#{o.id}</span>
                      <span className="truncate text-ink-muted">{o.restaurantName} · {o.customerName}</span>
                    </span>
                    <span className="text-xs font-semibold text-ink-muted shrink-0">{o.status}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedRestaurants.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-ink-muted px-2 mb-1.5">
                {isBn ? 'রেস্তোরাঁসমূহ' : 'Restaurants'}
              </p>
              <div className="space-y-1">
                {matchedRestaurants.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      onSelectRestaurant(r);
                      onClose();
                    }}
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl hover:bg-surface-warm flex items-center justify-between gap-2 text-left"
                  >
                    <span className="inline-flex items-center gap-2 text-sm text-ink min-w-0">
                      <Store className="w-4 h-4 text-brand-700 shrink-0" />
                      <span className="font-semibold truncate">{isBn ? r.bengaliName : r.name}</span>
                      <span className="truncate text-ink-muted">{r.address}</span>
                    </span>
                    <span className="text-xs text-ink-muted shrink-0">
                      {r.isOpen ? (isBn ? 'খোলা' : 'Open') : isBn ? 'বন্ধ' : 'Closed'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedRiders.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-ink-muted px-2 mb-1.5">
                {isBn ? 'রাইডার' : 'Riders'}
              </p>
              <div className="space-y-1">
                {matchedRiders.map((rider) => (
                  <button
                    key={rider.id}
                    type="button"
                    onClick={() => {
                      onSelectRider(rider);
                      onClose();
                    }}
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl hover:bg-surface-warm flex items-center justify-between gap-2 text-left"
                  >
                    <span className="inline-flex items-center gap-2 text-sm text-ink min-w-0">
                      <Bike className="w-4 h-4 text-brand-700 shrink-0" />
                      <span className="font-semibold truncate">{rider.name}</span>
                      <span className="truncate text-ink-muted">{rider.zone}</span>
                    </span>
                    <span className="text-xs text-ink-muted shrink-0">{rider.status}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedOrders.length === 0 && matchedRestaurants.length === 0 && matchedRiders.length === 0 && (
            <p className="text-sm text-ink-muted text-center py-6">
              {isBn ? 'কোনো মিল পাওয়া যায়নি।' : 'No matching operational records.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

interface AddRestaurantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (restaurant: Omit<Restaurant, 'id'>) => void;
}

export const AddRestaurantModal: React.FC<AddRestaurantModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const { language } = useKhabar();
  const isBn = language === 'bn';
  const [name, setName] = useState('');
  const [bengaliName, setBengaliName] = useState('');
  const [cuisine, setCuisine] = useState('Bangladeshi, Biryani');
  const [address, setAddress] = useState('Dhanmondi 27, Dhaka');
  const [deliveryFee, setDeliveryFee] = useState(50);
  const [minimumOrder, setMinimumOrder] = useState(200);
  const [error, setError] = useState<string | null>(null);

  const dialogRef = useDialogA11y<HTMLDivElement>(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || address.trim().length < 4) {
      setError(isBn ? 'রেস্তোরাঁর নাম এবং সম্পূর্ণ ঠিকানা লিখুন।' : 'Enter restaurant name and street address.');
      return;
    }
    setError(null);
    const cuisineList = cuisine.split(',').map((s) => s.trim()).filter(Boolean);
    onSubmit({
      name: name.trim(),
      bengaliName: bengaliName.trim() || name.trim(),
      logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&auto=format&fit=crop&q=80',
      coverImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&auto=format&fit=crop&q=80',
      cuisine: cuisineList.length > 0 ? cuisineList : ['Bangladeshi'],
      rating: 4.5,
      reviewsCount: 1,
      deliveryTime: '30–40 min',
      deliveryFee: Number(deliveryFee) || 0,
      minimumOrder: Number(minimumOrder) || 150,
      distance: '2.0 km',
      freeDelivery: Number(deliveryFee) === 0,
      isOpen: true,
      isFeatured: false,
      address: address.trim(),
      openingHours: '11:00 AM – 11:30 PM',
      aboutText: `${name.trim()} in ${address.trim()}`,
      menuCategories: ['Main Course', 'Popular'],
      menuItems: [],
      reviews: [],
    });
    setName('');
    setBengaliName('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/45" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-rest-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-surface-50 border border-border shadow-floating overflow-hidden focus:outline-none max-h-[92vh] flex flex-col"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between shrink-0">
          <h2 id="add-rest-title" className="text-base font-bold text-ink">
            {isBn ? 'নতুন পার্টনার রেস্তোরাঁ যোগ করুন' : 'Add partner restaurant'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
            className="w-11 h-11 rounded-xl border border-border flex items-center justify-center text-ink-muted hover:text-ink"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 overflow-y-auto" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="rest-name" className="block text-xs font-semibold text-ink mb-1">
                {isBn ? 'ইংরেজি নাম' : 'English name'}
              </label>
              <input id="rest-name" value={name} onChange={(e) => { setName(e.target.value); if (error) setError(null); }} className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface-warm text-sm" placeholder="e.g. Dhaka Grill" />
            </div>
            <div>
              <label htmlFor="rest-bn" className="block text-xs font-semibold text-ink mb-1">
                {isBn ? 'বাংলা নাম' : 'Bengali name'}
              </label>
              <input id="rest-bn" value={bengaliName} onChange={(e) => setBengaliName(e.target.value)} className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface-warm text-sm" placeholder="যেমন: ঢাকা গ্রিল" />
            </div>
          </div>
          <div>
            <label htmlFor="rest-cuisine" className="block text-xs font-semibold text-ink mb-1">
              {isBn ? 'খাবারের ধরন' : 'Cuisines (comma separated)'}
            </label>
            <input id="rest-cuisine" value={cuisine} onChange={(e) => setCuisine(e.target.value)} className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface-warm text-sm" />
          </div>
          <div>
            <label htmlFor="rest-addr" className="block text-xs font-semibold text-ink mb-1">
              {isBn ? 'ঠিকানা' : 'Address'}
            </label>
            <input id="rest-addr" value={address} onChange={(e) => { setAddress(e.target.value); if (error) setError(null); }} className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface-warm text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="rest-fee" className="block text-xs font-semibold text-ink mb-1">
                {isBn ? 'ডেলিভারি ফি (৳)' : 'Delivery fee (৳)'}
              </label>
              <input id="rest-fee" type="number" min={0} value={deliveryFee} onChange={(e) => setDeliveryFee(Number(e.target.value))} className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface-warm text-sm tabular-nums" />
            </div>
            <div>
              <label htmlFor="rest-min" className="block text-xs font-semibold text-ink mb-1">
                {isBn ? 'ন্যূনতম অর্ডার (৳)' : 'Minimum order (৳)'}
              </label>
              <input id="rest-min" type="number" min={0} value={minimumOrder} onChange={(e) => setMinimumOrder(Number(e.target.value))} className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface-warm text-sm tabular-nums" />
            </div>
          </div>
          {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="min-h-[44px] px-4 rounded-xl border border-border text-xs font-semibold">
              {isBn ? 'বাতিল' : 'Cancel'}
            </button>
            <button type="submit" className="min-h-[44px] px-4 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700">
              {isBn ? 'রেস্তোরাঁ তৈরি করুন' : 'Create kitchen'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface AddFoodModalProps {
  isOpen: boolean;
  onClose: () => void;
  restaurantId: string;
  restaurantName: string;
  onSubmit: (item: Omit<MenuItem, 'id'>) => void;
  initialItem?: MenuItem;
}

export const AddFoodModal: React.FC<AddFoodModalProps> = ({
  isOpen,
  onClose,
  restaurantId,
  restaurantName,
  onSubmit,
  initialItem,
}) => {
  const { language } = useKhabar();
  const isBn = language === 'bn';
  const [name, setName] = useState(initialItem?.name || '');
  const [bengaliName, setBengaliName] = useState(initialItem?.bengaliName || '');
  const [description, setDescription] = useState(initialItem?.description || '');
  const [price, setPrice] = useState<number>(initialItem?.price || 280);
  const [category, setCategory] = useState(initialItem?.category || 'Biryani');
  const [isSpicy, setIsSpicy] = useState(Boolean(initialItem?.isSpicy));
  const [error, setError] = useState<string | null>(null);

  const dialogRef = useDialogA11y<HTMLDivElement>(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setName(initialItem?.name || '');
      setBengaliName(initialItem?.bengaliName || '');
      setDescription(initialItem?.description || '');
      setPrice(initialItem?.price || 280);
      setCategory(initialItem?.category || 'Biryani');
      setIsSpicy(Boolean(initialItem?.isSpicy));
      setError(null);
    }
  }, [isOpen, initialItem]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !Number.isFinite(Number(price)) || Number(price) <= 0) {
      setError(isBn ? 'খাবারের নাম এবং ০-এর বেশি সঠিক মূল্য লিখুন।' : 'Enter dish name and valid price in BDT.');
      return;
    }
    onSubmit({
      name: name.trim(),
      bengaliName: bengaliName.trim() || name.trim(),
      description: description.trim() || `Prepared fresh at ${restaurantName}.`,
      price: Number(price),
      category: category.trim() || 'Main',
      image: initialItem?.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=80',
      restaurantId,
      restaurantName,
      isAvailable: initialItem?.isAvailable ?? true,
      isSpicy,
      isPopular: initialItem?.isPopular ?? false,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/45" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-food-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-surface-50 border border-border shadow-floating overflow-hidden focus:outline-none max-h-[92vh] flex flex-col"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between shrink-0">
          <div>
            <h2 id="add-food-title" className="text-base font-bold text-ink">
              {initialItem ? (isBn ? 'পদ সম্পাদনা' : 'Edit dish') : isBn ? 'নতুন পদ যোগ করুন' : 'Add dish'}
            </h2>
            <p className="text-xs text-ink-muted">{restaurantName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
            className="w-11 h-11 rounded-xl border border-border flex items-center justify-center text-ink-muted hover:text-ink"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 overflow-y-auto" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="dish-name" className="block text-xs font-semibold text-ink mb-1">
                {isBn ? 'খাবারের নাম' : 'Dish name'}
              </label>
              <input id="dish-name" value={name} onChange={(e) => { setName(e.target.value); if (error) setError(null); }} className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface-warm text-sm" />
            </div>
            <div>
              <label htmlFor="dish-bn" className="block text-xs font-semibold text-ink mb-1">
                {isBn ? 'বাংলা নাম' : 'Bengali name'}
              </label>
              <input id="dish-bn" value={bengaliName} onChange={(e) => setBengaliName(e.target.value)} className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface-warm text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="dish-price" className="block text-xs font-semibold text-ink mb-1">
                {isBn ? 'মূল্য (৳)' : 'Price (৳)'}
              </label>
              <input id="dish-price" type="number" min={1} value={price} onChange={(e) => { setPrice(Number(e.target.value)); if (error) setError(null); }} className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface-warm text-sm tabular-nums" />
            </div>
            <div>
              <label htmlFor="dish-cat" className="block text-xs font-semibold text-ink mb-1">
                {isBn ? 'মেনু ক্যাটাগরি' : 'Menu section'}
              </label>
              <input id="dish-cat" value={category} onChange={(e) => setCategory(e.target.value)} className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface-warm text-sm" />
            </div>
          </div>
          <div>
            <label htmlFor="dish-desc" className="block text-xs font-semibold text-ink mb-1">
              {isBn ? 'বিবরণ' : 'Description'}
            </label>
            <textarea id="dish-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-3 rounded-xl border border-border bg-surface-warm text-sm" />
          </div>
          <label className="inline-flex items-center gap-2 min-h-[36px] text-xs font-semibold text-ink cursor-pointer">
            <input type="checkbox" checked={isSpicy} onChange={(e) => setIsSpicy(e.target.checked)} className="rounded border-border text-brand-600" />
            <span>{isBn ? 'ঝাল পদ হিসেবে চিহ্নিত করুন' : 'Mark as spicy'}</span>
          </label>
          {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="min-h-[44px] px-4 rounded-xl border border-border text-xs font-semibold">
              {isBn ? 'বাতিল' : 'Cancel'}
            </button>
            <button type="submit" className="min-h-[44px] px-4 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700">
              {initialItem ? (isBn ? 'সংরক্ষণ করুন' : 'Save dish') : isBn ? 'মেনুতে যোগ করুন' : 'Add to menu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface CreateOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (coupon: PromoCoupon) => void;
}

export const CreateOfferModal: React.FC<CreateOfferModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const { language } = useKhabar();
  const isBn = language === 'bn';
  const [code, setCode] = useState('DHAKA50');
  const [discountType, setDiscountType] = useState<'PERCENT' | 'FLAT' | 'FREE_DELIVERY'>('FLAT');
  const [discountValue, setDiscountValue] = useState(50);
  const [minOrder, setMinOrder] = useState(300);
  const [description, setDescription] = useState('Get ৳50 off across Dhaka kitchens');
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useDialogA11y<HTMLDivElement>(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleanCode.length < 3) {
      setError(
        isBn
          ? 'কুপন কোড অন্তত ৩টি ইংরেজি অক্ষর বা সংখ্যা হতে হবে।'
          : 'Enter a promo code with at least 3 alphanumeric characters.'
      );
      return;
    }
    if (discountType !== 'FREE_DELIVERY' && Number(discountValue) <= 0) {
      setError(isBn ? 'সঠিক ছাড়ের পরিমাণ লিখুন।' : 'Enter a valid discount amount greater than zero.');
      return;
    }
    setError(null);
    onSubmit({
      code: cleanCode,
      discountType,
      discountValue: discountType === 'FREE_DELIVERY' ? 0 : Number(discountValue) || 0,
      minOrder: Number(minOrder) || 0,
      badge:
        discountType === 'FREE_DELIVERY'
          ? 'FREE DELIVERY'
          : discountType === 'PERCENT'
            ? `${discountValue}% OFF`
            : `৳${discountValue} OFF`,
      description: description.trim() || `${cleanCode} promo offer`,
      validUntil: '31 Dec 2026',
      status: 'AVAILABLE',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/45" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-offer-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-surface-50 border border-border shadow-floating overflow-hidden focus:outline-none max-h-[92vh] flex flex-col"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between shrink-0">
          <h2 id="create-offer-title" className="text-base font-bold text-ink">
            {isBn ? 'নতুন প্রোমো কুপন তৈরি' : 'Create promo coupon'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
            className="w-11 h-11 rounded-xl border border-border flex items-center justify-center text-ink-muted hover:text-ink"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 overflow-y-auto" noValidate>
          <div>
            <label htmlFor="offer-code" className="block text-xs font-semibold text-ink mb-1">
              {isBn ? 'কুপন কোড' : 'Coupon code'}
            </label>
            <input
              id="offer-code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (error) setError(null);
              }}
              aria-invalid={Boolean(error)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface-warm font-mono text-sm uppercase"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="offer-type" className="block text-xs font-semibold text-ink mb-1">
                {isBn ? 'ধরন' : 'Type'}
              </label>
              <select
                id="offer-type"
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as 'PERCENT' | 'FLAT' | 'FREE_DELIVERY')}
                className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface-warm text-sm"
              >
                <option value="FLAT">{isBn ? 'নির্দিষ্ট (৳)' : 'Flat (৳)'}</option>
                <option value="PERCENT">{isBn ? 'শতাংশ (%)' : 'Percent (%)'}</option>
                <option value="FREE_DELIVERY">{isBn ? 'ফ্রি ডেলিভারি' : 'Free Delivery'}</option>
              </select>
            </div>
            <div>
              <label htmlFor="offer-val" className="block text-xs font-semibold text-ink mb-1">
                {isBn ? 'পরিমাণ' : 'Value'}
              </label>
              <input
                id="offer-val"
                type="number"
                min={0}
                disabled={discountType === 'FREE_DELIVERY'}
                value={discountValue}
                onChange={(e) => {
                  setDiscountValue(Number(e.target.value));
                  if (error) setError(null);
                }}
                className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface-warm text-sm tabular-nums disabled:opacity-50"
              />
            </div>
          </div>
          <div>
            <label htmlFor="offer-min" className="block text-xs font-semibold text-ink mb-1">
              {isBn ? 'ন্যূনতম অর্ডার (৳)' : 'Minimum order (৳)'}
            </label>
            <input id="offer-min" type="number" min={0} value={minOrder} onChange={(e) => setMinOrder(Number(e.target.value))} className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface-warm text-sm tabular-nums" />
          </div>
          <div>
            <label htmlFor="offer-desc" className="block text-xs font-semibold text-ink mb-1">
              {isBn ? 'বিবরণ' : 'Description'}
            </label>
            <input id="offer-desc" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface-warm text-sm" />
          </div>
          {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="min-h-[44px] px-4 rounded-xl border border-border text-xs font-semibold">
              {isBn ? 'বাতিল' : 'Cancel'}
            </button>
            <button type="submit" className="min-h-[44px] px-4 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700">
              {isBn ? 'কুপন সংরক্ষণ করুন' : 'Save coupon'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
