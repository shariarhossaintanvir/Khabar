import React, { useEffect, useState } from 'react';
import {
  Activity,
  Bike,
  Calendar,
  CheckCircle2,
  CreditCard,
  FileWarning,
  LayoutDashboard,
  MessageSquare,
  Plus,
  ReceiptText,
  Search,
  ShieldCheck,
  Store,
  Tag,
  Trash2,
  Utensils,
} from 'lucide-react';
import { OrderRecord, useKhabar } from '../../context/KhabarContext';
import { Restaurant, RiderProfile } from '../../data/khabarData';
import { OrderStatus } from '../../security/orderEngine';
import { runSecurityTestSuite } from '../../security/testSecurity';
import { AppShell, NavItemConfig } from '../shared/AppShell';
import { StatCard } from '../shared/StatCard';
import { ChartCard, ChartDataPoint } from '../shared/ChartCard';
import { DataTable, Column } from '../shared/DataTable';
import { FilterBar } from '../shared/FilterBar';
import { StatusBadge } from '../shared/StatusBadge';
import { ConfirmationDialog } from '../shared/ConfirmationDialog';
import {
  AddFoodModal,
  AddRestaurantModal,
  CreateOfferModal,
  GlobalSearchModal,
} from '../admin/AdminModals';

const NEXT_DISPATCH_STATUS: Partial<Record<OrderStatus, { next: OrderStatus; label: string }>> = {
  PLACED: { next: 'CONFIRMED', label: 'Confirm' },
  CONFIRMED: { next: 'PREPARING', label: 'Start prep' },
  PREPARING: { next: 'PICKED_UP', label: 'Hand to rider' },
  PICKED_UP: { next: 'ON_THE_WAY', label: 'Dispatch out' },
  ON_THE_WAY: { next: 'DELIVERED', label: 'Mark delivered' },
};

export const AdminDashboardView: React.FC = () => {
  const {
    authenticatedUser,
    setPortalMode,
    language,
    grantModeratorRole,
    revokeModeratorRole,
    listModerators,
    orders,
    updateOrderStatus,
    cancelOrder,
    assignRiderToOrder,
    restaurants,
    addRestaurant,
    deleteRestaurant,
    toggleRestaurantOpenStatus,
    addMenuItem,
    toggleMenuItemAvailability,
    deleteMenuItem,
    pendingRestaurants,
    approveRestaurant,
    rejectRestaurant,
    requestChangesRestaurant,
    coupons,
    createCoupon,
    deleteCoupon,
    transactions,
    refundTransaction,
    riders,
    updateRiderStatus,
    reservations,
    cancelReservation,
    supportTickets,
    auditLogs,
    formatBDT,
    showToast,
  } = useKhabar();

  const [activeNav, setActiveNav] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedMenuRestId, setSelectedMenuRestId] = useState(restaurants[0]?.id || 'takeout');

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAddRestOpen, setIsAddRestOpen] = useState(false);
  const [isAddFoodOpen, setIsAddFoodOpen] = useState(false);
  const [isCreateOfferOpen, setIsCreateOfferOpen] = useState(false);
  const [suiteResult, setSuiteResult] = useState<{ passed: number; failed: number } | null>(null);
  const [runningSuite, setRunningSuite] = useState(false);

  const [moderatorEmail, setModeratorEmail] = useState('');
  const [moderators, setModerators] = useState<Array<{ user_id: string; email: string; name: string; granted_at: string }>>([]);
  const [roleAuditLogs, setRoleAuditLogs] = useState<Array<{ id: string; target_email: string; role: string; action: 'GRANT' | 'REVOKE'; actor_email: string | null; acted_at: string }>>([]);
  const [modLoading, setModLoading] = useState(false);
  const [modError, setModError] = useState<string | null>(null);

  const loadModerators = async () => {
    setModLoading(true);
    setModError(null);
    try {
      const res = await listModerators();
      if (res.error) {
        setModError(res.error);
      } else {
        setModerators(res.moderators);
        setRoleAuditLogs(res.auditLogs);
      }
    } finally {
      setModLoading(false);
    }
  };

  useEffect(() => {
    if (activeNav === 'moderators') {
      loadModerators();
    }
  }, [activeNav]);

  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmText: string;
    isDestructive?: boolean;
    requireReason?: boolean;
    onConfirm: (reason?: string) => void;
  } | null>(null);

  const activeOrders = orders.filter((o) => !['DELIVERED', 'CANCELLED'].includes(o.status));
  const totalRevenue = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + o.total, 0);

  const navItems: NavItemConfig[] = [
    { id: 'overview', label: 'Operations overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders & dispatch', icon: <ReceiptText className="w-4 h-4" />, badge: activeOrders.length },
    { id: 'restaurants', label: 'Restaurants', icon: <Store className="w-4 h-4" /> },
    {
      id: 'approvals',
      label: 'Onboarding queue',
      icon: <FileWarning className="w-4 h-4" />,
      badge: pendingRestaurants.filter((p) => p.status === 'PENDING').length,
      badgeColor: 'amber',
    },
    { id: 'menu', label: 'Menu catalog', icon: <Utensils className="w-4 h-4" /> },
    { id: 'riders', label: 'Rider fleet', icon: <Bike className="w-4 h-4" /> },
    { id: 'reservations', label: 'Reservations', icon: <Calendar className="w-4 h-4" /> },
    { id: 'coupons', label: 'Vouchers', icon: <Tag className="w-4 h-4" /> },
    { id: 'payments', label: 'Payments', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'support', label: 'Support tickets', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'moderators', label: language === 'bn' ? 'মডারেটর' : 'Moderators', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'security-audit', label: 'Security & audit', icon: <ShieldCheck className="w-4 h-4" /> },
  ];

  const weeklyChartData: ChartDataPoint[] = [
    { label: 'Sat', value: 18400, tooltipInfo: 'Demo baseline' },
    { label: 'Sun', value: 21200, tooltipInfo: 'Demo baseline' },
    { label: 'Mon', value: 16900, tooltipInfo: 'Demo baseline' },
    { label: 'Tue', value: 19800, tooltipInfo: 'Demo baseline' },
    { label: 'Wed', value: 24500, tooltipInfo: 'Demo baseline' },
    { label: 'Thu', value: 29100, tooltipInfo: 'Demo baseline' },
    { label: 'Today', value: Math.max(totalRevenue, 12500), tooltipInfo: 'Live session orders' },
  ];

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      !searchTerm.trim() ||
      o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.restaurantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.deliveryArea.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAdvanceOrder = (order: OrderRecord) => {
    const next = NEXT_DISPATCH_STATUS[order.status];
    if (next) updateOrderStatus(order.id, next.next);
  };

  const handleAssignCourier = (order: OrderRecord) => {
    const onlineRider = riders.find((r) => r.status === 'ONLINE') || riders[0];
    if (!onlineRider) return;
    assignRiderToOrder(order.id, onlineRider.name, onlineRider.phone);
  };

  const renderOrderActions = (order: OrderRecord) => {
    const next = NEXT_DISPATCH_STATUS[order.status];
    return (
      <div className="flex flex-wrap items-center gap-1.5 justify-end">
        {next && (
          <button
            type="button"
            onClick={() => handleAdvanceOrder(order)}
            className="min-h-[34px] px-2.5 py-1 rounded-lg bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700"
          >
            {next.label}
          </button>
        )}
        {!order.riderName && !['DELIVERED', 'CANCELLED'].includes(order.status) && (
          <button
            type="button"
            onClick={() => handleAssignCourier(order)}
            className="min-h-[34px] px-2.5 py-1 rounded-lg border border-border bg-surface-50 text-xs font-semibold text-ink hover:border-border-strong"
          >
            Assign rider
          </button>
        )}
        {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
          <button
            type="button"
            onClick={() =>
              setConfirmState({
                isOpen: true,
                title: `Cancel order #${order.id}?`,
                description: `Customer ${order.customerName} (${order.restaurantName}) will be notified in the local session.`,
                confirmText: 'Cancel order',
                isDestructive: true,
                onConfirm: () => {
                  cancelOrder(order.id);
                  setConfirmState(null);
                },
              })
            }
            className="min-h-[34px] px-2.5 py-1 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100"
          >
            Cancel
          </button>
        )}
      </div>
    );
  };

  const orderColumns: Column<OrderRecord>[] = [
    {
      header: 'Order',
      accessor: (o) => (
        <div>
          <span className="font-mono text-xs font-bold text-ink">#{o.id}</span>
          <p className="text-[11px] text-ink-muted">{o.placedAt}</p>
        </div>
      ),
    },
    {
      header: 'Kitchen',
      accessor: (o) => (
        <div>
          <p className="font-semibold text-ink">{o.restaurantName}</p>
          <p className="text-xs text-ink-muted">{o.items.reduce((s, i) => s + i.quantity, 0)} items</p>
        </div>
      ),
    },
    {
      header: 'Customer & area',
      accessor: (o) => (
        <div>
          <p className="font-medium text-ink">{o.customerName}</p>
          <p className="text-xs text-ink-muted">{o.deliveryArea}</p>
        </div>
      ),
    },
    {
      header: 'Rider',
      accessor: (o) => (
        <span className="text-xs text-ink-muted">{o.riderName || 'Unassigned'}</span>
      ),
    },
    {
      header: 'Total',
      align: 'right',
      accessor: (o) => (
        <div className="text-right">
          <p className="font-semibold text-ink tabular-nums">{formatBDT(o.total)}</p>
          <p className="text-[11px] text-ink-muted">{o.paymentMethod}</p>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: (o) => <StatusBadge status={o.status} size="sm" />,
    },
    {
      header: 'Actions',
      align: 'right',
      accessor: renderOrderActions,
    },
  ];

  const handleRunSecurityTests = async () => {
    setRunningSuite(true);
    try {
      const res = await runSecurityTestSuite();
      setSuiteResult(res);
      showToast(`Security checks finished: ${res.passed} passed, ${res.failed} failed`, res.failed === 0 ? 'success' : 'error');
    } finally {
      setRunningSuite(false);
    }
  };

  const selectedMenuRestaurant = restaurants.find((r) => r.id === selectedMenuRestId) || restaurants[0];

  if (authenticatedUser?.role !== 'ADMIN') {
    const isBn = language === 'bn';
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-surface-warm">
        <div className="max-w-md w-full bg-surface border border-border rounded-2xl p-6 text-center shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-lg text-ink">
            {isBn ? 'অ্যাডমিন কনসোলে প্রবেশাধিকার নেই' : 'Admin Console Access Denied'}
          </h2>
          <p className="text-sm text-ink-muted">
            {isBn
              ? 'এই পোর্টালে প্রবেশের জন্য অনুমোদিত অ্যাডমিন অ্যাকাউন্ট দিয়ে সাইন ইন করুন।'
              : 'Please sign in with an authorized administrator account to access the Admin Console.'}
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

  return (
    <AppShell
      portal="admin"
      portalBadge="Admin Ops"
      portalTitle="Khabar Operations"
      navItems={navItems}
      activeNavId={activeNav}
      onNavSelect={(id) => {
        setActiveNav(id);
        setSearchTerm('');
      }}
      headerControls={
        <button
          type="button"
          onClick={() => setIsSearchOpen(true)}
          className="min-h-[38px] px-3 py-1.5 rounded-xl border border-border bg-surface-warm text-xs font-semibold text-ink inline-flex items-center gap-1.5 hover:border-border-strong"
        >
          <Search className="w-3.5 h-3.5 text-ink-muted" />
          <span className="hidden sm:inline">Quick search</span>
        </button>
      }
    >
      {/* OVERVIEW */}
      {activeNav === 'overview' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-ink">Operations overview</h2>
              <p className="text-xs sm:text-sm text-ink-muted">
                Live demo session orders combined with seeded baseline operations data.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('orders')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-brand-600 text-white text-xs sm:text-sm font-semibold hover:bg-brand-700"
            >
              Open dispatch queue ({activeOrders.length})
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Active orders"
              value={activeOrders.length}
              icon={<ReceiptText className="w-4 h-4" />}
              subtext="Live session dispatch"
              onClick={() => setActiveNav('orders')}
            />
            <StatCard
              title="Session order volume"
              value={formatBDT(totalRevenue)}
              icon={<CreditCard className="w-4 h-4" />}
              accent="emerald"
              subtext={`${orders.length} demo records`}
            />
            <StatCard
              title="Partner kitchens"
              value={restaurants.length}
              icon={<Store className="w-4 h-4" />}
              subtext={`${restaurants.filter((r) => r.isOpen).length} open right now`}
              onClick={() => setActiveNav('restaurants')}
            />
            <StatCard
              title="Online riders"
              value={riders.filter((r) => r.status === 'ONLINE').length}
              icon={<Bike className="w-4 h-4" />}
              accent="blue"
              subtext={`${riders.length} demo couriers`}
              onClick={() => setActiveNav('riders')}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7">
              <ChartCard
                title="Weekly order value (Demo baseline + today)"
                subtitle="Simulated 7-day trend plus live demo order updates"
                data={weeklyChartData}
                type="area"
                valuePrefix="৳"
              />
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-border bg-surface-50 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-ink">Needs dispatch</h3>
                <button
                  type="button"
                  onClick={() => setActiveNav('orders')}
                  className="min-h-[36px] px-2 text-xs font-semibold text-brand-700 hover:underline inline-flex items-center"
                >
                  View all
                </button>
              </div>
              {activeOrders.length === 0 ? (
                <p className="text-sm text-ink-muted py-6 text-center">No active orders waiting for dispatch.</p>
              ) : (
                <div className="space-y-2.5">
                  {activeOrders.slice(0, 4).map((o) => {
                    const next = NEXT_DISPATCH_STATUS[o.status];
                    return (
                      <div key={o.id} className="p-3 rounded-xl border border-border bg-surface-warm flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-ink">#{o.id}</span>
                            <StatusBadge status={o.status} size="sm" />
                          </div>
                          <p className="text-xs text-ink-muted truncate mt-1">
                            {o.restaurantName} → {o.deliveryArea}
                          </p>
                        </div>
                        {next && (
                          <button
                            type="button"
                            onClick={() => handleAdvanceOrder(o)}
                            className="min-h-[36px] px-3 py-1 rounded-lg bg-brand-600 text-white text-xs font-semibold shrink-0 hover:bg-brand-700"
                          >
                            {next.label}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ORDERS & DISPATCH */}
      {activeNav === 'orders' && (
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-bold text-ink">Orders & dispatch queue</h2>
            <p className="text-xs sm:text-sm text-ink-muted">
              Search orders by ID, kitchen, or Dhaka area and trigger stage transitions or rider assignment.
            </p>
          </div>

          <FilterBar
            searchPlaceholder="Search #order ID, customer, kitchen, area..."
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            activeChip={statusFilter}
            onChipSelect={setStatusFilter}
            filterChips={[
              { id: 'ALL', label: 'All', count: orders.length },
              { id: 'CONFIRMED', label: 'Confirmed', count: orders.filter((o) => o.status === 'CONFIRMED').length },
              { id: 'PREPARING', label: 'Preparing', count: orders.filter((o) => o.status === 'PREPARING').length },
              { id: 'PICKED_UP', label: 'Picked up', count: orders.filter((o) => o.status === 'PICKED_UP').length },
              { id: 'ON_THE_WAY', label: 'On the way', count: orders.filter((o) => o.status === 'ON_THE_WAY').length },
              { id: 'DELIVERED', label: 'Delivered', count: orders.filter((o) => o.status === 'DELIVERED').length },
            ]}
          />

          <DataTable
            columns={orderColumns}
            data={filteredOrders}
            keyExtractor={(o) => o.id}
            renderMobileCard={(o) => (
              <article className="rounded-2xl border border-border bg-surface-50 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-ink">#{o.id}</span>
                      <StatusBadge status={o.status} size="sm" />
                    </div>
                    <p className="text-sm font-bold text-ink mt-1">{o.restaurantName}</p>
                    <p className="text-xs text-ink-muted">{o.customerName} · {o.deliveryArea}</p>
                  </div>
                  <p className="font-semibold text-sm text-ink tabular-nums">{formatBDT(o.total)}</p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
                  <span className="text-xs text-ink-muted">{o.riderName || 'No rider assigned'}</span>
                  {renderOrderActions(o)}
                </div>
              </article>
            )}
          />
        </div>
      )}

      {/* RESTAURANTS */}
      {activeNav === 'restaurants' && (
        <div className="space-y-5">
          <FilterBar
            searchPlaceholder="Search partner restaurants..."
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            actionButton={{
              label: 'Add kitchen',
              icon: <Plus className="w-4 h-4" />,
              onClick: () => setIsAddRestOpen(true),
            }}
          />

          <DataTable
            columns={[
              {
                header: 'Kitchen',
                accessor: (r) => (
                  <div>
                    <p className="font-semibold text-ink">{r.name}</p>
                    <p className="text-xs text-ink-muted">{r.address}</p>
                  </div>
                ),
              },
              { header: 'Cuisine', accessor: (r) => r.cuisine.join(', ') },
              {
                header: 'Fee / Min',
                accessor: (r) => (
                  <span className="tabular-nums text-xs">
                    {r.deliveryFee === 0 ? 'Free' : formatBDT(r.deliveryFee)} · min {formatBDT(r.minimumOrder)}
                  </span>
                ),
              },
              {
                header: 'Status',
                accessor: (r) => <StatusBadge status={r.isOpen ? 'OPEN' : 'CLOSED'} size="sm" />,
              },
              {
                header: 'Actions',
                align: 'right',
                accessor: (r) => (
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => toggleRestaurantOpenStatus(r.id)}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg border border-border text-xs font-semibold text-ink hover:border-border-strong"
                    >
                      {r.isOpen ? 'Set closed' : 'Set open'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmState({
                          isOpen: true,
                          title: `Remove ${r.name}?`,
                          description: 'This removes the restaurant from the local session directory.',
                          confirmText: 'Remove',
                          isDestructive: true,
                          onConfirm: () => {
                            deleteRestaurant(r.id);
                            setConfirmState(null);
                          },
                        })
                      }
                      aria-label={`Remove ${r.name}`}
                      className="min-w-[34px] min-h-[34px] rounded-lg border border-red-200 bg-red-50 text-red-700 inline-flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ),
              },
            ]}
            data={restaurants.filter(
              (r) =>
                !searchTerm.trim() ||
                r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                r.address.toLowerCase().includes(searchTerm.toLowerCase())
            )}
            keyExtractor={(r) => r.id}
          />
        </div>
      )}

      {/* APPROVALS */}
      {activeNav === 'approvals' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-ink">Partner onboarding queue</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingRestaurants.map((app) => (
              <article key={app.id} className="rounded-2xl border border-border bg-surface-50 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-ink">{app.name}</h3>
                    <p className="text-xs text-ink-muted">
                      {app.ownerName} · {app.area}, {app.city}
                    </p>
                  </div>
                  <StatusBadge status={app.status} size="sm" />
                </div>
                <p className="text-xs text-ink-muted">
                  Trade license: <span className="font-mono text-ink">{app.tradeLicenseNumber}</span> · Submitted {app.submittedDate}
                </p>
                {app.status === 'PENDING' && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => approveRestaurant(app.id)}
                      className="min-h-[36px] px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmState({
                          isOpen: true,
                          title: `Request edits from ${app.name}`,
                          description: 'Add notes specifying missing compliance items.',
                          confirmText: 'Send note',
                          requireReason: true,
                          onConfirm: (notes) => {
                            requestChangesRestaurant(app.id, notes || 'Please verify license scan.');
                            setConfirmState(null);
                          },
                        })
                      }
                      className="min-h-[36px] px-3 py-1 rounded-lg border border-border text-xs font-semibold text-ink"
                    >
                      Request edits
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmState({
                          isOpen: true,
                          title: `Reject ${app.name}?`,
                          description: 'Provide a clear reason for this onboarding application.',
                          confirmText: 'Reject',
                          isDestructive: true,
                          requireReason: true,
                          onConfirm: (reason) => {
                            rejectRestaurant(app.id, reason);
                            setConfirmState(null);
                          },
                        })
                      }
                      className="min-h-[36px] px-3 py-1 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-semibold"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {/* MENU CATALOG */}
      {activeNav === 'menu' && selectedMenuRestaurant && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="admin-menu-rest" className="text-xs font-semibold text-ink">Kitchen:</label>
              <select
                id="admin-menu-rest"
                value={selectedMenuRestaurant.id}
                onChange={(e) => setSelectedMenuRestId(e.target.value)}
                className="min-h-[40px] px-3 rounded-xl border border-border bg-surface-50 text-sm text-ink"
              >
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setIsAddFoodOpen(true)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add dish</span>
            </button>
          </div>

          <DataTable
            columns={[
              { header: 'Dish', accessor: (m) => <span className="font-semibold text-ink">{m.name}</span> },
              { header: 'Section', accessor: (m) => m.category },
              { header: 'Price', align: 'right', accessor: (m) => <span className="tabular-nums font-semibold">{formatBDT(m.price)}</span> },
              {
                header: 'Availability',
                accessor: (m) => <StatusBadge status={m.isAvailable === false ? 'OUT_OF_STOCK' : 'IN_STOCK'} size="sm" />,
              },
              {
                header: 'Actions',
                align: 'right',
                accessor: (m) => (
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => toggleMenuItemAvailability(selectedMenuRestaurant.id, m.id)}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg border border-border text-xs font-semibold"
                    >
                      {m.isAvailable === false ? 'Mark available' : 'Mark sold out'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMenuItem(selectedMenuRestaurant.id, m.id)}
                      aria-label={`Delete ${m.name}`}
                      className="min-w-[34px] min-h-[34px] rounded-lg border border-red-200 bg-red-50 text-red-700 inline-flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ),
              },
            ]}
            data={selectedMenuRestaurant.menuItems}
            keyExtractor={(m) => m.id}
          />
        </div>
      )}

      {/* RIDERS */}
      {activeNav === 'riders' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-ink">Rider fleet (Demo)</h2>
          <DataTable
            columns={[
              { header: 'Rider', accessor: (r: RiderProfile) => <div><p className="font-semibold text-ink">{r.name}</p><p className="text-xs text-ink-muted">{r.phone}</p></div> },
              { header: 'Zone', accessor: (r) => r.zone },
              { header: 'Vehicle', accessor: (r) => `${r.vehicleType} (${r.vehicleModel})` },
              { header: 'Trips', align: 'right', accessor: (r) => <span className="tabular-nums">{r.completedDeliveries}</span> },
              { header: 'Status', accessor: (r) => <StatusBadge status={r.status} size="sm" /> },
              {
                header: 'Toggle',
                align: 'right',
                accessor: (r) => (
                  <button
                    type="button"
                    onClick={() => updateRiderStatus(r.id, r.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE')}
                    className="min-h-[34px] px-3 py-1 rounded-lg border border-border text-xs font-semibold text-ink"
                  >
                    {r.status === 'ONLINE' ? 'Set offline' : 'Set online'}
                  </button>
                ),
              },
            ]}
            data={riders}
            keyExtractor={(r) => r.id}
          />
        </div>
      )}

      {/* RESERVATIONS */}
      {activeNav === 'reservations' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-ink">Table reservations</h2>
          <DataTable
            columns={[
              { header: 'Booking ID', accessor: (res) => <span className="font-mono text-xs font-bold">#{res.id}</span> },
              { header: 'Kitchen', accessor: (res) => res.restaurantName },
              { header: 'Guest', accessor: (res) => `${res.guestName} (${res.guests}p)` },
              { header: 'Date & time', accessor: (res) => <span className="tabular-nums">{res.date} · {res.time}</span> },
              { header: 'Status', accessor: (res) => <StatusBadge status={res.status} size="sm" /> },
              {
                header: 'Action',
                align: 'right',
                accessor: (res) =>
                  res.status === 'CONFIRMED' ? (
                    <button
                      type="button"
                      onClick={() => cancelReservation(res.id)}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  ) : null,
              },
            ]}
            data={reservations}
            keyExtractor={(res) => res.id}
          />
        </div>
      )}

      {/* VOUCHERS */}
      {activeNav === 'coupons' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-ink">Promo vouchers</h2>
            <button
              type="button"
              onClick={() => setIsCreateOfferOpen(true)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create voucher</span>
            </button>
          </div>
          <DataTable
            columns={[
              { header: 'Code', accessor: (c) => <span className="font-mono font-bold text-ink">{c.code}</span> },
              { header: 'Offer', accessor: (c) => c.badge },
              { header: 'Min order', align: 'right', accessor: (c) => <span className="tabular-nums">{formatBDT(c.minOrder)}</span> },
              { header: 'Status', accessor: (c) => <StatusBadge status={c.status === 'AVAILABLE' ? 'ACTIVE' : 'CLOSED'} size="sm" /> },
              {
                header: 'Action',
                align: 'right',
                accessor: (c) => (
                  <button
                    type="button"
                    onClick={() => deleteCoupon(c.code)}
                    className="min-h-[34px] px-2.5 py-1 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-semibold"
                  >
                    Delete
                  </button>
                ),
              },
            ]}
            data={coupons}
            keyExtractor={(c) => c.code}
          />
        </div>
      )}

      {/* PAYMENTS */}
      {activeNav === 'payments' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-ink">Payment transactions (Demo ledger)</h2>
          <DataTable
            columns={[
              { header: 'Ref', accessor: (tx) => <span className="font-mono text-xs">{tx.transactionReference}</span> },
              { header: 'Order', accessor: (tx) => <span className="font-mono text-xs font-bold">#{tx.orderId}</span> },
              { header: 'Method', accessor: (tx) => tx.method },
              { header: 'Amount', align: 'right', accessor: (tx) => <span className="tabular-nums font-semibold">{formatBDT(tx.amount)}</span> },
              { header: 'Status', accessor: (tx) => <StatusBadge status={tx.status} size="sm" /> },
              {
                header: 'Action',
                align: 'right',
                accessor: (tx) =>
                  tx.status === 'SUCCESS' ? (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmState({
                          isOpen: true,
                          title: `Issue demo refund for #${tx.orderId}?`,
                          description: `Refund ${formatBDT(tx.amount)} (${tx.method}) in the local demo ledger.`,
                          confirmText: 'Issue refund',
                          isDestructive: true,
                          requireReason: true,
                          onConfirm: (reason) => {
                            refundTransaction(tx.id, reason || 'Admin refund');
                            setConfirmState(null);
                          },
                        })
                      }
                      className="min-h-[34px] px-2.5 py-1 rounded-lg border border-border text-xs font-semibold"
                    >
                      Refund
                    </button>
                  ) : null,
              },
            ]}
            data={transactions}
            keyExtractor={(tx) => tx.id}
          />
        </div>
      )}

      {/* SUPPORT */}
      {activeNav === 'support' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-ink">Customer support tickets</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {supportTickets.map((tck) => (
              <article key={tck.id} className="rounded-2xl border border-border bg-surface-50 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-ink-muted">#{tck.id}</span>
                  <StatusBadge status={tck.status} size="sm" />
                </div>
                <h3 className="text-sm font-bold text-ink">{tck.subject}</h3>
                <p className="text-xs text-ink-muted">{tck.message}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* SECURITY & AUDIT */}
      {activeNav === 'moderators' && (
        <div className="space-y-6">
          <div className="bg-surface border border-border rounded-2xl p-6 space-y-4">
            <div>
              <h3 className="font-display font-bold text-base text-ink">
                {language === 'bn' ? 'মডারেটর অ্যাক্সেস পরিচালনা' : 'Moderator Access Management'}
              </h3>
              <p className="text-xs text-ink-muted mt-1">
                {language === 'bn'
                  ? 'শুধুমাত্র অ্যাডমিন নিবন্ধিত অ্যাকাউন্টে মডারেটর ভূমিকা দিতে বা বাতিল করতে পারেন। প্রতিটি পরিবর্তন অডিট লগে সংরক্ষিত হয়।'
                  : 'Only Admins can grant or revoke the limited MODERATOR role for existing accounts. Every change is recorded in the role audit log.'}
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setModError(null);
                setModLoading(true);
                try {
                  const res = await grantModeratorRole(moderatorEmail);
                  if (!res.success) {
                    setModError(res.error || 'Failed to grant Moderator role');
                  } else {
                    setModeratorEmail('');
                    await loadModerators();
                  }
                } finally {
                  setModLoading(false);
                }
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <input
                type="email"
                value={moderatorEmail}
                onChange={(e) => setModeratorEmail(e.target.value)}
                placeholder={language === 'bn' ? 'ব্যবহারকারীর ইমেইল লিখুন...' : 'Enter user email to grant Moderator...'}
                required
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-border bg-surface-warm text-sm focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600"
              />
              <button
                type="submit"
                disabled={modLoading}
                className="px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold transition-colors disabled:opacity-50"
              >
                {language === 'bn' ? 'মডারেটর যুক্ত করুন' : 'Grant Moderator'}
              </button>
            </form>

            {modError && (
              <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {modError}
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-ink uppercase tracking-wider">
                {language === 'bn' ? 'সক্রিয় মডারেটর' : 'Active Moderators'} ({moderators.length})
              </h4>
              {moderators.length === 0 ? (
                <p className="text-xs text-ink-muted py-3">
                  {language === 'bn' ? 'কোনো সক্রিয় মডারেটর নেই।' : 'No active moderators assigned.'}
                </p>
              ) : (
                <div className="divide-y divide-border border border-border rounded-xl overflow-hidden">
                  {moderators.map((m) => (
                    <div key={m.user_id} className="p-3 flex items-center justify-between gap-3 bg-surface">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink truncate">{m.name}</p>
                        <p className="text-xs text-ink-muted truncate">{m.email}</p>
                      </div>
                      <button
                        type="button"
                        disabled={modLoading}
                        onClick={async () => {
                          setModLoading(true);
                          const res = await revokeModeratorRole(m.user_id);
                          if (!res.success) {
                            setModError(res.error || 'Failed to revoke Moderator role');
                            setModLoading(false);
                          } else {
                            await loadModerators();
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors disabled:opacity-50"
                      >
                        {language === 'bn' ? 'বাতিল করুন' : 'Revoke'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-surface border border-border rounded-2xl p-6 space-y-3">
            <h4 className="text-xs font-bold text-ink uppercase tracking-wider">
              {language === 'bn' ? 'রোল পরিবর্তনের অডিট লগ' : 'Role Grant / Revoke Audit Log'}
            </h4>
            {roleAuditLogs.length === 0 ? (
              <p className="text-xs text-ink-muted">
                {language === 'bn' ? 'এখনো কোনো রোল পরিবর্তন রেকর্ড হয়নি।' : 'No role changes recorded yet.'}
              </p>
            ) : (
              <div className="divide-y divide-border border border-border rounded-xl overflow-hidden text-xs">
                {roleAuditLogs.map((log) => (
                  <div key={log.id} className="p-3 flex flex-wrap items-center justify-between gap-2 bg-surface">
                    <div>
                      <span className={`inline-block px-2 py-0.5 rounded font-bold mr-2 ${log.action === 'GRANT' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                        {log.action}
                      </span>
                      <span className="font-semibold text-ink">{log.role}</span>
                      <span className="text-ink-muted"> → {log.target_email || 'Unknown'}</span>
                    </div>
                    <div className="text-ink-muted">
                      {log.actor_email ? `by ${log.actor_email} · ` : ''}
                      {new Date(log.acted_at).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeNav === 'security-audit' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-border bg-surface-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-ink flex items-center gap-2">
                <Activity className="w-4 h-4 text-brand-700" />
                <span>Client security verification suite</span>
              </h2>
              <p className="text-xs text-ink-muted mt-1">
                Runs PBKDF2 hashing, RBAC, rate-limiting, validation, and pricing engine unit checks in browser.
              </p>
              {suiteResult && (
                <p className="text-xs font-semibold text-emerald-800 mt-2 inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Last run: {suiteResult.passed} passed, {suiteResult.failed} failed
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleRunSecurityTests}
              disabled={runningSuite}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-brand-600 text-white text-xs sm:text-sm font-semibold hover:bg-brand-700 disabled:opacity-60 shrink-0"
            >
              {runningSuite ? 'Running checks...' : 'Run security checks'}
            </button>
          </div>

          <DataTable
            columns={[
              { header: 'Timestamp', accessor: (l) => <span className="font-mono text-xs text-ink-muted">{new Date(l.timestamp).toLocaleTimeString()}</span> },
              { header: 'Event', accessor: (l) => <span className="font-mono text-xs font-semibold">{l.action}</span> },
              { header: 'Actor', accessor: (l) => `${l.actorName} (${l.actorRole})` },
              { header: 'Result', accessor: (l) => <StatusBadge status={l.status === 'SUCCESS' ? 'SUCCESS' : 'FAILED'} size="sm" /> },
              {
                header: 'Detail',
                accessor: (l) => (
                  <span className="text-xs text-ink-muted">
                    {l.details ? Object.entries(l.details).map(([k, v]) => `${k}: ${v}`).join(' · ') : '—'}
                  </span>
                ),
              },
            ]}
            data={auditLogs.slice(0, 25)}
            keyExtractor={(l) => l.id}
          />
        </div>
      )}

      {/* Modals */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        orders={orders}
        restaurants={restaurants}
        riders={riders}
        onSelectOrder={() => setActiveNav('orders')}
        onSelectRestaurant={() => setActiveNav('restaurants')}
        onSelectRider={() => setActiveNav('riders')}
      />
      <AddRestaurantModal
        isOpen={isAddRestOpen}
        onClose={() => setIsAddRestOpen(false)}
        onSubmit={(rest: Omit<Restaurant, 'id'>) => addRestaurant(rest)}
      />
      {selectedMenuRestaurant && (
        <AddFoodModal
          isOpen={isAddFoodOpen}
          onClose={() => setIsAddFoodOpen(false)}
          restaurantId={selectedMenuRestaurant.id}
          restaurantName={selectedMenuRestaurant.name}
          onSubmit={(item) => addMenuItem(selectedMenuRestaurant.id, item)}
        />
      )}
      <CreateOfferModal
        isOpen={isCreateOfferOpen}
        onClose={() => setIsCreateOfferOpen(false)}
        onSubmit={(coupon) => createCoupon(coupon)}
      />
      {confirmState && (
        <ConfirmationDialog
          isOpen={confirmState.isOpen}
          title={confirmState.title}
          description={confirmState.description}
          confirmText={confirmState.confirmText}
          isDestructive={confirmState.isDestructive}
          requireReason={confirmState.requireReason}
          onConfirm={confirmState.onConfirm}
          onCancel={() => setConfirmState(null)}
        />
      )}
    </AppShell>
  );
};
