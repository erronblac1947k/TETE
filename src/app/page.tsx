'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { LoginPage } from '@/components/LoginPage';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { DashboardModule } from '@/components/modules/DashboardModule';
import { TasksModule } from '@/components/modules/TasksModule';
import { PaymentsModule } from '@/components/modules/PaymentsModule';
import { PeopleModule } from '@/components/modules/PeopleModule';
import { AlertsModule } from '@/components/modules/AlertsModule';
import { AnalyticsModule } from '@/components/modules/AnalyticsModule';
import { PlaceholderModule } from '@/components/modules/PlaceholderModule';
import { CustomizePanel } from '@/components/CustomizePanel';
import { getModuleById } from '@/lib/moduleRegistry';

const MODULE_COMPONENTS: Record<string, React.ComponentType> = {
  dashboard: DashboardModule,
  tasks: TasksModule,
  payments: PaymentsModule,
  people: PeopleModule,
  alerts: AlertsModule,
  analytics: AnalyticsModule,
};

const PLACEHOLDER_MODULES: Record<string, { label: string; description: string }> = {
  crm: { label: 'CRM', description: 'Customer relationship tools and pipeline management.' },
  files: { label: 'File Manager', description: 'Upload, organise, and share documents.' },
  communication: { label: 'Communication', description: 'In-app messaging, threads, and notifications.' },
  ai: { label: 'AI Assistant', description: 'AI-powered insights, summaries, and task automation.' },
};

export default function HomePage() {
  const { currentUser, modules, alerts } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [activeModule, setActiveModule] = useState('dashboard');

  if (!currentUser) return <LoginPage />;

  const enabledModules = [...modules]
    .filter((m) => m.enabled)
    .sort((a, b) => a.position - b.position);

  const activeModuleConfig = getModuleById(activeModule);
  const ActiveComponent = MODULE_COMPONENTS[activeModule];
  const placeholderData = PLACEHOLDER_MODULES[activeModule];

  const criticalAlertCount = alerts.filter((a) => a.severity === 'critical').length;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeModule={activeModule}
        onModuleSelect={setActiveModule}
        onSettingsOpen={() => { setCustomizeOpen(true); setSidebarOpen(false); }}
      />

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuToggle={() => setSidebarOpen((v) => !v)} />

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto px-4 py-5">
            {/* Page header */}
            <div className="flex items-start justify-between mb-5">
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {activeModuleConfig?.label ?? 'Dashboard'}
                </h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  {activeModuleConfig?.description ?? 'Overview of your workflow'}
                </p>
              </div>
              {activeModule === 'alerts' && criticalAlertCount > 0 && (
                <div className="flex items-center gap-1.5 bg-red-100 text-red-700 text-xs font-semibold px-3 py-1.5 rounded-full">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                  {criticalAlertCount} critical
                </div>
              )}
            </div>

            {/* Mobile module switcher */}
            <div className="flex gap-2 overflow-x-auto pb-3 mb-4 scrollbar-hide lg:hidden">
              {enabledModules.map((mod) => (
                <button
                  key={mod.id}
                  onClick={() => setActiveModule(mod.id)}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-medium transition-colors ${activeModule === mod.id ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'}`}
                >
                  {mod.label}
                </button>
              ))}
            </div>

            {/* Active module content */}
            {ActiveComponent ? (
              <ActiveComponent />
            ) : placeholderData ? (
              <PlaceholderModule label={placeholderData.label} description={placeholderData.description} />
            ) : (
              <div className="text-center py-16 text-gray-400">Module not found</div>
            )}
          </div>
        </main>
      </div>

      {/* Customise Panel */}
      <CustomizePanel open={customizeOpen} onClose={() => setCustomizeOpen(false)} />
    </div>
  );
}
