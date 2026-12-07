import React from 'react';
import { NavTab, TableOrder } from '../types';

interface TopBarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  activeTable: TableOrder;
  unreadNotificationsCount: number;
  onOpenTableSelector: () => void;
  onOpenNotifications: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: string }[] = [
  { id: 'pos', label: 'POS', icon: 'point_of_sale' },
  { id: 'kds', label: 'KDS Live', icon: 'soup_kitchen' },
  { id: 'menu', label: 'Menu', icon: 'restaurant_menu' },
  { id: 'billing', label: 'Billing', icon: 'receipt_long' },
  { id: 'analytics', label: 'Analytics', icon: 'analytics' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  activeTable,
  unreadNotificationsCount,
  onOpenTableSelector,
  onOpenNotifications,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-surface border-b border-outline-variant shadow-sm no-print">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-2.5 flex items-center justify-between gap-4">
        {/* Left: Staff Badge + Brand + Table Trigger */}
        <div className="flex items-center gap-3 min-w-0">
          {activeTab === 'billing' ? (
            <div
              className="w-9 h-9 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed font-display text-xs font-bold shrink-0"
              title="Active shift cashier: Alex"
            >
              AL
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5 bg-primary-fixed text-on-primary-fixed py-1 px-2.5 rounded-full border border-primary/20 shrink-0">
              <span className="material-symbols-outlined text-[15px] text-primary">badge</span>
              <span className="font-display text-xs font-semibold whitespace-nowrap">Alex (Staff)</span>
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-lg sm:text-xl font-bold text-on-surface tracking-tight leading-none whitespace-nowrap">
                KitchenSync POS
              </h1>
              <span className="sm:hidden text-[11px] font-display font-semibold text-on-primary-fixed bg-primary-fixed px-2 py-0.5 rounded-full whitespace-nowrap">
                Alex
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenTableSelector}
              className="mt-0.5 flex items-center gap-1.5 text-[11px] font-display font-semibold text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
              title="Switch active table or order type"
            >
              <span>
                {activeTable.tableLabel} · {activeTable.orderType}
              </span>
              {activeTab === 'billing' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-primary">Terminal #02</span>
                </>
              )}
              <span className="material-symbols-outlined text-[14px]">expand_more</span>
            </button>
          </div>
        </div>

        {/* Center: Desktop Navigation Tabs */}
        <nav aria-label="Desktop POS Navigation" className="hidden lg:flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline-variant/60">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-display text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                <span className={`material-symbols-outlined text-[18px] ${isActive ? 'material-symbols-filled' : ''}`}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Table Switcher Quick Button (Desktop) + Notifications */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenTableSelector}
            className="hidden sm:flex items-center gap-1.5 px-3 h-10 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-display text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">table_restaurant</span>
            <span>{activeTable.tableLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface active:scale-95 transition-all relative cursor-pointer"
            aria-label="Kitchen Notifications"
            title="Kitchen Alerts & KDS Notifications"
          >
            <span className="material-symbols-outlined text-primary">notifications</span>
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full ring-2 ring-surface" />
            )}
          </button>
        </div>
      </div>

      {/* Sub-header Operational Context Ribbon (Shown on Billing, matching Stitch Bill Receipt screen) */}
      {activeTab === 'billing' && (
        <div className="bg-surface-container-low border-t border-outline-variant/50">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 py-1.5 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5">
              <span className="px-2 py-0.5 rounded bg-surface-container-highest text-on-surface font-display font-bold">
                {activeTable.tableLabel}
              </span>
              <span className="text-secondary font-medium flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-primary">restaurant</span>
                {activeTable.orderType}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="bg-primary text-on-primary font-display text-[11px] px-2 py-0.5 rounded font-bold tracking-wider uppercase">
                Order #{activeTable.orderNumber}
              </span>
              <span className="text-secondary tabular-nums">KOT: {activeTable.kotTime}</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
