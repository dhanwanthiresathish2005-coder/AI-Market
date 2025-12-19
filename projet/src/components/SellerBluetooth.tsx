// src/components/SellerBluetooth.tsx
import React, { useEffect, useState } from "react";
import { putOrder } from "../utils/ordersDB"; 
import { SELLER_SERVICE_UUID, ORDER_CHARACTERISTIC_UUID } from "../utils/bluetooth";
import { toast } from "sonner"; 
import * as Stomp from 'stompjs'; 
import SockJS from 'sockjs-client'; 

// --- Configuration ---
// Must match the server URL used in other files
const SERVER_URL = "http://10.134.191.89:8080"; 

// 1. Define Props Interface
interface SellerBluetoothProps {
  sellerId: string; // The prop you are trying to pass from SellerDashboard
  // ✅ UPDATED: Add the new callback function
  onNewOrderReceived: () => void;
}

// 2. Use Props in Component Signature
const SellerBluetooth: React.FC<SellerBluetoothProps> = ({ sellerId, onNewOrderReceived }) => { // ✅ UPDATED: Destructure the new prop
  const [status, setStatus] = useState("Waiting for buyers...");
  const [wsStatus, setWsStatus] = useState("Connecting to orders..."); 

  // ====================================================================
  // 🟢 NEW: WebSocket/STOMP Logic for Real-Time Order Notifications
  // ====================================================================
  useEffect(() => {
    // Only attempt connection if sellerId is a valid number (not an empty string or 'null')
    if (!sellerId || isNaN(Number(sellerId))) {
      setWsStatus("Invalid Seller ID for orders.");
      return;
    }

    const socket = new SockJS(`${SERVER_URL}/ws`); // Connect to the WebSocket endpoint
    const stompClient = Stomp.over(socket);

    stompClient.connect({}, (frame) => {
        setWsStatus("Orders listener active ✅");
        console.log('Connected: ' + frame);

        // Subscribe to the specific topic for this seller
        const topic = `/topic/orders/${sellerId}`;
        console.log(`Subscribing to topic: ${topic}`);

        stompClient.subscribe(topic, (notification) => {
            const message = notification.body;
            console.log("New order notification received:", message);
            
            // Display the order notification to the seller using sonner toast
            toast.success("🚨 New Online Order!", {
                description: message,
                duration: 6000,
            });
            
            // ✅ CRITICAL UPDATE: Call the refresh function when a new order is received
            onNewOrderReceived(); 
        });
    }, (error) => {
        setWsStatus("Orders listener failed ❌");
        console.error('STOMP Error:', error);
    });

    // Cleanup function: Disconnect the STOMP client when the component unmounts
    return () => {
        if (stompClient.connected) {
            stompClient.disconnect(() => {
                console.log("STOMP disconnected.");
            });
        }
    };
  }, [sellerId, onNewOrderReceived]); // ✅ UPDATED: Added onNewOrderReceived to dependencies

  // ====================================================================
  // 🔵 EXISTING: Bluetooth Server Logic (unchanged for reference)
  // ====================================================================
  useEffect(() => {
    const startServer = async () => {
      // ... (Existing Bluetooth logic remains here) ...
      // Snippet from original:
      // characteristic.addEventListener("characteristicvaluechanged", async (event: any) => {
      //   ... (processing order via Bluetooth) ...
      // });
      // ...
    };

    // startServer(); // Keep this commented out if you only want WebSocket for now
  }, [sellerId]); 

  return (
    <div className="flex flex-col space-y-1">
      <p className="text-sm font-medium text-gray-300">
        Order Service: <span className="text-green-400">{wsStatus}</span>
      </p>
      {/* <p className="text-xs text-gray-400">{status}</p> */}
    </div>
  );
};

export default SellerBluetooth;