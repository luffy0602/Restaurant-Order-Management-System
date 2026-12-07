import React, { useMemo, useState } from 'react';
import { MenuCategory, MenuItem } from '../types';
import { DishImage } from './DishImage';

interface MenuInventoryViewProps {
  menuItems: MenuItem[];
  onToggleAvailability: (id: string) => void;
  onUpdatePrice: (id: string, newPrice: number) => void;
  onAddMenuItem: (item: Omit<MenuItem, 'id'>) => void;
}

const CATEGORIES: MenuCategory[] = ['All', 'Starters', 'Main Course', 'Desserts', 'Beverages'];

export const MenuInventoryView: React.FC<MenuInventoryViewProps> = ({
  menuItems,
  onToggleAvailability,
  onUpdatePrice,
  onAddMenuItem,
}) => {
  const [category, setCategory] = useState<MenuCategory>('All');
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newName, setNewName] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<MenuCategory, 'All'>>('Starters');
  const [newPrice, setNewPrice] = useState('220');
  const [newStation, setNewStation] = useState('Tandoor Station');
  const [newIsVeg, setNewIsVeg] = useState(true);

  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((m) => {
      const catOk = category === 'All' || m.category === category;
      const qOk =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q) ||
        m.station.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [menuItems, category, search]);

  const availableCount = menuItems.filter((m) => m.available).length;

  const handleCreateDish = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = parseFloat(newPrice);
    if (!newName.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) return;

    onAddMenuItem({
      code: newCode.trim().toUpperCase() || `KS${menuItems.length + 1}`,
      name: newName.trim(),
      description: newDesc.trim() || 'Freshly prepared kitchen specialty',
      category: newCategory,
      price: Math.round(parsedPrice),
      isVeg: newIsVeg,
      station: newStation,
      defaultNote: 'Standard kitchen preparation',
      available: true,
    });

    setNewName('');
    setNewCode('');
    setNewDesc('');
    setNewPrice('220');
    setShowAddForm(false);
  };

  return (
    <main className="max-w-7xl mx-auto w-full px-4 lg:px-6 py-4 pb-28 lg:pb-12 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
            Menu Inventory &amp; Pricing
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant tabular-nums">
            {availableCount} of {menuItems.length} items active on POS floor
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-display text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">
            {showAddForm ? 'close' : 'add'}
          </span>
          <span>{showAddForm ? 'Cancel' : 'Add New Dish'}</span>
        </button>
      </div>

      {/* Add New Dish Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateDish}
          className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 shadow-sm space-y-3"
        >
          <h2 className="font-display text-base font-bold text-on-surface">New Menu Item</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block font-display text-[11px] font-bold text-secondary mb-1">
                Dish Name
              </label>
              <input
                required
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Dal Makhani"
                className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface-bright text-sm focus:border-primary outline-none"
              />
            </div>
            <div>
              <label className="block font-display text-[11px] font-bold text-secondary mb-1">
                Short Code
              </label>
              <input
                type="text"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="e.g. DM07"
                className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface-bright text-sm focus:border-primary outline-none uppercase"
              />
            </div>
            <div>
              <label className="block font-display text-[11px] font-bold text-secondary mb-1">
                Category
              </label>
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as Exclude<MenuCategory, 'All'>)
                }
                className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface-bright text-sm focus:border-primary outline-none"
              >
                <option value="Starters">Starters</option>
                <option value="Main Course">Main Course</option>
                <option value="Desserts">Desserts</option>
                <option value="Beverages">Beverages</option>
              </select>
            </div>
            <div>
              <label className="block font-display text-[11px] font-bold text-secondary mb-1">
                Price (₹)
              </label>
              <input
                required
                type="number"
                min="1"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface-bright text-sm focus:border-primary outline-none tabular-nums"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-display text-[11px] font-bold text-secondary mb-1">
                Description
              </label>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="24-hour simmered black lentils with cream"
                className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface-bright text-sm focus:border-primary outline-none"
              />
            </div>
            <div>
              <label className="block font-display text-[11px] font-bold text-secondary mb-1">
                Kitchen Station
              </label>
              <select
                value={newStation}
                onChange={(e) => setNewStation(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-outline-variant bg-surface-bright text-sm focus:border-primary outline-none"
              >
                <option value="Tandoor Station">Tandoor Station</option>
                <option value="Chef's Choice">Chef's Choice</option>
                <option value="Dum Specialist">Dum Specialist</option>
                <option value="Pantry Section">Pantry Section</option>
                <option value="Cold Beverage Bar">Cold Beverage Bar</option>
              </select>
            </div>
            <div className="flex items-end justify-between gap-2">
              <button
                type="button"
                onClick={() => setNewIsVeg((v) => !v)}
                className={`px-3 py-2 rounded-lg border font-display text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  newIsVeg
                    ? 'border-emerald-600/40 bg-emerald-50 text-emerald-800'
                    : 'border-error/40 bg-error-container text-on-error-container'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${newIsVeg ? 'bg-emerald-600' : 'bg-error'}`}
                />
                <span>{newIsVeg ? 'Veg' : 'Non-Veg'}</span>
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary font-display text-xs font-bold cursor-pointer"
              >
                Save Dish
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-2.5 text-secondary">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter menu inventory..."
            className="w-full h-10 pl-10 pr-4 bg-surface-container-lowest border border-outline-variant rounded-xl text-sm focus:border-primary outline-none"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-xl font-display text-xs font-semibold whitespace-nowrap cursor-pointer ${
                category === c
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Inventory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="bg-surface-container-lowest border border-outline-variant rounded-xl p-3 flex gap-3 items-center shadow-xs"
          >
            <DishImage
              src={item.image}
              alt={item.description}
              name={item.name}
              isVeg={item.isVeg}
              className="w-16 h-16"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-on-surface truncate">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-secondary truncate">
                    {item.code} · {item.category} · {item.station}
                  </div>
                </div>
                {editingPriceId === item.id ? (
                  <div className="flex items-center gap-1 shrink-0">
                    <input
                      type="number"
                      min="1"
                      value={priceDraft}
                      onChange={(e) => setPriceDraft(e.target.value)}
                      className="w-16 px-1.5 py-1 border border-primary rounded text-xs font-display font-bold tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = parseFloat(priceDraft);
                        if (!Number.isNaN(val) && val > 0) {
                          onUpdatePrice(item.id, Math.round(val));
                        }
                        setEditingPriceId(null);
                      }}
                      className="text-primary font-display text-xs font-bold px-1.5 py-1 cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPriceId(item.id);
                      setPriceDraft(String(item.price));
                    }}
                    className="font-display text-sm font-bold text-on-surface hover:text-primary flex items-center gap-0.5 tabular-nums cursor-pointer shrink-0"
                    title="Click to edit price"
                  >
                    <span>₹{item.price}</span>
                    <span className="material-symbols-outlined text-[13px] text-secondary">edit</span>
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-surface-container">
                <span
                  className={`font-display text-[11px] font-bold ${
                    item.available ? 'text-emerald-700' : 'text-error'
                  }`}
                >
                  {item.available ? 'In Stock' : '86 / Unavailable'}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleAvailability(item.id)}
                  className={`px-3 py-1 rounded-lg font-display text-xs font-semibold transition-colors cursor-pointer ${
                    item.available
                      ? 'bg-surface-container text-on-surface hover:bg-error-container hover:text-on-error-container'
                      : 'bg-primary text-on-primary'
                  }`}
                >
                  {item.available ? 'Mark Out' : 'Restore'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
};
