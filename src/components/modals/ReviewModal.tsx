import React, { useState } from 'react';
import { Star, X } from 'lucide-react';
import { useKhabar } from '../../context/KhabarContext';
import { useDialogA11y } from '../../hooks/useDialogA11y';

export const ReviewModal: React.FC = () => {
  const {
    isReviewModalOpen,
    setIsReviewModalOpen,
    reviewOrderTarget,
    submitReview,
    language,
  } = useKhabar();

  const isBn = language === 'bn';
  const dialogRef = useDialogA11y<HTMLDivElement>(isReviewModalOpen, () => setIsReviewModalOpen(false));

  const [rating, setRating] = useState(5);
  const [foodQuality, setFoodQuality] = useState(5);
  const [delivery, setDelivery] = useState(5);
  const [packaging, setPackaging] = useState(5);
  const [value, setValue] = useState(5);
  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);

  if (!isReviewModalOpen || !reviewOrderTarget) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = comment.trim();
    if (trimmed.length < 4) {
      setCommentError(
        isBn
          ? 'অনুগ্রহ করে অন্তত ৪ অক্ষরের সংক্ষিপ্ত মতামত লিখুন।'
          : 'Please write at least 4 characters about your experience.'
      );
      return;
    }
    setCommentError(null);
    submitReview(rating, trimmed, foodQuality, delivery, packaging, value);
    setComment('');
  };

  const renderStarRow = (label: string, val: number, onChange: (n: number) => void) => (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-xs sm:text-sm font-medium text-ink">{label}</span>
      <div className="flex items-center gap-0.5" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((num) => (
          <button
            key={num}
            type="button"
            role="radio"
            aria-checked={val === num}
            aria-label={`${label}: ${num} / 5`}
            onClick={() => onChange(num)}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center hover:bg-surface-100 transition-colors"
          >
            <Star
              className={`w-4 h-4 ${num <= val ? 'fill-amber-500 text-amber-500' : 'text-ink-subtle'
                }`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/45"
      onClick={() => setIsReviewModalOpen(false)}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-surface-50 border border-border shadow-floating overflow-hidden focus:outline-none max-h-[92vh] flex flex-col"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 id="review-modal-title" className="text-base sm:text-lg font-bold text-ink truncate">
              {isBn ? 'আপনার অভিজ্ঞতা জানান' : 'Rate your order'}
            </h2>
            <p className="text-xs text-ink-muted truncate">
              {reviewOrderTarget.restaurantName} · #{reviewOrderTarget.id}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsReviewModalOpen(false)}
            aria-label={isBn ? 'বন্ধ করুন' : 'Close review dialog'}
            className="w-11 h-11 rounded-xl border border-border flex items-center justify-center text-ink-muted hover:text-ink shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto" noValidate>
          <div className="p-3.5 rounded-xl bg-surface-warm border border-border space-y-1.5">
            {renderStarRow(isBn ? 'সামগ্রিক রেটিং' : 'Overall rating', rating, setRating)}
            {renderStarRow(isBn ? 'খাবারের মান' : 'Food quality', foodQuality, setFoodQuality)}
            {renderStarRow(isBn ? 'ডেলিভারি সময়' : 'Delivery speed', delivery, setDelivery)}
            {renderStarRow(isBn ? 'প্যাকেজিং' : 'Packaging', packaging, setPackaging)}
            {renderStarRow(isBn ? 'মূল্যমান' : 'Value for money', value, setValue)}
          </div>

          <div>
            <label htmlFor="review-comment" className="block text-xs font-semibold text-ink mb-1.5">
              {isBn ? 'আপনার মন্তব্য লিখুন' : 'Write a short review'}
            </label>
            <textarea
              id="review-comment"
              rows={3}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                if (commentError) setCommentError(null);
              }}
              aria-invalid={Boolean(commentError)}
              placeholder={
                isBn
                  ? 'খাবারের স্বাদ বা ডেলিভারি কেমন ছিল লিখুন...'
                  : 'How was the food temperature, taste, and packaging?'
              }
              className={`w-full p-3 rounded-xl border bg-surface-warm text-sm text-ink focus:outline-none ${commentError ? 'border-red-500' : 'border-border focus:border-brand-600'
                }`}
            />
            {commentError && (
              <p role="alert" className="text-xs text-red-700 mt-1">
                {commentError}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsReviewModalOpen(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-border text-sm font-semibold text-ink"
            >
              {isBn ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors"
            >
              {isBn ? 'রিভিউ জমা দিন' : 'Submit review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
