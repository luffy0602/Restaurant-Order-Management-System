import { useMemo, useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { BillingPaymentView } from './components/BillingPaymentView';
import { BottomNav } from './components/BottomNav';
import { KdsLiveView } from './components/KdsLiveView';
import { MenuInventoryView } from './components/MenuInventoryView';
import {
  DiscountModal,
  DishNoteModal,
  NotificationsModal,
  PaymentSuccessModal,
  QuickCodeModal,
  ShareReceiptModal,
  SplitBillModal,
  TableSelectorModal,
  VoidBillModal,
} from './components/Modals';
import { PosOrderView } from './components/PosOrderView';
import { TopBar } from './components/TopBar';
import {
  buildKdsTicketsFromTables,
  calculateOrderTotals,
  INITIAL_MENU_ITEMS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTLED_BILLS,
  INITIAL_TABLES,
} from './data/initialData';
import {
  KdsStatus,
  KitchenNotification,
  MenuItem,
  NavTab,
  OrderLineItem,
  PaymentMode,
  SettledBill,
  TableOrder,
} from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('pos');
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [tables, setTables] = useState<TableOrder[]>(INITIAL_TABLES);
  const [activeTableId, setActiveTableId] = useState<string>('T-04');
  const [settledBills, setSettledBills] = useState<SettledBill[]>(INITIAL_SETTLED_BILLS);
  const [notifications, setNotifications] = useState<KitchenNotification[]>(INITIAL_NOTIFICATIONS);
  const [nextOrderCounter, setNextOrderCounter] = useState<number>(1045);

  // Billing & Modal States
  const [splitCount, setSplitCount] = useState<number>(1);
  const [showTableSelector, setShowTableSelector] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickCode, setShowQuickCode] = useState(false);
  const [editingNoteItem, setEditingNoteItem] = useState<OrderLineItem | null>(null);
  const [showSplitModal, setShowSplitModal] = useState(false);
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [showVoidModal, setShowVoidModal] = useState(false);
  const [shareChannel, setShareChannel] = useState<'print' | 'whatsapp' | 'email' | null>(null);
  const [paymentReceiptModal, setPaymentReceiptModal] = useState<{
    orderNumber: string;
    tableLabel: string;
    totalPaid: number;
    paymentMode: PaymentMode;
    changeDue: number;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const activeTable = useMemo(
    () => tables.find((t) => t.tableId === activeTableId) ?? tables[0],
    [tables, activeTableId]
  );

  const kdsTickets = useMemo(() => buildKdsTicketsFromTables(tables), [tables]);
  const activeKdsCount = useMemo(
    () => kdsTickets.filter((t) => t.status !== 'served').length + 11,
    [kdsTickets]
  );

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const nowHHMM = () =>
    new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

  const handleSelectTable = (tableId: string) => {
    setActiveTableId(tableId);
    setSplitCount(1);
  };

  const handleUpdateQuantity = (item: MenuItem, delta: number) => {
    setTables((prev) =>
      prev.map((t) => {
        if (t.tableId !== activeTableId) return t;

        const existingIndex = t.items.findIndex((i) => i.menuItemId === item.id);
        let updatedItems = [...t.items];

        if (existingIndex >= 0) {
          const currentQty = updatedItems[existingIndex].quantity;
          const nextQty = currentQty + delta;
          if (nextQty <= 0) {
            updatedItems.splice(existingIndex, 1);
          } else {
            updatedItems[existingIndex] = {
              ...updatedItems[existingIndex],
              quantity: nextQty,
              ready: delta > 0 ? false : updatedItems[existingIndex].ready,
            };
          }
        } else if (delta > 0) {
          updatedItems.push({
            menuItemId: item.id,
            name: item.name,
            price: item.price,
            quantity: delta,
            note: item.defaultNote,
            station: item.station,
            isVeg: item.isVeg,
            ready: false,
          });
        }

        const isVacant = updatedItems.length === 0;
        return {
          ...t,
          items: updatedItems,
          status: isVacant ? 'vacant' : 'occupied',
          kdsStatus: delta > 0 && t.kdsStatus === 'served' ? 'preparing' : t.kdsStatus,
          kotTime: t.kotTime === '--:--' && !isVacant ? nowHHMM() : t.kotTime,
        };
      })
    );
  };

  const handleSaveItemNote = (menuItemId: string, note: string) => {
    setTables((prev) =>
      prev.map((t) => {
        if (t.tableId !== activeTableId) return t;
        return {
          ...t,
          items: t.items.map((item) =>
            item.menuItemId === menuItemId ? { ...item, note } : item
          ),
        };
      })
    );
    showToast('Kitchen preparation note updated');
  };

  const handleClearOrder = () => {
    setTables((prev) =>
      prev.map((t) =>
        t.tableId === activeTableId
          ? {
              ...t,
              items: [],
              status: 'vacant',
              discountPercent: 0,
              discountReason: undefined,
              kotSent: false,
              kdsStatus: 'queued',
              kotTime: '--:--',
            }
          : t
      )
    );
    setSplitCount(1);
    showToast(`Cleared items from ${activeTable.tableLabel}`);
  };

  const syncKotForActiveTable = () => {
    const stamp = activeTable.kotTime === '--:--' ? nowHHMM() : activeTable.kotTime;
    setTables((prev) =>
      prev.map((t) =>
        t.tableId === activeTableId
          ? {
              ...t,
              kotSent: true,
              kotTime: stamp,
              kdsStatus: t.kdsStatus === 'served' ? 'served' : t.kotSent ? t.kdsStatus : 'queued',
            }
          : t
      )
    );
  };

  const handleSendKotOnly = () => {
    if (activeTable.items.length === 0) return;
    syncKotForActiveTable();
    showToast(`KOT #${activeTable.orderNumber} sent to Kitchen Display`);
  };

  const handleProceedToKitchenTicket = () => {
    if (activeTable.items.length === 0) return;
    syncKotForActiveTable();
    setActiveTab('billing');
  };

  const handleAdvanceTicketStatus = (orderNumber: string, nextStatus: KdsStatus) => {
    setTables((prev) =>
      prev.map((t) => {
        if (t.orderNumber !== orderNumber) return t;
        return {
          ...t,
          kdsStatus: nextStatus,
          items:
            nextStatus === 'ready' || nextStatus === 'served'
              ? t.items.map((i) => ({ ...i, ready: true }))
              : t.items,
        };
      })
    );

    if (nextStatus === 'ready') {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: `Order #${orderNumber} Ready`,
          message: 'Kitchen marked all items ready for table pickup.',
          time: 'Just now',
          read: false,
          type: 'ready',
        },
        ...prev,
      ]);
    }
    showToast(`Order #${orderNumber} marked ${nextStatus}`);
  };

  const handleToggleItemReady = (orderNumber: string, menuItemId: string) => {
    setTables((prev) =>
      prev.map((t) => {
        if (t.orderNumber !== orderNumber) return t;
        const updatedItems = t.items.map((i) =>
          i.menuItemId === menuItemId ? { ...i, ready: !i.ready } : i
        );
        const allReady = updatedItems.every((i) => i.ready);
        return {
          ...t,
          items: updatedItems,
          kdsStatus: allReady ? 'ready' : t.kdsStatus === 'queued' ? 'preparing' : t.kdsStatus,
        };
      })
    );
  };

  const handleOpenOrderInPos = (orderNumber: string) => {
    const found = tables.find((t) => t.orderNumber === orderNumber);
    if (found) {
      setActiveTableId(found.tableId);
      setActiveTab('pos');
    }
  };

  const handleApplyDiscount = (percent: number, reason: string) => {
    setTables((prev) =>
      prev.map((t) =>
        t.tableId === activeTableId
          ? {
              ...t,
              discountPercent: percent,
              discountReason: percent > 0 ? reason : undefined,
            }
          : t
      )
    );
    showToast(percent > 0 ? `${percent}% discount applied` : 'Discount removed');
  };

  const handleConfirmPayment = (mode: PaymentMode, tenderedAmount: number) => {
    const totals = calculateOrderTotals(activeTable.items, activeTable.discountPercent);
    const payable =
      splitCount > 1
        ? Math.round((totals.grandTotal / splitCount) * 100) / 100
        : totals.grandTotal;
    const changeDue = Math.max(0, Math.round((tenderedAmount - payable) * 100) / 100);

    const newSettled: SettledBill = {
      id: `bill-${activeTable.orderNumber}-${Date.now()}`,
      orderNumber: activeTable.orderNumber,
      tableLabel: activeTable.tableLabel,
      orderType: activeTable.orderType,
      settledAt: nowHHMM(),
      cashier: 'Alex (Staff)',
      items: activeTable.items,
      subtotal: totals.rawSubtotal,
      discountAmount: totals.discountAmount,
      cgst: totals.cgst,
      sgst: totals.sgst,
      total: totals.grandTotal,
      paymentMode: mode,
      splitCount,
    };

    setSettledBills((prev) => [newSettled, ...prev]);

    const settledOrderNo = activeTable.orderNumber;
    const settledTableLabel = activeTable.tableLabel;
    const assignedOrderNo = String(nextOrderCounter);
    setNextOrderCounter((c) => c + 1);

    setTables((prev) =>
      prev.map((t) =>
        t.tableId === activeTableId
          ? {
              ...t,
              orderNumber: assignedOrderNo,
              items: [],
              status: 'vacant',
              discountPercent: 0,
              discountReason: undefined,
              kdsStatus: 'queued',
              kotSent: false,
              kotTime: '--:--',
            }
          : t
      )
    );
    setSplitCount(1);

    setPaymentReceiptModal({
      orderNumber: settledOrderNo,
      tableLabel: settledTableLabel,
      totalPaid: payable,
      paymentMode: mode,
      changeDue,
    });
  };

  const handleVoidBill = (reason: string) => {
    const voidedNo = activeTable.orderNumber;
    const assignedOrderNo = String(nextOrderCounter);
    setNextOrderCounter((c) => c + 1);

    setTables((prev) =>
      prev.map((t) =>
        t.tableId === activeTableId
          ? {
              ...t,
              orderNumber: assignedOrderNo,
              items: [],
              status: 'vacant',
              discountPercent: 0,
              discountReason: undefined,
              kdsStatus: 'queued',
              kotSent: false,
              kotTime: '--:--',
            }
          : t
      )
    );
    setSplitCount(1);
    setNotifications((prev) => [
      {
        id: `notif-void-${Date.now()}`,
        title: `Order #${voidedNo} Voided`,
        message: `${activeTable.tableLabel} cleared by Manager PIN · ${reason}`,
        time: 'Just now',
        read: false,
        type: 'info',
      },
      ...prev,
    ]);
    setActiveTab('pos');
    showToast(`Order #${voidedNo} voided and table released`);
  };

  const handleToggleMenuAvailability = (id: string) => {
    setMenuItems((prev) =>
      prev.map((m) => (m.id === id ? { ...m, available: !m.available } : m))
    );
  };

  const handleUpdateMenuPrice = (id: string, newPrice: number) => {
    setMenuItems((prev) =>
      prev.map((m) => (m.id === id ? { ...m, price: newPrice } : m))
    );
    showToast('Menu price updated');
  };

  const handleAddMenuItem = (item: Omit<MenuItem, 'id'>) => {
    const id = `${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    setMenuItems((prev) => [...prev, { ...item, id }]);
    showToast(`${item.name} added to menu`);
  };

  const activeTotals = useMemo(
    () => calculateOrderTotals(activeTable.items, activeTable.discountPercent),
    [activeTable.items, activeTable.discountPercent]
  );

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeTable={activeTable}
        unreadNotificationsCount={unreadNotificationsCount}
        onOpenTableSelector={() => setShowTableSelector(true)}
        onOpenNotifications={() => setShowNotifications(true)}
      />

      <div className="flex-1">
        {activeTab === 'pos' && (
          <PosOrderView
            menuItems={menuItems}
            activeTable={activeTable}
            activeKdsCount={activeKdsCount}
            onUpdateQuantity={handleUpdateQuantity}
            onEditItemNote={(line) => setEditingNoteItem(line)}
            onProceedToKitchenTicket={handleProceedToKitchenTicket}
            onSendKotOnly={handleSendKotOnly}
            onOpenKds={() => setActiveTab('kds')}
            onOpenQuickCode={() => setShowQuickCode(true)}
            onClearOrder={handleClearOrder}
          />
        )}

        {activeTab === 'billing' && (
          <BillingPaymentView
            activeTable={activeTable}
            splitCount={splitCount}
            onOpenSplitModal={() => setShowSplitModal(true)}
            onOpenDiscountModal={() => setShowDiscountModal(true)}
            onClearDiscount={() => handleApplyDiscount(0, '')}
            onOpenVoidModal={() => setShowVoidModal(true)}
            onShareReceipt={(channel) => setShareChannel(channel)}
            onConfirmPayment={handleConfirmPayment}
            onGoToPos={() => setActiveTab('pos')}
          />
        )}

        {activeTab === 'kds' && (
          <KdsLiveView
            tickets={kdsTickets}
            onAdvanceTicketStatus={handleAdvanceTicketStatus}
            onToggleItemReady={handleToggleItemReady}
            onOpenOrderInPos={handleOpenOrderInPos}
          />
        )}

        {activeTab === 'menu' && (
          <MenuInventoryView
            menuItems={menuItems}
            onToggleAvailability={handleToggleMenuAvailability}
            onUpdatePrice={handleUpdateMenuPrice}
            onAddMenuItem={handleAddMenuItem}
          />
        )}

        {activeTab === 'analytics' && <AnalyticsView settledBills={settledBills} />}
      </div>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeKdsCount={kdsTickets.filter((t) => t.status !== 'served').length}
      />

      {/* Modals */}
      {showTableSelector && (
        <TableSelectorModal
          tables={tables}
          activeTableId={activeTableId}
          onSelectTable={handleSelectTable}
          onClose={() => setShowTableSelector(false)}
        />
      )}

      {showNotifications && (
        <NotificationsModal
          notifications={notifications}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
          onClose={() => setShowNotifications(false)}
        />
      )}

      {showQuickCode && (
        <QuickCodeModal
          menuItems={menuItems}
          onAddByItem={(item) => {
            handleUpdateQuantity(item, 1);
            showToast(`Added 1× ${item.name}`);
          }}
          onClose={() => setShowQuickCode(false)}
        />
      )}

      {editingNoteItem && (
        <DishNoteModal
          lineItem={editingNoteItem}
          onSaveNote={handleSaveItemNote}
          onClose={() => setEditingNoteItem(null)}
        />
      )}

      {showSplitModal && (
        <SplitBillModal
          grandTotal={activeTotals.grandTotal}
          currentSplit={splitCount}
          onApplySplit={(ways) => {
            setSplitCount(ways);
            showToast(ways > 1 ? `Bill split ${ways} ways` : 'Split cleared');
          }}
          onClose={() => setShowSplitModal(false)}
        />
      )}

      {showDiscountModal && (
        <DiscountModal
          currentPercent={activeTable.discountPercent}
          currentReason={activeTable.discountReason}
          onApplyDiscount={handleApplyDiscount}
          onClose={() => setShowDiscountModal(false)}
        />
      )}

      {showVoidModal && (
        <VoidBillModal
          orderNumber={activeTable.orderNumber}
          tableLabel={activeTable.tableLabel}
          onConfirmVoid={handleVoidBill}
          onClose={() => setShowVoidModal(false)}
        />
      )}

      {shareChannel && (
        <ShareReceiptModal
          channel={shareChannel}
          orderNumber={activeTable.orderNumber}
          grandTotal={activeTotals.grandTotal}
          onClose={() => setShareChannel(null)}
          onComplete={showToast}
        />
      )}

      {paymentReceiptModal && (
        <PaymentSuccessModal
          orderNumber={paymentReceiptModal.orderNumber}
          tableLabel={paymentReceiptModal.tableLabel}
          totalPaid={paymentReceiptModal.totalPaid}
          paymentMode={paymentReceiptModal.paymentMode}
          changeDue={paymentReceiptModal.changeDue}
          onClose={() => {
            setPaymentReceiptModal(null);
            setActiveTab('pos');
          }}
        />
      )}

      {/* Subtle Toast Banner */}
      {toastMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-2.5 rounded-xl shadow-lg border border-secondary font-display text-xs font-semibold flex items-center gap-2 no-print">
          <span className="material-symbols-outlined text-[16px] text-primary-fixed">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
