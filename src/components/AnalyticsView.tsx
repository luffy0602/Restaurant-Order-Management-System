import React, { useMemo, useState } from 'react';
import { PaymentMode, SettledBill } from '../types';

interface AnalyticsViewProps {
  settledBills: SettledBill[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ settledBills }) => {
  const [selectedBill, setSelectedBill] = useState<SettledBill | null>(null);

  const metrics = useMemo(() => {
    const grossRevenue = settledBills.reduce((s, b) => s + b.total, 0);
    const totalOrders = settledBills.length;
    const avgTicket = totalOrders > 0 ? grossRevenue / totalOrders : 0;
    const totalGst = settledBills.reduce((s, b) => s + b.cgst + b.sgst, 0);

    const byMode: Record<PaymentMode, number> = { cash: 0, upi: 0, card: 0 };
    settledBills.forEach((b) => {
      byMode[b.paymentMode] += b.total;
    });

    const dishCounts = new Map<string, { name: string; qty: number; revenue: number }>();
    settledBills.forEach((bill) => {
      bill.items.forEach((item) => {
        const existing = dishCounts.get(item.menuItemId) || {
          name: item.name,
          qty: 0,
          revenue: 0,
        };
        existing.qty += item.quantity;
        existing.revenue += item.price * item.quantity;
        dishCounts.set(item.menuItemId, existing);
      });
    });

    const topDishes = Array.from(dishCounts.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return {
      grossRevenue,
      totalOrders,
      avgTicket,
      totalGst,
      byMode,
      topDishes,
    };
  }, [settledBills]);

  const paymentSharePct = (amt: number) =>
    metrics.grossRevenue > 0 ? Math.round((amt / metrics.grossRevenue) * 100) : 0;

  return (
    <main className="max-w-7xl mx-auto w-full px-4 lg:px-6 py-4 pb-28 lg:pb-12 space-y-5">
      <div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
          Shift Analytics &amp; Ledger
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant">
          Real-time revenue summary, tender breakdown, and settled invoices
        </p>
      </div>

      {/* 4-Column KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4">
          <div className="font-display text-xs font-semibold text-secondary">Shift Gross Sales</div>
          <div className="font-display text-2xl font-bold text-primary tabular-nums mt-1">
            ₹{metrics.grossRevenue.toFixed(2)}
          </div>
          <div className="text-[11px] text-secondary mt-1">Incl. CGST &amp; SGST</div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4">
          <div className="font-display text-xs font-semibold text-secondary">Settled Invoices</div>
          <div className="font-display text-2xl font-bold text-on-surface tabular-nums mt-1">
            {metrics.totalOrders}
          </div>
          <div className="text-[11px] text-secondary mt-1">Terminal #02 · Alex</div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4">
          <div className="font-display text-xs font-semibold text-secondary">Average Bill Size</div>
          <div className="font-display text-2xl font-bold text-on-surface tabular-nums mt-1">
            ₹{metrics.avgTicket.toFixed(2)}
          </div>
          <div className="text-[11px] text-secondary mt-1">Per settled table/parcel</div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4">
          <div className="font-display text-xs font-semibold text-secondary">GST Collected (5%)</div>
          <div className="font-display text-2xl font-bold text-on-surface tabular-nums mt-1">
            ₹{metrics.totalGst.toFixed(2)}
          </div>
          <div className="text-[11px] text-secondary mt-1">2.5% CGST + 2.5% SGST</div>
        </div>
      </section>

      {/* Payment Mode Split + Top Dishes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-xl p-4 space-y-3">
          <h2 className="font-display text-base font-bold text-on-surface">
            Tender Collection Split
          </h2>
          {(
            [
              { key: 'upi', label: 'UPI / QR Instant', color: 'bg-primary' },
              { key: 'cash', label: 'Cash Drawer', color: 'bg-tertiary' },
              { key: 'card', label: 'Card / EDC Terminal', color: 'bg-secondary' },
            ] as const
          ).map((mode) => {
            const amt = metrics.byMode[mode.key];
            const pct = paymentSharePct(amt);
            return (
              <div key={mode.key} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-on-surface">{mode.label}</span>
                  <span className="font-display font-bold tabular-nums text-on-surface">
                    ₹{amt.toFixed(2)} ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-surface-container overflow-hidden">
                  <div
                    className={`h-full rounded-full ${mode.color} transition-all duration-300`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </section>

        <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-xl p-4">
          <h2 className="font-display text-base font-bold text-on-surface mb-3">
            Top Moving Dishes
          </h2>
          {metrics.topDishes.length === 0 ? (
            <p className="text-xs text-secondary">No sales recorded yet.</p>
          ) : (
            <div className="divide-y divide-surface-container-high/60">
              {metrics.topDishes.map((dish, idx) => (
                <div key={dish.name} className="py-2 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="font-display font-bold text-primary w-5 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="font-semibold text-on-surface text-sm">{dish.name}</span>
                  </div>
                  <div className="flex items-center gap-4 tabular-nums">
                    <span className="text-secondary">{dish.qty} sold</span>
                    <span className="font-display font-bold text-on-surface w-20 text-right">
                      ₹{dish.revenue.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Settled Invoices Ledger */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-outline-variant/70 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-on-surface">
            Settled Invoices Ledger
          </h2>
          <span className="text-xs text-secondary">Click any row to view receipt</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-surface-container-low text-secondary font-display text-[11px] uppercase tracking-wider border-b border-outline-variant/60">
                <th className="py-2.5 px-4">Order</th>
                <th className="py-2.5 px-4">Table / Type</th>
                <th className="py-2.5 px-4">Time</th>
                <th className="py-2.5 px-4">Method</th>
                <th className="py-2.5 px-4 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high/60">
              {settledBills.map((bill) => (
                <tr
                  key={bill.id}
                  onClick={() => setSelectedBill(bill)}
                  className="hover:bg-surface-container-low/60 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4 font-display font-bold text-primary tabular-nums">
                    #{bill.orderNumber}
                  </td>
                  <td className="py-3 px-4 text-on-surface font-medium">
                    {bill.tableLabel} · {bill.orderType}
                  </td>
                  <td className="py-3 px-4 text-secondary tabular-nums">{bill.settledAt}</td>
                  <td className="py-3 px-4 uppercase font-display font-semibold text-on-surface-variant">
                    {bill.paymentMode}
                  </td>
                  <td className="py-3 px-4 text-right font-display font-bold text-on-surface tabular-nums">
                    ₹{bill.total.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Historical Receipt Inspector Modal */}
      {selectedBill && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedBill(null)}
        >
          <div
            className="bg-surface-container-lowest border border-outline-variant rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-on-surface">
                  Invoice #{selectedBill.orderNumber}
                </h3>
                <p className="text-xs text-secondary">
                  {selectedBill.tableLabel} · Settled at {selectedBill.settledAt} via{' '}
                  {selectedBill.paymentMode.toUpperCase()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBill(null)}
                className="p-1.5 rounded-lg hover:bg-surface-container text-secondary cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {selectedBill.items.map((item) => (
                <div key={item.menuItemId} className="flex justify-between">
                  <span className="text-on-surface">
                    {item.quantity}× {item.name}
                  </span>
                  <span className="font-display font-semibold tabular-nums">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-dashed border-outline-variant space-y-1 text-xs">
              <div className="flex justify-between text-secondary">
                <span>Subtotal</span>
                <span className="tabular-nums">₹{selectedBill.subtotal.toFixed(2)}</span>
              </div>
              {selectedBill.discountAmount > 0 && (
                <div className="flex justify-between text-primary">
                  <span>Discount</span>
                  <span className="tabular-nums">-₹{selectedBill.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-secondary">
                <span>GST (5%)</span>
                <span className="tabular-nums">
                  ₹{(selectedBill.cgst + selectedBill.sgst).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between font-display text-base font-bold text-on-surface pt-1">
                <span>Grand Total</span>
                <span className="text-primary tabular-nums">₹{selectedBill.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
