'use client';

import React, { useState } from 'react';
import { AlertTriangle, AlertCircle, Info, Bell, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Alert, AlertSeverity } from '@/types';
import { EmptyState } from '@/components/ui/EmptyState';

const SEVERITY_ICONS: Record<AlertSeverity, React.ReactNode> = {
  critical: <AlertCircle size={18} className="text-red-500" />,
  warning: <AlertTriangle size={18} className="text-amber-500" />,
  info: <Info size={18} className="text-blue-500" />,
};

const SEVERITY_STYLES: Record<AlertSeverity, string> = {
  critical: 'border-red-200 bg-red-50',
  warning: 'border-amber-200 bg-amber-50',
  info: 'border-blue-200 bg-blue-50',
};

const SEVERITY_LABEL_STYLES: Record<AlertSeverity, string> = {
  critical: 'text-red-700',
  warning: 'text-amber-700',
  info: 'text-blue-700',
};

type AlertFilter = 'all' | AlertSeverity;

export function AlertsModule() {
  const { alerts } = useApp();
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<AlertFilter>('all');

  const visible = alerts.filter((a) => !dismissed.has(a.id) && (filter === 'all' || a.severity === filter));
  const counts: Record<AlertFilter, number> = {
    all: alerts.filter((a) => !dismissed.has(a.id)).length,
    critical: alerts.filter((a) => a.severity === 'critical' && !dismissed.has(a.id)).length,
    warning: alerts.filter((a) => a.severity === 'warning' && !dismissed.has(a.id)).length,
    info: alerts.filter((a) => a.severity === 'info' && !dismissed.has(a.id)).length,
  };

  const dismiss = (id: string) => setDismissed((prev) => new Set([...prev, id]));
  const dismissAll = () => setDismissed(new Set(alerts.map((a) => a.id)));

  const FILTERS: AlertFilter[] = ['all', 'critical', 'warning', 'info'];

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-1.5 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${filter === f ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {f} ({counts[f]})
            </button>
          ))}
        </div>
        {visible.length > 0 && (
          <button onClick={dismissAll} className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1">
            <CheckCircle2 size={14} /> Dismiss all
          </button>
        )}
      </div>

      {/* Summary banner */}
      {counts.critical > 0 && (
        <div className="bg-red-600 text-white rounded-xl p-4 flex items-center gap-3">
          <AlertCircle size={20} className="flex-shrink-0" />
          <div>
            <p className="font-semibold text-sm">{counts.critical} Critical Alert{counts.critical > 1 ? 's' : ''}</p>
            <p className="text-xs text-red-200">Immediate attention required</p>
          </div>
        </div>
      )}

      {/* Alert List */}
      {visible.length === 0 ? (
        <EmptyState
          icon={<Bell size={40} />}
          title="All clear!"
          description="No active alerts. Everything looks good."
        />
      ) : (
        <div className="space-y-2">
          {visible.map((alert) => (
            <div key={alert.id} className={`rounded-xl border p-4 ${SEVERITY_STYLES[alert.severity]}`}>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">{SEVERITY_ICONS[alert.severity]}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-semibold ${SEVERITY_LABEL_STYLES[alert.severity]}`}>{alert.title}</p>
                    <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${alert.severity === 'critical' ? 'bg-red-200 text-red-700' : alert.severity === 'warning' ? 'bg-amber-200 text-amber-700' : 'bg-blue-200 text-blue-700'}`}>
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-0.5">{alert.message}</p>
                  <p className="text-[10px] text-gray-400 mt-1 capitalize">{alert.entity_type} · {alert.type.replace(/_/g, ' ')}</p>
                </div>
                <button
                  onClick={() => dismiss(alert.id)}
                  className="flex-shrink-0 text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-white/50"
                  aria-label="Dismiss"
                >
                  <CheckCircle2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
