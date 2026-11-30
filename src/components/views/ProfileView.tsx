import React, { useState } from 'react';
import {
  Bike,
  Calendar,
  Check,
  ChefHat,
  CreditCard,
  Edit3,
  Heart,
  HelpCircle,
  LogOut,
  MapPin,
  Plus,
  ReceiptText,
  Shield,
  Trash2,
  User,
} from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { BANGLADESH_LOCATIONS } from '../../data/khabarData';
import { validateBDPhone } from '../../security/validation';

export const ProfileView: React.FC = () => {
  const {
    user,
    authenticatedUser,
    loginUser,
    updateUserProfile,
    logoutUser,
    setIsAuthModalOpen,
    isSupabaseConfigured: isSupabaseConnected,
    orders,
    favoriteRestaurantIds,
    reservations,
    savedAddresses,
    addSavedAddress,
    deleteSavedAddress,
    setDefaultAddress,
    navigateTo,
    setPortalMode,
    language,
    toggleLanguage,
    t,
  } = useKhabar();

  const isBn = language === 'bn';

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editPhone, setEditPhone] = useState(user.phone);
  const [profileErrors, setProfileErrors] = useState<{ name?: string; phone?: string }>({});

  const [isAddingAddr, setIsAddingAddr] = useState(false);
  const [addrType, setAddrType] = useState<'Home' | 'Office' | 'Other'>('Home');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrArea, setAddrArea] = useState(BANGLADESH_LOCATIONS[0].name);
  const [addrInstructions, setAddrInstructions] = useState('');
  const [addrError, setAddrError] = useState<string | undefined>();

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrs: typeof profileErrors = {};
    if (editName.trim().length < 2) {
      nextErrs.name = isBn ? 'পূর্ণ নাম লিখুন' : 'Enter a name with at least 2 characters.';
    }
    const phoneRes = validateBDPhone(editPhone);
    if (!phoneRes.isValid) {
      nextErrs.phone = phoneRes.error || (isBn ? 'সঠিক মোবাইল নম্বর দিন' : 'Enter a valid Bangladesh phone number.');
    }
    if (Object.keys(nextErrs).length > 0) {
      setProfileErrors(nextErrs);
      return;
    }
    setProfileErrors({});
    await updateUserProfile(editName.trim(), editPhone.trim());
    setIsEditingProfile(false);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (addrStreet.trim().length < 6) {
      setAddrError(isBn ? 'বিস্তারিত বাসা ও রাস্তার ঠিকানা লিখুন' : 'Enter house, flat, and road details.');
      return;
    }
    setAddrError(undefined);
    addSavedAddress({
      type: addrType,
      name: user.name,
      phone: user.phone,
      address: addrStreet.trim(),
      area: addrArea,
      city: 'Dhaka',
      instructions: addrInstructions.trim(),
    });
    setAddrStreet('');
    setAddrInstructions('');
    setIsAddingAddr(false);
  };

  const quickLinks = [
    {
      label: t.myOrders,
      count: orders.length,
      icon: <ReceiptText className="w-4 h-4 text-brand-700" />,
      view: 'orders' as const,
    },
    {
      label: t.favoritesTitle,
      count: favoriteRestaurantIds.length,
      icon: <Heart className="w-4 h-4 text-brand-700" />,
      view: 'favorites' as const,
    },
    {
      label: t.myReservations,
      count: reservations.length,
      icon: <Calendar className="w-4 h-4 text-brand-700" />,
      view: 'reservations' as const,
    },
    {
      label: t.helpCenter,
      count: null,
      icon: <HelpCircle className="w-4 h-4 text-brand-700" />,
      view: 'help-center' as const,
    },
  ];

  const demoWallets = [
    { name: 'Cash on Delivery', descEn: 'Pay rider with cash on arrival', descBn: 'খাবার হাতে পেয়ে নগদ পরিশোধ' },
    { name: 'bKash (Demo Wallet)', descEn: 'Simulated mobile wallet checkout', descBn: 'সিমুলেটেড বিকাশ ডেমো পেমেন্ট' },
    { name: 'Nagad (Demo Wallet)', descEn: 'Simulated instant wallet demo', descBn: 'সিমুলেটেড নগদ ডেমো পেমেন্ট' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 pb-28 md:pb-12">
      {/* Account Summary Header */}
      <section className="rounded-2xl border border-border bg-surface-50 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-brand-50 border border-brand-200 flex items-center justify-center shrink-0">
              <User className="w-6 h-6 text-brand-700 stroke-[1.75]" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-ink truncate">
                  {user.isLoggedIn ? user.name : isBn ? 'অতিথি ব্যবহারকারী' : 'Guest Account'}
                </h1>
                {user.isLoggedIn ? (
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${user.role === 'ADMIN'
                      ? 'bg-purple-50 border-purple-200 text-purple-800'
                      : user.role === 'RESTAURANT'
                        ? 'bg-amber-50 border-amber-200 text-amber-800'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    }`}>
                    {isSupabaseConnected ? (isBn ? 'সুভাব্যাস সেশন' : 'Supabase Auth') : (isBn ? 'ডেমো সেশন' : 'Demo Session')} · {user.role || 'CUSTOMER'}
                  </span>
                ) : (
                  <span className="text-xs font-medium px-2 py-0.5 rounded bg-surface-100 border border-border text-ink-muted">
                    {isBn ? 'অতিথি মোড (লগইন ছাড়া ব্রাউজিং)' : 'Guest Mode (Browsing only)'}
                  </span>
                )}
              </div>
              <p className="text-sm text-ink-muted mt-0.5 truncate">
                {user.isLoggedIn
                  ? `${user.phone || (isBn ? 'মোবাইল নম্বর নেই' : 'No phone')} · ${user.email || ''}`
                  : isBn
                    ? 'মেনু ও রেস্তোরাঁ দেখতে লগইন প্রয়োজন নেই। অর্ডার করতে সাইন ইন করুন।'
                    : 'Browsing public catalog. Sign in to place orders and manage profile.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-border bg-surface-warm text-xs font-semibold text-ink hover:border-border-strong transition-colors"
            >
              {isBn ? 'Switch to English' : 'বাংলায় দেখুন'}
            </button>

            {user.isLoggedIn ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditName(user.name);
                    setEditPhone(user.phone);
                    setIsEditingProfile((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-border bg-surface-50 text-xs font-semibold text-ink hover:border-border-strong transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{isBn ? 'তথ্য সম্পাদনা' : 'Edit profile'}</span>
                </button>
                <button
                  type="button"
                  onClick={logoutUser}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{isBn ? 'লগআউট' : 'Sign out'}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-brand-600 text-white text-xs sm:text-sm font-semibold hover:bg-brand-700 transition-colors"
              >
                {t.signIn}
              </button>
            )}
          </div>
        </div>

        {/* Inline Profile Editor */}
        {isEditingProfile && (
          <form onSubmit={handleSaveProfile} className="mt-5 pt-5 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-4" noValidate>
            <div>
              <label htmlFor="profile-name" className="block text-xs font-semibold text-ink mb-1.5">
                {isBn ? 'পূর্ণ নাম' : 'Full name'}
              </label>
              <input
                id="profile-name"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-border bg-surface-warm text-sm text-ink focus:outline-none focus:border-brand-600"
              />
              {profileErrors.name && <p className="text-xs text-red-700 mt-1">{profileErrors.name}</p>}
            </div>
            <div>
              <label htmlFor="profile-phone" className="block text-xs font-semibold text-ink mb-1.5">
                {isBn ? 'মোবাইল নম্বর' : 'Phone number'}
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-border bg-surface-warm text-sm text-ink focus:outline-none focus:border-brand-600"
              />
              {profileErrors.phone && <p className="text-xs text-red-700 mt-1">{profileErrors.phone}</p>}
            </div>
            <div className="sm:col-span-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-border text-xs font-semibold text-ink"
              >
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700"
              >
                {isBn ? 'সংরক্ষণ করুন' : 'Save changes'}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Quick Navigation */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {quickLinks.map((q) => (
          <button
            key={q.view}
            type="button"
            onClick={() => navigateTo(q.view)}
            className="khabar-card rounded-2xl p-4 text-left flex items-center justify-between gap-2"
          >
            <div className="space-y-1 min-w-0">
              <span className="inline-flex w-8 h-8 rounded-lg bg-brand-50 items-center justify-center">
                {q.icon}
              </span>
              <p className="text-sm font-bold text-ink truncate pt-1">{q.label}</p>
            </div>
            {q.count !== null && (
              <span className="font-mono text-sm font-bold text-ink-muted tabular-nums">{q.count}</span>
            )}
          </button>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Saved Addresses */}
        <section className="lg:col-span-7 rounded-2xl border border-border bg-surface-50 p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-700" />
              <span>{isBn ? 'সংরক্ষিত ঠিকানা' : 'Saved addresses'}</span>
            </h2>
            <button
              type="button"
              onClick={() => setIsAddingAddr((v) => !v)}
              className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-ink text-surface-50 text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isBn ? 'নতুন ঠিকানা' : 'Add address'}</span>
            </button>
          </div>

          {isAddingAddr && (
            <form onSubmit={handleAddAddress} className="p-4 rounded-xl border border-border bg-surface-warm space-y-3" noValidate>
              <div className="flex items-center gap-2">
                {(['Home', 'Office', 'Other'] as const).map((typeOpt) => (
                  <button
                    key={typeOpt}
                    type="button"
                    onClick={() => setAddrType(typeOpt)}
                    className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border ${addrType === typeOpt
                      ? 'bg-brand-50 border-brand-600 text-brand-700'
                      : 'bg-surface-50 border-border text-ink-muted'
                      }`}
                  >
                    {typeOpt}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-addr-area" className="block text-xs font-semibold text-ink mb-1">
                    {isBn ? 'এলাকা' : 'Delivery area'}
                  </label>
                  <select
                    id="new-addr-area"
                    value={addrArea}
                    onChange={(e) => setAddrArea(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-border bg-surface-50 text-xs sm:text-sm text-ink"
                  >
                    {BANGLADESH_LOCATIONS.map((loc) => (
                      <option key={loc.id} value={loc.name}>
                        {isBn ? loc.bengaliName : loc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="new-addr-inst" className="block text-xs font-semibold text-ink mb-1">
                    {isBn ? 'নির্দেশনা (ঐচ্ছিক)' : 'Note (optional)'}
                  </label>
                  <input
                    id="new-addr-inst"
                    type="text"
                    value={addrInstructions}
                    onChange={(e) => setAddrInstructions(e.target.value)}
                    placeholder={isBn ? 'যেমন: লিফটের ৩য় তলা' : 'e.g. Ring intercom 4B'}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-border bg-surface-50 text-xs sm:text-sm text-ink"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="new-addr-street" className="block text-xs font-semibold text-ink mb-1">
                  {isBn ? 'বাড়ি, ফ্ল্যাট ও রাস্তার ঠিকানা' : 'House, flat & street address'}
                </label>
                <input
                  id="new-addr-street"
                  type="text"
                  value={addrStreet}
                  onChange={(e) => {
                    setAddrStreet(e.target.value);
                    if (addrError) setAddrError(undefined);
                  }}
                  placeholder={isBn ? 'যেমন: বাসা ১৮, রোড ৫' : 'e.g. House 18, Flat 3A, Road 5'}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-border bg-surface-50 text-xs sm:text-sm text-ink"
                />
                {addrError && <p className="text-xs text-red-700 mt-1">{addrError}</p>}
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddingAddr(false)}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg border border-border text-xs font-semibold text-ink"
                >
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700"
                >
                  {isBn ? 'যোগ করুন' : 'Save address'}
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {savedAddresses.map((addr) => (
              <div
                key={addr.id}
                className="rounded-xl border border-border p-3.5 bg-surface-warm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-surface-50 border border-border text-ink">
                      {addr.type}
                    </span>
                    <span className="text-xs font-medium text-ink-muted">{addr.area}</span>
                    {addr.isDefault && (
                      <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                        {isBn ? 'ডিফল্ট' : 'Default'}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-ink pt-0.5">{addr.address}</p>
                  {addr.instructions && <p className="text-xs text-ink-muted">{addr.instructions}</p>}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!addr.isDefault && (
                    <button
                      type="button"
                      onClick={() => setDefaultAddress(addr.id)}
                      className="min-h-[36px] px-2.5 py-1 rounded-lg border border-border bg-surface-50 text-xs font-semibold text-ink hover:border-border-strong"
                    >
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        {isBn ? 'ডিফল্ট করুন' : 'Set default'}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={isBn ? 'ঠিকানা মুছুন' : 'Delete address'}
                    onClick={() => deleteSavedAddress(addr.id)}
                    className="min-w-[36px] min-h-[36px] rounded-lg border border-red-200 bg-red-50 text-red-700 flex items-center justify-center hover:bg-red-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Payment Preferences + Portal Switchers */}
        <aside className="lg:col-span-5 space-y-5">
          <section className="rounded-2xl border border-border bg-surface-50 p-4 sm:p-5 space-y-3">
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-brand-700" />
              <span>{isBn ? 'পেমেন্ট পদ্ধতি (ডেমো)' : 'Payment methods (demo)'}</span>
            </h2>
            <div className="space-y-2">
              {demoWallets.map((w) => (
                <div key={w.name} className="p-3 rounded-xl border border-border bg-surface-warm">
                  <p className="text-sm font-semibold text-ink">{w.name}</p>
                  <p className="text-xs text-ink-muted mt-0.5">{isBn ? w.descBn : w.descEn}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-surface-50 p-4 sm:p-5 space-y-3">
            <h2 className="text-base font-bold text-ink">{t.switchPortal}</h2>
            <p className="text-xs text-ink-muted">
              {isBn
                ? 'অপারেশন পোর্টাল খুলতে রোল যাচাইকরণ ব্যবহার করুন।'
                : 'Open operational portals via role verification.'}
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setPortalMode('admin')}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border bg-surface-warm text-left flex items-center justify-between hover:border-border-strong transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <Shield className="w-4 h-4 text-brand-700" />
                  {t.adminMode}
                </span>
                <span className="text-xs text-ink-muted">Admin</span>
              </button>
              <button
                type="button"
                onClick={() => setPortalMode('partner')}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border bg-surface-warm text-left flex items-center justify-between hover:border-border-strong transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <ChefHat className="w-4 h-4 text-brand-700" />
                  {t.kitchenMode}
                </span>
                <span className="text-xs text-ink-muted">KDS</span>
              </button>
              <button
                type="button"
                onClick={() => setPortalMode('rider')}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border bg-surface-warm text-left flex items-center justify-between hover:border-border-strong transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <Bike className="w-4 h-4 text-brand-700" />
                  {t.riderMode}
                </span>
                <span className="text-xs text-ink-muted">Courier</span>
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
