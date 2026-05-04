export type UserRole = 'admin' | 'manager' | 'team_member';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Person {
  id: string;
  name: string;
  type: 'client' | 'vendor' | 'team';
  email?: string;
  phone?: string;
}

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'overdue';

export interface Task {
  id: string;
  title: string;
  owner_id: string;
  person_id: string;
  due_date: string;
  status: TaskStatus;
  linked_payment_id?: string;
  updated_at: string;
  created_at: string;
  description?: string;
}

export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'overdue';
export type PaymentType = 'incoming' | 'outgoing';

export interface Payment {
  id: string;
  amount: number;
  currency: string;
  type: PaymentType;
  person_id: string;
  owner_id: string;
  status: PaymentStatus;
  created_at: string;
  updated_at: string;
  description?: string;
  linked_task_id?: string;
}

export interface UserSettings {
  user_id: string;
  enabled_modules: string[];
  layout_config: Record<string, { position: number; settings: Record<string, unknown> }>;
}

export interface ModuleConfig {
  id: string;
  label: string;
  description: string;
  icon: string;
  enabled: boolean;
  position: number;
  core: boolean;
  settings: Record<string, unknown>;
}

export type AlertSeverity = 'critical' | 'warning' | 'info';

export interface Alert {
  id: string;
  type: 'task_overdue' | 'payment_pending' | 'no_update';
  severity: AlertSeverity;
  title: string;
  message: string;
  entity_id: string;
  entity_type: 'task' | 'payment';
  created_at: string;
}

export interface DashboardStats {
  totalReceivable: number;
  totalPayable: number;
  overdueTasks: number;
  highRiskPayments: number;
  pendingTasks: number;
  completedTasksThisMonth: number;
}

export type Currency = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'CAD' | 'AUD' | 'CHF' | 'INR';

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  CAD: 'C$',
  AUD: 'A$',
  CHF: 'Fr',
  INR: '₹',
};
