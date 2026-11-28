import React from 'react';
import { useKhabar } from '../../context/KhabarContext';
import { BANGLADESH_LOCATIONS, FOOD_CATEGORIES } from '../../data/khabarData';
import { Phone, Mail, MapPin, ShieldCheck, Clock, Utensils } from 'lucide-react';

export const Footer: React.FC = () => {
  const { navigateTo, changeLocation, language, t } = useKhabar();
  const isBn = language === 'bn';

  return (
    <footer className="bg-charcoal-900 text-surface-200 pt-12 pb-28 md:pb-12 border-t border-white/10">
      {/* Service notes */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-10 border-b border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/10 text-surface-50 flex items-center justify-center shrink-0">
            <Clock className="w-[18px] h-[18px] stroke-[1.5]" />
          </div>
          <div>
            <span className="font-medium text-sm text-white block">
              {isBn ? 'নির্ধারিত সময়ে ডেলিভারি' : 'Local area estimates'}
            </span>
            <span className="text-xs text-surface-300 leading-relaxed block mt-0.5">
              {isBn ? 'এলাকা অনুযায়ী ২০–৪০ মিনিট ডেলিভারি সময়' : 'Typical 20–40 min window by zone'}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/10 text-surface-50 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-[18px] h-[18px] stroke-[1.5]" />
          </div>
          <div>
            <span className="font-medium text-sm text-white block">
              {isBn ? 'পিন-ভিত্তিক হস্তান্তর' : 'PIN-verified handoff'}
            </span>
            <span className="text-xs text-surface-300 leading-relaxed block mt-0.5">
              {isBn ? 'অর্ডার ডেলিভারিতে ৪-সংখ্যার নিরাপত্তা কোড' : '4-digit delivery confirmation code'}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/10 text-surface-50 flex items-center justify-center shrink-0">
            <Utensils className="w-[18px] h-[18px] stroke-[1.5]" />
          </div>
          <div>
            <span className="font-medium text-sm text-white block">
              {isBn ? 'ঢাকার বাছাই করা রান্নাঘর' : 'Neighborhood kitchens'}
            </span>
            <span className="text-xs text-surface-300 leading-relaxed block mt-0.5">
              {isBn ? 'ডেলিভারি এবং ডাইন-ইন টেবিল রিজার্ভেশন' : 'Delivery menus and table bookings'}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/10 text-surface-50 flex items-center justify-center shrink-0">
            <Phone className="w-[18px] h-[18px] stroke-[1.5]" />
          </div>
          <div>
            <span className="font-medium text-sm text-white block">
              {isBn ? 'সহায়তা হটলাইন (ডেমো)' : 'Support desk (Demo)'}
            </span>
            <span className="text-xs text-surface-300 tabular-nums block mt-0.5">
              +880 9612-008800
            </span>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-5 gap-8">
        <div className="md:col-span-2 space-y-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white font-bengali font-semibold text-lg">
              খ
            </div>
            <div>
              <span className="font-display font-semibold text-lg text-white block leading-none">
                {isBn ? 'খাবার' : 'Khabar'}
              </span>
              <span className="text-xs text-surface-400 block mt-1">{t.tagline}</span>
            </div>
          </div>

          <p className="text-xs text-surface-300 leading-relaxed max-w-sm">
            {isBn
              ? 'ঢাকা, চট্টগ্রাম ও সিলেটের রেস্তোরাঁ থেকে খাবার ডেলিভারি এবং টেবিল রিজার্ভেশনের ডেমো প্ল্যাটফর্ম।'
              : 'Bilingual food delivery, menu ordering, and table reservation prototype for Dhaka, Chattogram, and Sylhet.'}
          </p>

          <div className="space-y-1.5 text-xs text-surface-300">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-brand-400 stroke-[1.5]" />
              <span>Gulshan-2, Dhaka-1212, Bangladesh</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-brand-400 stroke-[1.5]" />
              <span>support@khabar.com.bd</span>
            </div>
          </div>
        </div>

        {/* Locations */}
        <div>
          <h4 className="font-display font-medium text-sm text-white mb-3">
            {isBn ? 'ডেলিভারি এলাকা' : 'Delivery zones'}
          </h4>
          <ul className="space-y-1.5 text-xs text-surface-300">
            {BANGLADESH_LOCATIONS.slice(0, 6).map((loc) => (
              <li key={loc.id}>
                <button
                  type="button"
                  onClick={() => {
                    changeLocation(loc);
                    navigateTo('restaurants');
                  }}
                  className="hover:text-white transition-colors min-h-[36px] py-1.5 inline-flex items-center text-left"
                >
                  {isBn ? loc.bengaliName : `${loc.name} (${loc.bengaliName})`}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Cuisines */}
        <div>
          <h4 className="font-display font-medium text-sm text-white mb-3">
            {isBn ? 'জনপ্রিয় ক্যাটাগরি' : 'Cuisines'}
          </h4>
          <ul className="space-y-1.5 text-xs text-surface-300">
            {FOOD_CATEGORIES.slice(0, 6).map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => navigateTo('restaurants', { categoryId: cat.id })}
                  className="hover:text-white transition-colors min-h-[36px] py-1.5 inline-flex items-center text-left"
                >
                  {isBn ? cat.bengaliName : cat.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Navigation */}
        <div>
          <h4 className="font-display font-medium text-sm text-white mb-3">
            {isBn ? 'দ্রুত লিংক' : 'Explore'}
          </h4>
          <ul className="space-y-1.5 text-xs text-surface-300">
            {[
              { view: 'home', label: t.navHome },
              { view: 'restaurants', label: t.navRestaurants },
              { view: 'offers', label: t.navOffers },
              { view: 'reservations', label: t.navReservations },
              { view: 'orders', label: t.navOrders },
              { view: 'help-center', label: t.helpCenter },
            ].map((item) => (
              <li key={item.view}>
                <button
                  type="button"
                  onClick={() => navigateTo(item.view as any)}
                  className="hover:text-white transition-colors min-h-[36px] py-1.5 inline-flex items-center text-left"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom line */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 border-t border-white/10 text-xs text-surface-400 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p>
          &copy; {new Date().getFullYear()} Khabar. {t.demoOrderNotice}.
        </p>
        <div className="flex items-center gap-3">
          <span>{isBn ? 'বিকাশ, নগদ ও সিওডি (ডেমো)' : 'bKash, Nagad & COD (Demo)'}</span>
        </div>
      </div>
    </footer>
  );
};
