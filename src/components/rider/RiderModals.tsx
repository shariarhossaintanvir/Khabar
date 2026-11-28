import React, { useState, useEffect } from 'react';
import { AlertTriangle, KeyRound, MapPin, Navigation, Store, Wallet, X } from 'lucide-react';
import { OrderRecord, useKhabar } from '../../context/KhabarContext';
import { useDialogA11y } from '../../hooks/useDialogA11y';

interface IncomingOrderModalProps {
  order: OrderRecord | null;
  onAccept: (orderId: string) => void;
  onDecline: (orderId: string) => void;
}

export const IncomingOrderModal: React.FC<IncomingOrderModalProps> = ({
  order,
  onAccept,
  onDecline,
}) => {
  const { formatBDT } = useKhabar();
  const dialogRef = useDialogA11y<HTMLDivElement>(Boolean(order), () => {
    if (order) onDecline(order.id);
  });

  if (!order) return null;

  const estimatedPayout = Math.max(60, Math.round(order.deliveryFee + 25));

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/50">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="incoming-dispatch-title"
        tabIndex={-1}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-surface-50 border border-border shadow-floating overflow-hidden focus:outline-none"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-2 bg-brand-50/50">
          <div>
            <span className="text-[11px] font-semibold text-brand-700">Simulated dispatch offer</span>
            <h2 id="incoming-dispatch-title" className="text-lg font-bold text-ink mt-0.5">
              #{order.id} · {formatBDT(estimatedPayout)} fee
            </h2>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-surface-50 border border-border text-ink tabular-nums">
            {order.items.reduce((s, i) => s + i.quantity, 0)} items
          </span>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-surface-warm border border-border flex items-start gap-2.5">
              <Store className="w-4 h-4 text-brand-700 mt-0.5 shrink-0" />
              <div className="text-xs sm:text-sm">
                <p className="text-ink-muted">Pickup kitchen</p>
                <p className="font-bold text-ink">{order.restaurantName}</p>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-surface-warm border border-border flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
              <div className="text-xs sm:text-sm">
                <p className="text-ink-muted">Drop-off location</p>
                <p className="font-bold text-ink">{order.deliveryAddress}, {order.deliveryArea}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => onDecline(order.id)}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-border bg-surface-50 text-sm font-semibold text-ink hover:bg-surface-100"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => onAccept(order.id)}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 inline-flex items-center justify-center gap-1.5"
            >
              <Navigation className="w-4 h-4" />
              <span>Accept task</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface OTPVerificationModalProps {
  order: OrderRecord;
  isOpen: boolean;
  onClose: () => void;
  onVerifySuccess: (otp: string) => void;
}

export const OTPVerificationModal: React.FC<OTPVerificationModalProps> = ({
  order,
  isOpen,
  onClose,
  onVerifySuccess,
}) => {
  const { formatBDT } = useKhabar();
  const [otpInput, setOtpInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useDialogA11y<HTMLDivElement>(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setOtpInput('');
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const expectedPin = order.orderDeliveryOTP || '2026';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = otpInput.trim();
    if (!/^\d{4}$/.test(cleaned)) {
      setError('Enter the 4-digit delivery PIN from the customer.');
      return;
    }
    if (cleaned !== expectedPin) {
      setError(`PIN mismatch. Demo order PIN is ${expectedPin}.`);
      return;
    }
    setError(null);
    onVerifySuccess(cleaned);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/45" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="otp-handoff-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-surface-50 border border-border shadow-floating overflow-hidden focus:outline-none"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h2 id="otp-handoff-title" className="text-base font-bold text-ink flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-brand-700" />
              <span>Confirm delivery PIN</span>
            </h2>
            <p className="text-xs text-ink-muted">Order #{order.id} · {order.customerName}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close PIN modal" className="w-11 h-11 rounded-xl border border-border flex items-center justify-center shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {order.paymentMethod === 'Cash on Delivery' && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
              Collect <strong className="tabular-nums">{formatBDT(order.total)}</strong> Cash on Delivery before handing over parcel.
            </div>
          )}

          <div>
            <label htmlFor="rider-otp-input" className="block text-xs font-semibold text-ink mb-1.5">
              4-digit handover PIN
            </label>
            <input
              id="rider-otp-input"
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={otpInput}
              onChange={(e) => {
                setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                if (error) setError(null);
              }}
              placeholder="0000"
              className="w-full min-h-[50px] px-4 rounded-xl border border-border bg-surface-warm font-mono text-2xl tracking-widest text-center text-ink focus:outline-none focus:border-brand-600"
            />
            <p className="text-xs text-ink-muted mt-1.5">
              Demo order handover PIN: <span className="font-mono font-bold text-ink">{expectedPin}</span>
            </p>
            {error && <p role="alert" className="text-xs text-red-700 mt-1">{error}</p>}
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="min-h-[44px] px-4 rounded-xl border border-border text-sm font-semibold">
              Cancel
            </button>
            <button type="submit" className="min-h-[44px] px-5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700">
              Complete delivery
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface EmergencySOSModalProps {
  isOpen: boolean;
  onClose: () => void;
  order?: OrderRecord | null;
}

export const EmergencySOSModal: React.FC<EmergencySOSModalProps> = ({ isOpen, onClose, order }) => {
  const { showToast } = useKhabar();
  const [selectedIssue, setSelectedIssue] = useState('Customer unreachable');
  const dialogRef = useDialogA11y<HTMLDivElement>(isOpen, onClose);

  if (!isOpen) return null;

  const issues = ['Customer unreachable', 'Vehicle breakdown', 'Wrong address pin', 'Kitchen delay / long wait'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(`Demo incident logged (${selectedIssue})${order ? ` for #${order.id}` : ''}`, 'info');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/45" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sos-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-surface-50 border border-border shadow-floating overflow-hidden focus:outline-none"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 id="sos-title" className="text-base font-bold text-red-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            <span>Rider support / incident report</span>
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="w-11 h-11 rounded-xl border border-border flex items-center justify-center shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs text-ink-muted">Local demo escalation log — no external dispatch call is placed.</p>
          <div className="space-y-2">
            {issues.map((issue) => (
              <label key={issue} className="flex items-center gap-2.5 p-3 rounded-xl border border-border bg-surface-warm text-sm cursor-pointer">
                <input
                  type="radio"
                  name="rider-issue"
                  checked={selectedIssue === issue}
                  onChange={() => setSelectedIssue(issue)}
                  className="text-brand-600"
                />
                <span className="font-medium text-ink">{issue}</span>
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="min-h-[42px] px-4 rounded-xl border border-border text-xs font-semibold">Cancel</button>
            <button type="submit" className="min-h-[42px] px-4 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700">Log support request</button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface WalletWithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableBalance: number;
}

export const WalletWithdrawModal: React.FC<WalletWithdrawModalProps> = ({
  isOpen,
  onClose,
  availableBalance,
}) => {
  const { formatBDT, showToast } = useKhabar();
  const [method, setMethod] = useState<'bkash' | 'nagad' | 'bank'>('bkash');
  const [accountNumber, setAccountNumber] = useState('01712-345678');
  const [amount, setAmount] = useState('1500');
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useDialogA11y<HTMLDivElement>(isOpen, onClose);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0 || num > availableBalance) {
      setError(`Enter an amount up to ${formatBDT(availableBalance)}.`);
      return;
    }
    showToast(`Simulated payout request of ${formatBDT(num)} via ${method.toUpperCase()} recorded.`, 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/45" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="withdraw-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-surface-50 border border-border shadow-floating overflow-hidden focus:outline-none"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h2 id="withdraw-title" className="text-base font-bold text-ink flex items-center gap-2">
              <Wallet className="w-4 h-4 text-brand-700" />
              <span>Demo payout request</span>
            </h2>
            <p className="text-xs text-ink-muted tabular-nums">Available demo balance: {formatBDT(availableBalance)}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="w-11 h-11 rounded-xl border border-border flex items-center justify-center shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {(['bkash', 'nagad', 'bank'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={`min-h-[40px] rounded-xl text-xs font-semibold border uppercase ${
                  method === m ? 'bg-brand-50 border-brand-600 text-brand-700' : 'bg-surface-warm border-border text-ink-muted'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <div>
            <label htmlFor="payout-account" className="block text-xs font-semibold text-ink mb-1">Account / wallet number</label>
            <input id="payout-account" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} className="w-full min-h-[42px] px-3 rounded-xl border border-border bg-surface-warm font-mono text-sm" />
          </div>
          <div>
            <label htmlFor="payout-amount" className="block text-xs font-semibold text-ink mb-1">Amount (৳)</label>
            <input id="payout-amount" type="number" min={100} value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full min-h-[42px] px-3 rounded-xl border border-border bg-surface-warm font-mono text-sm tabular-nums" />
            {error && <p className="text-xs text-red-700 mt-1">{error}</p>}
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="min-h-[42px] px-4 rounded-xl border border-border text-xs font-semibold">Cancel</button>
            <button type="submit" className="min-h-[42px] px-4 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700">Request demo payout</button>
          </div>
        </form>
      </div>
    </div>
  );
};
