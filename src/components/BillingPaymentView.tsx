import React, { useEffect, useMemo, useState } from 'react';
import { calculateOrderTotals } from '../data/initialData';
import { PaymentMode, TableOrder } from '../types';

interface BillingPaymentViewProps {
  activeTable: TableOrder;
  splitCount: number;
  onOpenSplitModal: () => void;
  onOpenDiscountModal: () => void;
  onClearDiscount: () => void;
  onOpenVoidModal: () => void;
  onShareReceipt: (channel: 'print' | 'whatsapp' | 'email') => void;
  onConfirmPayment: (mode: PaymentMode, tenderedAmount: number) => void;
  onGoToPos: () => void;
}

const QrPatternSvg: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-24 h-24 text-on-surface" aria-hidden="true">
    <rect x="6" y="6" width="32" height="32" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
    <rect x="15" y="15" width="14" height="14" rx="2" fill="currentColor" />
    <rect x="82" y="6" width="32" height="32" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
    <rect x="91" y="15" width="14" height="14" rx="2" fill="currentColor" />
    <rect x="6" y="82" width="32" height="32" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
    <rect x="15" y="91" width="14" height="14" rx="2" fill="currentColor" />
    <rect x="46" y="10" width="8" height="8" fill="currentColor" />
    <rect x="62" y="10" width="8" height="8" fill="currentColor" />
    <rect x="54" y="22" width="10" height="10" fill="currentColor" />
    <rect x="46" y="46" width="28" height="28" rx="4" fill="currentColor" />
    <rect x="54" y="54" width="12" height="12" rx="2" fill="#ffffff" />
    <rect x="10" y="48" width="10" height="10" fill="currentColor" />
    <rect x="26" y="54" width="10" height="14" fill="currentColor" />
    <rect x="84" y="48" width="12" height="10" fill="currentColor" />
    <rect x="102" y="54" width="10" height="18" fill="currentColor" />
    <rect x="48" y="84" width="12" height="10" fill="currentColor" />
    <rect x="68" y="84" width="10" height="10" fill="currentColor" />
    <rect x="84" y="84" width="14" height="14" fill="currentColor" />
    <rect x="104" y="90" width="10" height="10" fill="currentColor" />
    <rect x="54" y="102" width="22" height="10" fill="currentColor" />
    <rect x="88" y="104" width="18" height="10" fill="currentColor" />
  </svg>
);

export const BillingPaymentView: React.FC<BillingPaymentViewProps> = ({
  activeTable,
  splitCount,
  onOpenSplitModal,
  onOpenDiscountModal,
  onClearDiscount,
  onOpenVoidModal,
  onShareReceipt,
  onConfirmPayment,
  onGoToPos,
}) => {
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('cash');
  const [tenderedInput, setTenderedInput] = useState<string>('1000');
  const [upiVerified, setUpiVerified] = useState(false);
  const [cardApproved, setCardApproved] = useState(false);

  const totals = useMemo(
    () => calculateOrderTotals(activeTable.items, activeTable.discountPercent),
    [activeTable.items, activeTable.discountPercent]
  );

  const payableAmount = useMemo(() => {
    if (splitCount <= 1) return totals.grandTotal;
    return Math.round((totals.grandTotal / splitCount) * 100) / 100;
  }, [totals.grandTotal, splitCount]);

  // Quick denominations calculated cleanly around payableAmount
  const quickDenominations = useMemo(() => {
    const exact = Math.round(payableAmount * 100) / 100;
    const step50 = Math.ceil(exact / 50) * 50;
    const d2 = step50 === exact ? exact + 50 : step50;
    const d3 = Math.ceil((d2 + 1) / 100) * 100;
    const d4 = d3 >= 1000 ? d3 + 500 : 1000;
    const unique = Array.from(new Set([exact, d2, d3, d4])).slice(0, 4);
    while (unique.length < 4) {
      unique.push(unique[unique.length - 1] + 100);
    }
    return unique;
  }, [payableAmount]);

  useEffect(() => {
    // Keep tendered default aligned on initial load or when payable drops cleanly
    if (payableAmount === 714 && tenderedInput === '1000') return;
    setTenderedInput(String(quickDenominations[quickDenominations.length - 1]));
    setUpiVerified(false);
    setCardApproved(false);
  }, [activeTable.tableId, payableAmount]);

  const tenderedNumeric = parseFloat(tenderedInput) || 0;
  const changeDue = Math.round((tenderedNumeric - payableAmount) * 100) / 100;

  const kotStatusLabel = useMemo(() => {
    if (activeTable.kdsStatus === 'served') return 'ALL ITEMS SERVED';
    if (activeTable.kdsStatus === 'ready') return 'READY AT PASS';
    if (activeTable.kdsStatus === 'preparing') return 'PREPARING IN KITCHEN';
    return 'QUEUED IN KDS';
  }, [activeTable.kdsStatus]);

  const currentTimeString = useMemo(() => {
    const now = new Date();
    const datePart = now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const timePart = now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    return `${datePart}, ${timePart}`;
  }, [activeTable.tableId, activeTable.items.length]);

  if (activeTable.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 pb-28">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-8 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center mx-auto text-primary mb-4">
            <span className="material-symbols-outlined text-3xl">receipt_long</span>
          </div>
          <h2 className="font-display text-xl font-bold text-on-surface">
            No Active Items for {activeTable.tableLabel}
          </h2>
          <p className="text-sm text-secondary mt-1.5 max-w-md mx-auto">
            This table is currently vacant with an empty bill. Add dishes from the POS menu or switch to an occupied table.
          </p>
          <button
            type="button"
            onClick={onGoToPos}
            className="mt-5 px-5 py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-display text-sm font-semibold inline-flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">point_of_sale</span>
            <span>Take Order in POS</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto w-full px-4 lg:px-6 py-4 pb-28 lg:pb-12 space-y-4">
      {/* Title & Quick Operations Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
            Billing &amp; Payment
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant">
            Review itemized bill, apply settlement &amp; tender
          </p>
        </div>

        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={onOpenSplitModal}
            className={`px-3 py-2 rounded-xl border text-xs font-display font-semibold flex items-center gap-1.5 active:scale-95 transition-all shadow-xs cursor-pointer ${
              splitCount > 1
                ? 'bg-primary-fixed border-primary text-on-primary-fixed'
                : 'bg-surface border-outline-variant text-on-surface hover:border-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">call_split</span>
            <span>{splitCount > 1 ? `Split (${splitCount} Ways)` : 'Split Bill'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenDiscountModal}
            className={`px-3 py-2 rounded-xl border text-xs font-display font-semibold flex items-center gap-1.5 active:scale-95 transition-all shadow-xs cursor-pointer ${
              activeTable.discountPercent > 0
                ? 'bg-primary-fixed border-primary text-on-primary-fixed'
                : 'bg-surface border-outline-variant text-primary hover:border-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">percent</span>
            <span>
              {activeTable.discountPercent > 0 ? `${activeTable.discountPercent}% Off` : 'Discount'}
            </span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Desktop / Single-Column Mobile Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: DIGITAL RECEIPT CARD (Thermal Perforated Stylized Sheet) */}
        <section className="lg:col-span-6 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
          {/* Thermal Top Notch Bar */}
          <div className="h-2 bg-primary w-full" />

          <div className="p-4 sm:p-5">
            {/* Store Header Details */}
            <div className="text-center pb-3 border-b border-outline-variant border-dashed">
              <h2 className="font-display text-lg font-bold text-on-surface tracking-tight">
                KitchenSync Bistro &amp; Bar
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Plot 42, Culinary Hub, Indiranagar, Bengaluru
              </p>
              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 mt-1 text-xs text-secondary">
                <span className="font-medium tabular-nums">GSTIN: 29AABCS1429B1ZB</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">FSSAI: 1122033400192</span>
              </div>
              <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-outline-variant/30 text-xs text-on-surface-variant">
                <span className="tabular-nums">Date: {currentTimeString}</span>
                <span>Cashier: Alex</span>
              </div>
            </div>

            {/* Order Itemization Table */}
            <div className="pt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-outline-variant/60 text-secondary font-display text-[10px] uppercase tracking-wider">
                    <th className="py-1.5 pr-2">Item Description</th>
                    <th className="py-1.5 px-2 text-center">Qty</th>
                    <th className="py-1.5 px-2 text-right">Rate</th>
                    <th className="py-1.5 pl-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/60">
                  {activeTable.items.map((item) => (
                    <tr key={item.menuItemId}>
                      <td className="py-2.5 pr-2">
                        <div className="text-sm font-semibold text-on-surface">{item.name}</div>
                        <div
                          className={`text-[10px] font-display font-bold mt-0.5 ${
                            item.station === 'Tandoor Station' || item.station === "Chef's Choice"
                              ? 'text-primary'
                              : 'text-secondary'
                          }`}
                        >
                          {item.note || item.station}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-center font-medium tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="py-2.5 px-2 text-right font-medium text-secondary tabular-nums">
                        ₹{item.price.toFixed(2)}
                      </td>
                      <td className="py-2.5 pl-2 text-right font-display font-bold text-on-surface tabular-nums">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Perforation Divider Line Visual */}
            <div className="relative my-4">
              <div className="border-t-2 border-dashed border-outline-variant" />
              <div className="absolute -left-7 -top-2 w-4 h-4 rounded-full bg-background border-r border-outline-variant" />
              <div className="absolute -right-7 -top-2 w-4 h-4 rounded-full bg-background border-l border-outline-variant" />
            </div>

            {/* Tax & Subtotal Breakdown */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-secondary">
                <span>Subtotal ({totals.totalItemsCount} items)</span>
                <span className="font-display font-semibold text-on-surface tabular-nums">
                  ₹{totals.rawSubtotal.toFixed(2)}
                </span>
              </div>

              {totals.discountAmount > 0 && (
                <div className="flex justify-between items-center text-primary text-xs font-medium">
                  <span className="flex items-center gap-1.5">
                    <span>
                      Discount ({activeTable.discountPercent}%
                      {activeTable.discountReason ? ` · ${activeTable.discountReason}` : ''})
                    </span>
                    <button
                      type="button"
                      onClick={onClearDiscount}
                      className="underline text-[11px] text-secondary hover:text-error cursor-pointer no-print"
                    >
                      Remove
                    </button>
                  </span>
                  <span className="tabular-nums font-semibold">-₹{totals.discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-secondary text-xs">
                <span className="flex items-center gap-1.5">
                  <span>CGST @ 2.5%</span>
                  <span className="font-display text-[10px] font-bold bg-surface-container px-1.5 py-0.5 rounded text-on-surface">
                    Tax
                  </span>
                </span>
                <span className="tabular-nums">₹{totals.cgst.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-secondary text-xs">
                <span className="flex items-center gap-1.5">
                  <span>SGST @ 2.5%</span>
                  <span className="font-display text-[10px] font-bold bg-surface-container px-1.5 py-0.5 rounded text-on-surface">
                    Tax
                  </span>
                </span>
                <span className="tabular-nums">₹{totals.sgst.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-on-surface-variant font-medium text-xs pt-1.5 border-t border-surface-container-high">
                <span>Total Taxes (GST 5.0%)</span>
                <span className="tabular-nums">₹{totals.totalTax.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-secondary text-xs">
                <span>Round off / Service Charge</span>
                <span className="tabular-nums">₹{totals.roundOff.toFixed(2)}</span>
              </div>

              {/* Net Payable High-Contrast Box */}
              <div className="mt-3 p-3 bg-primary-fixed/40 border border-outline-variant rounded-lg flex items-center justify-between gap-3">
                <div>
                  <span className="font-display text-xs text-on-primary-fixed font-bold uppercase tracking-wider block">
                    Net Payable Grand Total
                  </span>
                  <span className="text-xs text-on-primary-fixed-variant">
                    {splitCount > 1
                      ? `Split ${splitCount} ways · Full bill ₹${totals.grandTotal.toFixed(2)}`
                      : 'Includes all state & central taxes'}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-display text-2xl sm:text-[26px] font-bold text-primary tracking-tight tabular-nums">
                    ₹{payableAmount.toFixed(2)}
                  </span>
                  {splitCount > 1 && (
                    <span className="block text-[10px] font-display font-bold text-on-primary-fixed-variant">
                      Per Guest (1/{splitCount})
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Fast Export & Communication Options */}
            <div className="mt-4 pt-3 border-t border-outline-variant flex items-center justify-around text-secondary no-print">
              <button
                type="button"
                onClick={() => onShareReceipt('print')}
                className="flex flex-col items-center hover:text-primary transition-colors active:scale-95 p-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">print</span>
                <span className="font-display text-[10px] font-bold mt-0.5">Print KOT</span>
              </button>
              <div className="h-6 w-px bg-outline-variant" />
              <button
                type="button"
                onClick={() => onShareReceipt('whatsapp')}
                className="flex flex-col items-center hover:text-primary transition-colors active:scale-95 p-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">chat</span>
                <span className="font-display text-[10px] font-bold mt-0.5">WhatsApp</span>
              </button>
              <div className="h-6 w-px bg-outline-variant" />
              <button
                type="button"
                onClick={() => onShareReceipt('email')}
                className="flex flex-col items-center hover:text-primary transition-colors active:scale-95 p-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">mail</span>
                <span className="font-display text-[10px] font-bold mt-0.5">Email Bill</span>
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT: PAYMENT INTERFACE, KOT RECORD & PRIMARY SETTLEMENT CTA */}
        <div className="lg:col-span-6 space-y-4 no-print">
          {/* PAYMENT INTERFACE ACCORDION / TENDER SELECTION */}
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-base font-bold text-on-surface flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary">payments</span>
                <span>Payment Method</span>
              </h3>
              <span className="font-display text-[10px] font-bold text-secondary bg-surface-container px-2 py-0.5 rounded">
                Select 1 of 3
              </span>
            </div>

            {/* Payment Mode Tabs */}
            <div className="grid grid-cols-3 gap-1.5 bg-surface-container-low p-1 rounded-xl border border-outline-variant/60">
              {(
                [
                  { id: 'cash', label: 'Cash', icon: 'local_atm' },
                  { id: 'upi', label: 'UPI / QR', icon: 'qr_code_scanner' },
                  { id: 'card', label: 'Card / POS', icon: 'credit_card' },
                ] as const
              ).map((tab) => {
                const isSelected = paymentMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPaymentMode(tab.id)}
                    className={`py-2.5 px-2 rounded-lg font-display text-xs font-bold flex flex-col items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-surface-container-lowest text-primary shadow-sm border border-outline-variant'
                        : 'text-secondary hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px] mb-0.5">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Mode 1: CASH TENDER CALCULATOR */}
            {paymentMode === 'cash' && (
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-display font-semibold text-on-surface-variant">
                    Quick Tender Values:
                  </label>
                  <span className="text-secondary">
                    Payable:{' '}
                    <strong className="text-on-surface tabular-nums">
                      ₹{payableAmount.toFixed(2)}
                    </strong>
                  </span>
                </div>

                {/* Quick denomination buttons */}
                <div className="grid grid-cols-4 gap-1.5">
                  {quickDenominations.map((amt, idx) => {
                    const diff = Math.round((amt - payableAmount) * 100) / 100;
                    const isActive = parseFloat(tenderedInput) === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setTenderedInput(String(amt))}
                        className={`h-12 rounded-lg border font-display font-bold active:scale-95 transition-all flex flex-col items-center justify-center cursor-pointer tabular-nums ${
                          isActive
                            ? 'border-primary bg-primary-fixed/40 text-primary'
                            : 'border-outline-variant bg-surface-bright text-on-surface hover:border-primary'
                        }`}
                      >
                        <span className="text-sm">₹{amt}</span>
                        <span
                          className={`text-[10px] font-medium ${
                            idx === 0 ? 'text-primary' : 'text-secondary'
                          }`}
                        >
                          {idx === 0 ? 'Exact' : `+₹${diff % 1 === 0 ? diff : diff.toFixed(2)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Manual Tender Input + Change calculation card */}
                <div className="bg-surface-container-low p-3 rounded-xl border border-outline-variant">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1">
                      <label
                        htmlFor="tendered-input"
                        className="block font-display text-[10px] font-bold text-secondary uppercase tracking-wider mb-1"
                      >
                        Cash Tendered (₹)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2 font-display text-base text-secondary">
                          ₹
                        </span>
                        <input
                          id="tendered-input"
                          type="number"
                          min="0"
                          step="1"
                          value={tenderedInput}
                          onChange={(e) => setTenderedInput(e.target.value)}
                          className="w-full pl-7 pr-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg font-display text-lg font-bold text-on-surface focus:outline-none focus:border-primary tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="flex-1 text-right pl-3 border-l border-outline-variant/60">
                      <span className="block font-display text-[10px] font-bold text-secondary uppercase tracking-wider mb-1">
                        {changeDue < 0 ? 'Balance Short' : 'Change Due'}
                      </span>
                      <div
                        className={`font-display text-2xl font-bold tabular-nums ${
                          changeDue < 0 ? 'text-error' : 'text-primary'
                        }`}
                      >
                        {changeDue < 0
                          ? `Short: ₹${Math.abs(changeDue).toFixed(2)}`
                          : `₹${changeDue.toFixed(2)}`}
                      </div>
                      <span className="text-[11px] text-secondary">
                        {changeDue < 0 ? 'Collect remaining amount' : 'Return to guest'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Mode 2: UPI / QR SCANNER */}
            {paymentMode === 'upi' && (
              <div className="mt-4">
                <div className="bg-surface-bright p-4 rounded-xl border border-outline-variant flex flex-col items-center text-center">
                  <div className="w-44 h-44 bg-white border-2 border-dashed border-outline-variant rounded-xl p-2.5 flex flex-col items-center justify-center shadow-inner relative">
                    <div className="w-full h-full bg-surface-container-low rounded-lg p-2 flex flex-col items-center justify-center">
                      <QrPatternSvg />
                      <span className="font-display text-[10px] font-bold text-primary uppercase mt-1 tabular-nums">
                        Scan to Pay ₹{payableAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1">
                    <div className="font-display text-sm font-bold text-on-surface">
                      VPA: restaurant@oksbi
                    </div>
                    <p className="text-xs text-secondary">
                      Instant settlement verification via UPI Webhook
                    </p>
                  </div>

                  <div className="flex items-center gap-2 mt-2.5 font-display text-[11px] font-semibold text-secondary">
                    <span className="text-emerald-700">GPay</span>
                    <span aria-hidden="true">·</span>
                    <span>PhonePe</span>
                    <span aria-hidden="true">·</span>
                    <span>Paytm</span>
                    <span aria-hidden="true">·</span>
                    <span>BHIM</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setUpiVerified(true)}
                    className={`mt-3 px-4 py-2 rounded-xl font-display text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      upiVerified
                        ? 'bg-emerald-600 text-white'
                        : 'bg-surface-container hover:bg-surface-container-high text-primary border border-primary/20'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {upiVerified ? 'verified' : 'sync'}
                    </span>
                    <span>{upiVerified ? 'UPI Payment Verified' : 'Check UPI Payment Status'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Mode 3: CARD / POS MACHINE */}
            {paymentMode === 'card' && (
              <div className="mt-4">
                <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant text-center space-y-3">
                  <div className="w-14 h-14 bg-surface-container-highest rounded-full flex items-center justify-center mx-auto text-primary">
                    <span className="material-symbols-outlined text-3xl">contactless</span>
                  </div>
                  <div>
                    <h4 className="font-display text-base font-bold text-on-surface">
                      Swipe or Tap Card on Terminal T2
                    </h4>
                    <p className="text-xs text-secondary mt-0.5">
                      {cardApproved
                        ? `Approved ₹${payableAmount.toFixed(2)} via PineLabs EDC`
                        : 'Send bill total to connected PineLabs / EDC Machine'}
                    </p>
                  </div>
                  <div className="flex justify-center gap-2">
                    {['VISA', 'Mastercard', 'RuPay'].map((net) => (
                      <span
                        key={net}
                        className="px-2.5 py-1 bg-surface-container-lowest border border-outline-variant rounded font-display text-[10px] font-bold text-on-surface"
                      >
                        {net}
                      </span>
                    ))}
                  </div>
                  <div className="p-2.5 bg-surface-container-lowest rounded-lg border border-outline-variant/80 text-xs text-secondary flex items-center justify-between gap-2">
                    <span>Terminal Status:</span>
                    <button
                      type="button"
                      onClick={() => setCardApproved(true)}
                      className={`font-display font-bold flex items-center gap-1.5 px-2.5 py-1 rounded-lg cursor-pointer ${
                        cardApproved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-primary-fixed text-primary hover:bg-primary hover:text-on-primary transition-colors'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        {cardApproved ? 'check_circle' : 'tap_and_play'}
                      </span>
                      <span>{cardApproved ? 'Auth Approved' : 'Send to Terminal'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* AUDIT & KOT MASTER RECORD */}
          <section className="bg-surface-container-low rounded-xl border border-outline-variant/60 p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="material-symbols-outlined text-secondary shrink-0">receipt_long</span>
              <div className="min-w-0">
                <span className="font-display text-xs font-bold text-on-surface block">
                  KOT Master Record
                </span>
                <span className="text-xs text-secondary truncate block">
                  Kitchen token synced with Chef display
                </span>
              </div>
            </div>
            <span className="font-display text-[10px] bg-surface-container-highest text-on-surface px-2.5 py-1 rounded font-bold whitespace-nowrap shrink-0">
              {kotStatusLabel}
            </span>
          </section>

          {/* PRIMARY BILLING ACTION BUTTON */}
          <div>
            <button
              type="button"
              disabled={paymentMode === 'cash' && changeDue < 0}
              onClick={() =>
                onConfirmPayment(
                  paymentMode,
                  paymentMode === 'cash' ? tenderedNumeric : payableAmount
                )
              }
              className="w-full h-14 bg-primary text-on-primary hover:bg-primary-container active:scale-[0.98] transition-all duration-150 rounded-xl shadow-md flex items-center justify-center gap-2 font-display text-base font-bold disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed tabular-nums"
            >
              <span className="material-symbols-outlined text-2xl">check_circle</span>
              <span>Confirm Payment &amp; Print Receipt (₹{payableAmount.toFixed(2)})</span>
            </button>

            <div className="flex justify-between items-center mt-2.5 px-1 font-display text-[11px] font-semibold text-secondary">
              <span>{activeTable.tableLabel} will auto-reset to Vacant</span>
              <button
                type="button"
                onClick={onOpenVoidModal}
                className="text-primary hover:underline font-bold cursor-pointer"
              >
                Void Bill
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
