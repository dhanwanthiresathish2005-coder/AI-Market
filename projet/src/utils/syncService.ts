// src/utils/syncService.ts
import axios from "axios";
import { syncOfflineData } from "./indexedDB"; // your existing function for product sync

// ✅ Fix 1: Safe check for import.meta.env (TypeScript doesn’t recognize it by default)
const SERVER_URL =
  (typeof import.meta !== "undefined" &&
    (import.meta as any)?.env?.VITE_SERVER_URL) ||
  "http://10.134.191.89:8080"; 

axios.defaults.baseURL = SERVER_URL;

// ---------------- Types ----------------
export interface SyncSummary {
  productsSynced?: number;
  productsDeleted?: number;
  ordersSynced?: number;
  ordersDeleted?: number;
  warnings?: string[];
}

// ---------------- Helpers ----------------
async function withRetries<T>(
  fn: () => Promise<T>,
  attempts = 3,
  delayMs = 1000
): Promise<T> {
  let lastErr: any;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (i < attempts - 1)
        await new Promise((res) => setTimeout(res, delayMs * Math.pow(2, i)));
    }
  }
  throw lastErr;
}

// ---------------- Main Sync ----------------
export async function syncAll(
  sellerKey: string,
  storeId: number
): Promise<SyncSummary> {
  const summary: SyncSummary = { warnings: [] };

  // ---- Products ----
  try {
    const prodRes = await withRetries(
      () => syncOfflineData(sellerKey, storeId),
      3,
      1000
    );
    if (prodRes) {
      summary.productsSynced = (prodRes as any).synced ?? 0;
      summary.productsDeleted = (prodRes as any).deletedCount ?? 0;
    }
  } catch (err: any) {
    console.error("Product sync failed:", err);
    summary.warnings!.push(
      "Product sync failed: " + (err?.message ?? String(err))
    );
  }

  // ---- Orders ----
  try {
    const ordersModule = await import("./ordersDB").catch(() => null);
    if (ordersModule && typeof ordersModule.syncOfflineOrders === "function") {
      try {
        const orderRes = await withRetries(
          () => ordersModule.syncOfflineOrders(),
          3,
          1000
        );
        summary.ordersSynced = (orderRes as any).synced ?? 0;
        summary.ordersDeleted = (orderRes as any).deleted ?? 0;
      } catch (err: any) {
        console.error("Order sync failed:", err);
        summary.warnings!.push(
          "Order sync failed: " + (err?.message ?? String(err))
        );
      }
    } else {
      summary.warnings!.push("ordersDB not found — orders sync skipped.");
    }
  } catch (err: any) {
    console.error("Dynamic import of ordersDB failed:", err);
    summary.warnings!.push(
      "Cannot import ordersDB: " + (err?.message ?? String(err))
    );
  }

  return summary;
}

// ---------------- Wrappers ----------------
export async function manualSync(
  sellerKey: string,
  storeId: number
): Promise<SyncSummary> {
  console.log("[syncService] manualSync starting", { sellerKey, storeId });
  const summary = await syncAll(sellerKey, storeId);
  console.log("[syncService] manualSync finished", summary);
  return summary;
}

// ---------------- Auto Sync (Network Online) ----------------
let _onlineHandler: ((e?: Event) => void) | null = null;
export function startAutoSync(sellerKey: string, storeId: number) {
  if (_onlineHandler) return; // already started
  _onlineHandler = () => {
    console.log("[syncService] network online — triggering auto sync");
    syncAll(sellerKey, storeId)
      .then((s) => console.log("[syncService] auto sync result", s))
      .catch((err) => console.error("[syncService] auto sync error", err));
  };
  window.addEventListener("online", _onlineHandler);
  console.log("[syncService] autoSync started");
}

export function stopAutoSync() {
  if (!_onlineHandler) return;
  window.removeEventListener("online", _onlineHandler);
  _onlineHandler = null;
  console.log("[syncService] autoSync stopped");
}

// ---------------- Periodic Sync ----------------
let _periodicTimer: number | null = null;
export function schedulePeriodicSync(
  sellerKey: string,
  storeId: number,
  intervalMs = 60_000
) {
  cancelPeriodicSync();
  _periodicTimer = window.setInterval(() => {
    console.log("[syncService] periodic sync tick");
    syncAll(sellerKey, storeId).catch((err) =>
      console.error("[syncService] periodic sync error", err)
    );
  }, intervalMs);
  console.log("[syncService] periodic sync scheduled every", intervalMs, "ms");
}

export function cancelPeriodicSync() {
  if (_periodicTimer) {
    clearInterval(_periodicTimer);
    _periodicTimer = null;
    console.log("[syncService] periodic sync canceled");
  }
}

// ---------------- Ping Server ----------------
export async function pingServer(): Promise<boolean> {
  try {
    const res = await axios.get("/health").catch(() => null);
    return !!res && res.status >= 200 && res.status < 300;
  } catch {
    return false;
  }
}
