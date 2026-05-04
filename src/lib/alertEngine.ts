import { differenceInHours, isPast, parseISO } from 'date-fns';
import { Alert, Task, Payment } from '@/types';

let alertIdCounter = 0;
const makeId = () => `alert-${++alertIdCounter}`;

export function computeAlerts(tasks: Task[], payments: Payment[]): Alert[] {
  const alerts: Alert[] = [];
  const now = new Date();

  for (const task of tasks) {
    if (task.status === 'completed') continue;

    // Task overdue
    if (isPast(parseISO(task.due_date)) && task.status !== 'completed') {
      const hoursOverdue = differenceInHours(now, parseISO(task.due_date));
      alerts.push({
        id: makeId(),
        type: 'task_overdue',
        severity: hoursOverdue > 72 ? 'critical' : 'warning',
        title: 'Overdue Task',
        message: `"${task.title}" was due ${hoursOverdue}h ago`,
        entity_id: task.id,
        entity_type: 'task',
        created_at: now.toISOString(),
      });
    }

    // No update in 24h (non-completed tasks)
    const hoursSinceUpdate = differenceInHours(now, parseISO(task.updated_at));
    if (hoursSinceUpdate > 24 && task.status !== 'completed') {
      alerts.push({
        id: makeId(),
        type: 'no_update',
        severity: 'info',
        title: 'No Recent Update',
        message: `"${task.title}" has not been updated in ${hoursSinceUpdate}h`,
        entity_id: task.id,
        entity_type: 'task',
        created_at: now.toISOString(),
      });
    }
  }

  for (const payment of payments) {
    if (payment.status === 'completed') continue;

    // Payment pending > 48h
    const hoursPending = differenceInHours(now, parseISO(payment.created_at));
    if (payment.status === 'pending' && hoursPending > 48) {
      alerts.push({
        id: makeId(),
        type: 'payment_pending',
        severity: hoursPending > 96 ? 'critical' : 'warning',
        title: 'Delayed Payment',
        message: `Payment of ${payment.currency} ${payment.amount.toLocaleString()} has been pending for ${hoursPending}h`,
        entity_id: payment.id,
        entity_type: 'payment',
        created_at: now.toISOString(),
      });
    }

    // Overdue payment
    if (payment.status === 'overdue') {
      alerts.push({
        id: makeId(),
        type: 'payment_pending',
        severity: 'critical',
        title: 'Overdue Payment',
        message: `Payment of ${payment.currency} ${payment.amount.toLocaleString()} is overdue`,
        entity_id: payment.id,
        entity_type: 'payment',
        created_at: now.toISOString(),
      });
    }
  }

  return alerts;
}
