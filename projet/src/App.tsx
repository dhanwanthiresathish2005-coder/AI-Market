import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { Toaster } from "sonner";

import { CartProvider } from "./components/CartContext";
import { WishlistProvider } from "./components/WishlistContext";
import SplashScreen from "./components/SplashScreen";
import WelcomeScreen from "./components/WelcomeScreen";
import HomeScreen from "./components/HomeScreen";
import SellerRegistration from "./components/SellerRegistration";
import StoreDetails from "./components/StoreDetails";
import ProductDetails from "./components/ProductDetails";
import SellerDashboard from "./components/SellerDashboard";
import OffersPage from "./components/OffersPage";
import ShopsPage from "./components/ShopsPage";
import WishlistPage from "./components/WishlistPage";
import OrdersPage from "./components/OrdersPage";
import AccountPage from "./components/AccountPage";
import ProductScanner from "./components/ProductScanner";
import AIChatPage from "./components/AIChatPage";
import BuyerRegistration from "./components/BuyerRegistration";
import ProtectedRoute from "./components/ProtectedRoute"; // ✅ import added
import SellerHome from "./components/SellerHome";
import SellerEntry from "./components/SellerEntry"; // Add this
import BuyerLogin from "./components/BuyerLogin";         // Assuming this file is in the same directory
import CartPage from "./components/CartPage";


function AppContent() {
  const [showSplash, setShowSplash] = useState(true);
  const location = useLocation();

  useEffect(() => {
    if (location.pathname !== "/" && location.pathname !== "/preview_page.html") {
      setShowSplash(false);
      return;
    }

    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 6000);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  if (location.pathname === "/preview_page.html") {
    return <Navigate to="/" replace />;
  }

  if (showSplash) {
    return <SplashScreen />;
  }

  return (
    <Routes>
      <Route path="/" element={<WelcomeScreen />} />
      <Route
        path="/shopping"
        element={
          <ProtectedRoute>
            <HomeScreen />
          </ProtectedRoute>
        }
      />
      <Route path="/offers" element={<OffersPage />} />
      <Route path="/shops" element={<ShopsPage />} />
      <Route path="/wishlist" element={<WishlistPage />} />
      <Route path="/orders" element={<OrdersPage />} />
      <Route path="/account" element={<AccountPage />} />
      <Route path="/scanner" element={<ProductScanner />} />
      <Route path="/ai-chat" element={<AIChatPage />} />
      <Route path="/seller-registration" element={<SellerRegistration />} />
      <Route path="/store/:storeId" element={<StoreDetails />} />
      <Route path="/product/:productId" element={<ProductDetails />} />
      <Route path="/seller-dashboard/*" element={<SellerDashboard />} />
      <Route path="/cart" element={<CartPage />} />


      <Route path="/buyer-registration" element={<BuyerRegistration />} />
      <Route path="/seller-home" element={<SellerHome />} />
      <Route path="/seller-entry" element={<SellerEntry />} />
      <Route path="/login" element={<BuyerLogin />} />
      



      {/* Catch-all route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <WishlistProvider>
        <CartProvider>
          <AppContent />
          <Toaster
            position="top-center"
            richColors
            closeButton
            className="z-50"
          />
        </CartProvider>
      </WishlistProvider>
    </Router>
    
  );
}
