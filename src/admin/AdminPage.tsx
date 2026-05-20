import { useEffect, useState } from 'react';
import AdminDashboard from './AdminDashboard';
import type { AdminDashboardData } from './types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:4000';

export default function AdminPage() {
  const [data, setData] = useState<Partial<AdminDashboardData> | undefined>();
  const [status, setStatus] = useState<'loading' | 'ready' | 'offline'>('loading');

  useEffect(() => {
    let isMounted = true;

    fetch(`${API_BASE_URL}/api/admin/dashboard`)
      .then((response) => {
        if (!response.ok) throw new Error(`Admin API returned ${response.status}`);
        return response.json() as Promise<AdminDashboardData>;
      })
      .then((dashboardData) => {
        if (!isMounted) return;
        setData(dashboardData);
        setStatus('ready');
      })
      .catch(() => {
        if (!isMounted) return;
        setStatus('offline');
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <AdminDashboard
      data={data}
      operatorName="Khairi"
      actionSlot={
        <span className={`inline-flex h-10 items-center border px-3 text-[9px] font-bold uppercase tracking-[0.22em] ${
          status === 'ready'
            ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300'
            : status === 'loading'
              ? 'border-amber-300/20 bg-amber-400/10 text-amber-200'
              : 'border-red-400/20 bg-red-500/10 text-red-300'
        }`}
        >
          API {status}
        </span>
      }
    />
  );
}
