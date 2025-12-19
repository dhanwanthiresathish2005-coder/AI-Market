import React, { createContext, useContext, useReducer, ReactNode, useEffect, useCallback } from "react";
import { toast } from "sonner";
import axios from "axios";
import { BASE_URL, api } from "../config/api";

// ---- Types ----
export interface WishlistItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  storeId: number;
  storeName: string;
  category: string;
  rating: number;
  dateAdded: string;
}

interface WishlistState {
  items: WishlistItem[];
  totalItems: number;
  loading: boolean; // for proper async handling
}

type WishlistAction =
  | { type: "SET"; payload: WishlistItem[] }
  | { type: "ADD"; payload: WishlistItem }
  | { type: "REMOVE"; payload: string }
  | { type: "CLEAR" }
  | { type: "SET_LOADING"; payload: boolean };

const initialState: WishlistState = {
  items: [],
  totalItems: 0,
  loading: false,
};

// ---- Reducer ----
function reducer(state: WishlistState, action: WishlistAction): WishlistState {
  switch (action.type) {
    case "SET":
      return { ...state, items: action.payload, totalItems: action.payload.length };
    case "ADD":
      if (state.items.some((i) => i.id === action.payload.id)) return state;
      return { ...state, items: [...state.items, action.payload], totalItems: state.items.length + 1 };
    case "REMOVE":
      const filtered = state.items.filter((i) => i.id !== action.payload);
      return { ...state, items: filtered, totalItems: filtered.length };
    case "CLEAR":
      return { ...state, items: [], totalItems: 0 };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    default:
      return state;
  }
}

// ---- Context ----
interface WishlistContextType {
  state: WishlistState;
  addToWishlist: (item: WishlistItem, showToast?: boolean) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  toggleWishlist: (item: WishlistItem) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => Promise<void>;
  clearWishlistFrontend: () => void;
  reload: () => Promise<void>;
  handleLogout: () => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const BACKEND_BASE = "http://10.134.191.89:8080";
const WISHLIST_API = `${BACKEND_BASE}/api/wishlist`;
const PLACEHOLDER_IMAGE = `${BACKEND_BASE}/uploads/placeholder.png`;

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const getBuyer = useCallback(() => {
    try {
      return JSON.parse(localStorage.getItem("buyerProfile") || "null");
    } catch {
      return null;
    }
  }, []);

  const getToken = useCallback(() => localStorage.getItem("shop360_token") || undefined, []);

  const normalizeImage = (img: string) => {
    if (!img) return PLACEHOLDER_IMAGE;
    if (img.startsWith("http")) return img;
    return `${BACKEND_BASE}/uploads/${img}`;
  };

  const mapImages = (items: WishlistItem[]) =>
    items.map((i) => ({ ...i, image: normalizeImage(i.image) }));

  const apiClient = (token?: string) =>
    axios.create({ baseURL: BASE_URL, headers: token ? { Authorization: `Bearer ${token}` } : undefined });

  // ---- Load wishlist ----
  const loadWishlist = useCallback(async () => {
    const buyer = getBuyer();
    const token = getToken();
    if (!buyer?.id) {
      dispatch({ type: "CLEAR" });
      return;
    }

    dispatch({ type: "SET_LOADING", payload: true });

    try {
      const res = await apiClient(token).get(`/api/wishlist/${buyer.id}`);
      const mapped = mapImages(res.data || []);
      dispatch({ type: "SET", payload: mapped });
      localStorage.setItem(`shop360_wishlist_${buyer.id}`, JSON.stringify(mapped));
    } catch {
      // fallback to local storage if offline or error
      try {
        const local = localStorage.getItem(`shop360_wishlist_${buyer.id}`);
        dispatch({ type: "SET", payload: local ? mapImages(JSON.parse(local)) : [] });
      } catch {
        dispatch({ type: "CLEAR" });
      }
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, [getBuyer, getToken]);

  // ---- Effect: reload on buyer change ----
  useEffect(() => {
    loadWishlist();
    const handleStorage = (event: StorageEvent) => {
      if (event.key === "buyerProfile") loadWishlist();
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [loadWishlist]);

  // ---- Actions ----
  const addToWishlist = async (item: WishlistItem, showToast = true) => {
    const buyer = getBuyer();
    const token = getToken();
    if (!buyer?.id) {
      if (showToast) toast.error("Please login to save wishlist items");
      return;
    }

    const payload = {
      productId: item.id,
      name: item.name,
      price: item.price,
      originalPrice: item.originalPrice,
      image: item.image,
      storeId: item.storeId,
      storeName: item.storeName,
      category: item.category,
      rating: item.rating,
      dateAdded: new Date().toISOString(),
    };

    dispatch({ type: "ADD", payload: { ...item, image: normalizeImage(item.image) } });

    try {
      await apiClient(token).post(`/api/wishlist/${buyer.id}`, payload);
      const stored: WishlistItem[] = JSON.parse(localStorage.getItem(`shop360_wishlist_${buyer.id}`) || "[]");
      localStorage.setItem(`shop360_wishlist_${buyer.id}`, JSON.stringify([...stored, { ...item, image: normalizeImage(item.image) }]));
      if (showToast) toast.success(`${item.name} added to wishlist`);
    } catch (err) {
      dispatch({ type: "REMOVE", payload: item.id });
      if (showToast) toast.error("Failed to add to wishlist");
    }
  };

  const removeFromWishlist = async (productId: string) => {
    const buyer = getBuyer();
    const token = getToken();
    const removed = state.items.find((i) => i.id === productId);
    if (removed) dispatch({ type: "REMOVE", payload: productId });
    if (!buyer?.id) return;

    try {
      await apiClient(token).delete(`/api/wishlist/${buyer.id}/${encodeURIComponent(productId)}`);
      const local: WishlistItem[] = JSON.parse(localStorage.getItem(`shop360_wishlist_${buyer.id}`) || "[]");
      localStorage.setItem(`shop360_wishlist_${buyer.id}`, JSON.stringify(local.filter((i) => i.id !== productId)));
      if (removed) toast.info(`${removed.name} removed from wishlist`);
    } catch {
      await loadWishlist();
      toast.error("Failed to remove wishlist item");
    }
  };

  const toggleWishlist = async (item: WishlistItem) => {
    const exists = state.items.some((i) => i.id === item.id);
    if (exists) await removeFromWishlist(item.id);
    else await addToWishlist(item);
  };

  const clearWishlist = async () => {
    const buyer = getBuyer();
    const token = getToken();
    dispatch({ type: "CLEAR" });
    if (!buyer?.id) return;

    try {
      await apiClient(token).delete(`/api/wishlist/${buyer.id}`);
      localStorage.removeItem(`shop360_wishlist_${buyer.id}`);
      toast.success("Wishlist cleared");
    } catch {
      await loadWishlist();
      toast.error("Failed to clear wishlist");
    }
  };

  const clearWishlistFrontend = () => {
    const buyer = getBuyer();
    if (buyer?.id) localStorage.removeItem(`shop360_wishlist_${buyer.id}`);
    dispatch({ type: "CLEAR" });
  };

  const isInWishlist = (productId: string) => state.items.some((i) => i.id === productId);

  const handleLogout = () => {
    clearWishlistFrontend();
    localStorage.removeItem("buyerProfile");
    localStorage.removeItem("shop360_token");
    dispatch({ type: "CLEAR" });
  };

  return (
    <WishlistContext.Provider
      value={{
        state,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isInWishlist,
        clearWishlist,
        clearWishlistFrontend,
        reload: loadWishlist,
        handleLogout,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextType {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
