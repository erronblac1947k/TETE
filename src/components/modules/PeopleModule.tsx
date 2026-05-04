'use client';

import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Users, ChevronRight, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Person } from '@/types';
import { Badge, typeBadge, statusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal, FormField, inputClass, selectClass } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency, formatDate } from '@/lib/formatters';

type PersonType = Person['type'];
const TYPE_OPTIONS: PersonType[] = ['client', 'vendor', 'team'];
const FILTER_OPTIONS: Array<PersonType | 'all'> = ['all', 'client', 'vendor', 'team'];

interface PersonFormData {
  name: string;
  type: PersonType;
  email: string;
  phone: string;
}

const emptyForm = (): PersonFormData => ({ name: '', type: 'client', email: '', phone: '' });

export function PeopleModule() {
  const { people, tasks, payments, addPerson, updatePerson, deletePerson } = useApp();
  const [filter, setFilter] = useState<PersonType | 'all'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Person | null>(null);
  const [form, setForm] = useState<PersonFormData>(emptyForm());
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filtered = people.filter((p) => filter === 'all' || p.type === filter);

  const openAdd = () => { setEditing(null); setForm(emptyForm()); setModalOpen(true); };
  const openEdit = (person: Person) => {
    setEditing(person);
    setForm({ name: person.name, type: person.type, email: person.email ?? '', phone: person.phone ?? '' });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { name: form.name, type: form.type, email: form.email || undefined, phone: form.phone || undefined };
    if (editing) updatePerson(editing.id, data);
    else addPerson(data);
    setModalOpen(false);
  };

  const getPersonTasks = (id: string) => tasks.filter((t) => t.person_id === id);
  const getPersonPayments = (id: string) => payments.filter((p) => p.person_id === id);

  const counts = FILTER_OPTIONS.reduce((acc, f) => {
    acc[f] = f === 'all' ? people.length : people.filter((p) => p.type === f).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-1.5 flex-wrap">
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${filter === f ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {f} ({counts[f]})
            </button>
          ))}
        </div>
        <Button size="sm" onClick={openAdd}><Plus size={14} /> Add Person</Button>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState icon={<Users size={40} />} title="No people found" action={<Button size="sm" onClick={openAdd}><Plus size={14} /> Add Person</Button>} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((person) => {
            const personTasks = getPersonTasks(person.id);
            const personPayments = getPersonPayments(person.id);
            const totalPayments = personPayments.reduce((s, p) => s + p.amount, 0);
            return (
              <div key={person.id} className="bg-white rounded-xl border border-gray-200 p-4 hover:border-blue-200 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{person.name}</p>
                    {person.email && <p className="text-xs text-gray-400 truncate">{person.email}</p>}
                  </div>
                  <Badge variant={typeBadge(person.type)}>{person.type}</Badge>
                </div>
                <div className="flex gap-4 mb-3">
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">{personTasks.length}</p>
                    <p className="text-[10px] text-gray-400">Tasks</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">{personPayments.length}</p>
                    <p className="text-[10px] text-gray-400">Payments</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">${totalPayments.toLocaleString()}</p>
                    <p className="text-[10px] text-gray-400">Volume</p>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => setSelectedPerson(person)} className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors">
                    View <ChevronRight size={12} />
                  </button>
                  <button onClick={() => openEdit(person)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => setDeleteConfirm(person.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Person Detail Modal */}
      {selectedPerson && (
        <Modal open={!!selectedPerson} onClose={() => setSelectedPerson(null)} title={selectedPerson.name} size="lg">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Badge variant={typeBadge(selectedPerson.type)}>{selectedPerson.type}</Badge>
              {selectedPerson.email && <span className="text-xs text-gray-500">{selectedPerson.email}</span>}
              {selectedPerson.phone && <span className="text-xs text-gray-500">{selectedPerson.phone}</span>}
            </div>

            <div>
              <h4 className="font-semibold text-sm text-gray-700 mb-2">Related Tasks ({getPersonTasks(selectedPerson.id).length})</h4>
              <div className="space-y-2">
                {getPersonTasks(selectedPerson.id).length === 0 ? (
                  <p className="text-xs text-gray-400">No tasks</p>
                ) : getPersonTasks(selectedPerson.id).map((task) => (
                  <div key={task.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                    <span className="text-sm text-gray-800">{task.title}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">{formatDate(task.due_date)}</span>
                      <Badge variant={statusBadge(task.status)}>{task.status.replace('_', ' ')}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-sm text-gray-700 mb-2">Related Payments ({getPersonPayments(selectedPerson.id).length})</h4>
              <div className="space-y-2">
                {getPersonPayments(selectedPerson.id).length === 0 ? (
                  <p className="text-xs text-gray-400">No payments</p>
                ) : getPersonPayments(selectedPerson.id).map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                    <span className="text-sm font-medium text-gray-800">{formatCurrency(payment.amount, payment.currency)}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant={payment.type === 'incoming' ? 'success' : 'danger'}>{payment.type}</Badge>
                      <Badge variant={statusBadge(payment.status)}>{payment.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Person' : 'New Person'}>
        <form onSubmit={handleSubmit}>
          <FormField label="Name" required>
            <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Full name or company" />
          </FormField>
          <FormField label="Type">
            <select className={selectClass} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as PersonType })}>
              {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </FormField>
          <FormField label="Email">
            <input type="email" className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" />
          </FormField>
          <FormField label="Phone">
            <input type="tel" className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1-555-0000" />
          </FormField>
          <div className="flex gap-2 pt-2">
            <Button type="submit" className="flex-1">{editing ? 'Save Changes' : 'Add Person'}</Button>
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Person" size="sm">
        <p className="text-sm text-gray-600 mb-4">Delete this person? Related tasks and payments will remain.</p>
        <div className="flex gap-2">
          <Button variant="danger" className="flex-1" onClick={() => { if (deleteConfirm) { deletePerson(deleteConfirm); setDeleteConfirm(null); } }}>Delete</Button>
          <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}
