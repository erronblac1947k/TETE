'use client';

import React from 'react';
import { Bell, Menu, LogOut, User } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface HeaderProps {
  onMenuToggle: () => void;
}

export function Header({ onMenuToggle }: HeaderProps) {
  const { currentUser, alerts, logout } = useApp();

  const criticalAlerts = alerts.filter((a) => a.severity === 'critical').length;
  const totalAlerts = alerts.length;

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 h-14 flex items-center gap-3">
      <button
        onClick={onMenuToggle}
        className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 lg:hidden"
        aria-label="Toggle menu"
      >
        <Menu size={20} />
      </button>

      <div className="flex items-center gap-2 mr-auto">
        <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
          <span className="text-white text-xs font-bold">M</span>
        </div>
        <span className="font-semibold text-gray-900 text-sm hidden sm:block">ModularFlow</span>
      </div>

      <div className="relative">
        <button className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100" aria-label="Alerts">
          <Bell size={20} />
          {totalAlerts > 0 && (
            <span className={`absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full text-white text-[10px] font-bold px-1 ${criticalAlerts > 0 ? 'bg-red-500' : 'bg-amber-500'}`}>
              {totalAlerts > 9 ? '9+' : totalAlerts}
            </span>
          )}
        </button>
      </div>

      <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
          <User size={16} className="text-blue-600" />
        </div>
        <div className="hidden md:block">
          <p className="text-xs font-medium text-gray-900 leading-tight">{currentUser?.name}</p>
          <p className="text-[10px] text-gray-400 capitalize">{currentUser?.role?.replace('_', ' ')}</p>
        </div>
        <button
          onClick={logout}
          className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors ml-1"
          aria-label="Logout"
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
}
