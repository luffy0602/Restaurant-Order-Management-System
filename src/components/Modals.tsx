import React, { useState } from 'react';
import { calculateOrderTotals } from '../data/initialData';
import { KitchenNotification, MenuItem, OrderLineItem, PaymentMode, TableOrder } from '../types';

/* 1. Table Selector Modal */
export const TableSelectorModal: React.FC<{
  tables: TableOrder[];
  activeTableId: string;
  onSelectTable: (tableId: string) => void;
  onClose: () => void;
}> = ({ tables, activeTableId, onSelectTable, onClose }) => (
  <div
    className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    onClick={onClose}
  >
    <div
      className="bg-surface-container-lowest border border-outline-variant rounded-t-2xl sm:rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between border-b border-outline-variant/60 pb-3">
        <div>
          <h3 className="font-display text-lg font-bold text-on-surface">Select Table / Order</h3>
          <p className="text-xs text-secondary">Switch active floor table or takeaway counter</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-surface-container text-secondary cursor-pointer"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {tables.map((t) => {
          const isCurrent = t.tableId === activeTableId;
          const totals = calculateOrderTotals(t.items, t.discountPercent);
          const isOccupied = t.items.length > 0;
          return (
            <button
              key={t.tableId}
              type="button"
              onClick={() => {
                onSelectTable(t.tableId);
                onClose();
              }}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                isCurrent
                  ? 'border-primary bg-primary-fixed/40 shadow-xs'
                  : isOccupied
                  ? 'border-outline-variant bg-surface-container-low hover:border-primary'
                  : 'border-outline-variant/70 bg-surface-bright hover:border-primary'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold text-on-surface">
                  {t.tableLabel}
                </span>
                <span
                  className={`font-display text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    isOccupied
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container text-secondary'
                  }`}
                >
                  {isOccupied ? `#${t.orderNumber}` : 'Vacant'}
                </span>
              </div>
              <div className="text-[11px] text-secondary mt-1.5 tabular-nums">
                {isOccupied
                  ? `${totals.totalItemsCount} items · ₹${totals.grandTotal.toFixed(0)}`
                  : `${t.orderType} · Ready`}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  </div>
);

/* 2. Notifications Drawer */
export const NotificationsModal: React.FC<{
  notifications: KitchenNotification[];
  onMarkAllRead: () => void;
  onClose: () => void;
}> = ({ notifications, onMarkAllRead, onClose }) => (
  <div
    className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    onClick={onClose}
  >
    <div
      className="bg-surface-container-lowest border border-outline-variant rounded-t-2xl sm:rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between border-b border-outline-variant/60 pb-3">
        <div>
          <h3 className="font-display text-lg font-bold text-on-surface">Kitchen &amp; KDS Alerts</h3>
          <p className="text-xs text-secondary">Live updates from kitchen stations</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onMarkAllRead}
            className="text-xs font-display font-semibold text-primary hover:underline cursor-pointer"
          >
            Mark all read
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-container text-secondary cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      </div>

      <div className="space-y-2.5 max-h-80 overflow-y-auto">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`p-3 rounded-xl border ${
              n.read
                ? 'border-outline-variant/60 bg-surface-bright'
                : 'border-primary/40 bg-primary-fixed/25'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-xs font-bold text-on-surface">{n.title}</span>
              <span className="text-[10px] text-secondary shrink-0">{n.time}</span>
            </div>
            <p className="text-xs text-on-surface-variant mt-1">{n.message}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

/* 3. Quick Code Add Modal */
export const QuickCodeModal: React.FC<{
  menuItems: MenuItem[];
  onAddByItem: (item: MenuItem) => void;
  onClose: () => void;
}> = ({ menuItems, onAddByItem, onClose }) => {
  const [code, setCode] = useState('');
  const matched = menuItems.filter(
    (m) =>
      m.available &&
      (!code.trim() ||
        m.code.toLowerCase().includes(code.trim().toLowerCase()) ||
        m.name.toLowerCase().includes(code.trim().toLowerCase()))
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface-container-lowest border border-outline-variant rounded-t-2xl sm:rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-on-surface">Quick Dish Code</h3>
            <p className="text-xs text-secondary">Enter PLU code (e.g. PT01, BC02) or tap item</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-container text-secondary cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <input
          autoFocus
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Type code like PT01..."
          className="w-full h-11 px-3.5 rounded-xl border border-outline-variant focus:border-primary outline-none font-display text-sm uppercase"
        />

        <div className="space-y-1.5 max-h-64 overflow-y-auto">
          {matched.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onAddByItem(item);
                onClose();
              }}
              className="w-full flex items-center justify-between p-2.5 rounded-xl border border-outline-variant/60 hover:border-primary hover:bg-surface-container-low transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="font-display text-xs font-bold bg-primary-fixed text-on-primary-fixed px-2 py-1 rounded">
                  {item.code}
                </span>
                <span className="font-display text-sm font-semibold text-on-surface">
                  {item.name}
                </span>
              </div>
              <span className="font-display text-sm font-bold text-primary tabular-nums">
                ₹{item.price}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 4. Dish Kitchen Note Modal */
export const DishNoteModal: React.FC<{
  lineItem: OrderLineItem;
  onSaveNote: (menuItemId: string, note: string) => void;
  onClose: () => void;
}> = ({ lineItem, onSaveNote, onClose }) => {
  const [note, setNote] = useState(lineItem.note);
  const presets = [
    'Spice Level: Mild',
    'Spice Level: Medium, Mint Chutney',
    'Extra Spicy, Less Oil',
    'No Onion / No Garlic',
    'Serve First',
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface-container-lowest border border-outline-variant rounded-t-2xl sm:rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-on-surface">{lineItem.name}</h3>
            <p className="text-xs text-secondary">Kitchen instruction for {lineItem.station}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-container text-secondary cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setNote(p)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-display font-semibold border cursor-pointer ${
                note === p
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-low text-on-surface-variant border-outline-variant/60 hover:border-primary'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Custom kitchen prep instructions..."
          className="w-full p-3 rounded-xl border border-outline-variant focus:border-primary outline-none text-sm"
        />

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-outline-variant font-display text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSaveNote(lineItem.menuItemId, note.trim());
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-primary text-on-primary font-display text-xs font-bold cursor-pointer"
          >
            Save Note
          </button>
        </div>
      </div>
    </div>
  );
};

/* 5. Split Bill Modal */
export const SplitBillModal: React.FC<{
  grandTotal: number;
  currentSplit: number;
  onApplySplit: (ways: number) => void;
  onClose: () => void;
}> = ({ grandTotal, currentSplit, onApplySplit, onClose }) => {
  const [ways, setWays] = useState(currentSplit);
  const perGuest = Math.round((grandTotal / ways) * 100) / 100;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface-container-lowest border border-outline-variant rounded-t-2xl sm:rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-on-surface">Split Bill</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-container text-secondary cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setWays(n)}
              className={`h-12 rounded-xl border font-display text-sm font-bold cursor-pointer ${
                ways === n
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-low text-on-surface border-outline-variant'
              }`}
            >
              {n === 1 ? 'Full' : `${n}×`}
            </button>
          ))}
        </div>

        <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant flex items-center justify-between">
          <span className="text-xs text-secondary font-medium">
            {ways === 1 ? 'Single Payment' : `Per Guest (1 of ${ways})`}
          </span>
          <span className="font-display text-xl font-bold text-primary tabular-nums">
            ₹{perGuest.toFixed(2)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            onApplySplit(ways);
            onClose();
          }}
          className="w-full h-11 rounded-xl bg-primary text-on-primary font-display text-sm font-bold cursor-pointer"
        >
          Apply Split
        </button>
      </div>
    </div>
  );
};

/* 6. Discount Modal */
export const DiscountModal: React.FC<{
  currentPercent: number;
  currentReason?: string;
  onApplyDiscount: (percent: number, reason: string) => void;
  onClose: () => void;
}> = ({ currentPercent, currentReason, onApplyDiscount, onClose }) => {
  const [percent, setPercent] = useState(currentPercent || 10);
  const [reason, setReason] = useState(currentReason || 'Loyalty Guest');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface-container-lowest border border-outline-variant rounded-t-2xl sm:rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-on-surface">Apply Bill Discount</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-container text-secondary cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[0, 5, 10, 15].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setPercent(pct)}
              className={`h-11 rounded-xl border font-display text-sm font-bold cursor-pointer ${
                percent === pct
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-low text-on-surface border-outline-variant'
              }`}
            >
              {pct === 0 ? 'None' : `${pct}%`}
            </button>
          ))}
        </div>

        <div>
          <label className="block font-display text-xs font-bold text-secondary mb-1">
            Reason
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-outline-variant bg-surface-bright text-sm outline-none"
          >
            <option value="Loyalty Guest">Loyalty Guest</option>
            <option value="Corporate Tie-Up">Corporate Tie-Up</option>
            <option value="Manager Comp">Manager Comp</option>
            <option value="Happy Hour Promo">Happy Hour Promo</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            onApplyDiscount(percent, reason);
            onClose();
          }}
          className="w-full h-11 rounded-xl bg-primary text-on-primary font-display text-sm font-bold cursor-pointer"
        >
          {percent === 0 ? 'Remove Discount' : `Apply ${percent}% Discount`}
        </button>
      </div>
    </div>
  );
};

/* 7. Void Bill Manager PIN Modal */
export const VoidBillModal: React.FC<{
  orderNumber: string;
  tableLabel: string;
  onConfirmVoid: (reason: string) => void;
  onClose: () => void;
}> = ({ orderNumber, tableLabel, onConfirmVoid, onClose }) => {
  const [pin, setPin] = useState('');
  const [reason, setReason] = useState('Guest cancelled order');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin !== '1234') {
      setError('Invalid Manager PIN. Enter 1234 for terminal authorization.');
      return;
    }
    onConfirmVoid(reason);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest border border-outline-variant rounded-t-2xl sm:rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-error">Void Order #{orderNumber}</h3>
            <p className="text-xs text-secondary">{tableLabel} · Manager PIN required</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-container text-secondary cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div>
          <label className="block font-display text-xs font-bold text-secondary mb-1">
            Manager PIN (Demo: 1234)
          </label>
          <input
            type="password"
            maxLength={4}
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              setError('');
            }}
            placeholder="••••"
            className="w-full h-11 px-3 rounded-xl border border-outline-variant focus:border-primary outline-none font-display text-lg tracking-widest"
          />
          {error && <p className="text-xs text-error mt-1">{error}</p>}
        </div>

        <div>
          <label className="block font-display text-xs font-bold text-secondary mb-1">
            Void Reason
          </label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-outline-variant text-sm outline-none"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-11 rounded-xl border border-outline-variant font-display text-xs font-bold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 h-11 rounded-xl bg-error text-on-error font-display text-xs font-bold cursor-pointer"
          >
            Confirm Void
          </button>
        </div>
      </form>
    </div>
  );
};

/* 8. Share / Print Receipt Modal */
export const ShareReceiptModal: React.FC<{
  channel: 'print' | 'whatsapp' | 'email';
  orderNumber: string;
  grandTotal: number;
  onClose: () => void;
  onComplete: (message: string) => void;
}> = ({ channel, orderNumber, grandTotal, onClose, onComplete }) => {
  const [target, setTarget] = useState(
    channel === 'whatsapp' ? '+91 98450 11223' : 'guest@example.com'
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface-container-lowest border border-outline-variant rounded-t-2xl sm:rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-on-surface">
            {channel === 'print'
              ? 'Print Thermal KOT / Bill'
              : channel === 'whatsapp'
              ? 'Send Receipt via WhatsApp'
              : 'Email Digital Bill'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-container text-secondary cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {channel === 'print' ? (
          <div className="bg-surface-container-low rounded-xl p-3.5 border border-outline-variant text-xs space-y-1.5">
            <div className="font-display font-bold text-on-surface">
              Thermal Printer #1 (80mm Roll)
            </div>
            <p className="text-secondary">
              Ready to print itemized receipt for Order #{orderNumber} (₹{grandTotal.toFixed(2)}).
            </p>
          </div>
        ) : (
          <div>
            <label className="block font-display text-xs font-bold text-secondary mb-1">
              {channel === 'whatsapp' ? 'Guest WhatsApp Number' : 'Guest Email Address'}
            </label>
            <input
              type={channel === 'email' ? 'email' : 'tel'}
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-outline-variant focus:border-primary outline-none text-sm"
            />
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-11 rounded-xl border border-outline-variant font-display text-xs font-bold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (channel === 'print') {
                window.print();
                onComplete(`Order #${orderNumber} dispatched to Thermal Printer #1`);
              } else if (channel === 'whatsapp') {
                onComplete(`WhatsApp receipt sent to ${target}`);
              } else {
                onComplete(`Digital bill emailed to ${target}`);
              }
              onClose();
            }}
            className="flex-1 h-11 rounded-xl bg-primary text-on-primary font-display text-xs font-bold cursor-pointer"
          >
            {channel === 'print' ? 'Print Now' : 'Send Receipt'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* 9. Payment Confirmed Modal */
export const PaymentSuccessModal: React.FC<{
  orderNumber: string;
  tableLabel: string;
  totalPaid: number;
  paymentMode: PaymentMode;
  changeDue: number;
  onClose: () => void;
}> = ({ orderNumber, tableLabel, totalPaid, paymentMode, changeDue, onClose }) => (
  <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
    <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl max-w-md w-full p-6 shadow-2xl text-center space-y-4">
      <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
        <span className="material-symbols-outlined text-4xl material-symbols-filled">
          check_circle
        </span>
      </div>

      <div>
        <h3 className="font-display text-2xl font-bold text-on-surface">Payment Settled</h3>
        <p className="text-sm text-secondary mt-1">
          Order #{orderNumber} · {tableLabel} released to Vacant
        </p>
      </div>

      <div className="bg-surface-container-low border border-outline-variant rounded-xl p-4 text-xs space-y-2 text-left">
        <div className="flex justify-between">
          <span className="text-secondary">Amount Paid</span>
          <span className="font-display font-bold text-on-surface tabular-nums">
            ₹{totalPaid.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-secondary">Tender Method</span>
          <span className="font-display font-bold uppercase text-primary">{paymentMode}</span>
        </div>
        {paymentMode === 'cash' && changeDue > 0 && (
          <div className="flex justify-between">
            <span className="text-secondary">Change Returned</span>
            <span className="font-display font-bold text-emerald-700 tabular-nums">
              ₹{changeDue.toFixed(2)}
            </span>
          </div>
        )}
        <div className="flex justify-between pt-2 border-t border-outline-variant/60">
          <span className="text-secondary">Thermal Printer</span>
          <span className="font-semibold text-on-surface">Receipt Dispatched (#1)</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="w-full h-12 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-display text-sm font-bold cursor-pointer"
      >
        Return to POS Floor
      </button>
    </div>
  </div>
);
