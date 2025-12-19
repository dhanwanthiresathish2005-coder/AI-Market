import React, { createContext, useReducer, useContext, ReactNode, useEffect, useState, useCallback } from "react"; // ✅ FIX 1: Added useCallback to imports
import axios from "axios";
import { toast } from "sonner";
import { BASE_URL } from "../config/api";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  storeId: number;
  rating: number;
  storeName: string;
  category: string;
  originalPrice?: number;
}

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
}

type CartAction =
  | { type: "LOAD_CART"; payload: CartItem[] }
  | { type: "ADD_ITEM"; payload: CartItem }
  | { type: "REMOVE_ITEM"; payload: string }
  | { type: "UPDATE_QUANTITY"; payload: { id: string; quantity: number } }
  | { type: "CLEAR_CART" };

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case "LOAD_CART": {
      const items = action.payload.map(i => ({
        ...i,
        price: Number(i.price) || 0,
        quantity: Number(i.quantity) || 1,
        rating: Number(i.rating) || 0,
      }));
      const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
      return { items, total, itemCount };
    }
    case "ADD_ITEM": {
      const existing = state.items.find(i => i.id === action.payload.id);
      const items = existing
        ? state.items.map(i =>
            i.id === action.payload.id
              ? { ...i, quantity: i.quantity + (Number(action.payload.quantity) || 1) }
              : i
          )
        : [...state.items, {
            ...action.payload,
            price: Number(action.payload.price) || 0,
            quantity: Number(action.payload.quantity) || 1,
            rating: Number(action.payload.rating) || 0,
          }];
      const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
      toast.success(`${action.payload.name} added to cart`);
      return { items, total, itemCount };
    }
    case "REMOVE_ITEM": {
      const items = state.items.filter(i => i.id !== action.payload);
      const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
      return { items, total, itemCount };
    }
    case "UPDATE_QUANTITY": {
      const items = state.items.map(i =>
        i.id === action.payload.id
          ? { ...i, quantity: Math.max(Number(action.payload.quantity) || 1, 1) }
          : i
      );
      const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
      return { items, total, itemCount };
    }
    case "CLEAR_CART":
      return { items: [], total: 0, itemCount: 0 };
    default:
      return state;
  }
};

interface CartContextProps {
  state: CartState & { loading: boolean };
  addToCart: (item: CartItem) => Promise<void>;
  removeFromCart: (id: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  fetchCart: (userId?: number) => Promise<void>;
  clearCartOnLogout: () => void;
  setCurrentUserId: (id: number | null) => void; 
  getCurrentUserId: () => number | null; 
}

const CartContext = createContext<CartContextProps | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [], total: 0, itemCount: 0 });
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [initialLoadDone, setInitialLoadDone] = useState(false);
  const API_CART = `${BASE_URL}/api/cart`;
  
  // Define getter function using useCallback
  const getCurrentUserId = useCallback(() => currentUserId, [currentUserId]);

  // ✅ FIX 2: Correctly define fetchCart using useCallback
  const fetchCart = useCallback(async (userIdParam?: number) => {
    const userId = userIdParam ?? currentUserId;
    if (!userId) {
      setLoading(false); // Stop loading if no user ID
      return;
    }

    setLoading(true);
    try {
      const res = await axios.get(`${API_CART}/${userId}`);
      const data = res.data;

      // Load the backend data into the cart
      dispatch({ type: "LOAD_CART", payload: data });
      
      // Update localStorage for backup/offline
      localStorage.setItem(`cart_${userId}`, JSON.stringify(data));
    } catch (err) {
      console.error("Fetch cart failed:", err);
      // Load from local storage if API fails (offline fallback)
      const localCart = localStorage.getItem(`cart_${userId}`);
      if (localCart) {
        dispatch({ type: "LOAD_CART", payload: JSON.parse(localCart) });
        toast.warning("Could not fetch cart from server. Loaded local data.");
      } else {
        dispatch({ type: "LOAD_CART", payload: [] });
      }
    } finally {
      setLoading(false);
    }
  }, [currentUserId, dispatch]); // Dependencies: currentUserId, dispatch

  // 1. Load buyer ID from localStorage initially
  useEffect(() => {
    const storedBuyer = localStorage.getItem("buyerProfile");
    if (storedBuyer) setCurrentUserId(JSON.parse(storedBuyer).id);
    setInitialLoadDone(true);
  }, []);

  // 2. Fetch cart when user ID is loaded and initial check is complete
  useEffect(() => {
    // Only proceed if initial load from localStorage is done AND a user ID is found
    if (initialLoadDone && currentUserId) {
      fetchCart();
    }
    // If initialLoadDone is true and currentUserId is null (logged out), stop loading
    if (initialLoadDone && currentUserId === null) {
      setLoading(false);
    }
  }, [currentUserId, initialLoadDone, fetchCart]); // ✅ FIX 3: fetchCart is now a dependency

  // 3. Persist cart to localStorage whenever items change
  useEffect(() => {
    if (currentUserId) {
      localStorage.setItem(`cart_${currentUserId}`, JSON.stringify(state.items));
    }
  }, [state.items, currentUserId]);

  const addToCart = async (item: CartItem) => {
    if (!currentUserId) return;
    dispatch({ type: "ADD_ITEM", payload: item });

    try {
      await axios.post(`${API_CART}/${currentUserId}`, {
        productId: item.id,
        buyerId: currentUserId,
        name: item.name,
        price: Number(item.price) || 0,
        quantity: Number(item.quantity) || 1,
        image: item.image,
        storeId: item.storeId,
        storeName: item.storeName,
        category: item.category,
        rating: Number(item.rating) || 0,
        originalPrice: item.originalPrice || item.price
      });
    } catch (err: any) {
      console.error("Add to cart failed:", err.response?.data || err.message);
      dispatch({ type: "REMOVE_ITEM", payload: item.id });
      toast.error(`Failed to add ${item.name} to cart`);
    }
  };

  const removeFromCart = async (id: string) => {
    dispatch({ type: "REMOVE_ITEM", payload: id });
    if (!currentUserId) return;
    try {
      await axios.delete(`${API_CART}/${currentUserId}/${id}`);
    } catch (err) {
      console.error(err);
    }
  };

  const updateQuantity = async (id: string, quantity: number) => {
    dispatch({ type: "UPDATE_QUANTITY", payload: { id, quantity } });
    if (!currentUserId) return;
    try {
      await axios.put(`${API_CART}/${currentUserId}/${id}?quantity=${quantity}`);
    } catch (err) {
      console.error(err);
    }
  };

  const clearCart = async () => {
    dispatch({ type: "CLEAR_CART" });
    if (!currentUserId) return;
    try {
      await axios.delete(`${API_CART}/${currentUserId}`);
    } catch (err) {
      console.error(err);
    }
  };

  const clearCartOnLogout = () => {
    dispatch({ type: "CLEAR_CART" });
  };


  return (
    <CartContext.Provider value={{
      state: { ...state, loading },
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      fetchCart,
      clearCartOnLogout,
      setCurrentUserId,
      getCurrentUserId
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}