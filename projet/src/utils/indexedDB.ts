// src/utils/indexedDB.ts
import { openDB, DBSchema, IDBPDatabase } from "idb";
import axios from "axios";

const SERVER_URL = "http://10.134.191.89:8080";

// --- INTERFACES ---

export interface ProductDB {
  id: number; // Local ID (Date.now())
  serverId: number | null; // Backend ID
  name: string;
  price: number;
  originalPrice: number | null;
  image: string; // Base64 or URL
  category: string;
  rating: number | null;
  sellerKey: string;
  synced: boolean; // true = synced, false = pending sync
  updatedAt: string;
  isDeleted: boolean;
}

export interface SyncResult {
  synced: number;
  deletedCount: number;
}

interface MyDB extends DBSchema {
  products: {
    key: number;
    value: ProductDB;
    indexes: { "by-sellerKey": string };
  };
}

// --- INITIALIZE DB ---

export const initDB = async (): Promise<IDBPDatabase<MyDB>> => {
  return openDB<MyDB>("Kadai360DB", 2, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("products")) {
        const store = db.createObjectStore("products", { keyPath: "id" });
        store.createIndex("by-sellerKey", "sellerKey");
      }
    },
  });
};

// --- BASIC OPERATIONS ---

export const putProduct = async (product: ProductDB) => {
  const db = await initDB();
  await db.put("products", product);
};

export const getAllProducts = async (sellerKey: string): Promise<ProductDB[]> => {
  const db = await initDB();
  const tx = db.transaction("products", "readonly");
  const store = tx.objectStore("products");
  const index = store.index("by-sellerKey");
  return await index.getAll(sellerKey);
};

export const removeProductFromIDB = async (id: number) => {
  const db = await initDB();
  await db.delete("products", id);
};

export const markProductAsDeleted = async (localId: number) => {
  const db = await initDB();
  const tx = db.transaction("products", "readwrite");
  const store = tx.objectStore("products");

  const item = await store.get(localId);
  if (item) {
    item.isDeleted = true;
    item.synced = false;
    item.updatedAt = new Date().toISOString();
    await store.put(item);
  }

  await tx.done;
};

// --- OFFLINE SYNC LOGIC ---

export const syncOfflineData = async (
  sellerKey: string,
  storeId: number
): Promise<SyncResult> => {
  const db = await initDB();
  const allProducts = await getAllProducts(sellerKey);
  const unsyncedProducts = allProducts.filter((p) => !p.synced);

  let syncedCount = 0;
  let deletedCount = 0;

  // 1️⃣ Handle deletions first
  for (const product of unsyncedProducts.filter(p => p.isDeleted && p.serverId !== null)) {
    try {
      await axios.delete(`${SERVER_URL}/api/products/${product.serverId}`);
      await removeProductFromIDB(product.id);
      deletedCount++;
    } catch (error: any) {
      console.error(`[SYNC DELETE ERROR] ${product.name}:`, error.response?.data || error.message);
    }
  }

  // 2️⃣ Handle creations and updates
  for (const product of unsyncedProducts.filter(p => !p.isDeleted)) {
    const payload = {
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      image: product.image,
      category: product.category,
      rating: product.rating,
    };

    try {
      let serverId = product.serverId;

      if (!serverId) {
        // Create new product
        const res = await axios.post(`${SERVER_URL}/api/products?storeId=${storeId}`, payload);
        serverId = res.data.id;
      } else {
        // Update existing product
        await axios.put(`${SERVER_URL}/api/products/${serverId}`, payload);
      }

      const tx = db.transaction("products", "readwrite");
      const store = tx.objectStore("products");
      const localItem = await store.get(product.id);

      if (localItem) {
        localItem.synced = true;
        localItem.serverId = serverId;
        localItem.updatedAt = new Date().toISOString();
        await store.put(localItem);
      }

      await tx.done;
      syncedCount++;
    } catch (error: any) {
      console.error(`[SYNC ERROR] ${product.name}:`, error.response?.data || error.message);
    }
  }

  return { synced: syncedCount, deletedCount };
};

// --- HELPER: CREATE NEW PRODUCT LOCALLY ---

export const createLocalProduct = async (product: Omit<ProductDB, "id" | "synced" | "updatedAt" | "isDeleted" | "serverId">, sellerKey: string) => {
  const newProduct: ProductDB = {
    id: Date.now(), // unique local id
    serverId: null,
    name: product.name,
    price: product.price,
    originalPrice: product.originalPrice ?? null,
    image: product.image,
    category: product.category,
    rating: product.rating ?? null,
    sellerKey,
    synced: false,
    updatedAt: new Date().toISOString(),
    isDeleted: false,
  };

  await putProduct(newProduct);
  return newProduct;
};
