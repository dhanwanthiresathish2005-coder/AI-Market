// src/components/SellerOrders.tsx
import React, { useState } from "react"; // Removed useEffect, getAllOrders
// import { getAllOrders } from "../utils/ordersDB"; // REMOVED: No longer needed
import { OrderUI, CartItem } from "../types/orderTypes"; // 💡 Import the shared types
// 💡 NEW: Interfaces from SellerDashboard.tsx (you can move these to a shared file)
//interface OrderItem { /* ... */ } 
//interface Order { 
   // id: number; 
    ///totalAmount: number; 
    //orderStatus: string; 
   // items: OrderItem[]; 
    //synced: boolean;
    // ... add all fields used below: buyerId, distance (if you add it), etc.
   // buyerId: number;
//} 


// 💡 Props now uses the shared type
interface SellerOrdersProps {
  orders: OrderUI[]; // Use the shared OrderUI[] type
  onUpdateStatus: () => void; 
}

// 💡 UPDATED: Destructure the 'orders' prop
const SellerOrders: React.FC<SellerOrdersProps> = ({ orders, onUpdateStatus }) => {
  // const [orders, setOrders] = useState<any[]>([]); // REMOVED: No longer local state

  // REMOVED: The local fetchOrders function and useEffect are no longer needed
  // useEffect(() => {
  //   fetchOrders();
  // }, []);
  // const fetchOrders = async () => { /* ... */ }; 

  const getStatusColor = (status: string) => {
    switch (status) {
        // ... (status colors) ...
        case 'Confirmed': return 'bg-green-600';
        case 'Pending': return 'bg-yellow-600';
        case 'Delivered': return 'bg-blue-600';
        default: return 'bg-gray-600';
    }
  };

  return (
    <div className="p-6 bg-gray-900 text-white rounded-xl shadow-xl">
      <h2 className="text-2xl font-bold mb-4">Received Orders</h2>
      {/* 💡 UPDATED: Button calls the refresh prop */}
      <button onClick={onUpdateStatus} className="mb-4 px-3 py-1 bg-blue-500 rounded text-sm hover:bg-blue-600 transition">
        Refresh Orders
      </button>
      
      {/* Check if orders array is empty */}
      {orders.length === 0 && <p className="text-gray-400">No new orders yet.</p>}
      
      <ul className="space-y-3">
        {/* Iterate over the 'orders' prop */}
        {orders.map((o) => (
          <li key={o.id} className="border border-gray-700 p-3 rounded-xl bg-gray-800 shadow-md">
            
            <div className="flex justify-between items-start mb-2">
                <div className="text-lg font-bold">Order ID: {o.id}</div>
                <div className={`font-semibold text-xs px-3 py-1 rounded-full ${getStatusColor(o.orderStatus || 'Pending')}`}>
                    {o.orderStatus || 'Pending'} 
                </div>
            </div>

            <div className="text-gray-400 text-sm space-y-1">
                <div>**Buyer ID**: {o.buyerId}</div>
                {/* 💡 FIX: totalAmount is a number, use toFixed(2) */}
                <div>**Total**: **₹{o.totalAmount.toFixed(2)}**</div> 
                <div>**Synced**: {o.synced ? "Yes" : "No"}</div>
            </div>
            
            {/* Display Items */}
            <h4 className="text-sm font-semibold mt-3 mb-1 border-t border-gray-700 pt-2">Items:</h4>
            <ul className="ml-4 text-sm space-y-0.5 list-disc list-inside">
              {/* 💡 Fix item type usage: CartItem has 'name' and 'price' */}
              {o.items.map((item, index: number) => (
                <li key={index}>{item.name} ({item.quantity} x ₹{item.price.toFixed(2)})</li>
              ))}
            </ul>
            
            {/* Add a button to update status, which calls the refresh prop */}
            <button 
                onClick={() => alert('Implement status update logic here, then call onUpdateStatus()')}
                className="mt-3 w-full bg-green-500 hover:bg-green-600 text-white py-1.5 rounded-lg text-sm transition"
            >
                Mark as Confirmed
            </button>

          </li>
        ))}
      </ul>
    </div>
  );
};

export default SellerOrders;