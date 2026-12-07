import React, { useMemo, useState } from 'react';
import { calculateOrderTotals } from '../data/initialData';
import { MenuCategory, MenuItem, OrderLineItem, TableOrder } from '../types';
import { DishImage } from './DishImage';

interface PosOrderViewProps {
  menuItems: MenuItem[];
  activeTable: TableOrder;
  activeKdsCount: number;
  onUpdateQuantity: (item: MenuItem, delta: number) => void;
  onEditItemNote: (lineItem: OrderLineItem) => void;
  onProceedToKitchenTicket: () => void;
  onSendKotOnly: () => void;
  onOpenKds: () => void;
  onOpenQuickCode: () => void;
  onClearOrder: () => void;
}

const CATEGORIES: { id: MenuCategory; label: string }[] = [
  { id: 'All', label: 'All Items' },
  { id: 'Starters', label: 'Starters' },
  { id: 'Main Course', label: 'Main Course' },
  { id: 'Desserts', label: 'Desserts' },
  { id: 'Beverages', label: 'Beverages' },
];

export const PosOrderView: React.FC<PosOrderViewProps> = ({
  menuItems,
  activeTable,
  activeKdsCount,
  onUpdateQuantity,
  onEditItemNote,
  onProceedToKitchenTicket,
  onSendKotOnly,
  onOpenKds,
  onOpenQuickCode,
  onClearOrder,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('All');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.station.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [menuItems, searchQuery, selectedCategory]);

  const orderMap = useMemo(() => {
    const map = new Map<string, OrderLineItem>();
    activeTable.items.forEach((line) => map.set(line.menuItemId, line));
    return map;
  }, [activeTable.items]);

  const totals = useMemo(
    () => calculateOrderTotals(activeTable.items, activeTable.discountPercent),
    [activeTable.items, activeTable.discountPercent]
  );

  const stationBadgeClass = (station: string) => {
    if (station === 'Tandoor Station') return 'text-primary bg-primary-fixed';
    if (station === "Chef's Choice") return 'text-on-secondary-container bg-secondary-container';
    if (station === 'Dum Specialist') return 'text-tertiary bg-tertiary-fixed';
    return 'text-secondary bg-surface-container';
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 lg:px-6 pt-4 pb-48 lg:pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Search, Filters, Prep Banner, Food Grid */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-3">
          {/* Operational Search Bar */}
          <div className="relative flex items-center w-full">
            <span className="material-symbols-outlined absolute left-3 text-secondary pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes, drinks, codes..."
              aria-label="Search dishes, drinks, codes"
              className="w-full h-11 pl-10 pr-20 bg-surface-container-lowest border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-sm text-on-surface placeholder:text-secondary transition-all outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-10 p-1.5 rounded-lg text-secondary hover:text-on-surface cursor-pointer"
                aria-label="Clear search"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenQuickCode}
              title="Quick add by Dish Code"
              className="absolute right-2 p-1.5 rounded-lg text-secondary hover:text-primary hover:bg-surface-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">qr_code_scanner</span>
            </button>
          </div>

          {/* Category Filter Chips */}
          <nav aria-label="Menu Categories" className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-xl font-display text-xs font-semibold whitespace-nowrap shrink-0 active:scale-95 transition-all cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </nav>

          {/* Shift Highlights / KDS Quick Banner */}
          <button
            type="button"
            onClick={onOpenKds}
            className="w-full flex items-center justify-between bg-surface-container-low hover:bg-surface-container px-3.5 py-2.5 rounded-xl border border-secondary-container transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-primary text-[18px] shrink-0">timer</span>
              <span className="font-display text-[11px] font-bold tracking-wider uppercase text-on-surface-variant truncate">
                Kitchen Prep Load: Normal (12m Avg)
              </span>
            </div>
            <span className="font-display text-xs text-primary font-bold whitespace-nowrap shrink-0 tabular-nums">
              {activeKdsCount} Active KDS
            </span>
          </button>

          {/* Food Items Grid */}
          {filteredItems.length === 0 ? (
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 text-center">
              <span className="material-symbols-outlined text-4xl text-secondary/60 mb-2">search_off</span>
              <p className="font-display text-base font-semibold text-on-surface">No dishes match "{searchQuery}"</p>
              <p className="text-xs text-secondary mt-1">Try another keyword or clear your category filter.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-primary text-on-primary font-display text-xs font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <main className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {filteredItems.map((item) => {
                const lineItem = orderMap.get(item.id);
                const qty = lineItem?.quantity ?? 0;

                return (
                  <article
                    key={item.id}
                    className={`bg-surface-container-lowest border rounded-xl p-2.5 shadow-sm flex gap-3 items-center transition-colors ${
                      !item.available
                        ? 'border-outline-variant/60 opacity-65'
                        : qty > 0
                        ? 'border-primary/60'
                        : 'border-outline-variant hover:border-primary'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => lineItem && onEditItemNote(lineItem)}
                      disabled={!lineItem}
                      className="text-left focus:outline-none cursor-pointer disabled:cursor-default"
                      title={lineItem ? 'Edit kitchen note' : item.name}
                    >
                      <DishImage
                        src={item.image}
                        alt={item.description}
                        name={item.name}
                        isVeg={item.isVeg}
                        className="w-20 h-20"
                      />
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="font-display text-[15px] font-semibold text-on-surface truncate leading-snug">
                            {item.name}
                          </h2>
                          <p className="text-xs text-secondary truncate mt-0.5">{item.description}</p>
                        </div>
                        <span className="font-display text-sm font-bold text-on-surface tabular-nums shrink-0">
                          ₹{item.price}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-surface-container">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className={`font-display text-[10px] font-bold px-1.5 py-0.5 rounded truncate ${stationBadgeClass(
                              item.station
                            )}`}
                          >
                            {item.station}
                          </span>
                          {lineItem && (
                            <button
                              type="button"
                              onClick={() => onEditItemNote(lineItem)}
                              className="text-secondary hover:text-primary p-0.5 rounded cursor-pointer"
                              title="Edit kitchen note"
                              aria-label={`Edit note for ${item.name}`}
                            >
                              <span className="material-symbols-outlined text-[15px]">edit_note</span>
                            </button>
                          )}
                        </div>

                        {!item.available ? (
                          <span className="font-display text-[11px] font-bold text-error bg-error-container px-2.5 py-1 rounded-lg">
                            Out of Stock
                          </span>
                        ) : qty > 0 ? (
                          <div className="flex items-center gap-2 bg-surface-container-low px-1.5 py-1 rounded-lg border border-outline-variant shrink-0">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="w-7 h-7 flex items-center justify-center rounded bg-surface-container-lowest text-on-surface hover:bg-surface-container active:scale-90 font-display text-sm font-bold cursor-pointer"
                            >
                              -
                            </button>
                            <span className="font-display text-xs font-bold w-5 text-center tabular-nums">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="w-7 h-7 flex items-center justify-center rounded bg-primary text-on-primary hover:bg-primary-container active:scale-90 font-display text-sm font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item, 1)}
                            className="px-3 py-1.5 bg-surface-container text-primary hover:bg-primary hover:text-on-primary rounded-lg font-display text-xs font-semibold transition-all active:scale-95 flex items-center gap-1 border border-primary/20 cursor-pointer shrink-0"
                          >
                            <span className="material-symbols-outlined text-[16px]">add</span>
                            <span>Add</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </main>
          )}
        </div>

        {/* Right Column (Desktop Workstation Live Ticket) */}
        <aside className="hidden lg:flex lg:col-span-5 xl:col-span-4 flex-col sticky top-20">
          <div className="bg-inverse-surface text-inverse-on-surface rounded-2xl shadow-xl border border-secondary overflow-hidden">
            {/* Ticket Header */}
            <div className="p-4 border-b border-secondary/40 flex items-center justify-between">
              <div>
                <div className="text-primary-fixed font-display text-xs font-bold uppercase tracking-wider">
                  Order #{activeTable.orderNumber} · {activeTable.tableLabel}
                </div>
                <div className="text-xs text-secondary-fixed-dim mt-0.5">
                  {totals.totalItemsCount} {totals.totalItemsCount === 1 ? 'Item' : 'Items'} · {activeTable.orderType}
                </div>
              </div>
              {activeTable.items.length > 0 && (
                <button
                  type="button"
                  onClick={onClearOrder}
                  className="text-xs font-display font-semibold text-secondary-fixed-dim hover:text-primary-fixed px-2.5 py-1 rounded-lg border border-secondary/50 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Ticket Line Items */}
            <div className="p-4 max-h-[340px] overflow-y-auto space-y-3">
              {activeTable.items.length === 0 ? (
                <div className="py-10 text-center text-secondary-fixed-dim">
                  <span className="material-symbols-outlined text-3xl opacity-70">receipt</span>
                  <p className="font-display text-sm font-semibold mt-2 text-inverse-on-surface">Ticket is empty</p>
                  <p className="text-xs mt-1">Select dishes from the menu to build an order.</p>
                </div>
              ) : (
                activeTable.items.map((line) => (
                  <div
                    key={line.menuItemId}
                    className="flex items-start justify-between gap-2 pb-2.5 border-b border-secondary/30 last:border-none last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            line.isVeg ? 'bg-emerald-400' : 'bg-red-400'
                          }`}
                        />
                        <span className="font-display text-sm font-semibold text-inverse-on-surface truncate">
                          {line.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onEditItemNote(line)}
                        className="text-[11px] text-primary-fixed/90 hover:underline text-left mt-0.5 flex items-center gap-1 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[13px]">edit</span>
                        <span className="truncate">{line.note || 'Add kitchen note'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="flex items-center gap-1 bg-surface/10 rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            const found = menuItems.find((m) => m.id === line.menuItemId);
                            if (found) onUpdateQuantity(found, -1);
                          }}
                          className="w-6 h-6 rounded flex items-center justify-center hover:bg-surface/15 text-xs font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-5 text-center font-display text-xs font-bold tabular-nums">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const found = menuItems.find((m) => m.id === line.menuItemId);
                            if (found) onUpdateQuantity(found, 1);
                          }}
                          className="w-6 h-6 rounded flex items-center justify-center bg-primary text-on-primary text-xs font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-display text-sm font-bold tabular-nums w-14 text-right">
                        ₹{line.price * line.quantity}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Totals & Action Buttons */}
            <div className="p-4 bg-black/15 border-t border-secondary/40 space-y-3">
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-secondary-fixed-dim">
                  <span>Subtotal ({totals.totalItemsCount} Items)</span>
                  <span className="font-semibold tabular-nums">₹{totals.rawSubtotal}</span>
                </div>
                <div className="flex justify-between text-secondary-fixed-dim">
                  <span>Restaurant GST (5%)</span>
                  <span className="font-semibold tabular-nums">₹{totals.totalTax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-secondary/30 font-display text-base font-bold text-inverse-on-surface">
                  <span>Net Payable Total</span>
                  <span className="text-primary-fixed tabular-nums">₹{totals.grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onSendKotOnly}
                  disabled={activeTable.items.length === 0}
                  className="h-11 px-3 rounded-xl border border-secondary text-inverse-on-surface hover:bg-white/10 font-display text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-[18px]">soup_kitchen</span>
                  <span>Send KOT</span>
                </button>
                <button
                  type="button"
                  onClick={onProceedToKitchenTicket}
                  disabled={activeTable.items.length === 0}
                  className="h-11 px-3 bg-primary hover:bg-primary-container text-on-primary font-display text-xs font-bold rounded-xl flex items-center justify-center gap-1 shadow-md active:scale-[0.98] transition-all disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>Bill &amp; Pay</span>
                  <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Floating Operational Cart & Bill Drawer Sheet (Matches Stitch POS screen 1:1) */}
      <aside className="lg:hidden fixed bottom-16 left-0 right-0 max-w-md mx-auto z-40 px-2 no-print">
        <div className="bg-inverse-surface text-inverse-on-surface rounded-2xl shadow-xl border border-secondary p-2.5 transition-all">
          {drawerOpen && (
            <div className="pb-2 mb-2 border-b border-secondary/40 text-xs space-y-1">
              <div className="flex justify-between py-0.5 text-secondary-fixed-dim">
                <span>Subtotal ({totals.totalItemsCount} Items)</span>
                <span className="font-bold tabular-nums">₹{totals.rawSubtotal}</span>
              </div>
              <div className="flex justify-between py-0.5 text-secondary-fixed-dim">
                <span>Restaurant GST (5%)</span>
                <span className="font-bold tabular-nums">₹{totals.totalTax}</span>
              </div>
              <div className="flex justify-between pt-1.5 text-surface font-display text-sm font-semibold border-t border-secondary/30">
                <span>Net Payable Total</span>
                <span className="text-primary-fixed font-bold tabular-nums">₹{totals.grandTotal}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              className="flex flex-col text-left min-w-0 cursor-pointer"
            >
              <div className="flex items-center gap-1 text-primary-fixed font-display text-xs font-semibold">
                <span className="truncate">
                  Order #{activeTable.orderNumber}: {totals.totalItemsCount} Items
                </span>
                <span className="material-symbols-outlined text-[16px] transition-transform duration-200">
                  {drawerOpen ? 'expand_more' : 'expand_less'}
                </span>
              </div>
              <div className="font-display text-lg font-bold text-inverse-on-surface leading-tight tabular-nums">
                Total: ₹{totals.rawSubtotal}{' '}
                <span className="font-body text-xs text-secondary-fixed-dim font-normal">
                  (+₹{totals.totalTax} Tax)
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={onProceedToKitchenTicket}
              disabled={activeTable.items.length === 0}
              className="h-12 px-3.5 bg-primary hover:bg-primary-container text-on-primary font-display text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-1 shadow-md active:scale-95 transition-transform duration-150 shrink-0 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Proceed to Kitchen Ticket</span>
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
