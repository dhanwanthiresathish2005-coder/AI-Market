import React, { useState } from "react";
import { motion } from "framer-motion"; 
import { Phone, Mail, ArrowLeft, Lock, CheckCircle, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../config/api"; 


// Interfaces
interface LoginFormData {
  emailOrPhone: string;
  password: string;
}
type NotificationType = "success" | "error";
interface Notification {
  message: string;
  type: NotificationType;
}

interface BuyerEntity {
  id: number;
  name: string;
  phone: string;
  email?: string;
  address: string;
  radius: number;
  latitude: number;
  longitude: number;
  joinDate?: string; 
  avatar?: string;
  totalOrders?: number;
  favoriteStores?: number;
  totalSavings?: number;
}
interface BuyerResponse {
  buyer: BuyerEntity; 
  token: string; 
}


export default function BuyerLogin() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<LoginFormData>({
    emailOrPhone: "",
    password: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState<Notification | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const showNotification = (message: string, type: NotificationType) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.emailOrPhone || !formData.password) {
        showNotification("❌ Please enter both phone/email and password.", "error");
        return;
    }

    setIsSubmitting(true);
    setNotification(null);

    try {
      const response = await axios.post<BuyerResponse>(
        `${BASE_URL}/api/buyers/login`,
        formData
      );

      // Successful Login (Status 200 OK)
      localStorage.setItem("buyerProfile", JSON.stringify(response.data.buyer));
      localStorage.setItem("shop360_token", response.data.token);

      showNotification("✅ Login successful! Redirecting to shops...", "success");
      setTimeout(() => navigate("/shopping"), 1500);

    } catch (error: any) {
      // Handle 401 Unauthorized (Invalid credentials)
      if (error.response && error.response.status === 401) {
        showNotification("❌ Login failed. Invalid phone/email or password.", "error");
      } 
      // Handle network/connectivity error
      else {
        showNotification("❌ Connection failed. Please ensure the backend is running and reachable.", "error");
        console.error("Login Error:", error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case "success": return <CheckCircle className="h-4 w-4" />;
      case "error": return <AlertCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 max-w-sm mx-auto">
        <div className="flex items-center gap-3 py-4">
            <button
              onClick={() => navigate(-1)}
              className="rounded-full h-10 w-10 p-0 flex items-center justify-center hover:bg-accent transition"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h1 className="font-semibold text-foreground text-xl">Buyer Login</h1>
        </div>

        {notification && (
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex items-center gap-2 p-3 border-l-4 rounded-md mb-4 ${notification.type === 'success' ? 'border-green-200 bg-green-50 text-green-800' : 'border-red-200 bg-red-50 text-red-800'}`}
            >
                {getNotificationIcon(notification.type)}
                <span className="font-medium">{notification.message}</span>
            </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 mt-8 p-6 bg-card/70 rounded-lg shadow-xl">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-primary">Welcome Back!</h2>
                <p className="text-muted-foreground text-sm">Sign in to resume shopping.</p>
            </div>
            
            {/* Email or Phone */}
            <div className="space-y-2">
                <label htmlFor="emailOrPhone" className="flex items-center gap-2 text-foreground font-medium">
                    <Phone className="h-4 w-4" /> Phone or Email
                </label>
                <input
                    id="emailOrPhone"
                    name="emailOrPhone"
                    type="text"
                    value={formData.emailOrPhone}
                    onChange={handleChange}
                    placeholder="Phone number or Email address"
                    required
                    className="w-full rounded-md px-4 py-3 bg-input-background border border-border focus:ring-2 focus:ring-primary/30 transition-all"
                />
            </div>

            {/* Password */}
            <div className="space-y-2">
                <label htmlFor="password" className="flex items-center gap-2 text-foreground font-medium">
                    <Lock className="h-4 w-4" /> Password
                </label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    className="w-full rounded-md px-4 py-3 bg-input-background border border-border focus:ring-2 focus:ring-primary/30 transition-all"
                />
            </div>

            {/* Submit Button */}
            <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-primary text-primary-foreground rounded shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
            >
                {isSubmitting ? (
                    <div className="flex items-center gap-2">
                        <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                        Signing In...
                    </div>
                ) : (
                    <>
                        <Lock className="h-4 w-4" /> Log In
                    </>
                )}
            </motion.button>
            
            <p className="text-center text-sm text-muted-foreground pt-2">
                New user? <button type="button" onClick={() => navigate("/buyer-registration")} className="text-primary hover:underline font-medium">Register here</button>
            </p>
        </form>
    </div>
  );
}