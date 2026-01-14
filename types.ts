export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  categoryId: string;
  isAvailable: boolean;
}

export interface Category {
  id: string;
  name: string;
}

export interface OrderItem {
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
}

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled';

export interface Order {
  id: string;
  tableNumber: string;
  items: OrderItem[];
  status: OrderStatus;
  total: number;
  createdAt: Date;
}

export interface CartItem extends OrderItem {
  id: string; // unique id for cart entry
}

export type ViewState = 'public-menu' | 'admin-dashboard' | 'admin-orders' | 'admin-menu' | 'admin-categories' | 'admin-settings' | 'admin-qr' | 'admin-health' | 'admin-upgrades';
