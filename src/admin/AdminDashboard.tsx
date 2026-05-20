import {
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  BarChart3,
  Box,
  CheckCircle2,
  Download,
  ExternalLink,
  Gauge,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import type { ReactNode } from 'react';

import type {
  AdminActionId,
  AdminDashboardData,
  AdminDashboardProps,
  AdminLeadStatus,
  AdminMetric,
  AdminOrder,
  AdminOrderStatus,
  AdminPostcodeDatum,
  AdminSourceDatum,
  AdminWaitlistLead,
} from './types';

const currency = new Intl.NumberFormat('en-MY', {
  currency: 'MYR',
  maximumFractionDigits: 0,
  style: 'currency',
});

const defaultData: AdminDashboardData = {
  metrics: [
    { label: "Today's Orders", value: '18', detail: '+6 from yesterday', tone: 'gold' },
    { label: 'Paid', value: '14', detail: 'RM 2,380 captured', tone: 'green' },
    { label: 'Pending', value: '4', detail: '2 require Billplz follow-up', tone: 'yellow' },
    { label: 'Revenue', value: 'RM 2.9k', detail: '86% of daily target', tone: 'gold' },
    { label: 'Conversion', value: '12.8%', detail: 'Waitlist to paid', tone: 'neutral' },
  ],
  batch: {
    batchId: '#007',
    capacity: 42,
    reserved: 36,
    paid: 31,
    packed: 18,
    integrityRadiusKm: 15,
    radiusPassRate: 91,
    nextDispatchWindow: 'Today, 17:00-19:00',
  },
  orders: [
    {
      id: 'UN-1842',
      customer: 'Aisha Rahman',
      postcode: '50480',
      source: 'Registry key',
      amount: 170,
      status: 'paid',
      batch: '#007',
      placedAt: '09:18',
      billplzId: 'BPZ-77A9',
    },
    {
      id: 'UN-1843',
      customer: 'Marcus Lim',
      postcode: '59000',
      source: 'Instagram DM',
      amount: 170,
      status: 'packed',
      batch: '#007',
      placedAt: '10:06',
      billplzId: 'BPZ-77B1',
    },
    {
      id: 'UN-1844',
      customer: 'Nadia Azlan',
      postcode: '60000',
      source: 'Referral',
      amount: 170,
      status: 'pending',
      batch: '#007',
      placedAt: '11:42',
      billplzId: 'BPZ-77C2',
    },
    {
      id: 'UN-1845',
      customer: 'Daniel Teo',
      postcode: '40150',
      source: 'Waitlist',
      amount: 170,
      status: 'failed',
      batch: '#008',
      placedAt: '12:31',
    },
    {
      id: 'UN-1846',
      customer: 'Farah Yusof',
      postcode: '50490',
      source: 'Private circle',
      amount: 340,
      status: 'paid',
      batch: '#007',
      placedAt: '13:08',
      billplzId: 'BPZ-77D8',
    },
  ],
  waitlist: [
    {
      id: 'WL-920',
      name: 'Priya Menon',
      postcode: '59200',
      source: 'Instagram',
      request: 'Private batch',
      status: 'qualified',
      referralCode: 'UNICO_INNER',
      createdAt: '08:54',
    },
    {
      id: 'WL-921',
      name: 'Tengku Haris',
      postcode: '50480',
      source: 'Referral',
      request: 'Corporate 8-box',
      status: 'new',
      referralCode: 'KHAIRI_007',
      createdAt: '10:27',
    },
    {
      id: 'WL-922',
      name: 'Chloe Ong',
      postcode: '47100',
      source: 'Search',
      request: 'Private batch',
      status: 'outside-radius',
      createdAt: '11:11',
    },
    {
      id: 'WL-923',
      name: 'Rizal K',
      postcode: '59100',
      source: 'Member',
      request: 'Atelier visit',
      status: 'invited',
      referralCode: 'BUKIT_PRIVATE',
      createdAt: '12:48',
    },
  ],
  sourceMix: [
    { label: 'Registry', value: 42, detail: 'High intent' },
    { label: 'Instagram', value: 31, detail: 'DM assisted' },
    { label: 'Referral', value: 19, detail: 'Inner circle' },
    { label: 'Search', value: 8, detail: 'Discovery' },
  ],
  postcodeDemand: [
    { postcode: '50480', area: 'Bukit Tunku', demand: 14, integrity: 'inside' },
    { postcode: '59000', area: 'Bangsar', demand: 11, integrity: 'inside' },
    { postcode: '60000', area: 'Damansara', demand: 9, integrity: 'inside' },
    { postcode: '40150', area: 'Shah Alam', demand: 5, integrity: 'watch' },
  ],
  funnel: [
    { label: 'Visitors', value: 1240, detail: '100%' },
    { label: 'Waitlist starts', value: 188, detail: '15.2%' },
    { label: 'Qualified leads', value: 112, detail: '59.5%' },
    { label: 'Paid orders', value: 24, detail: '12.8%' },
  ],
};

const mergeData = (data?: Partial<AdminDashboardData>): AdminDashboardData => ({
  metrics: data?.metrics ?? defaultData.metrics,
  batch: data?.batch ?? defaultData.batch,
  orders: data?.orders ?? defaultData.orders,
  waitlist: data?.waitlist ?? defaultData.waitlist,
  sourceMix: data?.sourceMix ?? defaultData.sourceMix,
  postcodeDemand: data?.postcodeDemand ?? defaultData.postcodeDemand,
  funnel: data?.funnel ?? defaultData.funnel,
});

const metricToneClass: Record<NonNullable<AdminMetric['tone']>, string> = {
  gold: 'border-luxury-gold/30 bg-luxury-gold/10 text-luxury-gold',
  green: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',
  yellow: 'border-amber-300/20 bg-amber-400/10 text-amber-200',
  red: 'border-red-400/20 bg-red-500/10 text-red-300',
  neutral: 'border-white/10 bg-white/[0.03] text-white/80',
};

const orderStatusClass: Record<AdminOrderStatus, string> = {
  paid: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',
  pending: 'border-amber-300/20 bg-amber-400/10 text-amber-200',
  packed: 'border-luxury-gold/30 bg-luxury-gold/10 text-luxury-gold',
  failed: 'border-red-400/20 bg-red-500/10 text-red-300',
  refunded: 'border-white/10 bg-white/[0.04] text-white/50',
};

const leadStatusClass: Record<AdminLeadStatus, string> = {
  new: 'border-white/10 bg-white/[0.04] text-white/70',
  qualified: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',
  invited: 'border-luxury-gold/30 bg-luxury-gold/10 text-luxury-gold',
  'outside-radius': 'border-red-400/20 bg-red-500/10 text-red-300',
};

const integrityClass: Record<AdminPostcodeDatum['integrity'], string> = {
  inside: 'bg-emerald-400',
  watch: 'bg-amber-300',
  outside: 'bg-red-400',
};

const Panel = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <section className={`border border-white/10 bg-white/[0.025] ${className}`}>{children}</section>
);

const SectionHeader = ({
  title,
  eyebrow,
  icon,
}: {
  title: string;
  eyebrow: string;
  icon: ReactNode;
}) => (
  <div className="mb-5 flex items-start justify-between gap-4">
    <div>
      <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.35em] text-luxury-gold/80">{eyebrow}</p>
      <h2 className="text-xl text-luxury-cream">{title}</h2>
    </div>
    <div className="flex h-9 w-9 items-center justify-center border border-luxury-gold/20 bg-luxury-gold/10 text-luxury-gold">
      {icon}
    </div>
  </div>
);

const StatusPill = ({ label, className }: { label: string; className: string }) => (
  <span className={`inline-flex items-center border px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.18em] ${className}`}>
    {label.replace('-', ' ')}
  </span>
);

const AdminButton = ({
  action,
  children,
  icon,
  onClick,
  primary = false,
}: {
  action: AdminActionId;
  children: ReactNode;
  icon: ReactNode;
  onClick?: (action: AdminActionId) => void;
  primary?: boolean;
}) => (
  <button
    type="button"
    onClick={() => onClick?.(action)}
    className={`inline-flex h-10 items-center justify-center gap-2 border px-4 text-[9px] font-bold uppercase tracking-[0.22em] transition-all ${
      primary
        ? 'border-luxury-gold bg-luxury-gold text-luxury-charcoal hover:brightness-110'
        : 'border-white/10 bg-white/[0.03] text-white/65 hover:border-luxury-gold/40 hover:text-luxury-gold'
    }`}
  >
    {icon}
    {children}
  </button>
);

export default function AdminDashboard({
  data,
  title = "L'Unico Operations",
  operatorName = 'Atelier Admin',
  actionSlot,
  onAction,
}: AdminDashboardProps) {
  const dashboard = mergeData(data);
  const reservedPercent = Math.round((dashboard.batch.reserved / dashboard.batch.capacity) * 100);
  const paidPercent = Math.round((dashboard.batch.paid / dashboard.batch.capacity) * 100);
  const packedPercent = Math.round((dashboard.batch.packed / dashboard.batch.capacity) * 100);
  const maxSource = Math.max(...dashboard.sourceMix.map((item) => item.value), 1);
  const maxDemand = Math.max(...dashboard.postcodeDemand.map((item) => item.demand), 1);
  const firstFunnel = dashboard.funnel[0]?.value || 1;

  const handleAction = (action: AdminActionId, payload?: AdminOrder | AdminWaitlistLead) => {
    onAction?.(action, payload);
  };

  return (
    <main className="min-h-screen bg-luxury-charcoal text-luxury-cream">
      <div className="grain-overlay fixed inset-0" />
      <div className="relative mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-6 border-b border-luxury-gold/20 pb-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 border border-luxury-gold/30 bg-luxury-gold/10 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.25em] text-luxury-gold">
                  <span className="h-1.5 w-1.5 rounded-full bg-luxury-gold" />
                  Live Admin Console
                </span>
                <span className="text-[10px] uppercase tracking-[0.25em] text-white/35">Operator: {operatorName}</span>
              </div>
              <h1 className="text-3xl leading-tight sm:text-4xl">
                {title} <span className="italic text-luxury-gold">Control Room.</span>
              </h1>
              <p className="mt-3 max-w-2xl text-[11px] uppercase leading-6 tracking-[0.22em] text-white/40">
                Daily allocations, payment integrity, radius checks, and demand signals for the tiramisu atelier.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <AdminButton action="export-csv" icon={<Download size={14} />} onClick={handleAction}>
                Export CSV
              </AdminButton>
              <AdminButton action="open-billplz" icon={<ExternalLink size={14} />} onClick={handleAction}>
                Open Billplz
              </AdminButton>
              {actionSlot}
            </div>
          </div>
        </header>

        <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {dashboard.metrics.map((metric) => (
            <article key={metric.label} className={`border p-5 ${metricToneClass[metric.tone ?? 'neutral']}`}>
              <p className="mb-4 text-[9px] font-bold uppercase tracking-[0.28em] opacity-70">{metric.label}</p>
              <div className="flex items-end justify-between gap-3">
                <p className="font-serif text-3xl text-luxury-cream">{metric.value}</p>
                <ArrowUpRight size={16} className="mb-1 opacity-60" />
              </div>
              <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-white/40">{metric.detail}</p>
            </article>
          ))}
        </section>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <Panel className="p-5 sm:p-6">
            <SectionHeader eyebrow="Batch Capacity" title={`Batch ${dashboard.batch.batchId} Readiness`} icon={<Gauge size={18} />} />
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_280px]">
              <div className="space-y-5">
                {[
                  { label: 'Reserved', value: dashboard.batch.reserved, percent: reservedPercent, tone: 'bg-luxury-gold' },
                  { label: 'Paid', value: dashboard.batch.paid, percent: paidPercent, tone: 'bg-emerald-400' },
                  { label: 'Packed', value: dashboard.batch.packed, percent: packedPercent, tone: 'bg-white/70' },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-white/45">
                      <span>{item.label}</span>
                      <span>
                        {item.value}/{dashboard.batch.capacity} · {item.percent}%
                      </span>
                    </div>
                    <div className="h-2 border border-white/10 bg-black/30">
                      <div className={`h-full ${item.tone}`} style={{ width: `${Math.min(item.percent, 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="border border-luxury-gold/20 bg-black/20 p-5">
                <div className="mb-4 flex items-center gap-3 text-luxury-gold">
                  <ShieldCheck size={20} />
                  <p className="text-[10px] font-bold uppercase tracking-[0.28em]">Integrity Radius</p>
                </div>
                <p className="font-serif text-4xl">{dashboard.batch.integrityRadiusKm}km</p>
                <p className="mt-2 text-[10px] uppercase leading-5 tracking-[0.2em] text-white/40">
                  {dashboard.batch.radiusPassRate}% of active orders pass thermal delivery radius.
                </p>
                <div className="mt-5 border-t border-white/10 pt-4">
                  <p className="text-[9px] uppercase tracking-[0.28em] text-white/35">Next Dispatch</p>
                  <p className="mt-2 text-sm text-luxury-gold">{dashboard.batch.nextDispatchWindow}</p>
                </div>
              </div>
            </div>
          </Panel>

          <Panel className="p-5 sm:p-6">
            <SectionHeader eyebrow="Admin Actions" title="Operational Shortcuts" icon={<Sparkles size={18} />} />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <AdminButton action="mark-packed" icon={<PackageCheck size={14} />} onClick={handleAction} primary>
                Mark Packed
              </AdminButton>
              <AdminButton action="approve-referral" icon={<BadgeCheck size={14} />} onClick={handleAction}>
                Approve Referral
              </AdminButton>
              <AdminButton action="export-csv" icon={<Download size={14} />} onClick={handleAction}>
                Export Orders
              </AdminButton>
              <AdminButton action="open-billplz" icon={<Banknote size={14} />} onClick={handleAction}>
                Billplz Queue
              </AdminButton>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
              <div>
                <p className="text-[9px] uppercase tracking-[0.28em] text-white/35">SLA</p>
                <p className="mt-2 font-serif text-2xl text-luxury-gold">94%</p>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-[0.28em] text-white/35">Risk</p>
                <p className="mt-2 font-serif text-2xl text-amber-200">2</p>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-[0.28em] text-white/35">Stock</p>
                <p className="mt-2 font-serif text-2xl text-white">6</p>
              </div>
            </div>
          </Panel>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <Panel className="overflow-hidden">
            <div className="p-5 sm:p-6">
              <SectionHeader eyebrow="Orders" title="Today's Paid and Pending Queue" icon={<Box size={18} />} />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="border-y border-white/10 bg-black/20 text-[9px] uppercase tracking-[0.24em] text-white/35">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Order</th>
                    <th className="px-5 py-3 font-semibold">Customer</th>
                    <th className="px-5 py-3 font-semibold">Postcode</th>
                    <th className="px-5 py-3 font-semibold">Source</th>
                    <th className="px-5 py-3 font-semibold">Value</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {dashboard.orders.map((order) => (
                    <tr key={order.id} className="text-sm text-white/75 hover:bg-white/[0.025]">
                      <td className="px-5 py-4">
                        <p className="font-mono text-xs text-luxury-gold">{order.id}</p>
                        <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-white/35">
                          {order.batch} · {order.placedAt}
                        </p>
                      </td>
                      <td className="px-5 py-4">{order.customer}</td>
                      <td className="px-5 py-4 font-mono text-xs">{order.postcode}</td>
                      <td className="px-5 py-4 text-white/55">{order.source}</td>
                      <td className="px-5 py-4 text-luxury-cream">{currency.format(order.amount)}</td>
                      <td className="px-5 py-4">
                        <StatusPill label={order.status} className={orderStatusClass[order.status]} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleAction('mark-packed', order)}
                            className="flex h-8 w-8 items-center justify-center border border-white/10 text-white/45 transition-colors hover:border-luxury-gold/40 hover:text-luxury-gold"
                            aria-label={`Mark ${order.id} packed`}
                          >
                            <PackageCheck size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAction('open-billplz', order)}
                            className="flex h-8 w-8 items-center justify-center border border-white/10 text-white/45 transition-colors hover:border-luxury-gold/40 hover:text-luxury-gold"
                            aria-label={`Open Billplz for ${order.id}`}
                          >
                            <ExternalLink size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel className="overflow-hidden">
            <div className="p-5 sm:p-6">
              <SectionHeader eyebrow="Waitlist Leads" title="Qualification Queue" icon={<Users size={18} />} />
            </div>
            <div className="divide-y divide-white/5">
              {dashboard.waitlist.map((lead) => (
                <article key={lead.id} className="p-5 transition-colors hover:bg-white/[0.025]">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-luxury-cream">{lead.name}</p>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
                        {lead.id} · {lead.createdAt} · {lead.postcode}
                      </p>
                    </div>
                    <StatusPill label={lead.status} className={leadStatusClass[lead.status]} />
                  </div>
                  <div className="mb-4 grid grid-cols-2 gap-3 text-[10px] uppercase tracking-[0.18em] text-white/45">
                    <p>{lead.request}</p>
                    <p>{lead.source}</p>
                    <p className="col-span-2 text-luxury-gold/70">{lead.referralCode ?? 'No referral key'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAction('approve-referral', lead)}
                    className="inline-flex h-9 items-center gap-2 border border-luxury-gold/30 px-3 text-[9px] font-bold uppercase tracking-[0.22em] text-luxury-gold transition-colors hover:bg-luxury-gold hover:text-luxury-charcoal"
                  >
                    <CheckCircle2 size={14} />
                    Approve Referral
                  </button>
                </article>
              ))}
            </div>
          </Panel>
        </div>

        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Panel className="p-5 sm:p-6">
            <SectionHeader eyebrow="Analytics" title="Source Mix" icon={<BarChart3 size={18} />} />
            <div className="space-y-4">
              {dashboard.sourceMix.map((source: AdminSourceDatum) => (
                <div key={source.label}>
                  <div className="mb-2 flex justify-between text-[10px] uppercase tracking-[0.18em] text-white/45">
                    <span>{source.label}</span>
                    <span>{source.value}%</span>
                  </div>
                  <div className="h-2 border border-white/10 bg-black/30">
                    <div className="h-full bg-luxury-gold" style={{ width: `${(source.value / maxSource) * 100}%` }} />
                  </div>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-white/30">{source.detail}</p>
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="p-5 sm:p-6">
            <SectionHeader eyebrow="Postcode Demand" title="Radius Signals" icon={<MapPin size={18} />} />
            <div className="space-y-4">
              {dashboard.postcodeDemand.map((item: AdminPostcodeDatum) => (
                <div key={item.postcode} className="grid grid-cols-[72px_1fr_42px] items-center gap-3">
                  <div>
                    <p className="font-mono text-xs text-luxury-gold">{item.postcode}</p>
                    <p className="mt-1 text-[8px] uppercase tracking-[0.16em] text-white/35">{item.area}</p>
                  </div>
                  <div className="h-2 border border-white/10 bg-black/30">
                    <div className="h-full bg-white/65" style={{ width: `${(item.demand / maxDemand) * 100}%` }} />
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <span className={`h-2 w-2 rounded-full ${integrityClass[item.integrity]}`} />
                    <span className="text-xs text-white/60">{item.demand}</span>
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="p-5 sm:p-6">
            <SectionHeader eyebrow="Funnel Health" title="Conversion Path" icon={<BadgeCheck size={18} />} />
            <div className="space-y-4">
              {dashboard.funnel.map((step) => {
                const percent = Math.round((step.value / firstFunnel) * 100);
                return (
                  <div key={step.label} className="border border-white/10 bg-black/20 p-3">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-white/55">{step.label}</p>
                      <p className="font-serif text-xl text-luxury-cream">{step.value.toLocaleString('en-MY')}</p>
                    </div>
                    <div className="h-1.5 bg-white/10">
                      <div className="h-full bg-luxury-gold" style={{ width: `${Math.min(percent, 100)}%` }} />
                    </div>
                    <p className="mt-2 text-[9px] uppercase tracking-[0.18em] text-luxury-gold/70">{step.detail}</p>
                  </div>
                );
              })}
            </div>
          </Panel>
        </section>
      </div>
    </main>
  );
}

export type { AdminDashboardProps };
