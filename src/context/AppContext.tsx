'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { User, Task, Payment, Person, UserSettings, ModuleConfig, Alert } from '@/types';
import { MOCK_USERS, MOCK_TASKS, MOCK_PAYMENTS, MOCK_PEOPLE, MOCK_USER_SETTINGS } from '@/lib/mockData';
import { MODULE_REGISTRY } from '@/lib/moduleRegistry';
import { computeAlerts } from '@/lib/alertEngine';

interface AppContextValue {
  // Auth
  currentUser: User | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;

  // Data
  tasks: Task[];
  payments: Payment[];
  people: Person[];
  users: User[];
  alerts: Alert[];

  // CRUD
  addTask: (task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  addPayment: (payment: Omit<Payment, 'id' | 'created_at' | 'updated_at'>) => void;
  updatePayment: (id: string, updates: Partial<Payment>) => void;
  deletePayment: (id: string) => void;
  addPerson: (person: Omit<Person, 'id'>) => void;
  updatePerson: (id: string, updates: Partial<Person>) => void;
  deletePerson: (id: string) => void;

  // Modules
  modules: ModuleConfig[];
  toggleModule: (id: string) => void;
  reorderModules: (orderedIds: string[]) => void;

  // Settings
  settings: UserSettings;
}

const AppContext = createContext<AppContextValue | null>(null);

let entityCounter = 100;
const uid = (prefix: string) => `${prefix}${++entityCounter}`;

const SETTINGS_KEY = 'modular_pwa_settings';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [payments, setPayments] = useState<Payment[]>(MOCK_PAYMENTS);
  const [people, setPeople] = useState<Person[]>(MOCK_PEOPLE);
  const [modules, setModules] = useState<ModuleConfig[]>(() => {
    if (typeof window === 'undefined') return MODULE_REGISTRY;
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ModuleConfig>[];
        return MODULE_REGISTRY.map((m) => {
          const override = parsed.find((p) => p.id === m.id);
          return override ? { ...m, ...override } : m;
        });
      }
    } catch {}
    return MODULE_REGISTRY;
  });

  const settings: UserSettings = {
    user_id: currentUser?.id ?? '',
    enabled_modules: modules.filter((m) => m.enabled).map((m) => m.id),
    layout_config: Object.fromEntries(
      modules.map((m) => [m.id, { position: m.position, settings: m.settings }])
    ),
  };

  useEffect(() => {
    const savedUser = typeof window !== 'undefined' ? localStorage.getItem('modular_pwa_user') : null;
    if (savedUser) {
      try { setCurrentUser(JSON.parse(savedUser)); } catch {}
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(modules.map(({ id, enabled, position, settings }) => ({ id, enabled, position, settings }))));
    }
  }, [modules]);

  const alerts = computeAlerts(tasks, payments);

  const login = useCallback((email: string, _password: string): boolean => {
    const user = MOCK_USERS.find((u) => u.email === email);
    if (user) {
      setCurrentUser(user);
      if (typeof window !== 'undefined') localStorage.setItem('modular_pwa_user', JSON.stringify(user));
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    if (typeof window !== 'undefined') localStorage.removeItem('modular_pwa_user');
  }, []);

  const now = () => new Date().toISOString();

  const addTask = useCallback((t: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => {
    setTasks((prev) => [...prev, { ...t, id: uid('t'), created_at: now(), updated_at: now() }]);
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, ...updates, updated_at: now() } : t));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addPayment = useCallback((p: Omit<Payment, 'id' | 'created_at' | 'updated_at'>) => {
    setPayments((prev) => [...prev, { ...p, id: uid('pay'), created_at: now(), updated_at: now() }]);
  }, []);

  const updatePayment = useCallback((id: string, updates: Partial<Payment>) => {
    setPayments((prev) => prev.map((p) => p.id === id ? { ...p, ...updates, updated_at: now() } : p));
  }, []);

  const deletePayment = useCallback((id: string) => {
    setPayments((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const addPerson = useCallback((p: Omit<Person, 'id'>) => {
    setPeople((prev) => [...prev, { ...p, id: uid('p') }]);
  }, []);

  const updatePerson = useCallback((id: string, updates: Partial<Person>) => {
    setPeople((prev) => prev.map((p) => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const deletePerson = useCallback((id: string) => {
    setPeople((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const toggleModule = useCallback((id: string) => {
    setModules((prev) => prev.map((m) => m.id === id && !m.core ? { ...m, enabled: !m.enabled } : m));
  }, []);

  const reorderModules = useCallback((orderedIds: string[]) => {
    setModules((prev) => {
      const updated = [...prev];
      orderedIds.forEach((id, index) => {
        const m = updated.find((x) => x.id === id);
        if (m) m.position = index;
      });
      return [...updated].sort((a, b) => a.position - b.position);
    });
  }, []);

  return (
    <AppContext.Provider value={{
      currentUser, login, logout,
      tasks, payments, people, users: MOCK_USERS, alerts,
      addTask, updateTask, deleteTask,
      addPayment, updatePayment, deletePayment,
      addPerson, updatePerson, deletePerson,
      modules, toggleModule, reorderModules,
      settings,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
