import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  User,
  Phone,
  Mail,
  MapPin,
  Lock,
  Compass,
  Store,
  CheckCircle,
  AlertCircle,
  Info,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BASE_URL, api } from "../config/api";

// Interfaces
interface BuyerFormData {
  name: string;
  phone: string;
  email?: string;
  address: string;
  radius: number;
  latitude: number;
  longitude: number;
  password: string;
  confirmPassword: string;
}

type NotificationType = "success" | "error" | "info";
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
}

interface BuyerResponse {
  buyer: BuyerEntity;
  token: string;
}

// Fetch nearby sellers
const fetchNearbySellers = async (buyerId: number) => {
  try {
    const response = await axios.get(`${BASE_URL}/api/buyers/${buyerId}/nearby-stores`);
    return response.data; // Array of sellers
  } catch (err) {
    console.error("Failed to fetch nearby sellers:", err);
    return [];
  }
};

export default function BuyerRegistration() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<BuyerFormData>({
    name: "",
    phone: "",
    email: "",
    address: "",
    radius: 2,
    latitude: 0,
    longitude: 0,
    password: "",
    confirmPassword: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [buyerExists, setBuyerExists] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Automatic geolocation capture
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData((prev) => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }));
        },
        (err) => console.warn("Geolocation denied or failed:", err)
      );
    }
  }, []);

  // Geocoding address if typed
  useEffect(() => {
    if (!formData.address) return;

    const geocodeAddress = async () => {
      try {
        const response = await axios.get(`https://nominatim.openstreetmap.org/search`, {
          params: { q: formData.address, format: "json", limit: 1 },
        });
        if (response.data.length > 0) {
          const loc = response.data[0];
          setFormData((prev) => ({
            ...prev,
            latitude: parseFloat(loc.lat),
            longitude: parseFloat(loc.lon),
          }));
        }
      } catch (err) {
        console.warn("Geocoding failed:", err);
      }
    };

    const timeout = setTimeout(() => geocodeAddress(), 500);
    return () => clearTimeout(timeout);
  }, [formData.address]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: ["radius", "latitude", "longitude"].includes(name) ? Number(value) : value,
    }));
  };

  const handleFocus = (field: string) => setFocusedField(field);
  const handleBlur = () => setFocusedField(null);

  const showNotification = (message: string, type: NotificationType) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case "success": return <CheckCircle className="h-4 w-4" />;
      case "error": return <AlertCircle className="h-4 w-4" />;
      case "info": return <Info className="h-4 w-4" />;
    }
  };

  const getNotificationStyle = (type: NotificationType) => {
    switch (type) {
      case "success": return "border-green-200 bg-green-50 text-green-800";
      case "error": return "border-red-200 bg-red-50 text-red-800";
      case "info": return "border-blue-200 bg-blue-50 text-blue-800";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      showNotification("❌ Passwords do not match.", "error");
      return;
    }

    if (formData.password.length < 6) {
      showNotification("❌ Password must be at least 6 characters.", "error");
      return;
    }

    setIsSubmitting(true);
    setNotification(null);
    setBuyerExists(false);

    try {
      // Attempt registration
      const response = await api.post<BuyerResponse>("/api/buyers/register", formData);

      // Save buyer & token
      localStorage.setItem("buyerProfile", JSON.stringify(response.data.buyer));
      localStorage.setItem("shop360_token", response.data.token);

      // Fetch nearby sellers
      const nearbySellers = await fetchNearbySellers(response.data.buyer.id);
      localStorage.setItem("nearbySellers", JSON.stringify(nearbySellers));

      showNotification("✅ Registration successful! Redirecting...", "success");
      setTimeout(() => navigate("/shopping"), 1500);

    } catch (error: any) {
      if (error.response?.status === 409) {
        // Account exists, try login
        try {
          const loginResponse = await axios.post<BuyerResponse>(
            `${BASE_URL}/api/buyers/login`,
            {
              emailOrPhone: formData.phone || formData.email,
              password: formData.password,
            }
          );

          localStorage.setItem("buyerProfile", JSON.stringify(loginResponse.data.buyer));
          localStorage.setItem("shop360_token", loginResponse.data.token);

          // Fetch nearby sellers
          const nearbySellers = await fetchNearbySellers(loginResponse.data.buyer.id);
          localStorage.setItem("nearbySellers", JSON.stringify(nearbySellers));

          setBuyerExists(true);
          showNotification("⚠️ Account exists. Logging you in...", "info");
          setTimeout(() => navigate("/shopping"), 1500);

        } catch (loginErr: any) {
          if (loginErr.response?.status === 401) {
            showNotification("❌ Account exists, password incorrect.", "error");
          } else {
            showNotification("❌ Login fallback failed.", "error");
          }
        }
      } else {
        showNotification("❌ Registration failed. Check server.", "error");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExploreShops = () => {
    localStorage.setItem("guestAccess", "true");
    showNotification("Continuing as Guest...", "info");
    setTimeout(() => navigate("/shopping"), 800);
  };

  return (
    <div className="min-h-screen bg-background p-4 max-w-2xl mx-auto">
      {/* Header */}
      <div className="bg-card/80 backdrop-blur-sm border-b border-border sticky top-0 z-50 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="rounded-full h-10 w-10 flex items-center justify-center hover:bg-accent transition"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="font-semibold text-foreground">Buyer Registration</h1>
            <p className="text-sm text-muted-foreground">Join our marketplace</p>
          </div>
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="mb-4"
        >
          <div className={`flex items-center gap-2 p-3 border-l-4 rounded-md ${getNotificationStyle(notification.type)}`}>
            {getNotificationIcon(notification.type)}
            <span className="font-medium">{notification.message}</span>
          </div>
        </motion.div>
      )}

      {/* Form */}
      <div className="shadow-xl border-border bg-card/70 backdrop-blur-sm rounded-lg p-6 space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-foreground font-semibold flex items-center justify-center gap-2">
            <User className="h-5 w-5 text-primary" />
            Create Your Profile
          </h2>
          <p className="text-muted-foreground">Tell us about yourself to get started</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name */}
          <div className="space-y-2">
            <label htmlFor="name" className="flex items-center gap-2 text-foreground font-medium">
              <User className="h-4 w-4" /> Full Name *
            </label>
            <input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              onFocus={() => handleFocus("name")}
              onBlur={handleBlur}
              required
              className="w-full rounded-md px-4 py-3 border bg-input-background"
            />
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <label htmlFor="phone" className="flex items-center gap-2 text-foreground font-medium">
              <Phone className="h-4 w-4" /> Phone Number *
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              required
              className="w-full rounded-md px-4 py-3 border bg-input-background"
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label htmlFor="email" className="flex items-center gap-2 text-foreground font-medium">
              <Mail className="h-4 w-4" /> Email <span className="text-xs px-1 border rounded">Optional</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full rounded-md px-4 py-3 border bg-input-background"
            />
          </div>

          {/* Address */}
          <div className="space-y-2">
            <label htmlFor="address" className="flex items-center gap-2 text-foreground font-medium">
              <MapPin className="h-4 w-4" /> Address *
            </label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows={3}
              required
              className="w-full rounded-md px-4 py-3 resize-none border bg-input-background"
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label htmlFor="password" className="flex items-center gap-2 text-foreground font-medium">
              <Lock className="h-4 w-4" /> Password *
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full rounded-md px-4 py-3 border bg-input-background"
            />
          </div>

          {/* Confirm Password */}
          <div className="space-y-2">
            <label htmlFor="confirmPassword" className="flex items-center gap-2 text-foreground font-medium">
              <Lock className="h-4 w-4" /> Confirm Password *
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className="w-full rounded-md px-4 py-3 border bg-input-background"
            />
          </div>

          {/* Radius */}
          <div className="space-y-2">
            <label htmlFor="radius" className="flex items-center gap-2 text-foreground font-medium">
              <Compass className="h-4 w-4" /> Search Radius: {formData.radius} KM
            </label>
            <input
              id="radius"
              name="radius"
              type="range"
              min={1}
              max={20}
              value={formData.radius}
              onChange={handleChange}
              className="w-full h-2 bg-muted rounded-lg"
            />
          </div>

          {/* Buttons */}
          <div className="space-y-3 pt-4">
            <motion.button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-primary text-primary-foreground rounded"
            >
              {isSubmitting ? "Processing..." : "Register & Start Shopping"}
            </motion.button>

            <motion.button
              type="button"
              onClick={() => navigate("/login")}
              className="w-full py-3 border-2 border-primary bg-primary/10 text-primary rounded"
            >
              Already have an account? Log In
            </motion.button>

            <motion.button
              type="button"
              onClick={handleExploreShops}
              className="w-full py-3 border-2 border-green-400 bg-green-100 text-green-800 rounded"
            >
              {buyerExists ? "Continue to Shops" : "Explore Shops as Guest"}
            </motion.button>
          </div>
        </form>
      </div>
    </div>
  );
}
