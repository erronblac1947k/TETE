import { User, Person, Task, Payment, UserSettings } from '@/types';

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Alice Johnson', email: 'alice@company.com', role: 'admin' },
  { id: 'u2', name: 'Bob Smith', email: 'bob@company.com', role: 'manager' },
  { id: 'u3', name: 'Carol White', email: 'carol@company.com', role: 'team_member' },
];

export const MOCK_PEOPLE: Person[] = [
  { id: 'p1', name: 'Acme Corp', type: 'client', email: 'billing@acme.com', phone: '+1-555-0101' },
  { id: 'p2', name: 'Tech Supplies Ltd', type: 'vendor', email: 'accounts@techsupplies.com', phone: '+1-555-0202' },
  { id: 'p3', name: 'Charlie Brown', type: 'team', email: 'charlie@company.com', phone: '+1-555-0303' },
  { id: 'p4', name: 'Diana Prince', type: 'client', email: 'diana@starco.com', phone: '+1-555-0404' },
  { id: 'p5', name: 'EventBridge Inc', type: 'vendor', email: 'ap@eventbridge.io', phone: '+1-555-0505' },
  { id: 'p6', name: 'Frank Miller', type: 'team', email: 'frank@company.com', phone: '+1-555-0606' },
];

// Today is 2026-05-04 — dates are set relative to that
export const MOCK_TASKS: Task[] = [
  {
    id: 't1', title: 'Review Q1 Financial Report', owner_id: 'u1', person_id: 'p1',
    due_date: '2026-04-28', status: 'overdue',
    updated_at: '2026-04-20T10:00:00Z', created_at: '2026-04-01T09:00:00Z',
    description: 'Complete review of Q1 P&L and send to client.',
  },
  {
    id: 't2', title: 'Send Invoice #1234', owner_id: 'u1', person_id: 'p2',
    due_date: '2026-05-10', status: 'pending', linked_payment_id: 'pay1',
    updated_at: '2026-05-02T14:00:00Z', created_at: '2026-04-25T08:00:00Z',
    description: 'Issue invoice for March services.',
  },
  {
    id: 't3', title: 'Team Standup Notes', owner_id: 'u2', person_id: 'p3',
    due_date: '2026-05-05', status: 'in_progress',
    updated_at: '2026-05-03T09:00:00Z', created_at: '2026-05-01T08:00:00Z',
  },
  {
    id: 't4', title: 'Vendor Contract Renewal', owner_id: 'u2', person_id: 'p5',
    due_date: '2026-04-30', status: 'overdue',
    updated_at: '2026-04-18T11:00:00Z', created_at: '2026-04-10T10:00:00Z',
    description: 'Renew annual service contract with EventBridge.',
  },
  {
    id: 't5', title: 'Onboard New Client Diana', owner_id: 'u1', person_id: 'p4',
    due_date: '2026-05-15', status: 'pending',
    updated_at: '2026-05-04T08:00:00Z', created_at: '2026-04-28T10:00:00Z',
  },
  {
    id: 't6', title: 'Monthly Expense Report', owner_id: 'u3', person_id: 'p6',
    due_date: '2026-05-07', status: 'pending',
    updated_at: '2026-04-29T16:00:00Z', created_at: '2026-04-25T09:00:00Z',
  },
  {
    id: 't7', title: 'Update CRM Records', owner_id: 'u3', person_id: 'p1',
    due_date: '2026-05-12', status: 'completed',
    updated_at: '2026-05-03T15:00:00Z', created_at: '2026-04-20T10:00:00Z',
  },
];

export const MOCK_PAYMENTS: Payment[] = [
  {
    id: 'pay1', amount: 12500, currency: 'USD', type: 'incoming', person_id: 'p1',
    owner_id: 'u1', status: 'pending',
    created_at: '2026-05-01T10:00:00Z', updated_at: '2026-05-01T10:00:00Z',
    description: 'Q1 consulting services',
  },
  {
    id: 'pay2', amount: 3200, currency: 'USD', type: 'outgoing', person_id: 'p2',
    owner_id: 'u1', status: 'completed',
    created_at: '2026-04-29T09:00:00Z', updated_at: '2026-04-30T11:00:00Z',
    description: 'Hardware procurement',
  },
  {
    id: 'pay3', amount: 8750, currency: 'EUR', type: 'incoming', person_id: 'p4',
    owner_id: 'u2', status: 'pending',
    created_at: '2026-04-28T14:00:00Z', updated_at: '2026-04-28T14:00:00Z',
    description: 'Project milestone payment',
  },
  {
    id: 'pay4', amount: 1500, currency: 'USD', type: 'outgoing', person_id: 'p5',
    owner_id: 'u2', status: 'overdue',
    created_at: '2026-04-20T10:00:00Z', updated_at: '2026-04-20T10:00:00Z',
    description: 'EventBridge monthly SaaS fee',
  },
  {
    id: 'pay5', amount: 5000, currency: 'GBP', type: 'incoming', person_id: 'p1',
    owner_id: 'u1', status: 'completed',
    created_at: '2026-04-15T10:00:00Z', updated_at: '2026-04-18T09:00:00Z',
    description: 'Retainer fee April',
  },
  {
    id: 'pay6', amount: 950, currency: 'USD', type: 'outgoing', person_id: 'p2',
    owner_id: 'u3', status: 'pending',
    created_at: '2026-04-30T08:00:00Z', updated_at: '2026-04-30T08:00:00Z',
    description: 'Office supplies order',
  },
];

export const MOCK_USER_SETTINGS: UserSettings = {
  user_id: 'u1',
  enabled_modules: ['dashboard', 'tasks', 'payments', 'people', 'alerts', 'analytics'],
  layout_config: {
    dashboard: { position: 0, settings: {} },
    tasks: { position: 1, settings: {} },
    payments: { position: 2, settings: {} },
    people: { position: 3, settings: {} },
    alerts: { position: 4, settings: {} },
    analytics: { position: 5, settings: {} },
  },
};
