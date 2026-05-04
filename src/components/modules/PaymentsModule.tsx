'use client';

import React, { useState } from 'react';
import { Plus, Pencil, Trash2, CreditCard, TrendingUp, TrendingDown } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Payment, PaymentStatus, PaymentType, Currency } from '@/types';
import { Badge, statusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal, FormField, inputClass, selectClass } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { StatCard } from '@/components/ui/Card';

const CURRENCIES: Currency[] = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'INR'];
const STATUS_OPTIONS: PaymentStatus[] = ['pending', 'completed', 'failed', 'overdue'];
const TYPE_OPTIONS: PaymentType[] = ['incoming', 'outgoing'];
const FILTER_OPTIONS: Array<'all' | PaymentType> = ['all', 'incoming', 'outgoing'];

interface PaymentFormData {
  amount: string;
  currency: Currency;
  type: PaymentType;
  person_id: string;
  owner_id: string;
  status: PaymentStatus;
  description: string;
}

const emptyForm = (): PaymentFormData => ({
  amount: '', currency: 'USD', type: 'incoming', person_id: '', owner_id: '', status: 'pending', description: '',
});

export function PaymentsModule() {
  const { payments, people, users, addPayment, updatePayment, deletePayment, currentUser } = useApp();
  const [filter, setFilter] = useState<'all' | PaymentType>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Payment | null>(null);
  const [form, setForm] = useState<PaymentFormData>(emptyForm());
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filtered = payments
    .filter((p) => filter === 'all' || p.type === filter)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  const totalIn = payments.filter((p) => p.type === 'incoming' && p.status !== 'completed').reduce((s, p) => s + p.amount, 0);
  const totalOut = payments.filter((p) => p.type === 'outgoing' && p.status !== 'completed').reduce((s, p) => s + p.amount, 0);
  const overdueCount = payments.filter((p) => p.status === 'overdue').length;

  const openAdd = () => { setEditing(null); setForm(emptyForm()); setModalOpen(true); };
  const openEdit = (p: Payment) => {
    setEditing(p);
    setForm({ amount: String(p.amount), currency: p.currency as Currency, type: p.type, person_id: p.person_id, owner_id: p.owner_id, status: p.status, description: p.description ?? '' });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      amount: parseFloat(form.amount),
      currency: form.currency,
      type: form.type,
      person_id: form.person_id,
      owner_id: form.owner_id || currentUser?.id || users[0]?.id,
      status: form.status,
      description: form.description || undefined,
    };
    if (editing) {
      updatePayment(editing.id, data);
    } else {
      addPayment(data as Omit<Payment, 'id' | 'created_at' | 'updated_at'>);
    }
    setModalOpen(false);
  };

  const getPerson = (id: string) => people.find((p) => p.id === id);
  const getUser = (id: string) => users.find((u) => u.id === id);

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Pending In" value={`$${totalIn.toLocaleString()}`} color="green" icon={<TrendingUp size={16} />} />
        <StatCard label="Pending Out" value={`$${totalOut.toLocaleString()}`} color="red" icon={<TrendingDown size={16} />} />
        <StatCard label="Overdue" value={overdueCount} color="amber" icon={<CreditCard size={16} />} />
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${filter === f ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {f}
            </button>
          ))}
        </div>
        <Button size="sm" onClick={openAdd}><Plus size={14} /> Add Payment</Button>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState icon={<CreditCard size={40} />} title="No payments found" action={<Button size="sm" onClick={openAdd}><Plus size={14} /> Add Payment</Button>} />
      ) : (
        <div className="space-y-2">
          {filtered.map((payment) => (
            <div key={payment.id} className="bg-white rounded-xl border border-gray-200 p-4 hover:border-blue-200 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-900">{formatCurrency(payment.amount, payment.currency)}</p>
                    <Badge variant={payment.type === 'incoming' ? 'success' : 'danger'}>{payment.type}</Badge>
                    <Badge variant={statusBadge(payment.status)}>{payment.status}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5">
                    <span className="text-xs text-gray-400">{getPerson(payment.person_id)?.name ?? '—'}</span>
                    <span className="text-xs text-gray-400">Owner: {getUser(payment.owner_id)?.name ?? '—'}</span>
                    <span className="text-xs text-gray-400">{formatDate(payment.created_at)}</span>
                  </div>
                  {payment.description && <p className="text-xs text-gray-500 mt-1 line-clamp-1">{payment.description}</p>}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => openEdit(payment)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => setDeleteConfirm(payment.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Payment' : 'New Payment'}>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <FormField label="Amount" required>
              <input type="number" min="0" step="0.01" className={inputClass} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required placeholder="0.00" />
            </FormField>
            <FormField label="Currency">
              <select className={selectClass} value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value as Currency })}>
                {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </FormField>
          </div>
          <FormField label="Type">
            <select className={selectClass} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as PaymentType })}>
              {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </FormField>
          <FormField label="Linked Person">
            <select className={selectClass} value={form.person_id} onChange={(e) => setForm({ ...form, person_id: e.target.value })}>
              <option value="">Select person</option>
              {people.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.type})</option>)}
            </select>
          </FormField>
          <FormField label="Owner">
            <select className={selectClass} value={form.owner_id} onChange={(e) => setForm({ ...form, owner_id: e.target.value })}>
              <option value="">Select owner</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </FormField>
          <FormField label="Status">
            <select className={selectClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as PaymentStatus })}>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </FormField>
          <FormField label="Description">
            <textarea className={inputClass} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional" />
          </FormField>
          <div className="flex gap-2 pt-2">
            <Button type="submit" className="flex-1">{editing ? 'Save Changes' : 'Create Payment'}</Button>
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Payment" size="sm">
        <p className="text-sm text-gray-600 mb-4">Delete this payment? This cannot be undone.</p>
        <div className="flex gap-2">
          <Button variant="danger" className="flex-1" onClick={() => { if (deleteConfirm) { deletePayment(deleteConfirm); setDeleteConfirm(null); } }}>Delete</Button>
          <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}
