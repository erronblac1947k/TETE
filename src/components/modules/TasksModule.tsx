'use client';

import React, { useState } from 'react';
import { Plus, Pencil, Trash2, CheckSquare } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Task, TaskStatus } from '@/types';
import { Badge, statusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal, FormField, inputClass, selectClass } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDate } from '@/lib/formatters';

const STATUS_OPTIONS: TaskStatus[] = ['pending', 'in_progress', 'completed', 'overdue'];
const FILTER_OPTIONS: Array<TaskStatus | 'all'> = ['all', 'pending', 'in_progress', 'completed', 'overdue'];

interface TaskFormData {
  title: string;
  owner_id: string;
  person_id: string;
  due_date: string;
  status: TaskStatus;
  description: string;
  linked_payment_id: string;
}

const emptyForm = (): TaskFormData => ({
  title: '', owner_id: '', person_id: '', due_date: '', status: 'pending', description: '', linked_payment_id: '',
});

export function TasksModule() {
  const { tasks, people, users, payments, addTask, updateTask, deleteTask, currentUser } = useApp();
  const [filter, setFilter] = useState<TaskStatus | 'all'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [form, setForm] = useState<TaskFormData>(emptyForm());
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filtered = tasks.filter((t) => filter === 'all' || t.status === filter)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));

  const openAdd = () => { setEditing(null); setForm(emptyForm()); setModalOpen(true); };
  const openEdit = (task: Task) => {
    setEditing(task);
    setForm({
      title: task.title,
      owner_id: task.owner_id,
      person_id: task.person_id,
      due_date: task.due_date,
      status: task.status,
      description: task.description ?? '',
      linked_payment_id: task.linked_payment_id ?? '',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      title: form.title,
      owner_id: form.owner_id || currentUser?.id || users[0]?.id,
      person_id: form.person_id,
      due_date: form.due_date,
      status: form.status,
      description: form.description || undefined,
      linked_payment_id: form.linked_payment_id || undefined,
    };
    if (editing) {
      updateTask(editing.id, data);
    } else {
      addTask(data as Omit<Task, 'id' | 'created_at' | 'updated_at'>);
    }
    setModalOpen(false);
  };

  const getPerson = (id: string) => people.find((p) => p.id === id);
  const getUser = (id: string) => users.find((u) => u.id === id);

  const counts = FILTER_OPTIONS.reduce((acc, f) => {
    acc[f] = f === 'all' ? tasks.length : tasks.filter((t) => t.status === f).length;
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
              {f.replace('_', ' ')} ({counts[f]})
            </button>
          ))}
        </div>
        <Button size="sm" onClick={openAdd}>
          <Plus size={14} /> Add Task
        </Button>
      </div>

      {/* Task List */}
      {filtered.length === 0 ? (
        <EmptyState icon={<CheckSquare size={40} />} title="No tasks found" description="Add a task or change the filter" action={<Button size="sm" onClick={openAdd}><Plus size={14} /> Add Task</Button>} />
      ) : (
        <div className="space-y-2">
          {filtered.map((task) => (
            <div key={task.id} className="bg-white rounded-xl border border-gray-200 p-4 hover:border-blue-200 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-gray-900 text-sm">{task.title}</p>
                    <Badge variant={statusBadge(task.status)}>
                      {task.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5">
                    <span className="text-xs text-gray-400">Owner: {getUser(task.owner_id)?.name ?? '—'}</span>
                    <span className="text-xs text-gray-400">Person: {getPerson(task.person_id)?.name ?? '—'}</span>
                    <span className={`text-xs font-medium ${task.status === 'overdue' ? 'text-red-500' : 'text-gray-400'}`}>
                      Due {formatDate(task.due_date)}
                    </span>
                  </div>
                  {task.description && <p className="text-xs text-gray-500 mt-1.5 line-clamp-1">{task.description}</p>}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => openEdit(task)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => setDeleteConfirm(task.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Task' : 'New Task'}>
        <form onSubmit={handleSubmit} className="space-y-0">
          <FormField label="Title" required>
            <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="Task title" />
          </FormField>
          <FormField label="Owner">
            <select className={selectClass} value={form.owner_id} onChange={(e) => setForm({ ...form, owner_id: e.target.value })}>
              <option value="">Select owner</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </FormField>
          <FormField label="Linked Person">
            <select className={selectClass} value={form.person_id} onChange={(e) => setForm({ ...form, person_id: e.target.value })}>
              <option value="">Select person</option>
              {people.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.type})</option>)}
            </select>
          </FormField>
          <FormField label="Due Date" required>
            <input type="date" className={inputClass} value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} required />
          </FormField>
          <FormField label="Status">
            <select className={selectClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as TaskStatus })}>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
            </select>
          </FormField>
          <FormField label="Link to Payment">
            <select className={selectClass} value={form.linked_payment_id} onChange={(e) => setForm({ ...form, linked_payment_id: e.target.value })}>
              <option value="">None</option>
              {payments.map((p) => <option key={p.id} value={p.id}>{p.currency} {p.amount} — {p.type}</option>)}
            </select>
          </FormField>
          <FormField label="Description">
            <textarea className={inputClass} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional details" />
          </FormField>
          <div className="flex gap-2 pt-2">
            <Button type="submit" className="flex-1">{editing ? 'Save Changes' : 'Create Task'}</Button>
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Task" size="sm">
        <p className="text-sm text-gray-600 mb-4">Are you sure you want to delete this task? This cannot be undone.</p>
        <div className="flex gap-2">
          <Button variant="danger" className="flex-1" onClick={() => { if (deleteConfirm) { deleteTask(deleteConfirm); setDeleteConfirm(null); } }}>
            Delete
          </Button>
          <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}
