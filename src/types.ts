export type NavTab = 'pos' | 'kds' | 'menu' | 'billing' | 'analytics';

export type MenuCategory = 'All' | 'Starters' | 'Main Course' | 'Desserts' | 'Beverages';

export type OrderType = 'Dine-In' | 'Takeaway';

export type PaymentMode = 'cash' | 'upi' | 'card';

export type KdsStatus = 'queued' | 'preparing' | 'ready' | 'served';

export interface MenuItem {
  id: string;
  code: string;
  name: string;
  description: string;
  category: Exclude<MenuCategory, 'All'>;
  price: number;
  isVeg: boolean;
  station: string;
  defaultNote: string;
  image?: string;
  available: boolean;
}

export interface OrderLineItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  note: string;
  station: string;
  isVeg: boolean;
  ready?: boolean;
}

export interface TableOrder {
  tableId: string;
  tableLabel: string;
  orderNumber: string;
  orderType: OrderType;
  kotTime: string;
  status: 'vacant' | 'occupied' | 'billed';
  items: OrderLineItem[];
  discountPercent: number;
  discountReason?: string;
  kdsStatus: KdsStatus;
  kotSent: boolean;
}

export interface KdsTicket {
  id: string;
  orderNumber: string;
  tableLabel: string;
  orderType: OrderType;
  kotTime: string;
  elapsedMinutes: number;
  status: KdsStatus;
  items: OrderLineItem[];
}

export interface SettledBill {
  id: string;
  orderNumber: string;
  tableLabel: string;
  orderType: OrderType;
  settledAt: string;
  cashier: string;
  items: OrderLineItem[];
  subtotal: number;
  discountAmount: number;
  cgst: number;
  sgst: number;
  total: number;
  paymentMode: PaymentMode;
  splitCount: number;
}

export interface KitchenNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'ready' | 'delay' | 'info';
}
