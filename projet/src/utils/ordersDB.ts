// src/utils/ordersDB.ts
import { openDB, DBSchema, IDBPDatabase } from "idb";
import axios from "axios";
import { getDistance } from "./location"; 

const SERVER_URL = "http://10.134.191.89:8080";

export interface OrderDB {
  id: number; // local unique ID
  serverId: number | null;
  buyerId: string;
  sellerId: string;
  items: Array<{ productId: number; quantity: number }>;
  totalAmount: number;
  synced: boolean;
  createdAt: string;
  isDeleted: boolean;
  
  distance?: string; 
  status: 'Pending' | 'Confirmed' | 'Delivered' | 'Cancelled' | string; 
  
  buyerLatitude?: number;
  buyerLongitude?: number;
}

// FIX: Define the input type for createLocalOrder which includes the optional 'synced' flag
export interface NewOrderData {
    buyerId: string;
    sellerId: string;
    items: Array<{ productId: number; quantity: number }>;
    totalAmount: number;
    status: 'Pending' | 'Confirmed' | 'Delivered' | 'Cancelled' | string;
    distance?: string;
    synced?: boolean; // ADDED to fix the TypeScript error
}


interface OrderSchema extends DBSchema {
  orders: {
    key: number;
    value: OrderDB;
    indexes: { "by-buyerId": string; "by-sellerId": string };
  };
}

export const initOrderDB = async (): Promise<IDBPDatabase<OrderSchema>> => {
  return openDB<OrderSchema>("Kadai360OrdersDB", 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("orders")) {
        const store = db.createObjectStore("orders", { keyPath: "id" });
        store.createIndex("by-buyerId", "buyerId");
        store.createIndex("by-sellerId", "sellerId");
      }
    },
  });
};

// --- CRUD Operations ---

// FIX: Implement createLocalOrder using the new NewOrderData type
export const createLocalOrder = async (orderData: NewOrderData): Promise<OrderDB> => {
    const db = await initOrderDB();
    const tx = db.transaction("orders", "readwrite");
    const store = tx.objectStore("orders");
    
    const newOrder: OrderDB = {
        id: Date.now(),
        serverId: null,
        createdAt: new Date().toISOString(),
        isDeleted: false,
        
        // Use the passed value or default to false
        synced: orderData.synced ?? false, 
        
        // Copy other properties from input
        ...orderData,
        
        // Explicitly ensuring the status is a string
        status: orderData.status,
    } as OrderDB; // Cast to OrderDB as it includes all necessary fields

    await store.add(newOrder);
    await tx.done;
    return newOrder;
};


export const getAllOrders = async (id: string, isSeller: boolean): Promise<OrderDB[]> => {
  const db = await initOrderDB();
  const store = db.transaction("orders").objectStore("orders");
  const index = store.index(isSeller ? "by-sellerId" : "by-buyerId");
  return index.getAll(id);
};

export const putOrder = async (order: OrderDB): Promise<void> => {
  const db = await initOrderDB();
  await db.put("orders", order);
};

export const clearAllOrders = async (sellerId: string): Promise<void> => {
  const db = await initOrderDB();
  const allOrders = await db.getAll("orders");
  const tx = db.transaction("orders", "readwrite");
  const store = tx.objectStore("orders");
  
  for (const order of allOrders.filter(o => !o.synced)) {
    await store.delete(order.id);
  }
  await tx.done;
};


export const syncOfflineOrders = async (): Promise<{ synced: number; deleted: number }> => {
  const db = await initOrderDB();
  const allOrders = await db.getAll("orders"); 
  const unsynced = allOrders.filter((o) => !o.synced);

  let synced = 0;
  let deleted = 0;

  for (const order of unsynced.filter(o => o.isDeleted && o.serverId)) {
    try {
      await axios.delete(`${SERVER_URL}/api/orders/${order.serverId}`);
      await db.delete("orders", order.id);
      deleted++;
    } catch (e) {
      console.error("Sync delete error:", e);
    }
  }

  for (const order of unsynced.filter(o => !o.isDeleted)) {
    try {
      let serverId = order.serverId;

      if (!serverId) {
        const res = await axios.post(`${SERVER_URL}/api/orders/create`, order); 
        serverId = res.data.id;
      } else {
        await axios.put(`${SERVER_URL}/api/orders/${serverId}`, order);
      }

      const tx = db.transaction("orders", "readwrite");
      const store = tx.objectStore("orders");
      const localItem = await store.get(order.id);

      if (localItem) {
        localItem.synced = true;
        localItem.serverId = serverId;
        await store.put(localItem);
      }

      await tx.done;
      synced++;
    } catch (error: any) {
      console.error(`[ORDER SYNC ERROR] ${order.id}:`, error.response?.data || error.message);
    }
  }

  return { synced, deleted };
};