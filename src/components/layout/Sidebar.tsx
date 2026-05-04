'use client';

import React from 'react';
import {
  LayoutDashboard, CheckSquare, CreditCard, Users, Bell, BarChart2,
  Handshake, FolderOpen, MessageSquare, Sparkles, Settings, X
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

const ICON_MAP: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard size={18} />,
  CheckSquare: <CheckSquare size={18} />,
  CreditCard: <CreditCard size={18} />,
  Users: <Users size={18} />,
  Bell: <Bell size={18} />,
  BarChart2: <BarChart2 size={18} />,
  Handshake: <Handshake size={18} />,
  FolderOpen: <FolderOpen size={18} />,
  MessageSquare: <MessageSquare size={18} />,
  Sparkles: <Sparkles size={18} />,
};

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  activeModule: string;
  onModuleSelect: (id: string) => void;
  onSettingsOpen: () => void;
}

export function Sidebar({ open, onClose, activeModule, onModuleSelect, onSettingsOpen }: SidebarProps) {
  const { modules, alerts } = useApp();
  const enabledModules = [...modules].filter((m) => m.enabled).sort((a, b) => a.position - b.position);
  const alertCount = alerts.length;

  const handleSelect = (id: string) => {
    onModuleSelect(id);
    onClose();
  };

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={onClose} />
      )}

      <aside className={`
        fixed top-0 left-0 bottom-0 z-40 w-64 bg-slate-900 flex flex-col transform transition-transform duration-200
        lg:static lg:translate-x-0 lg:z-auto
        ${open ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between px-5 h-14 border-b border-slate-700/50">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-xs font-bold">M</span>
            </div>
            <span className="font-semibold text-white text-sm">ModularFlow</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white lg:hidden p-1">
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest px-3 mb-2">Modules</p>
          {enabledModules.map((mod) => {
            const isActive = activeModule === mod.id;
            const badgeCount = mod.id === 'alerts' ? alertCount : 0;
            return (
              <button
                key={mod.id}
                onClick={() => handleSelect(mod.id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left
                  ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}
                `}
              >
                <span className={isActive ? 'text-white' : 'text-slate-400'}>
                  {ICON_MAP[mod.icon] ?? <LayoutDashboard size={18} />}
                </span>
                <span className="flex-1">{mod.label}</span>
                {badgeCount > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Settings */}
        <div className="px-3 pb-4 border-t border-slate-700/50 pt-3">
          <button
            onClick={onSettingsOpen}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-all"
          >
            <Settings size={18} className="text-slate-400" />
            <span>Customise</span>
          </button>
        </div>
      </aside>
    </>
  );
}
