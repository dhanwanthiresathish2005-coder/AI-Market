import React, { useState } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  Store, 
  MapPin, 
  Star, 
  Search, 
  Filter,
  Grid3X3,
  List,
  Heart,
  Clock,
  Wifi,
  WifiOff,
  Phone,
  Navigation
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import BottomNavigation from "./BottomNavigation";
import { useCart } from "./CartContext";

const allStores = [
  {
    id: 1,
    name: "Ravi's Fresh Vegetables",
    rating: 4.8,
    distance: "0.2 km",
    category: "Vegetables",
    image: "https://images.unsplash.com/photo-1748342319942-223b99937d4e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMHZlZ2V0YWJsZXMlMjBtYXJrZXR8ZW58MXx8fHwxNzU3OTQ0ODQwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    isOnline: true,
    specialOffer: "20% off on bulk orders",
    openHours: "6:00 AM - 8:00 PM",
    phone: "+91 9876543210",
    address: "Village Market Street, Sector 1",
    description: "Fresh farm-to-table vegetables sourced locally",
    totalProducts: 45,
    joinedDate: "2 years ago"
  },
  {
    id: 2,
    name: "Meera's Boutique",
    rating: 4.6,
    distance: "0.5 km",
    category: "Clothing",
    image: "https://images.unsplash.com/photo-1699802887045-046fd93a4547?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsb2NhbCUyMGNsb3RoaW5nJTIwc3RvcmV8ZW58MXx8fHwxNzU4MDQwMTQ0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    isOnline: false,
    specialOffer: "New arrivals",
    openHours: "10:00 AM - 7:00 PM",
    phone: "+91 9876543211",
    address: "Main Bazaar, Shop No. 15",
    description: "Traditional and modern clothing for all occasions",
    totalProducts: 120,
    joinedDate: "3 years ago"
  },
  {
    id: 3,
    name: "Krishnan's Bakery",
    rating: 4.9,
    distance: "0.8 km",
    category: "Bakery",
    image: "https://images.unsplash.com/photo-1676458861122-ad0a8794e76d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxydXJhbCUyMGJha2VyeSUyMGJyZWFkfGVufDF8fHx8MTc1ODA0MDE0N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    isOnline: true,
    specialOffer: "Fresh bread daily",
    openHours: "5:00 AM - 9:00 PM",
    phone: "+91 9876543212",
    address: "Church Street, Near Temple",
    description: "Freshly baked bread, cakes and local sweets",
    totalProducts: 25,
    joinedDate: "5 years ago"
  },
  {
    id: 4,
    name: "Artisan Crafts",
    rating: 4.7,
    distance: "1.2 km",
    category: "Handicrafts",
    image: "https://images.unsplash.com/photo-1613544591623-38e1d59c20fe?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYW5kaWNyYWZ0cyUyMHRyYWRpdGlvbmFsfGVufDF8fHx8MTc1ODA0MDE1MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    isOnline: true,
    specialOffer: "Handmade with love",
    openHours: "9:00 AM - 6:00 PM",
    phone: "+91 9876543213",
    address: "Crafts Colony, House No. 25",
    description: "Traditional handicrafts and pottery",
    totalProducts: 80,
    joinedDate: "1 year ago"
  },
  {
    id: 5,
    name: "Sharma Electronics",
    rating: 4.4,
    distance: "1.5 km",
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1596753426444-4280c4ea7ccf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
    isOnline: true,
    specialOffer: "Mobile repair services",
    openHours: "10:00 AM - 8:00 PM",
    phone: "+91 9876543214",
    address: "Market Square, Shop No. 8",
    description: "Mobile phones, accessories and repair services",
    totalProducts: 150,
    joinedDate: "4 years ago"
  },
  {
    id: 6,
    name: "Lakshmi Spices",
    rating: 4.5,
    distance: "0.7 km",
    category: "Spices",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
    isOnline: false,
    specialOffer: "Organic spices available",
    openHours: "8:00 AM - 7:00 PM",
    phone: "+91 9876543215",
    address: "Spice Market, Lane 3",
    description: "Fresh ground spices and masalas",
    totalProducts: 60,
    joinedDate: "6 years ago"
  }
];

const categories = [
  { name: "All", icon: "🏪", count: allStores.length },
  { name: "Vegetables", icon: "🥬", count: allStores.filter(s => s.category === "Vegetables").length },
  { name: "Clothing", icon: "👕", count: allStores.filter(s => s.category === "Clothing").length },
  { name: "Bakery", icon: "🍞", count: allStores.filter(s => s.category === "Bakery").length },
  { name: "Handicrafts", icon: "🎨", count: allStores.filter(s => s.category === "Handicrafts").length },
  { name: "Electronics", icon: "📱", count: allStores.filter(s => s.category === "Electronics").length },
  { name: "Spices", icon: "🌶️", count: allStores.filter(s => s.category === "Spices").length },
];

export default function ShopsPage() {
  const navigate = useNavigate();
  const { state: cartState } = useCart();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("distance");
  const [likedStores, setLikedStores] = useState(new Set());

  const filteredStores = allStores
    .filter(store => {
      const matchesSearch = store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           store.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           store.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === "All" || store.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.rating - a.rating;
        case "distance":
          return parseFloat(a.distance) - parseFloat(b.distance);
        case "name":
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

  const toggleLike = (storeId: number) => {
    const newLiked = new Set(likedStores);
    if (newLiked.has(storeId)) {
      newLiked.delete(storeId);
    } else {
      newLiked.add(storeId);
    }
    setLikedStores(newLiked);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-lg sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => navigate('/shopping')}
              className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-xl text-gray-800">Local Shops</h1>
              <p className="text-sm text-gray-600">{filteredStores.length} shops nearby</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
              className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition"
            >
              {viewMode === "grid" ? <List size={20} /> : <Grid3X3 size={20} />}
            </button>
          </div>
        </div>

        {/* Search and Sort */}
        <div className="px-4 pb-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search shops..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex justify-between items-center">
            <div className="flex space-x-2 overflow-x-auto">
              {categories.map((category) => (
                <button
                  key={category.name}
                  onClick={() => setSelectedCategory(category.name)}
                  className={`flex items-center space-x-1 px-3 py-1 rounded-full whitespace-nowrap text-sm transition ${
                    selectedCategory === category.name
                      ? 'bg-purple-500 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>{category.icon}</span>
                  <span>{category.name}</span>
                  <span className={`text-xs px-1 py-0.5 rounded-full ${
                    selectedCategory === category.name ? 'bg-white/20' : 'bg-gray-200'
                  }`}>
                    {category.count}
                  </span>
                </button>
              ))}
            </div>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="distance">Distance</option>
              <option value="rating">Rating</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>
      </div>

      {/* Stores Grid/List */}
      <div className="p-4">
        <div className={`${viewMode === "grid" 
          ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" 
          : "space-y-4"} gap-6`}>
          {filteredStores.map((store, index) => (
            <motion.div
              key={store.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 ${
                viewMode === "list" ? "flex" : ""
              }`}
            >
              <div className={`relative ${viewMode === "list" ? "w-24 h-24" : "h-48"}`}>
                <ImageWithFallback
                  src={store.image}
                  alt={store.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2 flex space-x-1">
                  <button
                    onClick={() => toggleLike(store.id)}
                    className={`p-1.5 rounded-full backdrop-blur-sm transition ${
                      likedStores.has(store.id) ? 'bg-red-500 text-white' : 'bg-white/80 text-gray-600'
                    }`}
                  >
                    <Heart size={12} fill={likedStores.has(store.id) ? 'white' : 'none'} />
                  </button>
                  <div className={`px-2 py-1 rounded-full backdrop-blur-sm text-xs ${
                    store.isOnline ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'
                  }`}>
                    {store.isOnline ? <Wifi size={10} /> : <WifiOff size={10} />}
                  </div>
                </div>
                {store.specialOffer && viewMode === "grid" && (
                  <div className="absolute bottom-2 left-2 bg-orange-500 text-white px-2 py-1 rounded-full text-xs">
                    {store.specialOffer}
                  </div>
                )}
              </div>
              
              <div className="p-4 flex-1">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className={`text-gray-800 ${viewMode === "list" ? "text-base" : "text-lg"}`}>
                      {store.name}
                    </h3>
                    <p className="text-gray-500 text-sm">{store.description}</p>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="text-yellow-400 fill-current" size={14} />
                    <span className="text-sm text-gray-600">{store.rating}</span>
                  </div>
                </div>
                
                <div className="space-y-2 mb-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-blue-600 bg-blue-100 px-2 py-1 rounded text-xs">
                      {store.category}
                    </span>
                    <div className="flex items-center space-x-1 text-gray-500">
                      <MapPin size={12} />
                      <span>{store.distance}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Clock size={10} />
                      <span>{store.openHours}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Store size={10} />
                      <span>{store.totalProducts} items</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={() => navigate(`/store/${store.id}`)}
                    className="flex-1 bg-gradient-to-r from-purple-500 to-blue-600 text-white py-2 px-3 rounded-lg hover:from-purple-600 hover:to-blue-700 transition-all duration-200 text-sm"
                  >
                    Visit Store
                  </button>
                  {viewMode === "list" && (
                    <div className="flex space-x-1">
                      <button className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition">
                        <Phone size={14} className="text-gray-600" />
                      </button>
                      <button className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition">
                        <Navigation size={14} className="text-gray-600" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredStores.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl text-gray-600 mb-2">No shops found</h3>
            <p className="text-gray-500">Try adjusting your search terms or filters</p>
          </div>
        )}
      </div>

      <BottomNavigation cartCount={cartState.itemCount} />
    </div>
  );
}