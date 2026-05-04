'use client';

import React from 'react';
import { Construction } from 'lucide-react';

interface Props {
  label: string;
  description: string;
}

export function PlaceholderModule({ label, description }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
        <Construction size={24} className="text-gray-400" />
      </div>
      <h3 className="font-semibold text-gray-700">{label}</h3>
      <p className="text-sm text-gray-400 mt-1 max-w-xs">{description}</p>
      <p className="text-xs text-blue-500 mt-3 font-medium">Coming Soon</p>
    </div>
  );
}
