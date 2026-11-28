import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Minus,
  Plus,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { useKhabar, ReservationRecord } from '../../context/KhabarContext';
import { validateBDPhone } from '../../security/validation';
import { EmptyState } from '../common/EmptyState';

const getDefaultBookingDate = (): string => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

const getMinDate = (): string => new Date().toISOString().split('T')[0];

const getMaxDate = (): string => {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().split('T')[0];
};

export const ReservationView: React.FC = () => {
  const {
    restaurants,
    activeRestaurant,
    reservations,
    makeReservation,
    cancelReservation,
    user,
    language,
    t,
  } = useKhabar();

  const isBn = language === 'bn';

  const [restaurantId, setRestaurantId] = useState<string>(
    activeRestaurant?.id || restaurants[0]?.id || 'sultans-dine'
  );
  const [date, setDate] = useState<string>(() => getDefaultBookingDate());
  const [time, setTime] = useState<string>('08:00 PM');
  const [guests, setGuests] = useState<number>(4);
  const [seating, setSeating] = useState<'Indoor AC' | 'Outdoor Terrace' | 'Private Dining'>('Indoor AC');
  const [guestName, setGuestName] = useState<string>(user.name || '');
  const [guestPhone, setGuestPhone] = useState<string>(user.phone || '');
  const [specialRequest, setSpecialRequest] = useState<string>('');
  const [errors, setErrors] = useState<{
    guestName?: string;
    guestPhone?: string;
    date?: string;
  }>({});
  const [justBooked, setJustBooked] = useState<ReservationRecord | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const timeSlots = ['01:00 PM', '02:30 PM', '06:30 PM', '07:30 PM', '08:00 PM', '08:30 PM', '09:30 PM'];
  const seatingOptions: { value: 'Indoor AC' | 'Outdoor Terrace' | 'Private Dining'; labelBn: string }[] = [
    { value: 'Indoor AC', labelBn: 'এসি ইনডোর' },
    { value: 'Outdoor Terrace', labelBn: 'আউটডোর টেরেস' },
    { value: 'Private Dining', labelBn: 'প্রাইভেট ডাইনিং' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};

    if (guestName.trim().length < 2) {
      nextErrors.guestName = isBn ? 'অতিথির পূর্ণ নাম লিখুন' : 'Enter guest full name (at least 2 characters).';
    }
    const phoneCheck = validateBDPhone(guestPhone);
    if (!phoneCheck.isValid) {
      nextErrors.guestPhone =
        phoneCheck.error || (isBn ? 'সঠিক বাংলাদেশি মোবাইল নম্বর দিন' : 'Enter a valid Bangladesh phone number.');
    }
    const minD = getMinDate();
    const maxD = getMaxDate();
    if (!date || date < minD || date > maxD) {
      nextErrors.date = isBn
        ? 'আজ থেকে আগামী ৩০ দিনের মধ্যে তারিখ বেছে নিন'
        : 'Select a date between today and 30 days ahead.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const created = makeReservation({
      restaurantId,
      date,
      time,
      guests,
      seating,
      specialRequest,
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
    });

    if (created) {
      setJustBooked(created);
      setSpecialRequest('');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 pb-28 md:pb-12">
      <header>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">{t.reserveTable}</h1>
        <p className="text-sm text-ink-muted mt-1">
          {isBn
            ? 'রেস্তোরাঁয় সরাসরি খাবার খেতে টেবিল সংরক্ষণ করুন (ডেমো বুকিং)।'
            : 'Book a dining table at partner kitchens across Dhaka (local demo reservation).'}
        </p>
      </header>

      {/* Confirmed Banner */}
      {justBooked && (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-emerald-950">
                {isBn
                  ? `বুকিং নিশ্চিত হয়েছে · #${justBooked.id}`
                  : `Table reserved · Booking #${justBooked.id}`}
              </p>
              <p className="text-xs sm:text-sm text-emerald-800 mt-0.5">
                {justBooked.restaurantName} · {justBooked.date} at {justBooked.time} ·{' '}
                <span className="tabular-nums">{justBooked.guests}</span> {isBn ? 'জন' : 'guests'} ({justBooked.seating})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setJustBooked(null)}
            className="self-start sm:self-center min-h-[38px] px-3 py-1.5 rounded-lg bg-surface-50 border border-emerald-200 text-xs font-semibold text-emerald-900"
          >
            {isBn ? 'বন্ধ করুন' : 'Dismiss'}
          </button>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Booking Form */}
        <section className="lg:col-span-7 rounded-2xl border border-border bg-surface-50 p-4 sm:p-6">
          <h2 className="text-base font-bold text-ink mb-4 flex items-center gap-2">
            <UtensilsCrossed className="w-4 h-4 text-brand-700 stroke-[1.75]" />
            <span>{isBn ? 'নতুন টেবিল বুকিং' : 'Book a table'}</span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="res-restaurant" className="block text-xs font-semibold text-ink mb-1.5">
                {isBn ? 'রেস্তোরাঁ নির্বাচন করুন' : 'Restaurant'}
              </label>
              <select
                id="res-restaurant"
                value={restaurantId}
                onChange={(e) => setRestaurantId(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-border bg-surface-warm text-sm text-ink focus:outline-none focus:border-brand-600"
              >
                {restaurants.map((rest) => (
                  <option key={rest.id} value={rest.id}>
                    {isBn ? rest.bengaliName : rest.name} — {rest.address}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="res-date" className="block text-xs font-semibold text-ink mb-1.5">
                  {isBn ? 'তারিখ' : 'Date'}
                </label>
                <input
                  id="res-date"
                  type="date"
                  min={getMinDate()}
                  max={getMaxDate()}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (errors.date) setErrors((p) => ({ ...p, date: undefined }));
                  }}
                  aria-invalid={Boolean(errors.date)}
                  className={`w-full min-h-[44px] px-3.5 rounded-xl border bg-surface-warm text-sm text-ink focus:outline-none ${
                    errors.date ? 'border-red-500' : 'border-border focus:border-brand-600'
                  }`}
                />
                {errors.date && <p className="text-xs text-red-700 mt-1">{errors.date}</p>}
              </div>

              <div>
                <span className="block text-xs font-semibold text-ink mb-1.5">
                  {isBn ? 'অতিথি সংখ্যা' : 'Party size'}
                </span>
                <div className="flex items-center justify-between min-h-[44px] px-2 rounded-xl border border-border bg-surface-warm">
                  <button
                    type="button"
                    aria-label={isBn ? 'অতিথি কমান' : 'Decrease guests'}
                    onClick={() => setGuests((g) => Math.max(1, g - 1))}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-ink hover:bg-surface-100"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-ink tabular-nums">
                    <Users className="w-4 h-4 text-ink-muted" />
                    {guests} {isBn ? 'জন' : guests === 1 ? 'guest' : 'guests'}
                  </span>
                  <button
                    type="button"
                    aria-label={isBn ? 'অতিথি বাড়ান' : 'Increase guests'}
                    onClick={() => setGuests((g) => Math.min(20, g + 1))}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-ink hover:bg-surface-100"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Time Slots */}
            <div>
              <span className="block text-xs font-semibold text-ink mb-1.5">
                {isBn ? 'সময় বেছে নিন' : 'Time slot'}
              </span>
              <div className="flex flex-wrap gap-2">
                {timeSlots.map((slot) => {
                  const active = time === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTime(slot)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border tabular-nums transition-colors ${
                        active
                          ? 'bg-ink text-surface-50 border-ink'
                          : 'bg-surface-warm text-ink-muted border-border hover:text-ink'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Seating */}
            <div>
              <span className="block text-xs font-semibold text-ink mb-1.5">
                {isBn ? 'বসার জায়গা' : 'Seating preference'}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {seatingOptions.map((opt) => {
                  const active = seating === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setSeating(opt.value)}
                      className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-brand-50 text-brand-700 border-brand-600'
                          : 'bg-surface-warm text-ink-muted border-border hover:text-ink'
                      }`}
                    >
                      {isBn ? opt.labelBn : opt.value}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contact Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="res-guest-name" className="block text-xs font-semibold text-ink mb-1.5">
                  {isBn ? 'অতিথির নাম' : 'Guest name'}
                </label>
                <input
                  id="res-guest-name"
                  type="text"
                  value={guestName}
                  onChange={(e) => {
                    setGuestName(e.target.value);
                    if (errors.guestName) setErrors((p) => ({ ...p, guestName: undefined }));
                  }}
                  placeholder={isBn ? 'যেমন: তানভীর আহমেদ' : 'e.g. Tanvir Ahmed'}
                  aria-invalid={Boolean(errors.guestName)}
                  className={`w-full min-h-[44px] px-3.5 rounded-xl border bg-surface-warm text-sm text-ink focus:outline-none ${
                    errors.guestName ? 'border-red-500' : 'border-border focus:border-brand-600'
                  }`}
                />
                {errors.guestName && <p className="text-xs text-red-700 mt-1">{errors.guestName}</p>}
              </div>

              <div>
                <label htmlFor="res-guest-phone" className="block text-xs font-semibold text-ink mb-1.5">
                  {isBn ? 'মোবাইল নম্বর' : 'Phone number'}
                </label>
                <input
                  id="res-guest-phone"
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => {
                    setGuestPhone(e.target.value);
                    if (errors.guestPhone) setErrors((p) => ({ ...p, guestPhone: undefined }));
                  }}
                  placeholder="+880 1712-345678"
                  aria-invalid={Boolean(errors.guestPhone)}
                  className={`w-full min-h-[44px] px-3.5 rounded-xl border bg-surface-warm text-sm text-ink focus:outline-none ${
                    errors.guestPhone ? 'border-red-500' : 'border-border focus:border-brand-600'
                  }`}
                />
                {errors.guestPhone && <p className="text-xs text-red-700 mt-1">{errors.guestPhone}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="res-request" className="block text-xs font-semibold text-ink mb-1.5">
                {isBn ? 'বিশেষ অনুরোধ (ঐচ্ছিক)' : 'Special request (optional)'}
              </label>
              <input
                id="res-request"
                type="text"
                value={specialRequest}
                onChange={(e) => setSpecialRequest(e.target.value)}
                placeholder={isBn ? 'যেমন: কর্নার টেবিল বা জন্মদিনের আয়োজন' : 'e.g. Quiet corner booth, high chair'}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-border bg-surface-warm text-sm text-ink focus:outline-none focus:border-brand-600"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors"
            >
              {isBn ? 'টেবিল বুকিং নিশ্চিত করুন' : 'Confirm table reservation'}
            </button>
          </form>
        </section>

        {/* Reservations List */}
        <section className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-bold text-ink">
            {t.myReservations} ({reservations.length})
          </h2>

          {reservations.length === 0 ? (
            <EmptyState
              type="reservations"
              title={isBn ? 'কোনো টেবিল বুকিং নেই' : 'No reservations yet'}
              description={
                isBn
                  ? 'বাম পাশের ফর্ম ব্যবহার করে যেকোনো রেস্তোরাঁয় টেবিল বুক করুন।'
                  : 'Use the booking form to reserve a table at a Dhaka restaurant.'
              }
            />
          ) : (
            <div className="space-y-3">
              {reservations.map((res) => (
                <article
                  key={res.id}
                  className="rounded-2xl border border-border bg-surface-50 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-ink-muted">#{res.id}</p>
                      <h3 className="text-sm font-bold text-ink mt-0.5">{res.restaurantName}</h3>
                      <p className="text-xs text-ink-muted inline-flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{res.restaurantAddress}</span>
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-md border shrink-0 ${
                        res.status === 'CONFIRMED'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : res.status === 'CANCELLED'
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : 'bg-surface-100 text-ink-muted border-border'
                      }`}
                    >
                      {res.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {res.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {res.time}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {res.guests} {isBn ? 'জন' : 'guests'} · {res.seating}
                    </span>
                  </div>

                  {res.specialRequest && (
                    <p className="text-xs text-ink-subtle bg-surface-warm px-3 py-2 rounded-lg border border-border/70">
                      {res.specialRequest}
                    </p>
                  )}

                  {res.status === 'CONFIRMED' && (
                    <div className="pt-1 flex items-center justify-end gap-2">
                      {confirmCancelId === res.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="min-h-[36px] px-3 py-1.5 rounded-lg border border-border text-xs font-semibold text-ink"
                          >
                            {isBn ? 'থাকুক' : 'Keep'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              cancelReservation(res.id);
                              setConfirmCancelId(null);
                            }}
                            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                          >
                            {isBn ? 'নিশ্চিত বাতিল' : 'Confirm cancel'}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(res.id)}
                          className="min-h-[36px] px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 transition-colors"
                        >
                          {isBn ? 'বুকিং বাতিল' : 'Cancel booking'}
                        </button>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
