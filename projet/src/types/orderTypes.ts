// src/types/orderTypes.ts

// 1. Item Interface (from CartContext.tsx)
export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  storeId: number;
  rating: number;
  storeName: string;
  category: string;
  originalPrice?: number;
}

// 2. Order Interface for UI (based on OrdersPage.tsx, used by SellerOrders.tsx)
// Renamed to OrderUI to avoid conflict with the local Order interface in OrdersPage.tsx
export interface OrderUI {
  id: number; // This will map to OrderDB.id
  buyerKey: string;
  items: CartItem[]; // MUST use the rich CartItem type
  totalAmount: number;
  orderStatus: string; // The property name used in SellerOrders.tsx
  orderTime: string; 
  deliveryAddress?: string; // Add back fields that are needed but missing
  paymentMethod?: string;
  synced: boolean;
  buyerId: number; // The type expected by the UI
  sellerId: number;
  distance?: string; // Used in SellerOrders.tsx
}