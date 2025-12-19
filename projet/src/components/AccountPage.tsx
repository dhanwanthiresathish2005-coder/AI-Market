import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Bell, MapPin, Heart, CreditCard, HelpCircle, LogOut,
  Edit, Shield, Globe, Moon, Sun, Volume2, VolumeX, Smartphone, Camera, Mail, Loader2
} from "lucide-react";
import BottomNavigation from "./BottomNavigation";
import { useCart } from "./CartContext";
import { toast } from "sonner";
import axios from "axios";
import { apiGet } from "../config/api";
import { useWishlist } from "./WishlistContext";

// Buyer type
interface BuyerEntity {
  id: number;
  name: string;
  phone: string;
  email?: string;
  address: string;
  avatar?: string;
  joinDate?: string;
  totalOrders?: number;
  favoriteStores?: number;
  totalSavings?: number;
}

// Colors
const BASE_BG = "#171923";
const CARD_BG = "#2D3748";

export default function AccountPage() {
  const navigate = useNavigate();
  
  

  const [buyer, setBuyer] = useState<BuyerEntity | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [language, setLanguage] = useState("English");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const { state: cartState , clearCart } = useCart();

  // At the top of AccountPage.tsx
const {
  clearWishlist,
  clearWishlistFrontend,
  reload: reloadWishlist,
  state: wishlistState,
  toggleWishlist,
  isInWishlist
} = useWishlist();



  // Fetch buyer
  // Fetch buyer info on page load
useEffect(() => {
  const token = localStorage.getItem("shop360_token");
  const storedBuyer = localStorage.getItem("buyerProfile");

  if (token && storedBuyer) {
    const buyerId = JSON.parse(storedBuyer).id;

    // ✅ Set currentUserId first in CartContext
    setCurrentUserId(buyerId);

    // Fetch buyer details from API
    apiGet<BuyerEntity>(
      `/api/buyers/${buyerId}`,
      {} as BuyerEntity,
      { headers: { Authorization: `Bearer ${token}` } }
    )
      .then(async (data) => {
        if (data && data.id) {
          setBuyer(data);

          // ✅ Reload wishlist
          await reloadWishlist();

          // ✅ Fetch cart for this buyer explicitly
          await fetchCart(buyerId);
        }
      })
      .catch((err) => {
        console.error("Buyer load failed:", err);
      })
      .finally(() => setLoading(false));
  } else {
    setLoading(false);
  }
}, []);


 const { fetchCart, setCurrentUserId } = useCart(); // ✅ get setter from context

const handleLogin = async (email: string, password: string) => {
  try {
    const res = await axios.post("http://localhost:8080/api/auth/login", { email, password });
    const { token, buyer } = res.data;

    localStorage.setItem("shop360_token", token);
    localStorage.setItem("buyerProfile", JSON.stringify(buyer));
    setBuyer(buyer);

    // ✅ Update CartContext with current user
    setCurrentUserId(buyer.id);

    // ✅ Fetch cart for this buyer
    await fetchCart(buyer.id);
    

    toast.success("Logged in successfully!");
    navigate("/account");
  } catch (err) {
    console.error(err);
    toast.error("Login failed");
  }
};

// ---- Logout ----
const handleLogout = () => {
  try {
    clearWishlistFrontend(); // only clears local wishlist

    // ✅ Clear cart temporarily for this session
    clearCart();
    setCurrentUserId(null); // ✅ reset CartContext


    localStorage.removeItem("shop360_token");
    localStorage.removeItem("buyerProfile");

    setBuyer(null);
    toast.success("Logged out successfully");
    navigate("/");
  } catch (err) {
    console.error("Failed during logout:", err);
    toast.error("Logout failed. Try again.");
  }
};

  // Profile photo upload
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !buyer) return;
    const file = e.target.files[0];

    const previewUrl = URL.createObjectURL(file);
    setBuyer((prev) => (prev ? { ...prev, avatar: previewUrl } : prev));

    const token = localStorage.getItem("shop360_token");
    if (!token) {
      toast.error("You must be logged in to upload a profile photo.");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(
        `http://localhost:8080/api/buyers/${buyer.id}/avatar`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status === 200) {
        const { avatarUrl } = response.data;
        const updatedBuyer = { ...buyer, avatar: `http://localhost:8080${avatarUrl}` };
        setBuyer(updatedBuyer);

        const storedBuyer = JSON.parse(localStorage.getItem("buyerProfile") || "{}");
        storedBuyer.avatar = updatedBuyer.avatar;
        localStorage.setItem("buyerProfile", JSON.stringify(storedBuyer));

        toast.success("✅ Profile photo updated successfully!");
      }
    } catch (err) {
      console.error("Upload error:", err);
      toast.error("❌ Failed to upload profile photo.");
    } finally {
      setUploading(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-[#171923]">
        Loading account info...
      </div>
    );

  if (!buyer)
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-[#171923]">
        No account data found. Please register or login.
      </div>
    );

  const stats = [
    { label: "Total Orders", value: buyer.totalOrders || 0, icon: "📦" },
    { label: "Favorite Stores", value: buyer.favoriteStores || 0, icon: "❤️" },
    { label: "Total Savings", value: `₹${buyer.totalSavings || 0}`, icon: "💰" },
  ];

  const menuItems = [
    { id: 'editProfile', title: 'Edit Profile', icon: Edit, action: () => toast.info("Edit Profile coming soon!") },
    { id: 'addresses', title: 'Delivery Addresses', icon: MapPin, action: () => toast.info("Manage addresses coming soon!") },
    { id: 'payment', title: 'Payment Methods', icon: CreditCard, action: () => toast.info("Payment management coming soon!") },
    { id: 'wishlist', title: 'My Wishlist', icon: Heart, action: () => navigate('/wishlist') },
    { id: 'notifications', title: 'Notifications', icon: Bell, toggle: { value: notifications, setter: setNotifications } },
    { id: 'voice', title: 'Voice Assistant', icon: voiceEnabled ? Volume2 : VolumeX, toggle: { value: voiceEnabled, setter: setVoiceEnabled } },
    { id: 'theme', title: 'Dark Mode', icon: darkMode ? Moon : Sun, toggle: { value: darkMode, setter: setDarkMode } },
    { id: 'language', title: 'Language', icon: Globe, value: language, action: () => {
      const newLang = language === "English" ? "Tamil" : "English";
      setLanguage(newLang);
      toast.success(`Language changed to ${newLang}`);
    }},
    { id: 'privacy', title: 'Privacy & Security', icon: Shield, action: () => toast.info("Privacy settings coming soon!") },
    { id: 'myCart', title: 'My Cart', icon: CreditCard, action: () => navigate('/cart') }, // <-- Added

    { id: 'help', title: 'Help & Support', icon: HelpCircle, action: () => toast.info("Help center coming soon!") },
  ];

  return (
    <div className="min-h-screen bg-[#171923] pb-20 text-gray-100">
      {/* Header */}
      <div className="bg-[#2D3748] shadow-xl border-b border-gray-700 sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate("/shopping")}
              className="p-2 rounded-full bg-gray-700 hover:bg-gray-600 transition text-white"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl text-white font-bold">My Account</h1>
              <p className="text-sm text-gray-400">Manage your profile & settings</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-red-600/20 text-red-400 hover:bg-red-600/30 transition"
          >
            <LogOut size={16} />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#2D3748] rounded-2xl shadow-xl p-6"
        >
          <div className="flex flex-col items-center mb-4 space-y-3">
            <div className="relative">
              <img
                src={
                  buyer.avatar
                    ? buyer.avatar.startsWith("http")
                      ? buyer.avatar
                      : `http://localhost:8080${buyer.avatar}`
                    : "https://i.pravatar.cc/300"
                }
                alt={buyer.name}
                className="w-32 h-32 rounded-full object-cover border-4 border-cyan-500 shadow-lg"
              />
              <button
                onClick={() => document.getElementById("avatarUpload")?.click()}
                className="absolute bottom-0 right-0 bg-cyan-500 text-white p-3 rounded-full hover:bg-cyan-600 transition shadow-lg"
              >
                {uploading ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />}
              </button>
              <input
                type="file"
                id="avatarUpload"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>
            <h2 className="text-2xl text-white font-bold">{buyer.name}</h2>
            <p className="text-gray-400 text-sm">
              Member since {buyer.joinDate || "N/A"}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center border-t border-gray-700 pt-4">
            {stats.map((stat) => (
              <div key={stat.label}>
                <div className="text-3xl mb-1">{stat.icon}</div>
                <div className="text-lg text-white">{stat.value}</div>
                <div className="text-xs text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Contact Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#2D3748] rounded-xl shadow-xl p-6 space-y-4"
        >
          <h3 className="text-lg font-semibold border-b border-gray-700 pb-2 text-white">
            Contact & Address
          </h3>
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-gray-700">
              <Smartphone size={20} className="text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Phone</p>
              <p className="text-white">{buyer.phone}</p>
            </div>
          </div>

          {buyer.email && (
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-gray-700">
                <Mail size={20} className="text-yellow-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Email</p>
                <p className="text-white">{buyer.email}</p>
              </div>
            </div>
          )}

          <div className="flex items-start space-x-3">
            <div className="p-2 rounded-lg bg-gray-700">
              <MapPin size={20} className="text-red-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-400">Primary Address</p>
              <p className="text-white break-words">{buyer.address}</p>
            </div>
          </div>
        </motion.div>

        {/* Menu / Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#2D3748] rounded-xl shadow-xl overflow-hidden"
        >
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={item.id} className={`flex items-center justify-between p-4 ${index !== menuItems.length - 1 ? 'border-b border-gray-700' : ''} hover:bg-gray-700/50 transition cursor-pointer`}>
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-gray-700"><Icon size={20} className="text-gray-300"/></div>
                  <span className="text-gray-100">{item.title}</span>
                </div>
                <div>
                  {item.toggle ? (
                    <button onClick={() => item.toggle!.setter(!item.toggle!.value)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${item.toggle.value ? 'bg-cyan-500' : 'bg-gray-500'}`}>
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${item.toggle.value ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  ) : (
                    <button onClick={item.action} className="p-1 rounded-full hover:bg-gray-700">
                      <ArrowLeft size={16} className="text-gray-400 transform rotate-180" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>

      <BottomNavigation cartCount={cartState.itemCount} />
    </div>
  );
}
