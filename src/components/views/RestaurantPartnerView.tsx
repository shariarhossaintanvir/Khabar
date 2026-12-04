import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Flame,
  MessageSquare,
  Minus,
  Package,
  Plus,
  Settings,
  Store,
  Utensils,
} from 'lucide-react';
import { OrderRecord, useKhabar } from '../../context/KhabarContext';
import { MenuItem } from '../../data/khabarData';
import { AppShell, NavItemConfig } from '../shared/AppShell';
import { StatCard } from '../shared/StatCard';
import { ChartCard } from '../shared/ChartCard';
import { DataTable } from '../shared/DataTable';
import { StatusBadge } from '../shared/StatusBadge';
import { ConfirmationDialog } from '../shared/ConfirmationDialog';
import { AddFoodModal } from '../admin/AdminModals';
import { OrderDetailsModal, ReplyReviewModal } from '../partner/PartnerModals';
import {
  dhakaLocalInputToUtcIso,
  getRestockDisplayState,
  utcIsoToDhakaInput,
} from '../../utils/restockTiming';

export const RestaurantPartnerView: React.FC = () => {
  const {
    authenticatedUser,
    setPortalMode,
    language,
    restaurants,
    activePartnerRestaurantId,
    setActivePartnerRestaurantId,
    toggleRestaurantOpenStatus,
    orders,
    updateOrderStatus,
    cancelOrder,
    setMenuItemAvailability,
    addMenuItem,
    updateMenuItem,
    inventory,
    updateInventoryStock,
    reservations,
    replyToReview,
    formatBDT,
  } = useKhabar();

  const [activeNav, setActiveNav] = useState('kds');
  const [inspectingOrder, setInspectingOrder] = useState<OrderRecord | null>(null);
  const [isAddFoodOpen, setIsAddFoodOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<MenuItem | undefined>(undefined);
  const [replyTarget, setReplyTarget] = useState<{ id: string; customerName: string; comment: string } | null>(null);
  const [rejectOrderTarget, setRejectOrderTarget] = useState<OrderRecord | null>(null);
  const [restockTargetId, setRestockTargetId] = useState<string | null>(null);
  const [restockDhakaInput, setRestockDhakaInput] = useState('');

  const isAdmin = authenticatedUser?.role === 'ADMIN';
  const isAssignedStaff = authenticatedUser?.role === 'RESTAURANT' && Boolean(authenticatedUser.restaurantId);
  const isAuthorized = isAdmin || isAssignedStaff;
  const scopedRestaurantId = isAssignedStaff ? authenticatedUser!.restaurantId : activePartnerRestaurantId;

  const partnerRestaurant =
    restaurants.find((r) => r.id === scopedRestaurantId) || restaurants[0];

  if (!isAuthorized) {
    const isBn = language === 'bn';
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-surface-warm">
        <div className="max-w-md w-full bg-surface border border-border rounded-2xl p-6 text-center shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <Store className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-lg text-ink">
            {isBn ? 'কিচেন পোর্টালে প্রবেশাধিকার নেই' : 'Kitchen Portal Access Denied'}
          </h2>
          <p className="text-sm text-ink-muted">
            {isBn
              ? 'এই পোর্টালে প্রবেশের জন্য অনুমোদিত রেস্তোরাঁ স্টাফ অ্যাকাউন্ট দিয়ে সাইন ইন করুন।'
              : 'Please sign in with an authorized restaurant staff account to access the Kitchen Portal.'}
          </p>
          <button
            type="button"
            onClick={() => setPortalMode('customer')}
            className="px-5 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold transition-colors"
          >
            {isBn ? 'স্টোরফ্রন্টে ফিরে যান' : 'Return to Storefront'}
          </button>
        </div>
      </div>
    );
  }

  const kitchenOrders = orders.filter((o) => o.restaurantId === partnerRestaurant.id);
  const activeKitchenOrders = kitchenOrders.filter((o) =>
    ['PLACED', 'CONFIRMED', 'PREPARING', 'PICKED_UP'].includes(o.status)
  );
  const partnerInventory = inventory.filter((inv) => inv.restaurantId === partnerRestaurant.id);
  const partnerReservations = reservations.filter((res) => res.restaurantId === partnerRestaurant.id);

  const navItems: NavItemConfig[] = [
    {
      id: 'kds',
      label: 'Live kitchen KDS',
      icon: <Flame className="w-4 h-4" />,
      badge: activeKitchenOrders.length,
    },
    { id: 'overview', label: 'Kitchen summary', icon: <Store className="w-4 h-4" /> },
    { id: 'orders', label: 'Order log', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'menu', label: 'Menu 86 / availability', icon: <Utensils className="w-4 h-4" /> },
    {
      id: 'inventory',
      label: 'Stock pantry',
      icon: <Package className="w-4 h-4" />,
      badge: partnerInventory.filter((i) => i.status !== 'IN_STOCK').length || undefined,
      badgeColor: 'amber',
    },
    { id: 'reservations', label: 'Table bookings', icon: <Calendar className="w-4 h-4" />, badge: partnerReservations.length || undefined },
    { id: 'reviews', label: 'Customer reviews', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'analytics', label: 'Sales breakdown', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'settings', label: 'Kitchen hours', icon: <Settings className="w-4 h-4" /> },
  ];

  const handleAdvanceTicket = (order: OrderRecord) => {
    if (order.status === 'PLACED' || order.status === 'CONFIRMED') {
      updateOrderStatus(order.id, 'PREPARING');
    } else if (order.status === 'PREPARING') {
      updateOrderStatus(order.id, 'PICKED_UP');
    }
  };

  const getTicketCta = (status: OrderRecord['status']) => {
    if (status === 'PLACED' || status === 'CONFIRMED') return 'Accept & start cooking';
    if (status === 'PREPARING') return 'Mark ready & hand to rider';
    return null;
  };

  const kdsIncoming = activeKitchenOrders.filter((o) => o.status === 'PLACED' || o.status === 'CONFIRMED');
  const kdsCooking = activeKitchenOrders.filter((o) => o.status === 'PREPARING');
  const kdsReady = activeKitchenOrders.filter((o) => o.status === 'PICKED_UP');

  const renderTicketCard = (order: OrderRecord) => {
    const cta = getTicketCta(order.status);
    const hasNotes =
      Boolean(order.deliveryInstructions) ||
      order.items.some((item) => Boolean(item.specialInstructions));

    return (
      <article
        key={order.id}
        className="rounded-2xl border border-border bg-surface-50 p-4 space-y-3 flex flex-col justify-between"
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-ink">#{order.id}</span>
                <StatusBadge status={order.status} size="sm" />
              </div>
              <p className="text-xs text-ink-muted mt-1">
                {order.customerName} · {order.placedAt} · PIN{' '}
                <span className="font-mono font-bold text-ink">{order.orderDeliveryOTP || '2026'}</span>
              </p>
            </div>
            <span className="font-mono text-sm font-bold text-ink tabular-nums">
              {formatBDT(order.total)}
            </span>
          </div>

          {/* Quantities & Dishes */}
          <ul className="space-y-2 border-t border-b border-border py-2.5">
            {order.items.map((item) => (
              <li key={item.id} className="text-sm space-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-ink text-surface-50 font-mono text-xs font-bold tabular-nums shrink-0">
                    {item.quantity}x
                  </span>
                  <span className="font-semibold text-ink">{item.menuItem.name}</span>
                </div>
                {(item.selectedSize || item.selectedAddOns.length > 0) && (
                  <p className="text-xs text-ink-muted pl-8">
                    {[item.selectedSize, ...item.selectedAddOns.map((a) => a.name)]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
                {item.specialInstructions && (
                  <p className="ml-8 text-xs font-medium text-amber-950 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
                    Dish note: {item.specialInstructions}
                  </p>
                )}
              </li>
            ))}
          </ul>

          {order.deliveryInstructions && (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
              <strong>Order note:</strong> {order.deliveryInstructions}
            </div>
          )}

          {!hasNotes && (
            <p className="text-xs text-ink-subtle">No special preparation notes.</p>
          )}
        </div>

        <div className="pt-1 flex flex-wrap items-center gap-2">
          {cta && (
            <button
              type="button"
              onClick={() => handleAdvanceTicket(order)}
              className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl bg-brand-600 text-white text-xs sm:text-sm font-semibold hover:bg-brand-700 inline-flex items-center justify-center gap-1.5"
            >
              <span>{cta}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setInspectingOrder(order)}
            className="min-h-[42px] px-3 py-2 rounded-xl border border-border bg-surface-warm text-xs font-semibold text-ink"
          >
            Ticket
          </button>
          {(order.status === 'PLACED' || order.status === 'CONFIRMED') && (
            <button
              type="button"
              onClick={() => setRejectOrderTarget(order)}
              className="min-h-[42px] px-3 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-semibold"
            >
              Reject
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <AppShell
      portal="partner"
      portalBadge="Kitchen KDS"
      portalTitle={partnerRestaurant.name}
      navItems={navItems}
      activeNavId={activeNav}
      onNavSelect={setActiveNav}
      headerControls={
        <div className="flex items-center gap-2">
          {isAdmin && (
            <select
              aria-label="Switch partner kitchen"
              value={partnerRestaurant.id}
              onChange={(e) => setActivePartnerRestaurantId(e.target.value)}
              className="hidden sm:block min-h-[38px] px-2.5 rounded-xl border border-border bg-surface-warm text-xs font-semibold text-ink"
            >
              {restaurants.slice(0, 5).map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => toggleRestaurantOpenStatus(partnerRestaurant.id)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold ${
              partnerRestaurant.isOpen
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {partnerRestaurant.isOpen ? 'Kitchen open' : 'Paused'}
          </button>
        </div>
      }
      mobileBottomNavItems={[
        { id: 'kds', label: 'KDS Queue', icon: <Flame className="w-4 h-4" /> },
        { id: 'menu', label: 'Menu', icon: <Utensils className="w-4 h-4" /> },
        { id: 'inventory', label: 'Stock', icon: <Package className="w-4 h-4" /> },
        { id: 'reservations', label: 'Tables', icon: <Calendar className="w-4 h-4" /> },
      ]}
    >
      {/* LIVE KITCHEN KDS */}
      {activeNav === 'kds' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-ink">Active kitchen display queue</h2>
              <p className="text-xs sm:text-sm text-ink-muted">
                Review quantities and customer prep notes before advancing each order stage.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-brand-50 border border-brand-200 text-brand-800 font-semibold tabular-nums">
                Incoming: {kdsIncoming.length}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-semibold tabular-nums">
                Preparing: {kdsCooking.length}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold tabular-nums">
                Ready: {kdsReady.length}
              </span>
            </div>
          </div>

          {activeKitchenOrders.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface-50 p-10 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
              <p className="text-base font-bold text-ink">Kitchen queue cleared</p>
              <p className="text-xs text-ink-muted">
                New customer orders placed for {partnerRestaurant.name} will appear here immediately.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
              {/* Column 1: Incoming */}
              <section className="space-y-3">
                <h3 className="text-sm font-bold text-ink flex items-center justify-between px-1">
                  <span>1. Incoming tickets</span>
                  <span className="font-mono text-xs text-ink-muted tabular-nums">{kdsIncoming.length}</span>
                </h3>
                {kdsIncoming.length === 0 ? (
                  <p className="text-xs text-ink-subtle p-4 rounded-xl border border-border bg-surface-50">No new tickets waiting.</p>
                ) : (
                  <div className="space-y-3">{kdsIncoming.map(renderTicketCard)}</div>
                )}
              </section>

              {/* Column 2: Preparing */}
              <section className="space-y-3">
                <h3 className="text-sm font-bold text-ink flex items-center justify-between px-1">
                  <span>2. On the line</span>
                  <span className="font-mono text-xs text-ink-muted tabular-nums">{kdsCooking.length}</span>
                </h3>
                {kdsCooking.length === 0 ? (
                  <p className="text-xs text-ink-subtle p-4 rounded-xl border border-border bg-surface-50">No orders currently cooking.</p>
                ) : (
                  <div className="space-y-3">{kdsCooking.map(renderTicketCard)}</div>
                )}
              </section>

              {/* Column 3: Ready */}
              <section className="space-y-3">
                <h3 className="text-sm font-bold text-ink flex items-center justify-between px-1">
                  <span>3. Ready for courier</span>
                  <span className="font-mono text-xs text-ink-muted tabular-nums">{kdsReady.length}</span>
                </h3>
                {kdsReady.length === 0 ? (
                  <p className="text-xs text-ink-subtle p-4 rounded-xl border border-border bg-surface-50">No parcels awaiting pickup.</p>
                ) : (
                  <div className="space-y-3">{kdsReady.map(renderTicketCard)}</div>
                )}
              </section>
            </div>
          )}
        </div>
      )}

      {/* KITCHEN OVERVIEW */}
      {activeNav === 'overview' && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-ink">{partnerRestaurant.name} summary</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Active KDS tickets" value={activeKitchenOrders.length} icon={<Flame className="w-4 h-4" />} onClick={() => setActiveNav('kds')} />
            <StatCard title="Total kitchen orders" value={kitchenOrders.length} icon={<ClipboardList className="w-4 h-4" />} onClick={() => setActiveNav('orders')} />
            <StatCard title="Low / out of stock" value={partnerInventory.filter((i) => i.status !== 'IN_STOCK').length} icon={<Package className="w-4 h-4" />} accent="amber" onClick={() => setActiveNav('inventory')} />
            <StatCard title="Dine-in bookings" value={partnerReservations.length} icon={<Calendar className="w-4 h-4" />} accent="emerald" onClick={() => setActiveNav('reservations')} />
          </div>
        </div>
      )}

      {/* FULL ORDER LOG */}
      {activeNav === 'orders' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-ink">Kitchen order log</h2>
          <DataTable
            columns={[
              { header: 'Order ID', accessor: (o) => <span className="font-mono text-xs font-bold">#{o.id}</span> },
              { header: 'Items', accessor: (o) => o.items.map((i) => `${i.quantity}x ${i.menuItem.name}`).join(', ') },
              { header: 'Total', align: 'right', accessor: (o) => <span className="tabular-nums font-semibold">{formatBDT(o.total)}</span> },
              { header: 'Status', accessor: (o) => <StatusBadge status={o.status} size="sm" /> },
              {
                header: 'Ticket',
                align: 'right',
                accessor: (o) => (
                  <button type="button" onClick={() => setInspectingOrder(o)} className="min-h-[34px] px-3 py-1 rounded-lg border border-border text-xs font-semibold">
                    Inspect
                  </button>
                ),
              },
            ]}
            data={kitchenOrders}
            keyExtractor={(o) => o.id}
          />
        </div>
      )}

      {/* MENU AVAILABILITY */}
      {activeNav === 'menu' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-ink">Menu item availability</h2>
              <p className="text-xs text-ink-muted">Pause sold-out dishes immediately so customers see accurate stock.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingDish(undefined);
                setIsAddFoodOpen(true);
              }}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add menu item</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {partnerRestaurant.menuItems.map((item) => {
              const available = item.isAvailable !== false;
              const isEditingRestock = restockTargetId === item.id;
              const restockInfo = getRestockDisplayState(item, Date.now(), 'en');
              return (
                <article key={item.id} className="rounded-2xl border border-border bg-surface-50 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-ink truncate">{item.name}</h3>
                        <StatusBadge status={available ? 'IN_STOCK' : 'OUT_OF_STOCK'} size="sm" />
                      </div>
                      <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
                        {item.category} · {formatBDT(item.price)}
                      </p>
                      {!available && (
                        <p className="text-xs font-medium text-rose-700 mt-1">
                          {restockInfo.label}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDish(item);
                          setIsAddFoodOpen(true);
                        }}
                        className="min-h-[36px] px-2.5 py-1 rounded-lg border border-border text-xs font-semibold"
                      >
                        Edit
                      </button>
                      {available ? (
                        <button
                          type="button"
                          onClick={() => {
                            setRestockTargetId(isEditingRestock ? null : item.id);
                            setRestockDhakaInput('');
                          }}
                          className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border bg-red-50 border-red-200 text-red-700"
                        >
                          Mark sold out
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setRestockTargetId(isEditingRestock ? null : item.id);
                              setRestockDhakaInput(utcIsoToDhakaInput(item.restockAt));
                            }}
                            className="min-h-[36px] px-2.5 py-1 rounded-lg border border-border text-xs font-semibold"
                          >
                            Restock time
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMenuItemAvailability(partnerRestaurant.id, item.id, true, null);
                              if (isEditingRestock) setRestockTargetId(null);
                            }}
                            className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border bg-emerald-50 border-emerald-200 text-emerald-800"
                          >
                            Restore
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {isEditingRestock && (
                    <div className="pt-3 border-t border-border space-y-2.5">
                      <label htmlFor={`restock-${item.id}`} className="block text-xs font-semibold text-ink">
                        Estimated restock (Dhaka time, GMT+6) — optional
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          id={`restock-${item.id}`}
                          type="datetime-local"
                          value={restockDhakaInput}
                          onChange={(e) => setRestockDhakaInput(e.target.value)}
                          className="min-h-[38px] px-2.5 rounded-lg border border-border bg-surface-warm text-xs text-ink"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const utcIso = dhakaLocalInputToUtcIso(restockDhakaInput);
                            setMenuItemAvailability(partnerRestaurant.id, item.id, false, utcIso);
                            setRestockTargetId(null);
                          }}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-semibold"
                        >
                          {available ? 'Confirm sold out' : 'Save estimate'}
                        </button>
                        {!available && item.restockAt && (
                          <button
                            type="button"
                            onClick={() => {
                              setMenuItemAvailability(partnerRestaurant.id, item.id, false, null);
                              setRestockDhakaInput('');
                              setRestockTargetId(null);
                            }}
                            className="min-h-[38px] px-3 py-1.5 rounded-lg border border-border text-xs font-semibold text-ink"
                          >
                            Clear estimate
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setRestockTargetId(null)}
                          className="min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-ink-muted"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* INVENTORY / PANTRY STOCK (Clearly separated from Active Orders) */}
      {activeNav === 'inventory' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-ink">Kitchen stock controls</h2>
            <p className="text-xs sm:text-sm text-ink-muted">
              Manage prep ingredient levels independently from active kitchen orders.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {partnerInventory.map((inv) => (
              <article key={inv.id} className="rounded-2xl border border-border bg-surface-50 p-4 flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-ink truncate">{inv.foodName}</h3>
                    <StatusBadge status={inv.status} size="sm" />
                  </div>
                  <p className="text-xs text-ink-muted tabular-nums">
                    Remaining: <strong className="text-ink">{inv.currentStock} {inv.unit}</strong> (alert ≤ {inv.lowStockThreshold})
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Decrease ${inv.foodName} stock`}
                    onClick={() => updateInventoryStock(inv.id, Math.max(0, inv.currentStock - 1))}
                    className="w-9 h-9 rounded-lg border border-border flex items-center justify-center hover:bg-surface-100"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateInventoryStock(inv.id, inv.currentStock + 10)}
                    className="min-h-[36px] px-3 py-1 rounded-lg bg-ink text-surface-50 text-xs font-semibold"
                  >
                    +10
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* RESERVATIONS (Distinct section) */}
      {activeNav === 'reservations' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-ink">Dining table reservations</h2>
          {partnerReservations.length === 0 ? (
            <p className="text-sm text-ink-muted p-6 rounded-2xl border border-border bg-surface-50">
              No table reservations scheduled for {partnerRestaurant.name} yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {partnerReservations.map((res) => (
                <article key={res.id} className="rounded-2xl border border-border bg-surface-50 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold">#{res.id}</span>
                    <StatusBadge status={res.status} size="sm" />
                  </div>
                  <p className="text-sm font-bold text-ink">{res.guestName} · {res.guests} guests</p>
                  <p className="text-xs text-ink-muted tabular-nums">{res.date} at {res.time} · {res.seating}</p>
                  {res.specialRequest && <p className="text-xs text-amber-900 bg-amber-50 px-2.5 py-1.5 rounded-lg">{res.specialRequest}</p>}
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* REVIEWS */}
      {activeNav === 'reviews' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-ink">Customer reviews</h2>
          <div className="space-y-3">
            {partnerRestaurant.reviews.map((rev) => (
              <article key={rev.id} className="rounded-2xl border border-border bg-surface-50 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-ink">{rev.userName} · {rev.rating}/5</p>
                  <span className="text-xs text-ink-muted">{rev.date}</span>
                </div>
                <p className="text-sm text-ink-muted">{rev.comment}</p>
                {rev.reply ? (
                  <p className="text-xs text-ink bg-surface-warm border border-border rounded-xl p-3">
                    <strong>Kitchen reply:</strong> {rev.reply}
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => setReplyTarget({ id: rev.id, customerName: rev.userName, comment: rev.comment })}
                    className="min-h-[36px] px-3 py-1 rounded-lg border border-border text-xs font-semibold"
                  >
                    Reply
                  </button>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ANALYTICS */}
      {activeNav === 'analytics' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-ink">Sales summary</h2>
          <ChartCard
            title="Popular menu revenue share (Demo baseline)"
            data={partnerRestaurant.menuItems.slice(0, 5).map((item, idx) => ({
              label: item.name,
              value: item.price * Math.max(4, 14 - idx * 2),
            }))}
            valuePrefix="৳"
          />
        </div>
      )}

      {/* SETTINGS */}
      {activeNav === 'settings' && (
        <div className="rounded-2xl border border-border bg-surface-50 p-5 space-y-3 max-w-xl">
          <h2 className="text-base font-bold text-ink">Kitchen operational settings (Demo)</h2>
          <p className="text-sm text-ink-muted">Address: {partnerRestaurant.address}</p>
          <p className="text-sm text-ink-muted">Standard prep & delivery window: {partnerRestaurant.deliveryTime}</p>
          <p className="text-sm text-ink-muted tabular-nums">Minimum basket: {formatBDT(partnerRestaurant.minimumOrder)}</p>
        </div>
      )}

      {/* Modals */}
      <OrderDetailsModal
        order={inspectingOrder}
        onClose={() => setInspectingOrder(null)}
        onAdvanceStatus={(id) => {
          const ord = orders.find((x) => x.id === id);
          if (ord) handleAdvanceTicket(ord);
        }}
      />
      <AddFoodModal
        isOpen={isAddFoodOpen}
        onClose={() => setIsAddFoodOpen(false)}
        restaurantId={partnerRestaurant.id}
        restaurantName={partnerRestaurant.name}
        initialItem={editingDish}
        onSubmit={(item) => {
          if (editingDish) {
            updateMenuItem(partnerRestaurant.id, editingDish.id, item);
          } else {
            addMenuItem(partnerRestaurant.id, item);
          }
        }}
      />
      {replyTarget && (
        <ReplyReviewModal
          isOpen={Boolean(replyTarget)}
          onClose={() => setReplyTarget(null)}
          reviewId={replyTarget.id}
          customerName={replyTarget.customerName}
          comment={replyTarget.comment}
          onReply={(rid, txt) => replyToReview(partnerRestaurant.id, rid, txt)}
        />
      )}
      {rejectOrderTarget && (
        <ConfirmationDialog
          isOpen={Boolean(rejectOrderTarget)}
          title={`Reject order #${rejectOrderTarget.id}?`}
          description="Cancelling a kitchen ticket notifies the customer in this demo session."
          confirmText="Reject order"
          isDestructive
          onConfirm={() => {
            cancelOrder(rejectOrderTarget.id);
            setRejectOrderTarget(null);
          }}
          onCancel={() => setRejectOrderTarget(null)}
        />
      )}
    </AppShell>
  );
};
