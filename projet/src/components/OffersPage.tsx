import React, { useState } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  Tag, 
  Clock, 
  Sparkles, 
  Percent, 
  Gift,
  TrendingUp,
  MapPin,
  Star,
  Plus
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import BottomNavigation from "./BottomNavigation";
import { useCart } from "./CartContext";

const offers = [
  {
    id: 1,
    type: "daily_deal",
    title: "Daily Fresh Deals",
    description: "Get up to 40% off on fresh vegetables",
    discount: "40%",
    validUntil: "Today Only",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200",
    products: [
      { id: "offer1", name: "Fresh Tomatoes", price: 30, originalPrice: 50, storeName: "Ravi's Fresh Vegetables" },
      { id: "offer2", name: "Green Spinach", price: 25, originalPrice: 35, storeName: "Ravi's Fresh Vegetables" }
    ]
  },
  {
    id: 2,
    type: "festive",
    title: "Festival Special",
    description: "Traditional wear at special prices",
    discount: "Up to 50%",
    validUntil: "This Week",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200",
    products: [
      { id: "offer3", name: "Silk Saree", price: 2000, originalPrice: 4000, storeName: "Meera's Boutique" },
      { id: "offer4", name: "Kurta Set", price: 800, originalPrice: 1200, storeName: "Meera's Boutique" }
    ]
  },
  {
    id: 3,
    type: "local_special",
    title: "Local Artisan Special",
    description: "Support local craftsmanship",
    discount: "30%",
    validUntil: "Limited Stock",
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200",
    products: [
      { id: "offer5", name: "Clay Pottery", price: 500, originalPrice: 750, storeName: "Artisan Crafts" },
      { id: "offer6", name: "Bamboo Basket", price: 200, originalPrice: 300, storeName: "Artisan Crafts" }
    ]
  },
  {
    id: 4,
    type: "bulk_deal",
    title: "Bulk Orders Discount",
    description: "Save more when you buy more",
    discount: "25%",
    validUntil: "Ongoing",
    image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200",
    products: [
      { id: "offer7", name: "Fresh Bread (Pack of 5)", price: 100, originalPrice: 125, storeName: "Krishnan's Bakery" }
    ]
  }
];

const categories = [
  { id: "all", name: "All Offers", icon: Tag, color: "from-blue-500 to-cyan-500" },
  { id: "daily_deal", name: "Daily Deals", icon: Clock, color: "from-orange-500 to-red-500" },
  { id: "festive", name: "Festive", icon: Sparkles, color: "from-purple-500 to-pink-500" },
  { id: "local_special", name: "Local Special", icon: TrendingUp, color: "from-green-500 to-emerald-500" },
  { id: "bulk_deal", name: "Bulk Deals", icon: Percent, color: "from-indigo-500 to-blue-500" }
];

export default function OffersPage() {
  const navigate = useNavigate();
  const { state: cartState, addToCart } = useCart();
  const [selectedCategory, setSelectedCategory] = useState("all");

  const filteredOffers = selectedCategory === "all" 
    ? offers 
    : offers.filter(offer => offer.type === selectedCategory);

  const handleAddToCart = (product: any) => {
    addToCart({
  id: product.id,
  name: product.name,
  price: product.price,
  image: "",
  storeId: 1,
  quantity: 1,
  rating: product.rating ?? 0,
  storeName: product.storeName,
  category: "Offers",
  originalPrice: product.originalPrice
});

  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 pb-20">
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
              <h1 className="text-xl text-gray-800">Special Offers</h1>
              <p className="text-sm text-gray-600">Local deals & discounts</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Gift className="text-orange-500" size={24} />
          </div>
        </div>

        {/* Category tabs */}
        <div className="px-4 pb-4">
          <div className="flex space-x-2 overflow-x-auto scrollbar-hide">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-full whitespace-nowrap transition ${
                    selectedCategory === category.id
                      ? `bg-gradient-to-r ${category.color} text-white shadow-lg`
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Icon size={16} />
                  <span className="text-sm">{category.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Offers Content */}
      <div className="p-4 space-y-6">
        {filteredOffers.map((offer, index) => (
          <motion.div
            key={offer.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-lg overflow-hidden"
          >
            {/* Offer Header */}
            <div className="relative h-40">
              <ImageWithFallback
                src={offer.image}
                alt={offer.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-white text-lg mb-1">{offer.title}</h3>
                    <p className="text-white/90 text-sm">{offer.description}</p>
                  </div>
                  <div className="text-right">
                    <div className="bg-red-500 text-white px-3 py-1 rounded-full text-lg">
                      {offer.discount} OFF
                    </div>
                    <p className="text-white/90 text-xs mt-1">{offer.validUntil}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Products */}
            <div className="p-4">
              <h4 className="text-gray-800 mb-3 flex items-center space-x-2">
                <Tag size={16} className="text-orange-500" />
                <span>Featured Products</span>
              </h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {offer.products.map((product) => (
                  <motion.div
                    key={product.id}
                    whileHover={{ scale: 1.02 }}
                    className="bg-gray-50 rounded-lg p-3 border border-gray-200"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h5 className="text-gray-800 text-sm">{product.name}</h5>
                        <p className="text-gray-500 text-xs">{product.storeName}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-green-600">₹{product.price}</span>
                        <span className="text-gray-400 line-through text-xs ml-2">₹{product.originalPrice}</span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-2 px-3 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all duration-200 flex items-center justify-center space-x-1"
                    >
                      <Plus size={14} />
                      <span className="text-sm">Add to Cart</span>
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        ))}

        {filteredOffers.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎁</div>
            <h3 className="text-xl text-gray-600 mb-2">No offers available</h3>
            <p className="text-gray-500">Check back later for new deals!</p>
          </div>
        )}
      </div>

      <BottomNavigation cartCount={cartState.itemCount} />
    </div>
  );
} 