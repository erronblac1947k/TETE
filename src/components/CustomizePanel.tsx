'use client';

import React from 'react';
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable, arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Lock } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Modal } from '@/components/ui/Modal';
import { ModuleConfig } from '@/types';

interface SortableItemProps {
  module: ModuleConfig;
  onToggle: (id: string) => void;
}

function SortableItem({ module, onToggle }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: module.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-4 py-3 hover:border-gray-300 transition-colors"
    >
      <button
        {...attributes}
        {...listeners}
        className={`text-gray-300 cursor-grab active:cursor-grabbing ${module.core ? 'opacity-30 cursor-not-allowed' : ''}`}
        disabled={module.core}
        aria-label="Drag to reorder"
      >
        <GripVertical size={18} />
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-gray-900">{module.label}</p>
          {module.core && (
            <span className="inline-flex items-center gap-0.5 text-[10px] text-gray-400 font-medium">
              <Lock size={10} /> Core
            </span>
          )}
        </div>
        <p className="text-xs text-gray-400 truncate">{module.description}</p>
      </div>

      <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={module.enabled}
          onChange={() => !module.core && onToggle(module.id)}
          disabled={module.core}
        />
        <div className={`w-10 h-6 rounded-full peer transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-4 ${module.core ? 'bg-blue-300 cursor-not-allowed' : 'bg-gray-200 peer-checked:bg-blue-600 cursor-pointer'}`} />
      </label>
    </div>
  );
}

interface CustomizePanelProps {
  open: boolean;
  onClose: () => void;
}

export function CustomizePanel({ open, onClose }: CustomizePanelProps) {
  const { modules, toggleModule, reorderModules } = useApp();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const sorted = [...modules].sort((a, b) => a.position - b.position);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sorted.findIndex((m) => m.id === active.id);
      const newIndex = sorted.findIndex((m) => m.id === over.id);
      const reordered = arrayMove(sorted, oldIndex, newIndex);
      reorderModules(reordered.map((m) => m.id));
    }
  };

  const coreModules = sorted.filter((m) => m.core);
  const optionalModules = sorted.filter((m) => !m.core);

  return (
    <Modal open={open} onClose={onClose} title="Customise Modules" size="md">
      <div className="space-y-5">
        <p className="text-sm text-gray-500">Enable or disable modules and drag to reorder them. Core modules cannot be disabled.</p>

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Core Modules</p>
              <SortableContext items={coreModules.map((m) => m.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2">
                  {coreModules.map((m) => <SortableItem key={m.id} module={m} onToggle={toggleModule} />)}
                </div>
              </SortableContext>
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Optional Modules</p>
              <SortableContext items={optionalModules.map((m) => m.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2">
                  {optionalModules.map((m) => <SortableItem key={m.id} module={m} onToggle={toggleModule} />)}
                </div>
              </SortableContext>
            </div>
          </div>
        </DndContext>
      </div>
    </Modal>
  );
}
