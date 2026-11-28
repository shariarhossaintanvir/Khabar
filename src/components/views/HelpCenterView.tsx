import React, { useState } from 'react';
import { ChevronDown, Mail, MessageSquarePlus, Phone, Ticket } from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { FAQS } from '../../data/khabarData';

export const HelpCenterView: React.FC = () => {
  const {
    supportTickets,
    createSupportTicket,
    orders,
    showToast,
    language,
    t,
  } = useKhabar();

  const isBn = language === 'bn';

  const [category, setCategory] = useState('Order issue');
  const [orderId, setOrderId] = useState(orders[0]?.id || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ subject?: string; message?: string }>({});
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const categories = ['Order issue', 'Payment issue', 'Delivery timing', 'Table reservation', 'Account help'];

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    if (subject.trim().length < 4) {
      nextErrors.subject = isBn ? 'বিষয় সংক্ষেপে লিখুন (কমপক্ষে ৪ অক্ষর)' : 'Enter a brief subject (at least 4 characters).';
    }
    if (message.trim().length < 8) {
      nextErrors.message = isBn ? 'বিস্তারিত সমস্যা লিখুন' : 'Describe what happened (at least 8 characters).';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    createSupportTicket(category, subject.trim(), message.trim(), orderId || undefined);
    setSubject('');
    setMessage('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 pb-28 md:pb-12">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">{t.helpCenter}</h1>
          <p className="text-sm text-ink-muted mt-1">
            {isBn
              ? 'অর্ডার, পেমেন্ট বা রিজার্ভেশন সংক্রান্ত যেকোনো সহায়তার জন্য টিকিট খুলুন।'
              : 'Submit a local support ticket for an order or browse common questions.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              showToast(
                isBn ? 'ডেমো হেল্পলাইন: +880 9612-001122' : 'Demo support line: +880 9612-001122',
                'info'
              )
            }
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-border bg-surface-50 text-xs font-semibold text-ink hover:border-border-strong"
          >
            <Phone className="w-4 h-4 text-brand-700" />
            <span>+880 9612-001122</span>
          </button>
          <a
            href="mailto:support@khabar-demo.local"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-border bg-surface-50 text-xs font-semibold text-ink hover:border-border-strong"
          >
            <Mail className="w-4 h-4 text-brand-700" />
            <span>support@khabar-demo.local</span>
          </a>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Support Ticket Form */}
        <section className="lg:col-span-6 rounded-2xl border border-border bg-surface-50 p-4 sm:p-6">
          <h2 className="text-base font-bold text-ink mb-4 flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4 text-brand-700" />
            <span>{isBn ? 'নতুন সহায়তা টিকিট' : 'Create support ticket'}</span>
          </h2>

          <form onSubmit={handleCreateTicket} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="help-category" className="block text-xs font-semibold text-ink mb-1.5">
                  {isBn ? 'বিষয়শ্রেণি' : 'Category'}
                </label>
                <select
                  id="help-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-border bg-surface-warm text-sm text-ink focus:outline-none focus:border-brand-600"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="help-order" className="block text-xs font-semibold text-ink mb-1.5">
                  {isBn ? 'সংশ্লিষ্ট অর্ডার (ঐচ্ছিক)' : 'Related order (optional)'}
                </label>
                <select
                  id="help-order"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-border bg-surface-warm text-sm text-ink focus:outline-none focus:border-brand-600"
                >
                  <option value="">{isBn ? 'কোনো অর্ডার নয়' : 'None'}</option>
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      #{o.id} · {o.restaurantName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="help-subject" className="block text-xs font-semibold text-ink mb-1.5">
                {isBn ? 'বিষয়' : 'Subject'}
              </label>
              <input
                id="help-subject"
                type="text"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  if (errors.subject) setErrors((p) => ({ ...p, subject: undefined }));
                }}
                placeholder={isBn ? 'যেমন: ডেলিভারি নির্দেশনা আপডেট' : 'e.g. Missing side sauce in parcel'}
                aria-invalid={Boolean(errors.subject)}
                className={`w-full min-h-[44px] px-3.5 rounded-xl border bg-surface-warm text-sm text-ink focus:outline-none ${
                  errors.subject ? 'border-red-500' : 'border-border focus:border-brand-600'
                }`}
              />
              {errors.subject && <p className="text-xs text-red-700 mt-1">{errors.subject}</p>}
            </div>

            <div>
              <label htmlFor="help-message" className="block text-xs font-semibold text-ink mb-1.5">
                {isBn ? 'বিস্তারিত' : 'Details'}
              </label>
              <textarea
                id="help-message"
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
                }}
                placeholder={isBn ? 'কী ঘটেছে তা সংক্ষেপে লিখুন...' : 'Share any helpful details about your order...'}
                aria-invalid={Boolean(errors.message)}
                className={`w-full p-3.5 rounded-xl border bg-surface-warm text-sm text-ink focus:outline-none ${
                  errors.message ? 'border-red-500' : 'border-border focus:border-brand-600'
                }`}
              />
              {errors.message && <p className="text-xs text-red-700 mt-1">{errors.message}</p>}
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors"
            >
              {isBn ? 'টিকিট জমা দিন' : 'Submit ticket'}
            </button>
          </form>
        </section>

        {/* Right: Existing Tickets + FAQs */}
        <div className="lg:col-span-6 space-y-6">
          <section className="space-y-3">
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <Ticket className="w-4 h-4 text-brand-700" />
              <span>
                {isBn ? `আপনার টিকিটসমূহ (${supportTickets.length})` : `Your tickets (${supportTickets.length})`}
              </span>
            </h2>

            <div className="space-y-3">
              {supportTickets.map((tck) => (
                <article key={tck.id} className="rounded-2xl border border-border bg-surface-50 p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-ink-muted">
                      #{tck.id} {tck.orderId ? `· #${tck.orderId}` : ''}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                        tck.status === 'RESOLVED'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-brand-50 text-brand-700 border-brand-200'
                      }`}
                    >
                      {tck.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-ink">{tck.subject}</h3>
                  <p className="text-xs text-ink-muted">{tck.message}</p>
                  <p className="text-[11px] text-ink-subtle pt-1">
                    {tck.category} · {tck.createdAt}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-ink">
              {isBn ? 'সাধারণ জিজ্ঞাসা' : 'Frequently asked questions'}
            </h2>
            <div className="space-y-2">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={idx} className="rounded-xl border border-border bg-surface-50 overflow-hidden">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full min-h-[46px] px-4 py-3 text-left flex items-center justify-between gap-3 text-sm font-semibold text-ink hover:bg-surface-warm transition-colors"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-ink-muted shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-3.5 text-xs sm:text-sm text-ink-muted border-t border-border/70 pt-3">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
