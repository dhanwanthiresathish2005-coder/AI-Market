import React, { useState } from "react";
import { motion } from "motion/react";
import { useNavigate, useParams } from "react-router-dom";
import { 
  ArrowLeft, Star, MapPin, Phone, Clock, Share, Heart, ShoppingCart,
  Bot, Mic, MicOff, Search, Grid3X3, List
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";

// --- Mock Store and Products ---
const mockStore = {
  id: 1,
  name: "Ravi's Fresh Vegetables",
  rating: 4.8,
  reviews: 245,
  distance: "0.2 km",
  category: "Vegetables",
  image: "https://images.unsplash.com/photo-1748342319942-223b99937d4e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg",
  phone: "+91 98765 43210",
  address: "123 Main Street, Rural Market",
  hours: "6:00 AM - 8:00 PM",
  description: "Fresh farm vegetables delivered daily. Supporting local farmers for over 20 years.",
  specialOffers: ["20% off on bulk orders", "Free delivery above ₹500"],
  isOnline: true
};

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice: number;
  unit: string;
  image: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  discount: number;
}

interface ProductWithQuantity extends Product {
  quantity: number;
}

const mockProducts: Product[] = [
  {
    id: 1,
    name: "Fresh Tomatoes",
    price: 40,
    originalPrice: 50,
    unit: "per kg",
    image: "https://images.unsplash.com/photo-1586640167802-8af12bf651fe",
    rating: 4.5,
    reviews: 32,
    inStock: true,
    discount: 20
  },
  {
    id: 2,
    name: "Organic Carrots",
    price: 60,
    originalPrice: 70,
    unit: "per kg",
    image: "https://images.unsplash.com/photo-1757332914679-0906a57881e1",
    rating: 4.8,
    reviews: 28,
    inStock: true,
    discount: 14
  }
];

interface Review {
  id: number;
  user: string;
  rating: number;
  date: string;
  comment: string;
  helpful: number;
}

const mockReviews: Review[] = [
  { id: 1, user: "Priya S.", rating: 5, date: "2 days ago", comment: "Excellent quality vegetables!", helpful: 12 },
  { id: 2, user: "Rajesh K.", rating: 4, date: "1 week ago", comment: "Good service and delivery.", helpful: 8 }
];

// --- Main Component ---
export default function StoreDetails() {
  const navigate = useNavigate();
  const { storeId } = useParams();
  const [activeTab, setActiveTab] = useState<"products" | "reviews" | "about">("products");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [isListening, setIsListening] = useState<boolean>(false);
  const [cart, setCart] = useState<ProductWithQuantity[]>([]);
  const [aiRecommendation, setAiRecommendation] = useState<string>("💡 Add products to your cart to see AI tips!");
  const [liked, setLiked] = useState<boolean>(false);

  // --- Voice Search ---
  const startVoiceSearch = () => {
    if ("webkitSpeechRecognition" in window) {
      const recognition = new (window as any).webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);

      recognition.onresult = (event: any) => {
        const transcript: string = event.results[0][0].transcript;
        setSearchTerm(transcript);
        setAiRecommendation(`🤖 Searching for "${transcript}" in this store...`);
      };

      recognition.start();
    }
  };

  // --- Add to Cart ---
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setAiRecommendation(`✅ ${product.name} added to cart!`);
  };

  // --- Filter Products ---
  const filteredProducts = mockProducts.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-lg sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <button onClick={() => navigate("/shopping")} className="flex items-center space-x-2 text-gray-600 hover:text-gray-800">
            <ArrowLeft size={20} /> <span>Back</span>
          </button>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setLiked(!liked)}
              className={`p-2 rounded-full transition ${liked ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              <Heart size={20} fill={liked ? 'white' : 'none'} />
            </button>
            <button className="p-2 rounded-full bg-gray-100 text-gray-600"><Share size={20} /></button>
            <div className="relative">
              <ShoppingCart size={20} className="text-gray-700" />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{cart.length}</span>
              )}
            </div>
          </div>
        </div>

        {/* AI Recommendation */}
        {aiRecommendation && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-green-100 to-blue-100 p-2 text-center text-sm">
            <div className="flex items-center justify-center space-x-2">
              <Bot size={16} className="text-green-600" />
              <span className="text-green-800">{aiRecommendation}</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Store Banner */}
      <div className="relative">
        <ImageWithFallback src={mockStore.image} alt={mockStore.name} className="w-full h-48 object-cover" />
        <div className="absolute inset-0 bg-black bg-opacity-40" />
        <div className="absolute bottom-4 left-4 text-white">
          <h1 className="text-2xl mb-1">{mockStore.name}</h1>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1"><Star className="text-yellow-400 fill-current" size={16} /> <span>{mockStore.rating} ({mockStore.reviews} reviews)</span></div>
            <div className="flex items-center space-x-1"><MapPin size={14} /> <span>{mockStore.distance}</span></div>
          </div>
        </div>
        <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-sm ${mockStore.isOnline ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'}`}>
          {mockStore.isOnline ? 'Open' : 'Closed'}
        </div>
      </div>

      {/* Tabs and Content */}
      <div className="p-4">
        {/* Tab Buttons */}
        <div className="flex space-x-6 mb-4">
          {['products', 'reviews', 'about'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab as any)}
              className={`py-2 px-4 border-b-2 ${activeTab === tab ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-600'}`}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Products Tab */}
        {activeTab === "products" && (
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                <input type="text" placeholder="Search products..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <button onClick={startVoiceSearch} className={`absolute right-2 top-2 p-1 rounded-full transition ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 text-gray-600'}`}>
                  {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                </button>
              </div>
              <button onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")} className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
                {viewMode === "grid" ? <List size={20} /> : <Grid3X3 size={20} />}
              </button>
            </div>

            <div className={`${viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-4"}`}>
              {filteredProducts.map((product, index) => (
                <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
                  <div className="relative">
                    <ImageWithFallback src={product.image} alt={product.name} className="w-full h-48 object-cover" />
                    {product.discount > 0 && <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-sm">{product.discount}% OFF</div>}
                    <div className={`absolute top-2 right-2 px-2 py-1 rounded text-xs ${product.inStock ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>{product.inStock ? 'In Stock' : 'Out of Stock'}</div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg text-gray-800 mb-2">{product.name}</h3>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <span className="text-xl text-green-600">₹{product.price}</span>
                        {product.originalPrice > product.price && <span className="text-sm text-gray-500 line-through ml-2">₹{product.originalPrice}</span>}
                        <span className="text-sm text-gray-600 ml-1">{product.unit}</span>
                      </div>
                    </div>
                    <button onClick={() => addToCart(product)} disabled={!product.inStock}
                      className={`w-full py-2 px-4 rounded-lg transition ${product.inStock ? 'bg-blue-500 text-white hover:bg-blue-600' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}>
                      {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === "reviews" && (
          <div className="space-y-4">
            {mockReviews.map(review => (
              <div key={review.id} className="bg-white p-4 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm">{review.user[0]}</div>
                    <span className="text-gray-800">{review.user}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    {[1,2,3,4,5].map(star => <Star key={star} className={star <= review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'} size={14} />)}
                  </div>
                </div>
                <p className="text-gray-700 mb-2">{review.comment}</p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>{review.date}</span>
                  <span>👍 {review.helpful}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* About Tab */}
        {activeTab === "about" && (
          <div className="bg-white p-6 rounded-lg">
            <h3 className="text-xl mb-4">About {mockStore.name}</h3>
            <p className="text-gray-700 mb-4">{mockStore.description}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-lg mb-2">Contact Information</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center space-x-2"><Phone size={16} /><span>{mockStore.phone}</span></div>
                  <div className="flex items-center space-x-2"><MapPin size={16} /><span>{mockStore.address}</span></div>
                </div>
              </div>
              <div>
                <h4 className="text-lg mb-2">Business Hours</h4>
                <div className="flex items-center space-x-2 text-sm text-gray-600"><Clock size={16} /><span>{mockStore.hours}</span></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Cart Summary */}
      {cart.length > 0 && (
        <div className="fixed bottom-4 left-4 right-4 bg-blue-600 text-white p-4 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm">Cart Total: ₹{cartTotal}</span>
              <div className="text-xs opacity-80">{cart.length} items</div>
            </div>
            <button className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-gray-100 transition">View Cart</button>
          </div>
        </div>
      )}
    </div>
  );
}
