import type { ReactNode } from 'react';

export type AdminOrderStatus = 'paid' | 'pending' | 'packed' | 'failed' | 'refunded';

export type AdminLeadStatus = 'new' | 'qualified' | 'invited' | 'outside-radius';

export type AdminActionId = 'mark-packed' | 'export-csv' | 'open-billplz' | 'approve-referral';

export interface AdminMetric {
  label: string;
  value: string;
  detail: string;
  tone?: 'gold' | 'green' | 'yellow' | 'red' | 'neutral';
}

export interface AdminOrder {
  id: string;
  customer: string;
  postcode: string;
  source: string;
  amount: number;
  status: AdminOrderStatus;
  batch: string;
  placedAt: string;
  billplzId?: string;
}

export interface AdminWaitlistLead {
  id: string;
  name: string;
  postcode: string;
  source: string;
  request: string;
  status: AdminLeadStatus;
  referralCode?: string;
  createdAt: string;
}

export interface AdminSourceDatum {
  label: string;
  value: number;
  detail: string;
}

export interface AdminPostcodeDatum {
  postcode: string;
  area: string;
  demand: number;
  integrity: 'inside' | 'watch' | 'outside';
}

export interface AdminFunnelStep {
  label: string;
  value: number;
  detail: string;
}

export interface AdminBatchCapacity {
  batchId: string;
  capacity: number;
  reserved: number;
  paid: number;
  packed: number;
  integrityRadiusKm: number;
  radiusPassRate: number;
  nextDispatchWindow: string;
}

export interface AdminDashboardData {
  metrics: AdminMetric[];
  batch: AdminBatchCapacity;
  orders: AdminOrder[];
  waitlist: AdminWaitlistLead[];
  sourceMix: AdminSourceDatum[];
  postcodeDemand: AdminPostcodeDatum[];
  funnel: AdminFunnelStep[];
}

export interface AdminDashboardProps {
  data?: Partial<AdminDashboardData>;
  title?: string;
  operatorName?: string;
  actionSlot?: ReactNode;
  onAction?: (action: AdminActionId, payload?: AdminOrder | AdminWaitlistLead) => void;
}
