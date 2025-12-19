// src/components/SellerDashboard.tsx
import React, { useCallback, useEffect, useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
    Plus, Edit3, Trash2, X, Cloud, DollarSign, Package, TrendingUp, Zap, Clock, UserCheck,
    Home, Store, Settings, Bell, Search, BarChart3, ChevronRight, LayoutDashboard, ShoppingCart, Users, LineChart, AlertTriangle, Star
} from "lucide-react";
import { toast, Toaster } from "sonner";
import SellerBluetooth from "./SellerBluetooth"; 
import SellerOrders from "./SellerOrders"; 
import { SyncButton } from "./SyncButton";

// --- Configuration ---
const SERVER_URL = "http://10.134.191.89:8080"; // your PC IP accessible by mobile


const ACCENT_COLOR_1 = "#63B3ED"; // Blue
const ACCENT_COLOR_2 = "#9F7AEA"; // Purple
const BASE_BG = "#171923"; // Dark charcoal
const CARD_BG = "#2D3748"; // Slightly lighter charcoal for cards

type DashboardView = 'dashboard' | 'products' | 'orders' | 'analytics' | 'settings';

// --- Interfaces ---
interface ProductDB {
    id: number;
    serverId: number | null;
    name: string;
    price: number;
    originalPrice: number | null;
    image: string;
    imageFile?: File | null;
    category: string;
    rating: number | null;
    sellerKey: string;
    synced: boolean;
    updatedAt: string;
    isDeleted: boolean;
}

interface StoreData {
    id: number;
    name: string;
    category: string;
    businessHours: { open: string; close: string };
    address: string;
     // --- NEW FIELDS ---
    latitude: number;  // ADDED LINE
    longitude: number; // ADDED LINE
}

interface SellerData {
    id: number;
    ownerName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    pincode: string;
    stores: StoreData[];
}

// --- Review Interface & Mock Data ---
interface Review {
    id: number;
    productId: number | null; // null = general store review
    authorName: string;
    rating: number; // 1-5
    comment: string;
    date: string;
    synced?: boolean;
}
// ✅ NEW: Order Interface (Matching structure from OrdersPage.tsx)
interface Order {
    id: number; 
    buyerKey: string; 
    totalAmount: number;
    orderStatus: string; // e.g., 'pending', 'confirmed'
    orderTime: string;
    // ... add other necessary fields here ...
}

const initialProductForm: Omit<ProductDB, 'id' | 'sellerKey' | 'synced' | 'updatedAt' | 'isDeleted' | 'serverId'> = {
    name: "",
    price: 0,
    originalPrice: null,
    image: "https://placehold.co/400x300/171923/63B3ED?text=New+Product",
    imageFile: null,
    category: "Electronics",
    rating: null,
};

const mockProducts: ProductDB[] = [
    { id: Date.now() + 1, serverId: 101, name: "Neon LED Strips (5m)", price: 1299, originalPrice: 1999, image: "https://placehold.co/400x300/FF6BFF/1E1E2F?text=Neon+Strips", category: "Lighting", rating: 4.5, sellerKey: "1", synced: true, updatedAt: new Date(Date.now() - 3600000).toISOString(), isDeleted: false },
    { id: Date.now() + 2, serverId: 102, name: "Wireless Charging Pad", price: 799, originalPrice: 999, image: "https://placehold.co/400x300/00FFFF/1E1E2F?text=Charger+Pad", category: "Electronics", rating: 4.2, sellerKey: "1", synced: false, updatedAt: new Date().toISOString(), isDeleted: false },
    { id: Date.now() + 3, serverId: 103, name: "Ergonomic Mechanical Keyboard (65%)", price: 4500, originalPrice: 5000, image: "https://placehold.co/400x300/F97316/1E1E2F?text=Keyboard", category: "Electronics", rating: 4.8, sellerKey: "1", synced: true, updatedAt: new Date(Date.now() - 7200000).toISOString(), isDeleted: false },
    { id: Date.now() + 4, serverId: null, name: "Unstitched Linen Shirt", price: 850, originalPrice: null, image: "https://placehold.co/400x300/3B82F6/1E1E2F?text=Linen+Shirt", category: "Clothing", rating: 3.9, sellerKey: "1", synced: false, updatedAt: new Date().toISOString(), isDeleted: false },
];

const mockReviewsSeed: Review[] = [
    { id: 1, productId: mockProducts[0].id, authorName: "Priya", rating: 5, comment: "Amazing brightness and easy to install!", date: new Date(Date.now() - 86400000 * 5).toISOString(), synced: true },
    { id: 2, productId: mockProducts[2].id, authorName: "Amit", rating: 4, comment: "Great keyboard, nice typing feel.", date: new Date(Date.now() - 86400000 * 2).toISOString(), synced: true },
    { id: 3, productId: null, authorName: "Rina", rating: 4, comment: "Good service and prompt shipping.", date: new Date(Date.now() - 86400000 * 1).toISOString(), synced: true },
];

// --- Helpers ---
const getCategoryColor = (category: string): string => {
    switch (category.toLowerCase()) {
        case 'electronics': return 'bg-blue-600/50 text-blue-200 border-blue-600';
        case 'clothing': return 'bg-purple-600/50 text-purple-200 border-purple-600';
        case 'food': return 'bg-green-600/50 text-green-200 border-green-600';
        case 'lighting': return 'bg-yellow-600/50 text-yellow-200 border-yellow-600';
        case 'accessories': return 'bg-pink-600/50 text-pink-200 border-pink-600';
        case 'home goods': return 'bg-indigo-600/50 text-indigo-200 border-indigo-600';
        default: return 'bg-gray-600/50 text-gray-200 border-gray-600';
    }
}


// --- Small Chart Component (SVG Bar Chart) ---
const SimpleBarChart: React.FC<{ data: { label: string; value: number }[]; height?: number }> = ({ data, height = 150 }) => {
    const max = Math.max(...data.map(d => d.value), 1);
    const barWidth = 100 / data.length;
    return (
        <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="w-full" style={{ height }}>
            {data.map((d, i) => {
                const x = i * barWidth;
                const barHeight = (d.value / max) * (height - 30);
                return (
                    <g key={i}>
                        <rect
                            x={`${x + 2}%`}
                            y={height - barHeight - 20}
                            width={`${barWidth - 4}%`}
                            height={barHeight}
                            rx={2}
                            ry={2}
                            style={{ fill: ACCENT_COLOR_1, opacity: 0.9 }}
                        />
                        <text x={`${x + barWidth / 2}%`} y={height - 6} fontSize={3} fill="#cbd5e1" textAnchor="middle">{d.label}</text>
                    </g>
                );
            })}
        </svg>
    );
};

// --- Components ---
const NavItem: React.FC<{ icon: React.ReactElement<any>, label: string, active: boolean, onClick: () => void }> = ({ icon, label, active, onClick }) => (
    <motion.button
        onClick={onClick}
        className={`flex items-center space-x-3 p-3 rounded-lg w-full text-left font-semibold transition-all duration-200 
            ${active 
                ? `bg-[${ACCENT_COLOR_1}] text-white shadow-lg shadow-[${ACCENT_COLOR_1}]/30` 
                : 'text-gray-300 hover:bg-[#4A5568]/50 hover:text-white'}` }
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
    >
        {React.cloneElement(icon, { size: 20 })}
        <span>{label}</span>
    </motion.button>
);

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactElement<any>; color: string; trend: string }> = ({ title, value, icon, color, trend }) => (
    <motion.div 
        className={`p-6 rounded-xl shadow-2xl relative overflow-hidden transition-all duration-300 border border-transparent`}
        style={{ backgroundColor: CARD_BG, border: `1px solid ${color}40` }}
        whileHover={{ scale: 1.02, boxShadow: `0 0 20px 5px ${color}40` }}
    >
        <div className={`p-3 rounded-full absolute top-4 right-4`} style={{ backgroundColor: `${color}20` }}>
            {React.cloneElement(icon, { size: 24, className: `text-[${color}]` })}
        </div>
        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">{title}</p>
        <p className="text-4xl font-extrabold text-white mb-2">{value}</p>
        <p className={`text-sm font-semibold ${trend.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>{trend} <span className="text-gray-400">vs last month</span></p>
        <div className={`absolute bottom-0 left-0 w-full h-1`} style={{ backgroundColor: color }} />
    </motion.div>
);

const ActivityLog: React.FC<{ icon: React.ReactElement<any>, message: string, time: string, color: string }> = ({ icon, message, time, color }) => (
    <div className="flex items-start space-x-3 py-3 border-b border-gray-700 last:border-b-0 hover:bg-[#4A5568]/30 transition-colors rounded-lg px-2 -mx-2">
        <div className={`p-1 rounded-full mt-1`} style={{backgroundColor: `${color}20`}}>
            {React.cloneElement(icon, { size: 16, className: `text-[${color}]` })}
        </div>
        <div className="flex-1">
            <p className="text-sm text-gray-100 font-medium">{message}</p>
            <p className="text-xs text-gray-400">{time}</p>
        </div>
    </div>
);


// --- Main Component ---
export default function SellerDashboard() {
    const navigate = useNavigate();
    const location = useLocation();

    // Define the initial state for an empty product form
    const emptyProductForm: ProductDB = {
        id: 0,
        serverId: null,
        name: '',
        price: 0,
        originalPrice: null,
        image: '',
        imageFile: null,
        category: '',
        rating: null,
        sellerKey: '',
        synced: false,
        updatedAt: '',
        isDeleted: false,
    };

    // Define the function to reset the form and clear the editing state
    const resetForm = () => {
        setProductForm(emptyProductForm);
        setEditingProductId(null);
    };

    // --- State ---
    const [currentView, setCurrentView] = useState<DashboardView>('dashboard');
    const [sellerData, setSellerData] = useState<SellerData | null>(null);
    const [products, setProducts] = useState<ProductDB[]>(mockProducts);
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [editingProductId, setEditingProductId] = useState<number | null>(null);
    const [productForm, setProductForm] = useState<ProductDB>(emptyProductForm);
    const [syncStatus, setSyncStatus] = useState<'synced' | 'pending' | 'syncing'>('synced');
    const [loading, setLoading] = useState(true);
    const [isModalLoading, setIsModalLoading] = useState(false);
    const [isOfflineMode, setIsOfflineMode] = useState(false);
    // ✅ NEW: Orders State
    const [orders, setOrders] = useState<Order[]>([]);
    const userId = localStorage.getItem('userId') || ""; // Assuming sellerId is stored as 'userId'

    // Reviews state
    const [reviews, setReviews] = useState<Review[]>(mockReviewsSeed);
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const [reviewForm, setReviewForm] = useState<{ productId: number | null; authorName: string; rating: number; comment: string }>({ productId: null, authorName: "", rating: 5, comment: "" });

    const sellerKey = useMemo(() => {
        const params = new URLSearchParams(location.search);
        return params.get('sellerKey') || localStorage.getItem("currentSellerId") || 'DEMO_KEY';
    }, [location.search]);

    const visibleProducts = useMemo(() => products.filter(p => !p.isDeleted), [products]);
    const pendingSyncCount = useMemo(() => products.filter(p => !p.synced || p.isDeleted).length, [products]);
    const totalProducts = visibleProducts.length;
    const monthlyRevenue = 450000;
    const primaryStoreName = useMemo(() => sellerData?.stores?.[0]?.name || "Loading Store...", [sellerData]);

    const mockActivityFeed = useMemo(() => [
        { message: "New order #8937 placed.", time: "1 min ago", color: "#48BB78", icon: <ShoppingCart size={16} /> },
        { message: "Server product 103 synced successfully.", time: "10 mins ago", color: ACCENT_COLOR_1, icon: <Cloud size={16} /> },
        { message: "Price change pending for 2 items.", time: "15 mins ago", color: "#F6E05E", icon: <Zap size={16} /> },
    ], [ACCENT_COLOR_1]);
    // ✅ NEW: Function to fetch orders for the seller
    const fetchSellerOrders = useCallback(async () => {
        const id = Number(userId); 
        if (!id) return;

        try {
            // Using the endpoint confirmed in OrderController.java
            const response = await axios.get(`${SERVER_URL}/api/orders/seller/${id}`);
            setOrders(response.data);
            toast.info("Order list updated successfully.");
        } catch (error) {
            console.error("Failed to fetch orders:", error);
            toast.error("Failed to load orders.");
        }
    }, [userId]); 

    // ✅ NEW: Initial load of orders
    useEffect(() => {
        // Only run if userId is available to prevent fetching empty data
        if (userId) {
            fetchSellerOrders();
        }
    }, [fetchSellerOrders, userId]);

    // --- Fetch Seller Data ---
    const fetchSellerData = useCallback(async (id: number) => {
        setLoading(true);
        try {
            const response = await axios.get(`${SERVER_URL}/api/sellers/${id}`);
            const data = response.data;
            setSellerData(data);
            const productsList = (data.stores && data.stores.length > 0 && (data.stores[0] as any).products)
                                 ? (data.stores[0] as any).products
                                 : [];
            // preserve local products if offline
            if (!productsList || productsList.length === 0) {
                // keep mock/local products
            } else {
                setProducts(productsList);
            }
        } catch (error) {
            console.error("Error fetching seller data:", error);
            toast.error("Failed to load dashboard data.");
        } finally {
            setLoading(false);
        }
    }, [setSellerData, setProducts]);

    useEffect(() => {
        const correctIdKey = 'currentSellerId';
        const sellerIdString = localStorage.getItem(correctIdKey);
        const sellerId = sellerIdString ? parseInt(sellerIdString, 10) : null;
        if (sellerId && !isNaN(sellerId)) {
            fetchSellerData(sellerId);
        } else {
            toast.error("You must be logged in to view the dashboard.");
            navigate('/login');
        }
    }, [fetchSellerData, navigate]);

    useEffect(() => {
      let sellerIdString = localStorage.getItem("currentSellerId");
      if (!sellerIdString) {
        const params = new URLSearchParams(location.search);
        sellerIdString = params.get("sellerKey");
        if (sellerIdString) localStorage.setItem("currentSellerId", sellerIdString);
      }

      const sellerId = sellerIdString ? parseInt(sellerIdString, 10) : null;
      if (sellerId) {
        fetchSellerData(sellerId);
      } else {
        // don't nav away if developer exploring; show toast
      }
    }, [fetchSellerData, location.search]);

    // --- CRUD Offline & Online ---
    const addOrUpdateProduct = async () => {
        if (!productForm.name || productForm.price <= 0 || !productForm.category) {
            toast.error("Required fields missing or invalid price.");
            return;
        }

        setIsModalLoading(true);

        try {
            const formData = new FormData();
            formData.append("name", productForm.name);
            formData.append("price", productForm.price.toString());
            if (productForm.originalPrice) formData.append("originalPrice", productForm.originalPrice.toString());
            formData.append("category", productForm.category);
            formData.append("rating", productForm.rating ? productForm.rating.toString() : "0.0");
            formData.append("storeId", sellerData?.stores[0].id.toString() || "1");
            if (productForm.imageFile) formData.append("imageFile", productForm.imageFile);

            let response: { data: ProductDB };

            if (editingProductId) {
                response = await axios.put(`${SERVER_URL}/api/products/${editingProductId}`, formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
                setProducts(prev => prev.map(p => p.id === editingProductId ? { ...response.data } : p));
                toast.success("Product updated successfully!");
            } else {
                response = await axios.post(`${SERVER_URL}/api/products`, formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
                setProducts(prev => [response.data, ...prev]);
                toast.success("Product added successfully!");
            }

            setIsProductModalOpen(false);
            setEditingProductId(null);
            setProductForm(emptyProductForm);

        } catch (err) {
            console.error(err);
            toast.error("Failed to save product. Check server connection.");
        } finally {
            setIsModalLoading(false);
        }
    };

    const deleteProductOffline = (id: number) => {
        setProducts(prev => prev.map(p => p.id === id ? { ...p, isDeleted: true, synced: false, updatedAt: new Date().toISOString() } : p));
        setSyncStatus('pending');
        toast.info("Product marked for deletion. Sync to finalize.");
    };

    const startEditProduct = (product: ProductDB) => {
        setEditingProductId(product.id);
        setProductForm({
            ...product,
            imageFile: null,
        });
        setIsProductModalOpen(true);
    };

    // --- Reviews: Add / Render / Sync placeholder ---
    const submitReview = () => {
        if (!reviewForm.authorName || !reviewForm.comment || reviewForm.rating <= 0) {
            toast.error("Please provide name, rating and comment.");
            return;
        }
        const newReview: Review = {
            id: Date.now(),
            productId: reviewForm.productId,
            authorName: reviewForm.authorName,
            rating: reviewForm.rating,
            comment: reviewForm.comment,
            date: new Date().toISOString(),
            synced: false,
        };
        setReviews(prev => [newReview, ...prev]);
        setIsReviewModalOpen(false);
        setReviewForm({ productId: null, authorName: "", rating: 5, comment: "" });
        setSyncStatus('pending');
        toast.success("Thanks! Review saved locally. Sync when online to push to server.");
    };

    // --- Sync Function (Offline -> Server) ---
    const handleSyncData = async () => {
        if (!sellerData) {
            toast.error("Seller data not loaded. Cannot sync.");
            return;
        }

        setSyncStatus('syncing');

        try {
            // Sync products (existing behavior)
            for (const p of products) {
                const formData = new FormData();
                formData.append("name", p.name);
                formData.append("price", p.price.toString());
                if (p.originalPrice) formData.append("originalPrice", p.originalPrice.toString());
                formData.append("category", p.category);
                formData.append("storeId", sellerData.stores[0].id.toString());
                formData.append("sellerId", sellerData.id.toString());
                if (p.imageFile) {
                    formData.append("image", p.imageFile);
                }

                if (!p.synced) {
                    if (p.isDeleted && p.serverId) {
                        await axios.delete(`${SERVER_URL}/api/products/${p.serverId}`);
                    } else if (p.serverId) {
                        await axios.put(`${SERVER_URL}/api/products/${p.serverId}`, formData, {
                            headers: { "Content-Type": "multipart/form-data" }
                        });
                    } else if (!p.isDeleted) {
                        const res = await axios.post(`${SERVER_URL}/api/products`, formData, {
                            headers: { "Content-Type": "multipart/form-data" }
                        });
                        p.serverId = res.data.id;
                    }
                }
            }

            // Placeholder: Sync reviews if you add endpoint /api/reviews
            // Example:
            // for (const r of reviews.filter(x => !x.synced)) {
            //     await axios.post(`${SERVER_URL}/api/reviews`, { ...r, sellerId: sellerData.id });
            //     r.synced = true;
            // }

            // Update local state as synced for products
            setProducts(prev => prev.map(p => ({
                ...p,
                synced: !p.isDeleted,
            })));

            // Mark reviews as synced locally (if you actually synced)
            // setReviews(prev => prev.map(r => ({ ...r, synced: true })));

            toast.success("All changes synced with server successfully!");
            setSyncStatus('synced');
            setIsOfflineMode(false);
        } catch (err) {
            console.error(err);
            toast.error("Sync failed. Server may be offline or data invalid.");
            setSyncStatus('pending');
        }
    };

    // --- Product Table ---
    const renderProductTable = () => (
        <div className="overflow-x-auto shadow-2xl rounded-xl border border-gray-700">
            <table className="min-w-full table-auto text-gray-300">
                <thead className="bg-[#4A5568]/50 border-b border-gray-700 sticky top-0">
                    <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Product</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Price</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Category</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Rating</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Sync Status</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/50">
                    <AnimatePresence initial={false}>
                        {visibleProducts.map((product) => {
                            // Compute rating from reviews if available
                            const productReviews = reviews.filter(r => r.productId === product.id);
                            const derivedRating = productReviews.length > 0 ? (productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length) : product.rating;
                            return (
                                <motion.tr
                                    key={product.id}
                                    className="hover:bg-[#4A5568]/20 transition-colors cursor-pointer"
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: 50, transition: { duration: 0.3 } }}
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                >
                                    <td className="px-4 py-4 whitespace-nowrap flex items-center space-x-3">
                                        <img src={product.image} alt={product.name} className="h-10 w-10 object-cover rounded-md border border-gray-600" />
                                        <span className="font-medium text-white">{product.name}</span>
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap text-lg font-bold text-green-400">
                                        ₹{product.price.toLocaleString('en-IN')}
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getCategoryColor(product.category)}`}>
                                            {product.category}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap">
                                        <div className="flex items-center space-x-2">
                                            <Star size={16} className="text-yellow-400" />
                                            <span className="text-sm">{derivedRating ? derivedRating.toFixed(1) : "N/A"}</span>
                                            {productReviews.length > 0 && <span className="text-xs text-gray-400 ml-2">({productReviews.length} reviews)</span>}
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap">
                                        <div className="flex items-center space-x-2">
                                            <Cloud size={16} className={product.synced ? 'text-green-500' : 'text-yellow-500'} />
                                            <span className={`text-sm ${product.synced ? 'text-green-400' : 'text-yellow-400'}`}>
                                                {product.synced ? 'Synced' : 'Pending'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="space-x-2">
                                            <motion.button
                                                onClick={() => startEditProduct(product)}
                                                className="text-white hover:text-blue-400 transition-colors p-2 rounded-full hover:bg-white/10"
                                                whileHover={{ scale: 1.1 }}
                                            >
                                                <Edit3 size={18} />
                                            </motion.button>
                                            <motion.button
                                                onClick={() => deleteProductOffline(product.id)}
                                                className="text-white hover:text-red-400 transition-colors p-2 rounded-full hover:bg-white/10"
                                                whileHover={{ scale: 1.1 }}
                                            >
                                                <Trash2 size={18} />
                                            </motion.button>
                                        </div>
                                    </td>
                                </motion.tr>
                            );
                        })}
                    </AnimatePresence>
                </tbody>
            </table>
            {visibleProducts.length === 0 && (
                <div className="text-center py-10 text-gray-500">
                    No products found. Add a new product to get started!
                </div>
            )}
        </div>
    );

    // --- Helpers for analytics & ratings ---
    const avgRating = useMemo(() => {
        if (reviews.length === 0) return 0;
        const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
        return Math.round((avg + Number.EPSILON) * 10) / 10;
    }, [reviews]);

    // Example monthly sales (replace with real data later)
    const monthlySales = useMemo(() => ([
        { label: 'Jan', value: 38000 },
        { label: 'Feb', value: 42000 },
        { label: 'Mar', value: 53000 },
        { label: 'Apr', value: 49000 },
        { label: 'May', value: 61000 },
        { label: 'Jun', value: 72000 },
        { label: 'Jul', value: 66000 },
        { label: 'Aug', value: 74000 },
        { label: 'Sep', value: 68000 },
        { label: 'Oct', value: 75000 },
        { label: 'Nov', value: 83000 },
        { label: 'Dec', value: 91000 },
    ]), []);

    const totalSalesThisYear = useMemo(() => monthlySales.reduce((s, m) => s + m.value, 0), [monthlySales]);
    const avgOrderValue = useMemo(() => Math.round((monthlyRevenue / 480) || 0), [monthlyRevenue]); // example
    const topProduct = useMemo(() => visibleProducts[0]?.name || "—", [visibleProducts]);

    // --- Loading State ---
    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center text-white" style={{backgroundColor: BASE_BG}}>
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-gray-500"></div>
            <p className="mt-6 text-xl font-medium text-gray-400">Loading Seller Portal...</p>
        </div>
    );

    // --- Main Layout ---
    return (
        <div className="min-h-screen flex" style={{backgroundColor: BASE_BG}}>
            <Toaster position="bottom-right" richColors />

            {/* Sidebar */}
            <aside className="w-64 flex flex-col p-6 sticky top-0 h-screen border-r border-gray-800" style={{backgroundColor: BASE_BG}}>
                <div className="text-3xl font-extrabold text-white mb-10 tracking-wider flex items-center space-x-2">
                    <Store size={28} className="text-yellow-400" />
                    <span>SellerPro</span>
                </div>

                <nav className="flex-1 space-y-2">
                    <NavItem icon={<LayoutDashboard />} label="Dashboard" active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} />
                    <NavItem icon={<Package />} label="Products" active={currentView === 'products'} onClick={() => setCurrentView('products')} />
                    <NavItem icon={<ShoppingCart />} label="Orders" active={currentView === 'orders'} onClick={() => setCurrentView('orders')} />
                    <NavItem icon={<BarChart3 />} label="Analytics" active={currentView === 'analytics'} onClick={() => setCurrentView('analytics')} />
                </nav>

                <div className="mt-8 pt-4 border-t border-gray-700 space-y-2">
                    <NavItem icon={<Settings />} label="Settings" active={currentView === 'settings'} onClick={() => setCurrentView('settings')} />
                    <div className="flex items-center justify-between p-3 text-gray-400">
                        <span className="text-sm">{sellerData?.ownerName || "Guest"}</span>
                        <ChevronRight size={16} />
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-10">
            
             {/* 🎯 THE KEY UPDATE: Render SellerBluetooth constantly */}
                <div className="mb-4 p-3 bg-gray-800 rounded-xl shadow-lg flex items-center justify-center">
                    <Zap size={20} className="text-yellow-400 mr-2" />
                    <SellerBluetooth sellerId={sellerKey} // ✅ Add this line: Pass the function you created
               onNewOrderReceived={fetchSellerOrders}/> 
                </div>

                {/* Header */}
                <header className="flex justify-between items-center mb-10">
                    <div className="flex flex-col">
                        <h1 className="text-4xl font-extrabold text-white">{primaryStoreName}</h1>
                        <p className="text-gray-400 mt-1">Welcome to your operational dashboard.</p>
                    </div>

                    <div className="flex items-center space-x-4">
                        <button className="p-3 rounded-full text-gray-400 hover:text-white hover:bg-gray-700/50 transition-colors">
                            <Bell size={20} />
                        </button>

                        <motion.button
                            onClick={handleSyncData}
                            disabled={syncStatus === 'synced' || syncStatus === 'syncing'}
                            className={`flex items-center space-x-2 px-4 py-2 rounded-full font-semibold transition-all duration-300 ${
                                syncStatus === 'synced'
                                    ? 'bg-green-600/50 text-green-300 cursor-not-allowed'
                                    : syncStatus === 'syncing'
                                    ? 'bg-yellow-600/50 text-yellow-300 animate-pulse'
                                    : 'bg-red-600/50 text-red-300 hover:bg-red-500'
                            }`}
                            whileHover={syncStatus === 'pending' ? { scale: 1.05 } : {}}
                            whileTap={syncStatus === 'pending' ? { scale: 0.95 } : {}}
                        >
                            <Cloud size={18} className={syncStatus === 'syncing' ? 'animate-spin' : ''} />
                            <span>{syncStatus === 'synced' ? 'Synced' : syncStatus === 'syncing' ? 'Syncing...' : `${pendingSyncCount} Pending`}</span>
                        </motion.button>
                    </div>
                </header>

                {/* Dynamic Content */}
                <section>
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="space-y-8">
                        {isOfflineMode && (
                            <motion.div
                                initial={{ y: -20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                className="p-4 bg-yellow-900/50 border border-yellow-500 rounded-xl text-yellow-300 flex items-center space-x-3 mb-6 shadow-xl"
                            >
                                <AlertTriangle size={24} className="text-yellow-400 flex-shrink-0" />
                                <p className="font-semibold text-sm">
                                    **Offline Mode Active**: Cannot connect to the server at `{SERVER_URL}`. Displaying **Demo Data**. Your changes are being saved locally, but you must **Sync** once the backend is running.
                                </p>
                            </motion.div>
                        )}

                        {currentView === 'dashboard' && (
                            <>
                                <h2 className="text-3xl font-bold text-white mb-6">Dashboard Overview</h2>
                                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    <StatCard title="Total Revenue" value={`₹${monthlyRevenue.toLocaleString('en-IN')}`} icon={<DollarSign />} color="#48BB78" trend="+12.5%" />
                                    <StatCard title="Total Products" value={totalProducts.toString()} icon={<Package />} color={ACCENT_COLOR_1} trend="+2.1%" />
                                    <StatCard title="Orders Placed" value="480" icon={<ShoppingCart />} color="#F6E05E" trend="-0.5%" />
                                    <StatCard title="Avg. Rating" value={avgRating ? avgRating.toFixed(1) : "N/A"} icon={<UserCheck />} color={ACCENT_COLOR_2} trend="+0.1" />
                                </section>

                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                    <div className="lg:col-span-8 p-6 rounded-xl shadow-2xl border border-gray-700" style={{backgroundColor: CARD_BG}}>
                                        <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2"><LineChart size={20} className="text-gray-400" /> <span>Monthly Sales Performance</span></h3>
                                        <div className="h-64 p-4 bg-gray-700/20 rounded-lg border-dashed border-2 border-gray-600">
                                            <SimpleBarChart data={monthlySales} height={180} />
                                            <div className="mt-3 flex justify-between text-gray-300 text-sm">
                                                <div>Total YTD: ₹{totalSalesThisYear.toLocaleString('en-IN')}</div>
                                                <div>Avg Order Value: ₹{avgOrderValue.toLocaleString('en-IN')}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="lg:col-span-4 p-6 rounded-xl shadow-2xl border border-gray-700" style={{backgroundColor: CARD_BG}}>
                                        <h3 className="text-xl font-semibold text-white mb-4 border-b border-gray-700 pb-3">Recent Activity</h3>
                                        <div className="space-y-1">
                                            {mockActivityFeed.map((activity, index) => (
                                                <ActivityLog key={index} {...activity} />
                                            ))}
                                        </div>

                                        <div className="mt-6 border-t border-gray-700 pt-4">
                                            <h4 className="text-lg font-semibold text-white mb-3">Latest Reviews</h4>
                                            <div className="max-h-48 overflow-y-auto space-y-3">
                                                {reviews.slice(0,5).map(r => (
                                                    <div key={r.id} className="p-3 rounded-lg bg-[#1f2937]">
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center space-x-3">
                                                                <div className="rounded-full w-8 h-8 flex items-center justify-center bg-gray-600 text-white font-bold">
                                                                    {r.authorName?.[0]?.toUpperCase() || "U"}
                                                                </div>
                                                                <div>
                                                                    <div className="text-sm font-medium text-white">{r.authorName}</div>
                                                                    <div className="text-xs text-gray-400">{new Date(r.date).toLocaleDateString()}</div>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center space-x-1">
                                                                <Star size={14} className="text-yellow-400" />
                                                                <span className="text-sm text-gray-200">{r.rating}</span>
                                                            </div>
                                                        </div>
                                                        <p className="text-sm text-gray-300 mt-2">{r.comment}</p>
                                                    </div>
                                                ))}
                                                {reviews.length === 0 && <div className="text-gray-400 text-sm">No reviews yet. Ask buyers to leave feedback!</div>}
                                            </div>
   {/* Home Button at the bottom of content */}
    <div className="mt-8 flex justify-center">
      <button
        onClick={() => navigate("/shopping")} 
        className="px-8 py-3 rounded-full font-semibold bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:opacity-90 transition-all"
      >
        Home
      </button>
    </div>
                                            <div className="mt-4">
                                                <button onClick={() => setIsReviewModalOpen(true)} className="w-full px-3 py-2 rounded-lg font-semibold bg-gradient-to-r from-[#63B3ED] to-[#9F7AEA] text-white">Collect Feedback (Buyer)</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {currentView === 'products' && (
                            <>
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-3xl font-bold text-white">Product Catalog ({visibleProducts.length})</h2>
                                    <motion.button
                                        onClick={()=>{ setProductForm(emptyProductForm); setEditingProductId(null); setIsProductModalOpen(true); }}
                                        className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-black font-semibold shadow-lg transition-all duration-300`}
                                        style={{ background: `linear-gradient(90deg, ${ACCENT_COLOR_1} 0%, ${ACCENT_COLOR_2} 100%)` }}
                                        whileHover={{ scale: 1.05, boxShadow: `0 8px 15px rgba(99, 179, 237, 0.4)` }}
                                    >
                                        <Plus size={20} />
                                        <span>Add New Product</span>
                                    </motion.button>
                                </div>
                                {renderProductTable()}
                            </>
                        )}

                        {currentView === 'orders' && <div className="p-8 text-white text-2xl font-bold" style={{backgroundColor: CARD_BG}}>Orders View: Coming Soon</div>}

                        {currentView === 'analytics' && (
                            <div className="p-6 rounded-xl shadow-2xl border border-gray-700" style={{backgroundColor: CARD_BG}}>
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-2xl font-bold text-white">Analytics</h2>
                                    <div className="text-sm text-gray-400">Overview · Monthly</div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                    <div className="p-4 rounded-lg bg-[#111827]">
                                        <p className="text-sm text-gray-400">Total Sales (YTD)</p>
                                        <p className="text-xl font-bold text-white">₹{totalSalesThisYear.toLocaleString('en-IN')}</p>
                                    </div>
                                    <div className="p-4 rounded-lg bg-[#111827]">
                                        <p className="text-sm text-gray-400">Avg Order Value</p>
                                        <p className="text-xl font-bold text-white">₹{avgOrderValue.toLocaleString('en-IN')}</p>
                                    </div>
                                    <div className="p-4 rounded-lg bg-[#111827]">
                                        <p className="text-sm text-gray-400">Top Product</p>
                                        <p className="text-xl font-bold text-white">{topProduct}</p>
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <h3 className="text-lg font-semibold text-white mb-3">Monthly Sales</h3>
                                    <div className="p-4 rounded-lg bg-[#0f1724]">
                                        <SimpleBarChart data={monthlySales} height={160} />
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold text-white mb-3">Customer Reviews Breakdown</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="p-4 rounded-lg bg-[#0f1724]">
                                            <p className="text-sm text-gray-400">Total Reviews</p>
                                            <p className="text-2xl font-bold text-white">{reviews.length}</p>
                                        </div>
                                        <div className="p-4 rounded-lg bg-[#0f1724]">
                                            <p className="text-sm text-gray-400">Average Rating</p>
                                            <p className="text-2xl font-bold text-white">{avgRating ? avgRating.toFixed(1) : "N/A"}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                    {currentView === 'settings' && (
  <div className="p-8 rounded-xl shadow-2xl border border-gray-700 bg-gray-800">
    <h2 className="text-3xl font-bold text-white mb-6">Settings</h2>

    <div className="space-y-6">
      {/* Update Store Name */}
      <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
        <span className="text-white font-medium">Update Store Name</span>
        <input
          type="text"
          value={sellerData?.stores[0]?.name || ''}
          onChange={(e) =>
            setSellerData((prev) =>
              prev
                ? {
                    ...prev,
                    stores: [
                      { ...prev.stores[0], name: e.target.value },
                      ...prev.stores.slice(1),
                    ],
                  }
                : prev
            )
          }
          className="px-3 py-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
      </div>

      {/* Notification Preferences */}
      <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
        <span className="text-white font-medium">Notification Preferences</span>
        <button className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-all">
          Toggle Notifications
        </button>
      </div>

      {/* Theme Selection */}
      <div className="flex items-center justify-between p-4 bg-gray-900 rounded-lg">
        <span className="text-white font-medium">Theme</span>
        <select className="px-3 py-2 rounded-lg bg-gray-700 text-white">
          <option>Dark</option>
          <option>Light</option>
        </select>
      </div>

      {/* App Info */}
      <div className="p-4 bg-gray-900 rounded-lg">
        <h3 className="text-white font-semibold mb-2">App Info</h3>
        <p className="text-gray-300 text-sm">Version: 1.0.0</p>
        <p className="text-gray-300 text-sm">Last Update: 08-10-2025</p>
      </div>

      {/* Seller Info */}
      <div className="p-4 bg-gray-900 rounded-lg">
        <h3 className="text-white font-semibold mb-2">Seller Info</h3>
        <p className="text-gray-300 text-sm">Email: {sellerData?.email || "Not set"}</p>
        <p className="text-gray-300 text-sm">Phone: {sellerData?.phone || "Not set"}</p>
      </div>

      {/* Other Actions */}
      <div className="flex flex-col space-y-3">
        <button
          className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold transition-all"
          onClick={() => alert("Change password clicked")}
        >
          Change Password
        </button>
        <button
          className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white font-semibold transition-all"
          onClick={() => alert("Help & Support clicked")}
        >
          Help & Support
        </button>
      </div>
    </div>
  </div>
)}



                    </motion.div>
                </section>
            </main>

            {/* Product Modal */}
            <AnimatePresence>
                {isProductModalOpen && (
                    <motion.div
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            className="w-full max-w-lg p-8 rounded-xl shadow-2xl relative"
                            style={{ backgroundColor: CARD_BG }}
                            initial={{ scale: 0.9, y: 50 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 50 }}
                        >
                            <button
                                onClick={() => setIsProductModalOpen(false)}
                                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
                            >
                                <X size={24} />
                            </button>

                            <h3 className="text-2xl font-bold text-white mb-6 border-b border-gray-700 pb-3">
                                {editingProductId ? 'Edit Product' : 'Add New Product'}
                            </h3>

                            <div className="space-y-4">
                                <input
                                    type="text"
                                    placeholder="Product Name"
                                    value={productForm.name}
                                    onChange={e => setProductForm(prev=>({...prev, name: e.target.value}))}
                                    className="w-full p-3 rounded-lg bg-[#4A5568] text-white placeholder-gray-400 border border-gray-600 focus:border-[#63B3ED] outline-none transition-colors"
                                />

                                <select
                                    value={productForm.category}
                                    onChange={e => setProductForm(prev=>({...prev, category: e.target.value}))}
                                    className="w-full p-3 rounded-lg bg-[#4A5568] text-white border border-gray-600 focus:border-[#63B3ED] outline-none transition-colors"
                                >
                                    <option className="bg-[#4A5568]">Electronics</option>
                                    <option className="bg-[#4A5568]">Clothing</option>
                                    <option className="bg-[#4A5568]">Food</option>
                                    <option className="bg-[#4A5568]">Lighting</option>
                                    <option className="bg-[#4A5568]">Accessories</option>
                                </select>

                                <div className="grid grid-cols-2 gap-4">
                                    <input
                                        type="number"
                                        placeholder="Price (₹)"
                                        value={productForm.price || ''}
                                        onChange={e => setProductForm(prev=>({...prev, price: parseFloat(e.target.value) || 0}))}
                                        className="p-3 rounded-lg bg-[#4A5568] text-white placeholder-gray-400 border border-gray-600 focus:border-[#9F7AEA] outline-none transition-colors"
                                    />
                                    <input
                                        type="number"
                                        placeholder="Original Price (Optional)"
                                        value={productForm.originalPrice || ''}
                                        onChange={e => setProductForm(prev=>({...prev, originalPrice: e.target.value ? parseFloat(e.target.value) : null}))}
                                        className="p-3 rounded-lg bg-[#4A5568] text-white placeholder-gray-400 border border-gray-600 focus:border-[#9F7AEA] outline-none transition-colors"
                                    />
                                </div>

                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={e => {
                                        if (!e.target.files || e.target.files.length === 0) return;
                                        const file = e.target.files[0];
                                        setProductForm(prev => ({ ...prev, imageFile: file }));
                                    }}
                                    className="w-full p-3 rounded-lg bg-[#4A5568] text-white border border-gray-600 focus:border-[#9F7AEA] outline-none transition-colors"
                                />
                                {productForm.imageFile && (
                                    <p className="text-sm text-gray-300 mt-1">{productForm.imageFile.name}</p>
                                )}

                                <motion.button
                                    onClick={addOrUpdateProduct}
                                    disabled={isModalLoading}
                                    className={`w-full px-4 py-3 rounded-xl text-white font-bold text-lg mt-6 transition-all duration-300 ${isModalLoading ? 'bg-gray-500 cursor-not-allowed' : 'bg-gradient-to-r from-[#63B3ED] to-[#9F7AEA]'}`}
                                    whileHover={!isModalLoading ? { scale: 1.02 } : {}}
                                    whileTap={!isModalLoading ? { scale: 0.98 } : {}}
                                >
                                    {isModalLoading ? 'Processing...' : editingProductId ? 'Update Product' : 'Add Product'}
                                </motion.button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Review Modal (buyer-facing) */}
            <AnimatePresence>
                {isReviewModalOpen && (
                    <motion.div
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            className="w-full max-w-md p-6 rounded-xl shadow-2xl relative"
                            style={{ backgroundColor: CARD_BG }}
                            initial={{ scale: 0.9, y: 40 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 40 }}
                        >
                            <button
                                onClick={() => setIsReviewModalOpen(false)}
                                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
                            >
                                <X size={20} />
                            </button>

                            <h3 className="text-2xl font-bold text-white mb-4">Leave Feedback</h3>

                            <div className="space-y-3">
                                <select
                                    value={reviewForm.productId ?? ""}
                                    onChange={e => setReviewForm(prev => ({ ...prev, productId: e.target.value ? parseInt(e.target.value, 10) : null }))}
                                    className="w-full p-3 rounded-lg bg-[#4A5568] text-white border border-gray-600 focus:border-[#63B3ED] outline-none transition-colors"
                                >
                                    <option value="">General Store Feedback</option>
                                    {visibleProducts.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>

                                <input
                                    placeholder="Your name"
                                    value={reviewForm.authorName}
                                    onChange={e => setReviewForm(prev => ({ ...prev, authorName: e.target.value }))}
                                    className="w-full p-3 rounded-lg bg-[#4A5568] text-white border border-gray-600 focus:border-[#63B3ED] outline-none transition-colors"
                                />

                                <div className="flex items-center space-x-3">
                                    <label className="text-sm text-gray-300">Rating</label>
                                    <select value={reviewForm.rating} onChange={e => setReviewForm(prev => ({ ...prev, rating: parseInt(e.target.value, 10) }))} className="p-2 rounded bg-[#4A5568] text-white">
                                        {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} ★</option>)}
                                    </select>
                                </div>

                                <textarea
                                    placeholder="Write your feedback..."
                                    value={reviewForm.comment}
                                    onChange={e => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                                    className="w-full p-3 rounded-lg bg-[#4A5568] text-white border border-gray-600 focus:border-[#63B3ED] outline-none transition-colors h-28"
                                />

                                <div className="flex space-x-2">
                                    <button onClick={submitReview} className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-[#63B3ED] to-[#9F7AEA] text-white font-semibold">Submit</button>
                                    <button onClick={() => setIsReviewModalOpen(false)} className="px-4 py-2 rounded-lg bg-gray-700 text-gray-200">Cancel</button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>


        </div>
        
        


    );
}
