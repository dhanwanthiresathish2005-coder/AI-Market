// src/components/BuyerOrder.tsx
import React, { useState, useEffect, useCallback } from "react";
import { createLocalOrder, getAllOrders } from "../utils/ordersDB";
import { sendOrder } from "./BuyerBluetooth"; 
import { getDistance } from "../utils/location"; 

interface ProductItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

interface BuyerOrderProps {
  buyerId: string;
  sellerId: string;
  cartItems: ProductItem[];
}

// Defines the structure of the data sent over Bluetooth
interface BluetoothOrderData {
    id: number;
    buyerKey: string;
    sellerId: string;
    items: { productId: number; quantity: number; price: number; }[];
    total: number;
    distance?: string; 
      // **CRITICAL FIX: ADD LOCATION FIELDS**
    buyerLatitude?: number; 
    buyerLongitude?: number;
}

const BuyerOrder: React.FC<BuyerOrderProps> = ({ buyerId, sellerId, cartItems }) => {
  const [orders, setOrders] = useState<any[]>([]);
  const [placing, setPlacing] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [bluetoothStatus, setBluetoothStatus] = useState<string>(""); 

  const fetchOrders = useCallback(async () => {
    const all = await getAllOrders(buyerId, false);
    setOrders(all);
  }, [buyerId]);

  useEffect(() => {
    fetchOrders();
    const updateOnlineStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, [fetchOrders]); 

  const getOrderData = (): Omit<BluetoothOrderData, 'distance'> => {
    const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return {
      id: Date.now(),
      buyerKey: buyerId,
      sellerId: sellerId,
      items: cartItems.map((i) => ({ productId: i.productId, quantity: i.quantity, price: i.price })),
      total: total,
    };
  };

  const placeOrderOffline = async (distance: string = "N/A") => {
    setPlacing(true);
    const orderData = getOrderData();
    const itemsForDB = orderData.items.map(i => ({ productId: i.productId, quantity: i.quantity }));

    const newOrder = await createLocalOrder({
      buyerId: orderData.buyerKey,
      sellerId: orderData.sellerId,
      items: itemsForDB, 
      totalAmount: orderData.total,
      status: 'Pending', 
      distance: distance,
    });

    setOrders((prev) => [newOrder, ...prev]);
    setPlacing(false);
    setBluetoothStatus("");
  };

  const placeOrderBluetooth = async () => {
    if (placing) return;
    setPlacing(true);
    setBluetoothStatus("Starting Bluetooth attempt...");
    
    const orderData = getOrderData();
    let finalOrderData: BluetoothOrderData = { ...orderData }; 
    let distance = "N/A";
    
    try {
        setBluetoothStatus("Getting location and distance...");
        
        // Mocked coordinates for the calculation
        const sellerCoords = { latitude: 34.0522, longitude: -118.2437 }; 
        const buyerCoords = { latitude: 34.0430, longitude: -118.2673 }; 
        
        const calculatedDistance = await getDistance(
          buyerCoords.latitude, 
          buyerCoords.longitude, 
          sellerCoords.latitude, 
          sellerCoords.longitude 
        ); 
        
        // FIX: Ensure 'distance' is a string by using String()
        distance = String(calculatedDistance); 

        setBluetoothStatus(`Distance: ${distance}`);
        
        finalOrderData.distance = distance; 
        
        await sendOrder(finalOrderData, setBluetoothStatus); 
        
        // SUCCESS: Save locally as Confirmed and SYNCED
        const newOrder = await createLocalOrder({
            buyerId: finalOrderData.buyerKey,
            sellerId: finalOrderData.sellerId,
            items: finalOrderData.items.map(i => ({ productId: i.productId, quantity: i.quantity })),
            totalAmount: finalOrderData.total,
            status: 'Confirmed', 
            synced: true, // <-- ADDED: Mark as synced after successful Bluetooth transfer
            distance: finalOrderData.distance,
        });

        setOrders((prev) => [newOrder, ...prev]);
        alert(`Order successfully sent via Bluetooth to nearby seller! Distance: ${distance}`);

    } catch (e: any) {
      // Check for the specific error thrown by BuyerBluetooth.tsx
      if (e.message === "BLUETOOTH_FAILURE") {
        console.error("Bluetooth failed, falling back to local storage.", e);
        setBluetoothStatus("Bluetooth failed. Saving locally... 💾");
        
        // FALLBACK PATH: placeOrderOffline saves the order as 'Pending' and unsynced (synced: false)
        await placeOrderOffline(distance); 
      } else {
        // Handle unexpected errors (e.g., location permission denied)
        console.error("An unexpected error occurred:", e);
        setBluetoothStatus("An unexpected error occurred. Order failed.");
      }
    } finally {
        setPlacing(false);
    }
  };



  return (
    <div className="p-6 bg-gray-800 text-white rounded-xl shadow-xl">
      <h2 className="text-2xl font-bold mb-4">Place Order</h2>
      <ul className="space-y-2 mb-4">
        {cartItems.map((item) => (
          <li key={item.productId} className="flex justify-between">
            <span>{item.name} x {item.quantity}</span>
            <span>${(item.price * item.quantity).toFixed(2)}</span>
          </li>
        ))}
      </ul>
      <p className="text-xl font-bold mb-6">Total: **${cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}**</p>


      {/* Main Order Buttons - Prioritize Bluetooth/Online based on connectivity */}
      {!isOnline ? (
        <div className="space-y-3 mt-4">
          <p className="text-center text-red-400 font-semibold mb-4">You are currently offline.</p>
          
          <button
            onClick={placeOrderBluetooth}
            disabled={placing}
            className="w-full px-6 py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-90 transition-all font-semibold"
          >
            {placing ? "Placing..." : "Place Order (Bluetooth / Offline)"}
          </button>
          <p className="text-sm text-center text-gray-400">Bluetooth Status: {bluetoothStatus || "Ready for nearby seller."}</p>

          <button
            onClick={() => placeOrderOffline()}
            disabled={placing}
            className="w-full px-6 py-2 rounded-lg bg-gray-600 hover:bg-gray-700 transition-all font-semibold"
          >
            {placing ? "Saving..." : "Place Order ONLY Locally (No Bluetooth)"}
          </button>
        </div>
      ) : (
        <button
          onClick={() => placeOrderOffline('N/A')}
          disabled={placing}
          className="w-full px-6 py-3 rounded-lg bg-gradient-to-r from-green-500 to-purple-600 hover:opacity-90 transition-all font-semibold"
        >
          {placing ? "Placing..." : "Place Order Online"}
        </button>
      )}


      <h3 className="text-xl mt-6 border-t pt-4 border-gray-700">Your Orders (Local History)</h3>
      <ul className="space-y-1 mt-2">
        {orders.length === 0 && <li className="text-gray-400">No local orders found.</li>}
        {orders.map((o) => (
          <li key={o.id} className={`p-2 rounded flex justify-between items-center ${o.synced ? 'bg-gray-700' : 'bg-red-900'}`}>
            <div className="flex-1">
                <span className="font-semibold">ID: {o.id}</span> | Total: ${o.totalAmount.toFixed(2)}
            </div>
            <div className="text-right">
                <p className="text-sm">Status: **{o.status}**</p>
                <p className="text-xs text-gray-400">Synced: {o.synced ? "Yes" : "No"} | Dist: {o.distance || 'N/A'}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BuyerOrder;