'use client';

import React from 'react';
import { TrendingUp, TrendingDown, AlertTriangle, Clock, CheckCircle2, DollarSign } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StatCard } from '@/components/ui/Card';
import { Badge, statusBadge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/lib/formatters';

export function DashboardModule() {
  const { tasks, payments, alerts, people, users } = useApp();

  const totalReceivable = payments
    .filter((p) => p.type === 'incoming' && p.status !== 'completed')
    .reduce((sum, p) => sum + (p.currency === 'USD' ? p.amount : p.amount), 0);

  const totalPayable = payments
    .filter((p) => p.type === 'outgoing' && p.status !== 'completed')
    .reduce((sum, p) => sum + p.amount, 0);

  const overdueTasks = tasks.filter((t) => t.status === 'overdue').length;
  const highRiskPayments = payments.filter((p) => p.status === 'overdue' || p.status === 'failed').length;
  const pendingTasks = tasks.filter((t) => t.status === 'pending').length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;

  const recentTasks = [...tasks].sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 4);
  const recentPayments = [...payments].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 4);

  const getPerson = (id: string) => people.find((p) => p.id === id);
  const getUser = (id: string) => users.find((u) => u.id === id);

  return (
    <div className="space-y-5">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="Receivable"
          value={`$${totalReceivable.toLocaleString()}`}
          sub="pending incoming"
          color="green"
          icon={<TrendingUp size={16} />}
        />
        <StatCard
          label="Payable"
          value={`$${totalPayable.toLocaleString()}`}
          sub="pending outgoing"
          color="red"
          icon={<TrendingDown size={16} />}
        />
        <StatCard
          label="Overdue Tasks"
          value={overdueTasks}
          sub={`${pendingTasks} pending`}
          color="amber"
          icon={<Clock size={16} />}
        />
        <StatCard
          label="High-Risk Payments"
          value={highRiskPayments}
          sub={`${alerts.length} total alerts`}
          color="red"
          icon={<AlertTriangle size={16} />}
        />
      </div>

      {/* Secondary row */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          label="Total People"
          value={people.length}
          sub={`${people.filter((p) => p.type === 'client').length} clients`}
          color="blue"
          icon={<DollarSign size={16} />}
        />
        <StatCard
          label="Completed Tasks"
          value={completedTasks}
          sub="this month"
          color="green"
          icon={<CheckCircle2 size={16} />}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Recent Tasks */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="px-4 py-3 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 text-sm">Recent Tasks</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {recentTasks.map((task) => (
              <div key={task.id} className="px-4 py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{task.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {getPerson(task.person_id)?.name} · Due {formatDate(task.due_date)}
                  </p>
                </div>
                <Badge variant={statusBadge(task.status)} className="flex-shrink-0">
                  {task.status.replace('_', ' ')}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="px-4 py-3 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 text-sm">Recent Payments</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {recentPayments.map((payment) => (
              <div key={payment.id} className="px-4 py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {formatCurrency(payment.amount, payment.currency)}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {getPerson(payment.person_id)?.name} · {getUser(payment.owner_id)?.name}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <Badge variant={payment.type === 'incoming' ? 'success' : 'danger'}>
                    {payment.type}
                  </Badge>
                  <Badge variant={statusBadge(payment.status)}>
                    {payment.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
