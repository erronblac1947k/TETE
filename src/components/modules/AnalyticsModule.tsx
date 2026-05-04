'use client';

import React from 'react';
import { BarChart2, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StatCard } from '@/components/ui/Card';

export function AnalyticsModule() {
  const { tasks, payments } = useApp();

  const completionRate = tasks.length > 0
    ? Math.round((tasks.filter((t) => t.status === 'completed').length / tasks.length) * 100)
    : 0;

  const byStatus = ['pending', 'in_progress', 'completed', 'overdue'].map((s) => ({
    status: s,
    count: tasks.filter((t) => t.status === s).length,
    pct: tasks.length > 0 ? Math.round((tasks.filter((t) => t.status === s).length / tasks.length) * 100) : 0,
  }));

  const incomingTotal = payments.filter((p) => p.type === 'incoming').reduce((s, p) => s + p.amount, 0);
  const outgoingTotal = payments.filter((p) => p.type === 'outgoing').reduce((s, p) => s + p.amount, 0);
  const netFlow = incomingTotal - outgoingTotal;

  const byCurrency = Array.from(new Set(payments.map((p) => p.currency))).map((currency) => ({
    currency,
    total: payments.filter((p) => p.currency === currency).reduce((s, p) => s + p.amount, 0),
    count: payments.filter((p) => p.currency === currency).length,
  }));

  const STATUS_COLORS: Record<string, string> = {
    completed: 'bg-emerald-500',
    in_progress: 'bg-blue-500',
    pending: 'bg-amber-500',
    overdue: 'bg-red-500',
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Task Completion" value={`${completionRate}%`} color="green" icon={<Activity size={16} />} />
        <StatCard label="Total Incoming" value={`$${incomingTotal.toLocaleString()}`} color="green" icon={<TrendingUp size={16} />} />
        <StatCard label="Total Outgoing" value={`$${outgoingTotal.toLocaleString()}`} color="red" icon={<TrendingDown size={16} />} />
        <StatCard label="Net Flow" value={`${netFlow >= 0 ? '+' : ''}$${netFlow.toLocaleString()}`} color={netFlow >= 0 ? 'green' : 'red'} icon={<BarChart2 size={16} />} />
      </div>

      {/* Task breakdown */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <h3 className="font-semibold text-gray-900 text-sm mb-4">Task Status Breakdown</h3>
        <div className="space-y-3">
          {byStatus.map(({ status, count, pct }) => (
            <div key={status}>
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span className="capitalize font-medium">{status.replace('_', ' ')}</span>
                <span>{count} ({pct}%)</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all ${STATUS_COLORS[status]}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Currency breakdown */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <h3 className="font-semibold text-gray-900 text-sm mb-4">Payment Volume by Currency</h3>
        <div className="space-y-2">
          {byCurrency.map(({ currency, total, count }) => (
            <div key={currency} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
              <div className="flex items-center gap-3">
                <span className="w-10 text-xs font-bold text-gray-600 bg-gray-100 rounded px-1.5 py-0.5 text-center">{currency}</span>
                <span className="text-xs text-gray-500">{count} transaction{count > 1 ? 's' : ''}</span>
              </div>
              <span className="text-sm font-semibold text-gray-900">{total.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
