// useOfflineOrders.ts
import { useEffect } from "react";
import { openDB } from "idb";

export const useOfflineOrders = () => {
  // Open or create local IndexedDB
  const initDB = async () => {
    return openDB("kadai360_orders_db", 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("orders")) {
          db.createObjectStore("orders", { keyPath: "id" });
        }
      },
    });
  };

  // Save new offline order
  const saveOrderOffline = async (order: any) => {
    const db = await initDB();
    await db.put("orders", order);
    console.log("✅ Order saved offline:", order);
  };

  // Get all offline orders
  const getPendingOrders = async () => {
    const db = await initDB();
    return await db.getAll("orders");
  };

  // Delete order after sync
  const deleteOrder = async (id: string) => {
    const db = await initDB();
    await db.delete("orders", id);
  };

  // Auto sync orders when internet is back
  useEffect(() => {
    const handleOnline = async () => {
      const db = await initDB();
      const orders = await db.getAll("orders");
      if (orders.length > 0) {
        console.log("🌐 Internet restored — syncing orders...");
        for (const order of orders) {
          try {
            await fetch("http://localhost:8080/api/orders", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(order),
            });
            await deleteOrder(order.id);
          } catch (err) {
            console.error("Sync failed for order:", order.id);
          }
        }
      }
    };

    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, []);

  return { saveOrderOffline, getPendingOrders };
};
