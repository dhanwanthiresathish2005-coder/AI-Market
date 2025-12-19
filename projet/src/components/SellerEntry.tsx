// src/components/SellerEntry.tsx (PERFECTION MATCH with Custom Background)

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion"; 
import { LogIn, UserPlus } from "lucide-react"; 
import { apiGet } from "../config/api";


// Interface for the nested Store object
interface StoreData {
    id: number;
    name: string;
}

// Interface for the Seller object (as returned by the backend)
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

interface SellerResponse {
  exists: boolean;
  seller?: SellerData;
}

export default function SellerEntry() {
  const navigate = useNavigate();
  const [email, setEmail] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleCheckSeller = async () => {
    try {
      const res = await axios.get<SellerResponse>(`http://10.134.191.89:8080/api/sellers/check?email=${email}`);
      
      if (res.data.exists && res.data.seller) {
        localStorage.setItem("currentSeller", JSON.stringify(res.data.seller));
        localStorage.setItem("currentSellerId", res.data.seller.id.toString());

        navigate("/seller-dashboard", { state: { sellerId: res.data.seller.id } });
      } else {
        setError("No seller found. Please register.");
      }
    } catch (err) {
      console.error(err);
      setError("Error checking seller. Try again.");
    }
  };


  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white px-4 py-12 overflow-hidden">
      
      {/* 🛑 DESIGNER BACKGROUND: Custom Features 🛑 */}
      <div className="absolute inset-0 -z-10">
        
        {/* 1. Pulsating Radial Glow (Custom Feature) */}
        <motion.div
            className="absolute top-1/2 left-1/2 w-96 h-96 rounded-full opacity-30 blur-3xl"
            style={{ 
                background: 'radial-gradient(circle, #a855f7 0%, transparent 70%)', // Purple/Indigo glow
                transform: 'translate(-50%, -50%)', // Center it perfectly
            }}
            animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
        />

        {/* 2. Subtle Animated Particles (from WelcomeScreen) */}
        {[...Array(40)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 bg-cyan-400 rounded-full opacity-70"
            initial={{ x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight }}
            animate={{ y: [null, -10, 10, -10], opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 5 + Math.random() * 5 }}
          />
        ))}
      </div>

      {/* 🛑 HEADING & SPACING FIX 🛑 */}
      <motion.h1
        className="text-4xl md:text-5xl font-extrabold text-center bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent drop-shadow-xl mb-16" // mb-16 for increased space
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        Seller Portal
      </motion.h1>

      <div className="w-full max-w-md space-y-8">
        
        {/* New Seller Button */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <button
            onClick={() => navigate("/seller-registration")}
            className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-4 rounded-xl shadow-2xl hover:shadow-emerald-500/50 transition transform hover:scale-[1.02] font-bold text-lg"
          >
            <UserPlus size={24} />
            <span>I’m a New Seller</span>
          </button>
        </motion.div>

        {/* Existing Seller Form Box */}
        <motion.div
          // Added shadow-cyan-500/30 for a soft, tech-like glow effect
          className="bg-white/5 backdrop-blur-md p-8 rounded-xl shadow-2xl shadow-cyan-500/30 border border-gray-700/50" 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <h2 className="text-xl font-extrabold mb-6 bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">
            Existing Seller Login
          </h2>
          
          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border-b-2 border-gray-600 bg-transparent text-white px-3 py-3 mb-4 placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition text-lg"
          />
          
          <button
            onClick={handleCheckSeller}
            className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-3 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-800 transition shadow-lg mt-4 font-semibold"
          >
            <LogIn size={20} />
            <span>Login to Dashboard</span>
          </button>
          
          {error && <p className="text-red-400 mt-4 text-center text-sm">{error}</p>}
        </motion.div>

      </div>
    </div>
  );
}