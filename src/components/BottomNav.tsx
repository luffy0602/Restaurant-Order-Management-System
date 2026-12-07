import React from 'react';
import { NavTab } from '../types';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  activeKdsCount: number;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: string }[] = [
  { id: 'pos', label: 'POS', icon: 'point_of_sale' },
  { id: 'kds', label: 'KDS Live', icon: 'soup_kitchen' },
  { id: 'menu', label: 'Menu', icon: 'restaurant_menu' },
  { id: 'billing', label: 'Billing', icon: 'receipt_long' },
  { id: 'analytics', label: 'Analytics', icon: 'analytics' },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab, activeKdsCount }) => {
  return (
    <nav
      aria-label="POS Navigation Shell"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 flex justify-around items-center px-2 py-1.5 bg-surface/95 backdrop-blur-md shadow-sm border-t border-outline-variant no-print"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            className={`relative flex flex-col items-center justify-center min-w-[56px] min-h-[44px] px-2.5 py-1 rounded-xl transition-all active:scale-95 cursor-pointer ${
              isActive
                ? 'bg-primary-container text-on-primary-container shadow-sm'
                : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            <span className={`material-symbols-outlined text-[22px] ${isActive ? 'material-symbols-filled' : ''}`}>
              {item.icon}
            </span>
            <span className={`font-display text-[10px] tracking-wide mt-0.5 whitespace-nowrap ${isActive ? 'font-bold' : 'font-medium'}`}>
              {item.label}
            </span>
            {item.id === 'kds' && activeKdsCount > 0 && !isActive && (
              <span className="absolute top-1 right-2 min-w-[16px] h-4 px-1 rounded-full bg-primary text-on-primary text-[9px] font-bold flex items-center justify-center tabular-nums">
                {activeKdsCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};
