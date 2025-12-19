import React, { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, ShoppingBag, Package, Truck, CheckCircle, Clock,
  MapPin, Plus, Minus, Trash2, CreditCard, X, Loader2
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import BottomNavigation from "./BottomNavigation";
import { useCart, CartItem } from "./CartContext";
import { toast } from "sonner";
import axios from "axios";
import { v4 as uuidv4 } from 'uuid'; 

const SERVER_URL = "http://10.134.191.89:8080";

// Updated Order Interface to match backend and sync requirements
interface Order {
  id?: number; 
  buyerKey: string; 
  items: CartItem[];
  totalAmount: number; 
  orderStatus: 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered'; 
  orderTime: string; 
  deliveryAddress: string;
  paymentMethod: string;
  synced: boolean; 
  buyerId: number;
  sellerId: number; // This is the top-level sellerId used for grouping/splitting in backend
}

export default function OrdersPage() {
  const navigate = useNavigate();
  const { state: cartState, updateQuantity, removeFromCart, clearCart, getCurrentUserId } = useCart();
  const [activeTab, setActiveTab] = useState<'cart' | 'orders'>('cart');
  const [orders, setOrders] = useState<Order[]>([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [syncing, setSyncing] = useState(false); 

  const currentUserId = getCurrentUserId();
  
  // Load user-specific orders from localStorage on mount
  useEffect(() => {
    if (!currentUserId) return;
    const savedOrders = localStorage.getItem(`shop360_orders_${currentUserId}`);
    if (savedOrders) {
      try {
        const orderList = JSON.parse(savedOrders);
        setOrders(orderList.map((order: any) => ({
          ...order,
        })));
      } catch (error) {
        console.error('Failed to load orders:', error);
      }
    }
  }, [currentUserId]);

  // ----------------------------------------------------------------------
  // Background Sync Logic
  // ----------------------------------------------------------------------
  const syncOrders = useCallback(async () => {
    if (syncing || !currentUserId) return;

    const localOrders: Order[] = JSON.parse(localStorage.getItem(`shop360_orders_${currentUserId}`) || '[]');
    const unsyncedOrders = localOrders.filter(order => !order.synced);

    if (unsyncedOrders.length === 0) return;

    setSyncing(true);
    let hasSynced = false;
    
    // Convert frontend structure for bulk upload
    const syncPayload = unsyncedOrders.map(order => ({
        // Use all properties of the Order object
        ...order,
        // Map frontend CartItem to backend's expected OrderItem structure
        items: order.items.map(item => ({
            productId: item.id,
            productName: item.name,
            quantity: item.quantity,
            price: item.price.toString(), 
            // ✅ FIX 2 APPLIED: Send sellerId from the cart item's storeId
            sellerId: item.storeId, 
        })),
        // Ensure totalAmount is passed as string for BigDecimal
        totalAmount: order.totalAmount.toString(),
    }));

    try {
        // Send all unsynced orders to the bulk endpoint
        const res = await axios.post(`${SERVER_URL}/api/orders/bulk-create`, syncPayload);
        const savedOrdersFromServer: Order[] = res.data;

        // Map server response back to local orders using buyerKey
        let updatedLocalOrders = localOrders.map(localOrder => {
            const serverMatch = savedOrdersFromServer.find(serverOrder => serverOrder.buyerKey === localOrder.buyerKey);
            if (serverMatch) {
                hasSynced = true;
                return { 
                    ...localOrder, 
                    id: serverMatch.id, 
                    synced: true, 
                    orderStatus: serverMatch.orderStatus as Order['orderStatus'] 
                };
            }
            return localOrder;
        });

        localStorage.setItem(`shop360_orders_${currentUserId}`, JSON.stringify(updatedLocalOrders));
        setOrders(updatedLocalOrders);
        
        if (hasSynced) {
            toast.success(`Synced ${savedOrdersFromServer.length} offline order(s)!`);
        }
    } catch (error) {
        console.error("Background sync failed:", error);
    } finally {
        setSyncing(false);
    }
  }, [currentUserId, syncing]);

  // Background Sync Effect: Runs on mount and every 60 seconds (polling)
  useEffect(() => {
    syncOrders();
    const intervalId = setInterval(syncOrders, 60000); 
    return () => clearInterval(intervalId);
  }, [syncOrders]);


  // ----------------------------------------------------------------------
  // Helper Functions (unchanged)
  // ----------------------------------------------------------------------
  const getStatusIcon = (status: Order['orderStatus']) => {
    switch (status) {
      case 'pending': return <Clock className="text-yellow-500" size={16} />;
      case 'confirmed': return <CheckCircle className="text-blue-500" size={16} />;
      case 'preparing': return <Package className="text-orange-500" size={16} />;
      case 'out_for_delivery': return <Truck className="text-purple-500" size={16} />;
      case 'delivered': return <CheckCircle className="text-green-500" size={16} />;
      default: return <Clock className="text-gray-500" size={16} />;
    }
  };

  const getStatusText = (status: Order['orderStatus']) => {
    switch (status) {
      case 'pending': return 'Order Pending';
      case 'confirmed': return 'Order Confirmed';
      case 'preparing': return 'Being Prepared';
      case 'out_for_delivery': return 'Out for Delivery';
      case 'delivered': return 'Delivered';
      default: return 'Unknown Status';
    }
  };

  // ----------------------------------------------------------------------
  // Checkout & Order Placement Logic (Offline-First)
  // ----------------------------------------------------------------------
  const handleCheckout = async () => {
    if (!currentUserId) {
        toast.error("Please log in to place an order.");
        return;
    }
    if (cartState.items.length === 0) {
      toast.error('Your cart is empty!');
      return;
    }

    const itemsWithQuantity: CartItem[] = cartState.items.map(item => ({
      ...item,
      quantity: Number(item.quantity) || 1,
      price: Number(item.price) || 0,
      image: item.image || "default-product.png"
    }));
    
    const tempBuyerKey = uuidv4();
    const totalAmount = itemsWithQuantity.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const sellerId = cartState.items[0].storeId; // Assuming single seller per cart

    const newOrder: Order = {
      buyerId: currentUserId,
      sellerId: sellerId,
      buyerKey: tempBuyerKey,
      items: itemsWithQuantity,
      totalAmount: totalAmount, 
      orderStatus: 'pending', 
      orderTime: new Date().toISOString(),
      deliveryAddress: "123 Main Street, Rural Village",
      paymentMethod: "Cash on Delivery",
      synced: false, 
    };

    // 1. Save Locally (Offline-First)
    const allOrders = JSON.parse(localStorage.getItem(`shop360_orders_${currentUserId}`) || '[]');
    allOrders.unshift(newOrder); 
    localStorage.setItem(`shop360_orders_${currentUserId}`, JSON.stringify(allOrders));
    setOrders(allOrders); 
    clearCart(); 
    setShowCheckout(false);
    setActiveTab('orders'); 

    toast.info("Order placed! Checking connectivity...");

    // 2. Attempt Immediate Sync via single /create endpoint
    try {
        // Prepare payload for backend's /create endpoint
        const serverPayload = {
            ...newOrder,
            // Map frontend CartItem to backend's expected OrderItem structure
            items: newOrder.items.map(item => ({
                productId: item.id,
                productName: item.name,
                quantity: item.quantity,
                price: item.price.toString(), // Convert to string for BigDecimal
                // ✅ FIX 1 APPLIED: Send sellerId from the cart item's storeId
                sellerId: item.storeId, 
            })),
            totalAmount: newOrder.totalAmount.toString(), // Convert to string
        };
        
        const res = await axios.post(`${SERVER_URL}/api/orders/create`, serverPayload);
        const serverOrder = res.data;

        // Update local storage with server ID and synced status
        const syncedOrders = allOrders.map((order: Order) => 
            order.buyerKey === tempBuyerKey 
                ? { 
                    ...order, 
                    id: serverOrder.id, 
                    synced: true, 
                    orderStatus: serverOrder.orderStatus as Order['orderStatus'] 
                } 
                : order
        );
        localStorage.setItem(`shop360_orders_${currentUserId}`, JSON.stringify(syncedOrders));
        setOrders(syncedOrders);
        
        toast.success("Order Placed Successfully and synced instantly!");
    } catch (error) {
        // If API call fails, the order remains in local storage with synced: false
        toast.warning("Order placed offline. Syncing will occur when connection restores.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 pb-20">
      {/* HEADER */}
      <div className="bg-white shadow-lg sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-3">
            <button onClick={() => navigate('/shopping')} className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition">
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-xl text-gray-800">
                {activeTab === 'cart' ? 'Shopping Cart' : 'My Orders'}
              </h1>
              <p className="text-sm text-gray-600">
                {activeTab === 'cart' 
                  ? `${cartState.itemCount} items • ₹${cartState.total}`
                  : `${orders.length} orders placed`
                }
              </p>
            </div>
          </div>
        </div>

        {/* TABS (unchanged) */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('cart')}
            className={`flex-1 py-3 px-4 text-center transition ${activeTab === 'cart' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' : 'text-gray-600 hover:text-gray-800'}`}
          >
            <div className="flex items-center justify-center space-x-2">
              <ShoppingBag size={16} /> <span>Cart ({cartState.itemCount})</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex-1 py-3 px-4 text-center transition ${activeTab === 'orders' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' : 'text-gray-600 hover:text-gray-800'}`}
          >
            <div className="flex items-center justify-center space-x-2">
              <Package size={16} /> <span>Orders ({orders.length})</span>
            </div>
          </button>
        </div>
      </div>

      {/* CONTENT (unchanged) */}
      <div className="p-4">
        {activeTab === 'cart' ? (
          cartState.items.length > 0 ? (
            <div className="space-y-4">
              {cartState.items.map((item, index) => (
                <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="bg-white rounded-xl shadow-lg p-4">
                  <div className="flex space-x-4">
                    <div className="w-16 h-16 relative">
                      <ImageWithFallback src={item.image || "default-product.png"} alt={item.name} className="w-full h-full object-cover rounded-lg" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="text-gray-800">{item.name}</h3>
                          <p className="text-gray-500 text-sm">{item.storeName || "Unknown Store"}</p>
                        </div>
                        <button onClick={() => removeFromCart(item.id)} className="p-1 rounded-full hover:bg-gray-100 transition text-gray-400 hover:text-red-500">
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                          <button onClick={() => updateQuantity(item.id, Math.max(Number(item.quantity) - 1, 1))} className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition">
                            <Minus size={14} />
                          </button>
                          <span className="text-gray-800 min-w-[20px] text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, Number(item.quantity) + 1)} className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition">
                            <Plus size={14} />
                          </button>
                        </div>
                        <div className="text-right">
                          <span className="text-green-600">₹{Number(item.price) * Number(item.quantity)}</span>
                          {item.originalPrice && <p className="text-gray-400 line-through text-sm">₹{Number(item.originalPrice) * Number(item.quantity)}</p>}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}

              {/* SUMMARY */}
              <div className="bg-white rounded-xl shadow-lg p-4 mt-6">
                <h3 className="text-gray-800 mb-3">Order Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span>Subtotal</span><span>₹{cartState.total}</span></div>
                  <div className="flex justify-between"><span>Delivery Fee</span><span className="text-green-600">Free</span></div>
                  <div className="border-t pt-2 flex justify-between"><span>Total</span><span>₹{cartState.total}</span></div>
                </div>
                <button onClick={() => setShowCheckout(true)} className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 px-4 rounded-lg mt-4">Proceed to Checkout</button>
              </div>
            </div>
          ) : (
            <div className="text-center py-20">
              <ShoppingBag size={80} className="text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl text-gray-600 mb-2">Your cart is empty</h3>
              <p className="text-gray-500 mb-6">Add some products to get started</p>
              <button onClick={() => navigate('/shopping')} className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg">Start Shopping</button>
            </div>
          )
        ) : (
          orders.length > 0 ? (
            <div className="space-y-4">
                 {/* Sync Indicator */}
                {syncing && (
                    <div className="flex items-center p-3 mb-4 text-sm text-blue-800 rounded-lg bg-blue-50" role="alert">
                        <Loader2 size={16} className="animate-spin mr-2" />
                        <span className="font-medium">Syncing...</span> Sending offline orders to server.
                    </div>
                )}
              {orders.map(order => (
                <motion.div key={order.buyerKey} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl shadow-lg overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-start mb-2">
                    <div>
                      <h3 className="text-gray-800">Order #{order.id || order.buyerKey.substring(0, 8)}</h3>
                      <p className="text-gray-500 text-sm">{new Date(order.orderTime).toLocaleDateString()}</p>
                    </div>
                    <div className="flex flex-col items-end space-y-1">
                        <div className="flex items-center space-x-2">{getStatusIcon(order.orderStatus)}<span className="text-sm text-gray-600">{getStatusText(order.orderStatus)}</span></div>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${order.synced ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {order.synced ? 'Synced' : 'Offline'}
                        </span>
                    </div>
                  </div>
                  <div className="p-4 space-y-2">
                    {order.items.map(item => (
                      <div key={item.id} className="flex justify-between items-center text-sm">
                        <span className="text-gray-700">{item.name} x{item.quantity}</span>
                        <span className="text-gray-600">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                    <div className="mt-3 pt-3 border-t border-gray-100 space-y-1">
                      <div className="flex items-center space-x-2 text-sm text-gray-600"><MapPin size={12} /><span>{order.deliveryAddress}</span></div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600"><CreditCard size={12} /><span>{order.paymentMethod}</span></div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <Package size={80} className="text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl text-gray-600 mb-2">No orders yet</h3>
              <p className="text-gray-500 mb-6">Your order history will appear here</p>
              <button onClick={() => setActiveTab('cart')} className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg">Start Shopping</button>
            </div>
          )
        )}
      </div>

      {/* CHECKOUT MODAL */}
{showCheckout && (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[80vh] overflow-y-auto">
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Checkout</h2>
          <button onClick={() => setShowCheckout(false)} className="p-2 rounded-full hover:bg-gray-100 transition"><X size={20} /></button>
        </div>

        {/* Payment Method Selection */}
        <div className="mb-4 space-y-2">
          <label className="flex items-center space-x-2">
            <input type="radio" name="payment" value="cod" checked={true} className="text-blue-600" onChange={() => {}} />
            <span>Cash on Delivery</span>
          </label>
          <label className="flex items-center space-x-2">
            <input type="radio" name="payment" value="card" className="text-blue-600" />
            <span>Card / UPI</span>
          </label>
        </div>

        {/* If Card is selected, show realistic fields */}
        {/* You can toggle visibility using state if you want */}
        <div className="space-y-3 mb-4">
          <input type="text" placeholder="Cardholder Name" className="w-full p-2 border rounded-lg" />
          <input type="text" placeholder="Card Number" className="w-full p-2 border rounded-lg" maxLength={16} />
          <div className="flex space-x-2">
            <input type="text" placeholder="MM/YY" className="flex-1 p-2 border rounded-lg" maxLength={5} />
            <input type="text" placeholder="CVV" className="flex-1 p-2 border rounded-lg" maxLength={4} />
          </div>
          <input type="text" placeholder="Billing Address" className="w-full p-2 border rounded-lg" defaultValue="123 Main Street, Rural Village" />
        </div>

        {/* Summary */}
        <div className="border-t pt-4 mb-4 flex justify-between text-gray-700">
          <span>Total Amount</span>
          <span>₹{cartState.total}</span>
        </div>

        {/* Place Order Button */}
        <button
          onClick={handleCheckout}
          className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-lg hover:shadow-lg transition flex justify-center items-center"
        >
          Place Order
        </button>
      </div>
    </motion.div>
  </motion.div>
)}


      <BottomNavigation cartCount={cartState.itemCount} />
    </div>
  );
}