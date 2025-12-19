// src/components/BuyerBluetooth.tsx
import React, { useState } from "react";
import { createLocalProduct } from "../utils/indexedDB";
import { SELLER_SERVICE_UUID, ORDER_CHARACTERISTIC_UUID } from "../utils/bluetooth";

interface Order {
  id: number;
  items: any[];
  buyerKey: string;
  total: number;
  distance?: string;
    // **CRITICAL FIX: ADD LOCATION FIELDS**
    buyerLatitude?: number; 
    buyerLongitude?: number; 
}
// 1. Define and export sendOrder OUTSIDE the component
export const sendOrder = async (order: Order, setStatus: (status: string) => void) => {
  try {
    setStatus("Requesting seller device...");
    const device = await navigator.bluetooth.requestDevice({
      filters: [{ services: [SELLER_SERVICE_UUID] }]
    });

    setStatus("Connecting...");
    const server = await device.gatt!.connect();

    const service = await server.getPrimaryService(SELLER_SERVICE_UUID);
    const characteristic = await service.getCharacteristic(ORDER_CHARACTERISTIC_UUID);

    const orderStr = JSON.stringify(order);
    const encoder = new TextEncoder();
    await characteristic.writeValue(encoder.encode(orderStr));

    setStatus("Order sent successfully via Bluetooth ✅");

    // REMOVED: Local storage logic (The caller, BuyerOrder.tsx, handles this now)

  } catch (err: any) {
    console.error(err);
    setStatus("Failed to send order ❌: " + (err.message || "Unknown error"));
    // IMPORTANT: Throw a specific error for the fallback logic to catch
    throw new Error("BLUETOOTH_FAILURE"); 
  }
};



const BuyerBluetooth = () => {
  const [status, setStatus] = useState("Idle");

  // Local helper calls the exported function
  const handleSendTestOrder = () => {
      sendOrder({
          id: Date.now(),
          items: [{ name: "Product A", qty: 1 }],
          buyerKey: "buyer-123",
          total: 100
      }, setStatus); // Pass the local setStatus
  };

  return (
    <div>
      <button 
        onClick={handleSendTestOrder} 
        className="px-4 py-2 bg-blue-600 text-white rounded">
        Send Offline Order
      </button>
      <p>Status: {status}</p>
    </div>
  );
};

export default BuyerBluetooth;