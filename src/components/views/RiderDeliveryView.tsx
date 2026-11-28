import React, { useState } from 'react';
import {
  AlertTriangle,
  Bike,
  CheckCircle2,
  ClipboardList,
  KeyRound,
  MapPin,
  Navigation,
  Phone,
  Power,
  Store,
  User,
  Wallet,
} from 'lucide-react';
import { OrderRecord, useKhabar } from '../../context/KhabarContext';
import { AppShell, NavItemConfig } from '../shared/AppShell';
import { StatCard } from '../shared/StatCard';
import { StatusBadge } from '../shared/StatusBadge';
import { ConfirmationDialog } from '../shared/ConfirmationDialog';
import {
  EmergencySOSModal,
  IncomingOrderModal,
  OTPVerificationModal,
  WalletWithdrawModal,
} from '../rider/RiderModals';

export const RiderDeliveryView: React.FC = () => {
  const {
    orders,
    riderOnline,
    setRiderOnline,
    incomingDelivery,
    setIncomingDelivery,
    acceptDelivery,
    declineDelivery,
    activeRiderStep,
    setActiveRiderStep,
    completeDeliveryWithOTP,
    riderDeliveries,
    walletBalance,
    updateOrderStatus,
    formatBDT,
    showToast,
  } = useKhabar();

  const [activeNav, setActiveNav] = useState('mission');
  const [isOTPModalOpen, setIsOTPModalOpen] = useState(false);
  const [isSOSModalOpen, setIsSOSModalOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [confirmOfflineOpen, setConfirmOfflineOpen] = useState(false);
  const [confirmPickupOpen, setConfirmPickupOpen] = useState(false);

  const activeDelivery: OrderRecord | null =
    orders.find((o) => ['PICKED_UP', 'ON_THE_WAY'].includes(o.status)) ||
    orders.find((o) => o.status === 'CONFIRMED' || o.status === 'PREPARING') ||
    null;

  const availablePool = orders.filter((o) => o.status === 'CONFIRMED' || o.status === 'PREPARING');

  const mobileNavItems: NavItemConfig[] = [
    { id: 'mission', label: 'Task', icon: <Navigation className="w-4 h-4" /> },
    { id: 'requests', label: 'Queue', icon: <ClipboardList className="w-4 h-4" />, badge: availablePool.length },
    { id: 'earnings', label: 'Wallet', icon: <Wallet className="w-4 h-4" /> },
    { id: 'history', label: 'Trips', icon: <CheckCircle2 className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
  ];

  const navItems: NavItemConfig[] = [
    { id: 'mission', label: 'Current task', icon: <Navigation className="w-4 h-4" /> },
    { id: 'requests', label: 'Available queue', icon: <ClipboardList className="w-4 h-4" />, badge: availablePool.length },
    { id: 'earnings', label: 'Earnings', icon: <Wallet className="w-4 h-4" /> },
    { id: 'history', label: 'Trip history', icon: <CheckCircle2 className="w-4 h-4" /> },
    { id: 'profile', label: 'Courier profile', icon: <User className="w-4 h-4" /> },
  ];

  const currentStage =
    !activeDelivery
      ? 'IDLE'
      : activeDelivery.status === 'PICKED_UP' || activeRiderStep === 2
        ? 'AT_CUSTOMER_OR_TRANSIT'
        : activeDelivery.status === 'ON_THE_WAY' || activeRiderStep >= 3
          ? 'HANDOFF'
          : 'PICKUP';

  const handleToggleDuty = () => {
    if (riderOnline && activeDelivery && ['PICKED_UP', 'ON_THE_WAY'].includes(activeDelivery.status)) {
      setConfirmOfflineOpen(true);
      return;
    }
    setRiderOnline(!riderOnline);
  };

  const handleTriggerDemoDispatch = () => {
    const candidate = availablePool[0] || orders[0];
    if (candidate) {
      setIncomingDelivery(candidate);
    } else {
      showToast('No demo orders available to dispatch right now.', 'info');
    }
  };

  const handlePrimaryTaskAction = () => {
    if (!activeDelivery) return;
    if (currentStage === 'PICKUP') {
      // Protect pickup confirmation against accidental single tap
      setConfirmPickupOpen(true);
      return;
    }
    if (currentStage === 'AT_CUSTOMER_OR_TRANSIT') {
      updateOrderStatus(activeDelivery.id, 'ON_THE_WAY');
      setActiveRiderStep(3);
      return;
    }
    setIsOTPModalOpen(true);
  };

  const getPrimaryActionLabel = () => {
    if (currentStage === 'PICKUP') return 'Confirm pickup from kitchen';
    if (currentStage === 'AT_CUSTOMER_OR_TRANSIT') return 'Mark arrived at drop-off';
    return 'Verify 4-digit PIN & deliver';
  };

  return (
    <AppShell
      portal="rider"
      portalBadge="Rider"
      portalTitle="Courier"
      navItems={navItems}
      activeNavId={activeNav}
      onNavSelect={setActiveNav}
      mobileBottomNavItems={mobileNavItems}
      headerControls={
        <button
          type="button"
          onClick={handleToggleDuty}
          className={`min-h-[44px] px-3.5 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 ${
            riderOnline
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-surface-100 border-border text-ink-muted'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          <span>{riderOnline ? 'On duty' : 'Offline'}</span>
        </button>
      }
    >
      {/* CURRENT TASK (One-handed mobile focused) */}
      {activeNav === 'mission' && (
        <div className="max-w-xl mx-auto space-y-4">
          {/* Duty Status & Demo Dispatch */}
          <div className="rounded-2xl border border-border bg-surface-50 p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-ink-muted">Duty status</p>
              <div className="flex items-center gap-2 mt-0.5">
                <StatusBadge status={riderOnline ? 'ONLINE' : 'OFFLINE'} size="sm" />
                <span className="text-xs text-ink-muted">Dhanmondi / Banani zone</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggleDuty}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-border bg-surface-warm text-xs font-semibold text-ink hover:border-border-strong"
            >
              {riderOnline ? 'Go offline' : 'Go on duty'}
            </button>
          </div>

          {!activeDelivery ? (
            <section className="rounded-2xl border border-border bg-surface-50 p-6 text-center space-y-4">
              <Bike className="w-9 h-9 text-brand-700 mx-auto" />
              <div>
                <h2 className="text-lg font-bold text-ink">No active delivery task</h2>
                <p className="text-xs sm:text-sm text-ink-muted mt-1">
                  {riderOnline
                    ? 'You are online and ready for assignments, or simulate a demo dispatch below.'
                    : 'Switch duty status to On duty to accept tasks.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleTriggerDemoDispatch}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700"
              >
                Simulate incoming dispatch
              </button>
            </section>
          ) : (
            <section className="rounded-2xl border border-border bg-surface-50 p-4 sm:p-5 space-y-4">
              {/* Task Header */}
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-ink">#{activeDelivery.id}</span>
                    <StatusBadge status={activeDelivery.status} size="sm" />
                  </div>
                  <p className="text-xs text-ink-muted mt-1">
                    {currentStage === 'PICKUP'
                      ? 'Next action: Pick up parcel from kitchen'
                      : 'Next action: Deliver parcel to customer & verify PIN'}
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-surface-100 border border-border text-ink tabular-nums">
                  Est. payout {formatBDT(Math.max(60, activeDelivery.deliveryFee + 25))}
                </span>
              </div>

              {/* Active Target Address */}
              <div className="space-y-3">
                <div
                  className={`p-3.5 rounded-xl border ${currentStage === 'PICKUP'
                    ? 'bg-brand-50/50 border-brand-200'
                    : 'bg-surface-warm border-border'
                    }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                      <Store className="w-4 h-4" />
                      <span>1. Pickup kitchen</span>
                    </span>
                    {currentStage !== 'PICKUP' && (
                      <span className="text-[11px] font-semibold text-emerald-800">Picked up</span>
                    )}
                  </div>
                  <p className="text-base font-bold text-ink mt-1">{activeDelivery.restaurantName}</p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {activeDelivery.items.map((i) => `${i.quantity}x ${i.menuItem.name}`).join(', ')}
                  </p>
                </div>

                <div
                  className={`p-3.5 rounded-xl border ${currentStage !== 'PICKUP'
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-surface-warm border-border'
                    }`}
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <MapPin className="w-4 h-4" />
                    <span>2. Customer drop-off</span>
                  </span>
                  <p className="text-base font-bold text-ink mt-1">{activeDelivery.customerName}</p>
                  <p className="text-xs sm:text-sm text-ink mt-0.5">
                    {activeDelivery.deliveryAddress}, {activeDelivery.deliveryArea}
                  </p>
                  {activeDelivery.landmark && (
                    <p className="text-xs text-ink-muted mt-0.5">Landmark: {activeDelivery.landmark}</p>
                  )}
                  {activeDelivery.deliveryInstructions && (
                    <p className="text-xs text-amber-950 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-lg mt-2">
                      Note: {activeDelivery.deliveryInstructions}
                    </p>
                  )}
                </div>
              </div>

              {/* COD Collection Callout */}
              <div className="p-3 rounded-xl border border-border bg-surface-warm flex items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="font-medium text-ink-muted">Collection at door</span>
                <span className="font-bold text-ink tabular-nums">
                  {activeDelivery.paymentMethod === 'Cash on Delivery'
                    ? `Collect ${formatBDT(activeDelivery.total)} (Cash)`
                    : `${activeDelivery.paymentMethod} (Paid · ৳0 cash)`}
                </span>
              </div>

              {/* Quick Secondary Controls (One-handed reachable) */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    showToast(`Simulated call to ${activeDelivery.customerName} (${activeDelivery.customerPhone})`, 'info')
                  }
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-border bg-surface-warm text-xs sm:text-sm font-semibold text-ink inline-flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call customer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsSOSModalOpen(true)}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-red-200 bg-red-50 text-xs sm:text-sm font-semibold text-red-700 inline-flex items-center justify-center gap-1.5"
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Report issue</span>
                </button>
              </div>

              {/* Primary Thumb Action */}
              <button
                type="button"
                onClick={handlePrimaryTaskAction}
                className="w-full min-h-[52px] px-5 py-3 rounded-xl bg-brand-600 text-white text-sm sm:text-base font-bold hover:bg-brand-700 transition-colors inline-flex items-center justify-center gap-2"
              >
                {currentStage === 'HANDOFF' ? <KeyRound className="w-5 h-5" /> : <Navigation className="w-5 h-5" />}
                <span>{getPrimaryActionLabel()}</span>
              </button>

              <button
                type="button"
                onClick={handleTriggerDemoDispatch}
                className="w-full min-h-[38px] text-xs font-semibold text-ink-muted hover:text-ink underline-offset-4 hover:underline"
              >
                Simulate new incoming dispatch alert
              </button>
            </section>
          )}
        </div>
      )}

      {/* AVAILABLE QUEUE */}
      {activeNav === 'requests' && (
        <div className="max-w-xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">Dispatch queue ({availablePool.length})</h2>
            <button
              type="button"
              onClick={handleTriggerDemoDispatch}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-border bg-surface-50 text-xs font-semibold text-ink"
            >
              Simulate ping
            </button>
          </div>
          {availablePool.length === 0 ? (
            <p className="text-sm text-ink-muted p-6 rounded-2xl border border-border bg-surface-50 text-center">
              No waiting orders in queue right now.
            </p>
          ) : (
            <div className="space-y-3">
              {availablePool.map((ord) => (
                <article key={ord.id} className="rounded-2xl border border-border bg-surface-50 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-ink">#{ord.id}</span>
                      <h3 className="text-sm font-bold text-ink mt-0.5">{ord.restaurantName}</h3>
                      <p className="text-xs text-ink-muted">Drop-off: {ord.deliveryArea}</p>
                    </div>
                    <StatusBadge status={ord.status} size="sm" />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      acceptDelivery(ord.id);
                      setActiveNav('mission');
                    }}
                    className="w-full min-h-[42px] rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700"
                  >
                    Accept delivery task
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* EARNINGS */}
      {activeNav === 'earnings' && (
        <div className="max-w-xl mx-auto space-y-4">
          <StatCard
            title="Demo courier wallet"
            value={formatBDT(walletBalance)}
            icon={<Wallet className="w-4 h-4" />}
            accent="emerald"
            subtext="Simulated local earnings ledger"
          />
          <button
            type="button"
            onClick={() => setIsWithdrawOpen(true)}
            className="w-full min-h-[46px] rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700"
          >
            Request demo payout
          </button>
        </div>
      )}

      {/* HISTORY */}
      {activeNav === 'history' && (
        <div className="max-w-xl mx-auto space-y-3">
          <h2 className="text-lg font-bold text-ink">Completed trips (Demo)</h2>
          {riderDeliveries.map((trip) => (
            <article key={trip.id} className="rounded-2xl border border-border bg-surface-50 p-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-bold text-ink">#{trip.orderId}</p>
                <p className="text-sm font-semibold text-ink">{trip.restaurantName}</p>
                <p className="text-xs text-ink-muted">
                  {trip.pickupArea} → {trip.dropArea} · {trip.completedAt}
                </p>
              </div>
              <span className="font-semibold text-sm text-emerald-700 tabular-nums shrink-0">
                +{formatBDT(trip.fareEarned + trip.tip + trip.bonus)}
              </span>
            </article>
          ))}
        </div>
      )}

      {/* PROFILE */}
      {activeNav === 'profile' && (
        <div className="max-w-xl mx-auto rounded-2xl border border-border bg-surface-50 p-5 space-y-2">
          <h2 className="text-base font-bold text-ink">Rakibul Islam (Demo courier)</h2>
          <p className="text-xs text-ink-muted">Zone: Dhanmondi & Banani · Dhaka</p>
          <p className="text-xs text-ink-muted">Vehicle: Yamaha FZS · Dhaka Metro-La-24-5190</p>
        </div>
      )}

      {/* Modals */}
      <IncomingOrderModal
        order={incomingDelivery}
        onAccept={(id) => {
          acceptDelivery(id);
          setActiveNav('mission');
        }}
        onDecline={(id) => declineDelivery(id)}
      />

      {activeDelivery && (
        <OTPVerificationModal
          order={activeDelivery}
          isOpen={isOTPModalOpen}
          onClose={() => setIsOTPModalOpen(false)}
          onVerifySuccess={(otp) => {
            const ok = completeDeliveryWithOTP(activeDelivery.id, otp);
            if (ok) setIsOTPModalOpen(false);
          }}
        />
      )}

      <EmergencySOSModal
        isOpen={isSOSModalOpen}
        onClose={() => setIsSOSModalOpen(false)}
        order={activeDelivery}
      />

      <WalletWithdrawModal
        isOpen={isWithdrawOpen}
        onClose={() => setIsWithdrawOpen(false)}
        availableBalance={walletBalance}
      />

      {/* Accidental Tap Protection Dialogs */}
      {activeDelivery && (
        <ConfirmationDialog
          isOpen={confirmPickupOpen}
          title={`Confirm pickup for #${activeDelivery.id}?`}
          description={`Confirm you have collected ${activeDelivery.items.reduce((s, i) => s + i.quantity, 0)} items from ${activeDelivery.restaurantName}.`}
          confirmText="Confirm pickup"
          onConfirm={() => {
            updateOrderStatus(activeDelivery.id, 'PICKED_UP');
            setActiveRiderStep(2);
            setConfirmPickupOpen(false);
          }}
          onCancel={() => setConfirmPickupOpen(false)}
        />
      )}

      <ConfirmationDialog
        isOpen={confirmOfflineOpen}
        title="Go offline with an active delivery?"
        description="You currently have an assigned delivery in progress. Only go offline if dispatch has reassigned your task."
        confirmText="Go offline anyway"
        isDestructive
        onConfirm={() => {
          setRiderOnline(false);
          setConfirmOfflineOpen(false);
        }}
        onCancel={() => setConfirmOfflineOpen(false)}
      />
    </AppShell>
  );
};
