import React, { useState, useEffect,useMemo, useCallback } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import BuyerOrder from "./BuyerOrder";
import { 
  Search, 
  Mic, 
  MicOff, 
  MapPin, 
  Star, 
  ShoppingBag, 
  Filter,
  Grid3X3,
  List,
  Wifi,
  WifiOff,
  Bot,
  Heart,
  Plus,
  TrendingUp,
  Clock,
  Sparkles,
  MessageCircle,
  Store,
  Scan
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import BottomNavigation from "./BottomNavigation";
import { useCart } from "./CartContext";
import { useWishlist } from "./WishlistContext";
import AIChatBox from "./AIChatBox";
import { toast } from "sonner";
// --- Configuration ---
const SERVER_URL = "http://10.134.191.89:8080"; // ✅ ADDED/CONFIRMED: Server URL
// Haversine formula
const deg2rad = (deg: number) => deg * (Math.PI/180); // MOVED UP: Defined first
const getDistanceFromLatLonInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon/2) * Math.sin(dLon/2)
  ;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};



// Mock data for stores and products
const mockStores = [
  {
    id: 1,
    name: "Ravi's Fresh Vegetables",
    rating: 4.8,
    distance: "0.2 km",
    category: "Vegetables",
    // ADDED COORDINATES: Near a central mock location
    latitude: 13.0700, 
    longitude: 80.1820,
    image: "https://images.unsplash.com/photo-1748342319942-223b99937d4e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMHZlZ2V0YWJsZXMlMjBtYXJrZXR8ZW58MXx8fHwxNzU3OTQ0ODQwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    isOnline: true,
    specialOffer: "20% off on bulk orders"
  },
  {
    id: 2,
    name: "Meera's Boutique",
    rating: 4.6,
    distance: "0.5 km",
    category: "Clothing",
     latitude: 34.0522, 
    longitude: -118.2437,
    image: "https://images.unsplash.com/photo-1699802887045-046fd93a4547?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsb2NhbCUyMGNsb3RoaW5nJTIwc3RvcmV8ZW58MXx8fHwxNzU4MDQwMTQ0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    isOnline: false,
    specialOffer: "New arrivals"
  },
  {
    id: 3,
    name: "Krishnan's Bakery",
    rating: 4.9,
    distance: "0.8 km",
    category: "Bakery",
    // ADDED COORDINATES: Near a central mock location
    latitude: 34.0522, 
    longitude: -118.2437,
    image: "https://images.unsplash.com/photo-1676458861122-ad0a8794e76d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxydXJhbCUyMGJha2VyeSUyMGJyZWFkfGVufDF8fHx8MTc1ODA0MDE0N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    isOnline: true,
    specialOffer: "Fresh bread daily"
  },
  {
    id: 4,
    name: "Artisan Crafts",
    rating: 4.7,
    distance: "1.2 km",
    category: "Handicrafts",
     latitude: 34.0522, 
    longitude: -118.2437,
    image: "https://images.unsplash.com/photo-1613544591623-38e1d59c20fe?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYW5kaWNyYWZ0cyUyMHRyYWRpdGlvbmFsfGVufDF8fHx8MTc1ODA0MDE1MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    isOnline: true,
    specialOffer: "Handmade with love"
  }
];

const categories = [
  { name: "All", icon: "🏪", color: "bg-blue-500" },
  { name: "Vegetables", icon: "🥬", color: "bg-green-500" },
  { name: "Clothing", icon: "👕", color: "bg-purple-500" },
  { name: "Bakery", icon: "🍞", color: "bg-orange-500" },
  { name: "Handicrafts", icon: "🎨", color: "bg-pink-500" },
];

// Mock products data
const mockProducts = [
  {
    id: "prod1",
    name: "Fresh Tomatoes",
    price: 40,
    originalPrice: 50,
    image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
    storeId: 1,
    storeName: "Ravi's Fresh Vegetables",
    category: "Vegetables",
    rating: 4.5,
    trending: true,
    dailyDeal: true
  },
  {
    id: "prod2", 
    name: "Handwoven Saree",
    price: 2500,
    originalPrice: 3000,
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
    storeId: 2,
    storeName: "Meera's Boutique",
    category: "Clothing",
    rating: 4.8,
    festive: true
  },
  {
    id: "prod3",
    name: "Fresh Bread",
    price: 25,
    image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
    storeId: 3,
    storeName: "Krishnan's Bakery",
    category: "Bakery",
    rating: 4.9,
    trending: true
  },
  {
    id: "prod4",
    name: "Clay Pottery Set",
    price: 800,
    originalPrice: 1000,
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
    storeId: 4,
    storeName: "Artisan Crafts",
    category: "Handicrafts",
    rating: 4.7,
    festive: true,
    dailyDeal: true
  },
  {
    id: "prod5",
    name: "Organic Spinach",
    price: 30,
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
    storeId: 1,
    storeName: "Ravi's Fresh Vegetables",
    category: "Vegetables",
    rating: 4.6,
    trending: true
  },
  {
    id: "prod6",
    name: "Traditional Kurta",
    price: 1200,
    originalPrice: 1500,
    image: "https://images.unsplash.com/photo-1583743814966-8936f37f3823?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
    storeId: 2,
    storeName: "Meera's Boutique", 
    category: "Clothing",
    rating: 4.5,
    festive: true
  }
];

// TypeScript declarations for webkitSpeechRecognition
interface ISpeechRecognitionEvent {
  results: {
    0: {
      0: {
        transcript: string;
      };
    };
  };
}

interface IWindowWithSpeech extends Window {
  webkitSpeechRecognition: {
    new (): {
      continuous: boolean;
      interimResults: boolean;
      lang: string;
      onstart: (() => void) | null;
      onend: (() => void) | null;
      onresult: ((event: ISpeechRecognitionEvent) => void) | null;
      start: () => void;
      stop?: () => void;
    };
  };
}
interface Product {
  id: string | number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  storeId: number;
  storeName: string;
  category: string;
  rating?: number;
  trending?: boolean;
  dailyDeal?: boolean;
  festive?: boolean;
}

interface Store {
  id: number;
  name: string;
  rating: number;
  distance?: string;
  category: string;
  image: string;
  isOnline: boolean;
  specialOffer?: string;
  latitude?: number;
  longitude?: number;
  products?: Product[];
  pendingOrders?: number;
  distanceKm?: number;
  
}
// ✅ ADDED: Interface for Buyer data from backend /api/buyers/{id}
interface BuyerProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  latitude: number;
  longitude: number;
  address: string;
  radius: number;
  avatar: string;
}

export default function HomeScreen() {
const navigate = useNavigate();
 const { state: cartState, addToCart } = useCart();
 const { toggleWishlist, isInWishlist } = useWishlist();
 const [searchTerm, setSearchTerm] = useState("");
 const [selectedCategory, setSelectedCategory] = useState("All");
 const [isListening, setIsListening] = useState(false);
 const [isOnline, setIsOnline] = useState(navigator.onLine);
 const [viewMode, setViewMode] = useState("grid");
 const [aiSuggestion, setAiSuggestion] = useState("");
 const [likedStores, setLikedStores] = useState(new Set());
 const [showChatBox, setShowChatBox] = useState(false);
 const [activeSection, setActiveSection] = useState("stores-near");
 const [products, setProducts] = useState<Product[]>(mockProducts); 

 // ✅ FIX: These state variables are now correctly inside the function scope
 const [showCheckout, setShowCheckout] = useState(false);
 const [stores, setStores] = useState<Store[]>(mockStores);
 const [localSellerId, setLocalSellerId] = useState<number | null>(null);
 // ✅ CONFIRMED: Buyer location and radius state reset to null/default
  const [buyerLat, setBuyerLat] = useState<number | null>(null);
  const [buyerLng, setBuyerLng] = useState<number | null>(null);
  const [buyerRadiusKm, setBuyerRadiusKm] = useState(5); // Default radius is 5 km
 const mockCartItems = [
 { productId: 101, name: "Tomato (1kg)", price: 2.50, quantity: 2 },
 { productId: 102, name: "Onion (1kg)", price: 1.50, quantity: 1 },
];
const deg2rad = (deg: number) => deg * (Math.PI/180);
if (showCheckout) {
    // We assume a fixed sellerId for the checkout logic demonstration
    const nearestStoreId = stores.length > 0 ? stores[0].id.toString() : "seller-999"; 
    
}


const startVoiceSearch = () => {
  const win = window as unknown as IWindowWithSpeech; // ✅ First cast to unknown

  if ('webkitSpeechRecognition' in win) {
    const recognition = new win.webkitSpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    recognition.onresult = (event: ISpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      setSearchTerm(transcript);
      setAiSuggestion(`🤖 Found "${transcript}" - Try searching nearby stores!`);
    };

    recognition.start();
  } else {
    toast.error("Voice recognition is not supported in this browser.");
  }
};



  // Online/offline detection
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    const storedSellerId = localStorage.getItem('shop360_local_seller_id');
      if (storedSellerId) {
          setLocalSellerId(Number(storedSellerId));
      }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  const simulateQrScan = (sellerId: number) => {
      // This sets the necessary local storage key for OrdersPage.tsx
      localStorage.setItem('shop360_local_seller_id', sellerId.toString());
      setLocalSellerId(sellerId);
      toast.success(`✅ Connected locally to Seller ID ${sellerId}. Products filtered.`);
  };
  // HomeScreen.tsx

// ... inside HomeScreen component ...

  // 🛑 FIX 3: Filter the stores to display based on local connection
  const storesToDisplay = useMemo(() => {
      if (localSellerId) {
          return mockStores.filter(store => store.id === localSellerId);
      }
      return stores; 
  }, [localSellerId, stores]);

  // 🛑 FIX 4: Filter products to display based on the local seller's ID
  const productsToDisplay = useMemo(() => {
      if (localSellerId) {
          // Show only products from the locally connected store
          return products.filter(product => 
              storesToDisplay.some(store => store.id === product.storeId)
          );
      }
      return products; 
  }, [localSellerId, products, storesToDisplay]);

// ... rest of the component ...

  const filteredStores = useMemo(() => {
  // Start with search and category filtering
  let list = stores.filter(store => {
    const matchesSearch = store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          store.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || store.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Apply distance filter using buyer's location and radius
  if (buyerLat !== null && buyerLng !== null) {
    // 1. Calculate distance and add it to the store object
    list = list.map(store => {
      if (store.latitude && store.longitude) {
        const distanceKm = getDistanceFromLatLonInKm(buyerLat, buyerLng, store.latitude, store.longitude);
        return { 
          ...store, 
          distanceKm, 
          distance: `${distanceKm.toFixed(2)} km` // Update display string
        };
      }
      return { 
        ...store, 
        distanceKm: Infinity, // Assign Infinity if coordinates are missing
        distance: store.distance ?? 'N/A' 
      };
    }).filter(store => {
      // 2. Filter: Only keep stores within the buyer's radius
      // The `distanceKm` must be less than or equal to the `buyerRadiusKm`
      return (store.distanceKm ?? Infinity) <= buyerRadiusKm; 
    });

    // 3. Sort: Show nearest stores first
    list.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
  }
  
  return list;
}, [stores, searchTerm, selectedCategory, buyerLat, buyerLng, buyerRadiusKm]); // Add new dependencies

const filteredProducts = products.filter(product => {
  const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        product.category.toLowerCase().includes(searchTerm.toLowerCase());
  const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
  return matchesSearch && matchesCategory;
});

const trendingProducts = products.filter(product => product.trending);
const dailyDeals = products.filter(product => product.dailyDeal);
const festiveOffers = products.filter(product => product.festive);

  // AI suggestions based on search
  useEffect(() => {
    if (searchTerm) {
      const timer = setTimeout(() => {
        setAiSuggestion(`🤖 AI Tip: Found ${filteredStores.length} stores matching "${searchTerm}"`);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [searchTerm, filteredStores.length]);

  const toggleLike = (storeId: number) => {
    const newLiked = new Set(likedStores);
    if (newLiked.has(storeId)) {
      newLiked.delete(storeId);
    } else {
      newLiked.add(storeId);
    }
    setLikedStores(newLiked);
  };

 const handleAddToCart = (product: any) => {
  addToCart({
    id: product.id,
    name: product.name,
    price: product.price,
    image: product.image,
    storeId: product.storeId,
    quantity: 1, 
    rating: product.rating ?? 0,
    storeName: product.storeName,
    category: product.category,
    originalPrice: product.originalPrice
  });
  toast.success(`${product.name} added to cart!`);
};

const handleWishlistToggle = (product: any) => {
  const isCurrentlyWishlisted = isInWishlist(product.id);
  // Normalize product fields so WishlistItem always has correct shape
  const item = {
    id: String(product.id),
    name: product.name ?? "Unknown",
    price: Number(product.price ?? 0),
    originalPrice: product.originalPrice ?? undefined,
    image: product.image ?? "",
    storeId: Number(product.storeId ?? 0),
    storeName: product.storeName ?? "",
    category: product.category ?? "",
    rating: Number(product.rating ?? 0),
    quantity:1,
    dateAdded: new Date().toISOString(),
    
  };

  // Simply toggle wishlist — the provider handles toast now
  toggleWishlist(item);
   toast.success(
    isCurrentlyWishlisted
      ? "Removed from wishlist"
      : "Added to wishlist"
  );
};

// HomeScreen.tsx

// HomeScreen.tsx

useEffect(() => {
  // Define the base URL for the backend's image serving endpoint
  const BASE_IMAGE_URL = "http://10.134.191.89:8080"; 

  const fetchStores = async () => {
    try {
      // Use BASE_IMAGE_URL for the API call too
      const res = await fetch(`${BASE_IMAGE_URL}/api/stores`); 
      
      if (!res.ok) {
         throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();

      // Map backend stores to frontend format
      const mappedStores = data.map((store: any) => ({
        id: store.id,
        name: store.name,
        rating: store.rating ?? 4.5,
        distance: store.distance ?? "0.5 km",
        category: store.category,
        // ✅ FIX 1: Prepend BASE_IMAGE_URL to storePhoto
        image: `${BASE_IMAGE_URL}/uploads/${store.storePhoto}`, 
        isOnline: true, 
        specialOffer: store.specialOffer ?? "",
      }));

      const mappedProducts = data.flatMap((store: any) =>
        store.products.map((p: any) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          originalPrice: p.originalPrice,
          // ✅ FIX 2: Prepend BASE_IMAGE_URL to product image path
          image: `${BASE_IMAGE_URL}${p.image}`,
          storeId: store.id,
          storeName: store.name,
          category: p.category,
          rating: p.rating ?? 4.5,
          trending: false,
          dailyDeal: false,
          festive: false,
        }))
      );

      // Merge mock data with the newly fetched data
      setStores([...mockStores, ...mappedStores]);
      setProducts([...mockProducts, ...mappedProducts]);
      
      toast.success("Successfully loaded stores from backend and merged with mock data.");


    } catch (err) {
      console.error("Error fetching stores:", err);
      toast.error("Failed to fetch stores from backend, using mock data.");
      
      // Fallback: Explicitly ensure the mock data is retained/re-set on failure
      setStores(mockStores); 
      setProducts(mockProducts);
    }
  };

  fetchStores();
}, []);

const ProductCard = ({ product, showOffer = false }: { product: any; showOffer?: boolean }) => {
  const isWishlisted = isInWishlist(product.id);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer"
      onClick={() => navigate(`/product/${product.id}`)}
    >
      <div className="relative">
        <ImageWithFallback
          src={product.image}
          alt={product.name}
          // ADDED: transform and will-change-transform for better GPU rendering/sharpness hint
          className="w-full h-32 object-cover transform will-change-transform" 
        />

        {/* % OFF Badge */}
        {product.originalPrice && (
          <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs">
            {Math.round(((product.origi89nalPrice - product.price) / product.originalPrice) * 100)}% OFF
          </div>
        )}

        {/* Daily Deal Badge */}
        {showOffer && product.dailyDeal && (
          <div className="absolute top-2 right-2 bg-orange-500 text-white px-2 py-1 rounded-full text-xs">
            Deal
          </div>
        )}

        {/* Heart Button */}
<button
  onClick={(e) => {
    e.stopPropagation();
    handleWishlistToggle(product);
  }}
  className={`absolute top-2 right-2 p-2 rounded-full backdrop-blur-sm transition-all duration-300 ${
    isWishlisted
      ? 'bg-red-500 text-white shadow-lg scale-110'
      : 'bg-white/80 text-gray-600 hover:bg-red-50 hover:text-red-500'
  }`}
>
  <Heart size={14} fill={isWishlisted ? 'white' : 'none'} />
</button>
 </div>
      {/* Product Info */}
      <div className="p-3">
        <h4 className="text-sm mb-1 text-gray-800">{product.name}</h4>
        <p className="text-xs text-gray-500 mb-2">{product.storeName}</p>

        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-1">
            <span className="text-green-600">₹{product.price}</span>
            {product.originalPrice && (
              <span className="text-gray-400 line-through text-xs">₹{product.originalPrice}</span>
            )}
          </div>
          <div className="flex items-center space-x-1">
            <Star className="text-yellow-400 fill-current" size={12} />
            <span className="text-xs text-gray-600">{product.rating}</span>
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            handleAddToCart(product);
          }}
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-2 px-3 rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-200 flex items-center justify-center space-x-1"
        >
          <Plus size={16} />
          <span className="text-sm">Add to Cart</span>
        </button>
      </div>
    </motion.div>
  );
};
if (showCheckout) {
// We assume a fixed sellerId for the checkout logic demonstration
 // NOTE: This variable must be defined before the return!
const nearestStoreId = filteredStores.length > 0 ? filteredStores[0].id.toString() : "seller-999";

// ✅ FIX 3: New/Modified Geolocation useEffect to capture and store buyer's coordinates
useEffect(() => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: userLat, longitude: userLng } = pos.coords;
        // Store buyer location in state
        setBuyerLat(userLat);
        setBuyerLng(userLng);
        // This radius (5km) is currently hardcoded, but should come from Buyer.java's 'radius' field via API
      },
      (error) => {
        console.error("Geolocation error:", error);
        toast.warning("Location access denied. Showing stores for a default area.");
        // Fallback to a mock location to allow testing near mockStores
        setBuyerLat(34.0522); 
        setBuyerLng(-118.2437); 
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  } else {
    toast.error("Geolocation is not supported by this browser.");
    // Fallback to mock coordinates
    setBuyerLat(34.0522); 
    setBuyerLng(-118.2437); 
  }
}, []);



    return (
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        className="fixed inset-0 bg-gray-900 z-50 overflow-y-auto"
      >
        <div className="flex justify-between items-center p-4 bg-gray-800 shadow-md">
            <h1 className="text-xl font-bold text-white">Checkout / Order Status</h1>
            <button 
                onClick={() => setShowCheckout(false)} 
                className="text-white text-lg px-2 py-1 rounded-full hover:bg-gray-700"
            >
                &times;
            </button>
        </div>
        <BuyerOrder 
            buyerId="buyer-123" 
            sellerId={nearestStoreId} 
            cartItems={mockCartItems} // Use mock or actual cart data
        />
      </motion.div>
    );
  }


  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header with navigation */}
      <div className="bg-white shadow-lg sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white">S</span>
            </div>
            <div>
              <h1 className="text-xl text-gray-800">Shop360</h1>
              <div className="flex items-center space-x-1 text-sm text-gray-600">
                <MapPin size={12} />
                <span>Nearby Stores</span>
                {isOnline ? <Wifi size={12} className="text-green-500" /> : <WifiOff size={12} className="text-red-500" />}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
              className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition"
            >
              {viewMode === "grid" ? <List size={20} /> : <Grid3X3 size={20} />}
            </button>
            <ShoppingBag size={24} className="text-gray-700" />
          </div>
        </div>

        {/* AI Suggestion Bar */}
        {aiSuggestion && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-blue-100 to-purple-100 p-2 text-center text-sm"
          >
            <div className="flex items-center justify-center space-x-2">
              <Bot size={16} className="text-blue-600" />
              <span className="text-blue-800">{aiSuggestion}</span>
            </div>
          </motion.div>
        )}

        {/* Search Bar */}
        <div className="p-4 pt-0">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search for stores, products... (Voice supported)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-16 py-3 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={startVoiceSearch}
              className={`absolute right-3 top-2 p-1 rounded-full transition ${
                isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {isListening ? <MicOff size={20} /> : <Mic size={20} />}
            </button>
          </div>
        </div>

        {/* Categories */}
        <div className="px-4 pb-4">
          <div className="flex space-x-2 overflow-x-auto scrollbar-hide">
            {categories.map((category) => (
              <button
                key={category.name}
                onClick={() => setSelectedCategory(category.name)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-full whitespace-nowrap transition ${
                  selectedCategory === category.name
                    ? `${category.color} text-white shadow-lg`
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span>{category.icon}</span>
                <span className="text-sm">{category.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Sections Navigation */}
      <div className="px-4 py-2 bg-white border-b">
        <div className="flex space-x-4 overflow-x-auto scrollbar-hide">
          {[
            { id: 'stores-near', label: 'Stores Near You', icon: MapPin, count: filteredStores.length },
            { id: 'trending', label: 'Trending', icon: TrendingUp, count: trendingProducts.length },
            { id: 'deals', label: 'Daily Deals', icon: Clock, count: dailyDeals.length },
            { id: 'festive', label: 'Festive Offers', icon: Sparkles, count: festiveOffers.length },
            { id: 'stores', label: 'All Products', icon: Store, count: filteredProducts.length }
          ].map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-full whitespace-nowrap transition ${
                  activeSection === section.id
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Icon size={16} />
                <span className="text-sm">{section.label}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  activeSection === section.id ? 'bg-white/20' : 'bg-gray-200'
                }`}>
                  {section.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content based on active section */}
      <div className="p-4 pb-20">
        {activeSection === 'stores-near' && (
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <MapPin className="text-blue-500" size={20} />
              <h2 className="text-gray-800">Stores Near You</h2>
              <div className="px-2 py-1 bg-blue-100 text-blue-600 rounded-full text-xs">
                Within 2km
              </div>
              <div className="flex-1 h-px bg-gradient-to-r from-blue-200 to-transparent"></div>
            </div>
            
            {/* Quick Stats */}
            <div className="grid grid-cols-4 gap-2 mb-6">
              <div className="bg-white p-3 rounded-lg shadow text-center">
                <div className="text-2xl mb-1">🥬</div>
                <div className="text-xs text-gray-600">Fresh</div>
                <div className="text-xs text-green-600 font-medium">3 stores</div>
              </div>
              <div className="bg-white p-3 rounded-lg shadow text-center">
                <div className="text-2xl mb-1">👗</div>
                <div className="text-xs text-gray-600">Fashion</div>
                <div className="text-xs text-purple-600 font-medium">2 stores</div>
              </div>
              <div className="bg-white p-3 rounded-lg shadow text-center">
                <div className="text-2xl mb-1">🍞</div>
                <div className="text-xs text-gray-600">Bakery</div>
                <div className="text-xs text-orange-600 font-medium">1 store</div>
              </div>
              <div className="bg-white p-3 rounded-lg shadow text-center">
                <div className="text-2xl mb-1">🎨</div>
                <div className="text-xs text-gray-600">Crafts</div>
                <div className="text-xs text-pink-600 font-medium">1 store</div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredStores.map((store, index) => (
                <motion.div
                  key={store.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  <div className="relative">
                    <ImageWithFallback
  src={store.image}
  alt={store.name}
  // ADDED: transform and will-change-transform for better GPU rendering/sharpness hint
  className="w-full h-48 md:h-64 object-cover rounded-t-xl transform will-change-transform" 
/>
                    <div className="absolute top-2 right-2 flex space-x-1">
  <button
    onClick={() => toggleLike(store.id)}
    className={`p-2 rounded-full backdrop-blur-sm transition ${
      likedStores.has(store.id) ? 'bg-red-500 text-white' : 'bg-white/80 text-gray-600'
    }`}
  >
    <Heart size={14} fill={likedStores.has(store.id) ? 'white' : 'none'} />
  </button>

  <div className={`px-2 py-1 rounded-full backdrop-blur-sm text-xs ${
    store.isOnline ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'
  }`}>
    {store.isOnline ? '🟢 Online' : '⚫ Offline'}
  </div>

  {/* Pending Orders Badge */}
{!store.isOnline && (store.pendingOrders ?? 0) > 0 && (
  <div className="px-2 py-1 rounded-full bg-red-500 text-white text-xs">
    {store.pendingOrders ?? 0} Pending
  </div>
)}

  <div className="grid grid-cols-2 gap-2 mt-2">
  {store.products?.map(product => (
    <ProductCard key={product.id} product={product} />
  ))}
</div>

</div>

                    {store.specialOffer && (
                      <div className="absolute bottom-2 left-2 bg-orange-500 text-white px-2 py-1 rounded-full text-xs">
                        {store.specialOffer}
                      </div>
                    )}
                  </div>
                  
                 <div className="p-4">
  <div className="flex justify-between items-start mb-2">
    <h3 className="text-gray-800 font-medium">{store.name}</h3>
    <div className="flex items-center space-x-1">
      <Star className="text-yellow-400 fill-current" size={14} />
      <span className="text-sm text-gray-600">{store.rating}</span>
    </div>
  </div>

  <div className="flex justify-between items-center mb-3">
  <span className="text-sm text-blue-600 bg-blue-100 px-2 py-1 rounded">{store.category}</span>
  <div className="flex items-center space-x-2 text-sm text-gray-500">
    <MapPin size={12} />
    <span>{store.distance}</span>
    <span>• {store.products?.length || 0} products</span>
  </div>
</div>


  {/* Products for this store */}
  <div className="grid grid-cols-2 gap-3 mb-3">
    {products
      .filter(p => p.storeId === store.id)
      .map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
  </div>

  <div className="flex space-x-2">
    <button
      onClick={() => navigate(`/store/${store.id}`)}
      className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-2 px-3 rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-200 text-sm"
    >
      Visit Store
    </button>
    <button
      onClick={() => toast.success("Calling " + store.name)}
      className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm"
    >
      📞
    </button>
  </div>
</div>

                </motion.div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'trending' && (
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <TrendingUp className="text-red-500" size={20} />
              <h2 className="text-gray-800">Trending Products</h2>
              <div className="flex-1 h-px bg-gradient-to-r from-red-200 to-transparent"></div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {trendingProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}

        {activeSection === 'deals' && (
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Clock className="text-orange-500" size={20} />
              <h2 className="text-gray-800">Daily Deals</h2>
              <div className="px-2 py-1 bg-orange-100 text-orange-600 rounded-full text-xs">
                Limited Time
              </div>
              <div className="flex-1 h-px bg-gradient-to-r from-orange-200 to-transparent"></div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {dailyDeals.map((product) => (
                <ProductCard key={product.id} product={product} showOffer />
              ))}
            </div>
          </div>
        )}

        {activeSection === 'festive' && (
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Sparkles className="text-purple-500" size={20} />
              <h2 className="text-gray-800">Festive Offers</h2>
              <div className="px-2 py-1 bg-purple-100 text-purple-600 rounded-full text-xs">
                Special
              </div>
              <div className="flex-1 h-px bg-gradient-to-r from-purple-200 to-transparent"></div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {festiveOffers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}

        {activeSection === 'stores' && (
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Store className="text-purple-500" size={20} />
              <h2 className="text-gray-800">All Products</h2>
              <div className="flex-1 h-px bg-gradient-to-r from-purple-200 to-transparent"></div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl text-gray-600 mb-2">No products found</h3>
                <p className="text-gray-500">Try adjusting your search terms or category</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* AI Chat Box */}
      {showChatBox && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-20 left-4 right-4 z-40"
        >
          <AIChatBox
  isOpen={showChatBox}
  onClose={() => setShowChatBox(false)}
  products={products}
  stores={stores}
/>


        </motion.div>
      )}

      {/* Floating Scanner Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => navigate("/scanner")}
        className="fixed bottom-24 right-6 w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full shadow-lg flex items-center justify-center z-40"
      >
        <Scan size={24} className="text-white" />
      </motion.button>

      {/* Bottom Navigation */}
      <BottomNavigation 
        cartCount={cartState.itemCount}
        onChatOpen={() => setShowChatBox(true)}
       
      />

      {/* Offline message */}
      {!isOnline && (
        <div className="fixed bottom-20 left-4 right-4 bg-orange-500 text-white p-3 rounded-lg shadow-lg z-50">
          <div className="flex items-center space-x-2">
            <WifiOff size={20} />
            <span>You're offline. Some features may be limited.</span>
          </div>
        </div>
      )}
    </div>
  );
}
