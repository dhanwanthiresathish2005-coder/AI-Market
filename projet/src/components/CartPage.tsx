import React, { useEffect } from "react";
import { useCart } from "./CartContext";
import { motion } from "motion/react";

export default function CartPage() {
  const { state, fetchCart, updateQuantity, removeFromCart, clearCart } = useCart();

  // Fetch cart on component mount
  //useEffect(() => {
  //  fetchCart();
 // }, []);

  if (state.loading)
    return <p className="text-white p-4">Loading cart...</p>;

  if (state.items.length === 0)
    return <p className="text-white p-4">Your cart is empty.</p>;

  const handleQuantityChange = (id: string, quantity: number) => {
    if (quantity < 1) return;
    updateQuantity(id, quantity);
  };

  return (
    <div className="min-h-screen bg-[#171923] text-white pb-20 p-4">
      <h1 className="text-2xl font-bold mb-4">My Cart</h1>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-4"
      >
        {state.items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between bg-[#2D3748] rounded-xl p-4 shadow-md"
          >
            <img
              src={item.image}
              alt={item.name}
              className="w-20 h-20 rounded-lg object-cover"
            />
            <div className="flex-1 ml-4">
              <h2 className="font-semibold">{item.name}</h2>
              <p className="text-gray-300">₹{item.price}</p>
              <div className="flex items-center space-x-2 mt-2">
                <button
                  className="px-2 py-1 bg-red-600 rounded"
                  onClick={() => removeFromCart(item.id)}
                >
                  Remove
                </button>
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) =>
                    handleQuantityChange(item.id, Number(e.target.value))
                  }
                  className="w-16 text-black p-1 rounded"
                />
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      <div className="mt-6 p-4 bg-[#2D3748] rounded-xl shadow-md flex justify-between items-center">
        <h2 className="text-lg font-semibold">Total: ₹{state.total}</h2>
        <button
          onClick={clearCart}
          className="px-4 py-2 bg-red-600 rounded-lg hover:bg-red-500 transition"
        >
          Clear Cart
        </button>
      </div>
    </div>
  );
}
