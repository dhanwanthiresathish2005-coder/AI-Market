import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { 
  ArrowLeft, Star, Heart, Share, ShoppingCart, Plus, Minus, Bot,
  Truck, Shield, RotateCcw, Eye, ThumbsUp, Clock, MapPin, Camera,
  ChevronLeft, ChevronRight, Check, X, MessageCircle
} from "lucide-react";

import { ImageWithFallback } from "./figma/ImageWithFallback";
import { useCart } from "./CartContext";
import { useWishlist } from "./WishlistContext";
import { mockProducts, additionalMockProducts, ProductDetail } from "../data/mockData";

export default function ProductDetails() {
  const navigate = useNavigate();
  const { productId } = useParams();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState("");
  const [showImageModal, setShowImageModal] = useState(false);

  // Load product
  useEffect(() => {
    if (!productId) return;

    const productData =
      mockProducts[Number(productId)] || mockProducts[productId];

    if (productData) {
      setProduct(productData);
      if (productData.variants && productData.variants.length > 0) {
        setSelectedVariant(productData.variants[0].id);
      }
    }
  }, [productId]);

  // Auto-hide AI recommendation
  useEffect(() => {
    if (aiRecommendation) {
      const timer = setTimeout(() => setAiRecommendation(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [aiRecommendation]);

  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-950 to-[#170e28] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading product details...</p>
        </div>
      </div>
    );
  }

  const isWishlisted = isInWishlist(product.id);
  const currentVariant = selectedVariant
    ? product.variants?.find((v) => v.id === selectedVariant) || null
    : null;

  const displayPrice = currentVariant?.price ?? product.price ?? 0;
  const displayOriginalPrice = currentVariant?.originalPrice ?? product.originalPrice ?? 0;
  const totalPrice = displayPrice * quantity;
  const savings = displayOriginalPrice > displayPrice
    ? (displayOriginalPrice - displayPrice) * quantity
    : 0;

  // Add to cart
  const handleAddToCart = () => {
    const cartItem = {
  id: selectedVariant || product.id,
  name: `${product.name}${currentVariant ? ` - ${currentVariant.name}` : ''}`,
  price: displayPrice,
  image: product.images[0],
  storeId: product.storeId,
  storeName: product.storeName,
  category: product.category,
  originalPrice: displayOriginalPrice,
  quantity,
  rating: product.rating ?? 0 // ✅ add rating
};


    addToCart(cartItem);
    setAiRecommendation(`✅ Added ${quantity}x ${product.name} to cart!`);
    toast.success("Item added to cart!");
  };

  // Buy now
  const handleBuyNow = () => {
    handleAddToCart();
    navigate("/orders");
    toast.success("Proceeding to checkout!");
  };

  // Wishlist toggle
  const handleWishlistToggle = () => {
    const wishlistItem = {
      id: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      image: product.images[0],
      storeId: product.storeId,
      storeName: product.storeName,
      category: product.category,
      rating: product.rating,
      dateAdded: new Date().toISOString()
    };

    toggleWishlist(wishlistItem);
    toast.success(!isWishlisted ? "Added to wishlist" : "Removed from wishlist");
  };

  const getSimilarProducts = () => {
    return product.similarProducts.map((id) => additionalMockProducts[id]).filter(Boolean);
  };

  const renderStarRating = (rating: number, size = 16) => (
    Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={size}
        className={`${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ))
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-950 to-[#170e28] text-foreground">
      {/* Header */}
      <div className="bg-card/70 backdrop-blur-lg border-b border-border sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition"
            aria-label="Go back"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          <div className="flex items-center space-x-3">
            <button className="p-2 rounded-full bg-muted/50 hover:bg-muted transition" aria-label="Share">
              <Share size={20} />
            </button>
            <button className="p-2 rounded-full bg-muted/50 hover:bg-muted transition" aria-label="View">
              <Eye size={20} />
            </button>
          </div>
        </div>

        {/* AI Recommendation */}
        <AnimatePresence>
          {aiRecommendation && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-primary/10 border-y border-primary/20 p-3 text-center"
            >
              <div className="flex items-center justify-center space-x-2">
                <Bot size={16} className="text-primary" />
                <span className="text-primary font-medium">{aiRecommendation}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Content */}
      <div className="pb-24">
        {/* Image Gallery */}
        <div className="bg-card/70 backdrop-blur-sm border-b border-border relative">
          <img
            src={product.images[selectedImage]}
            alt={product.name}
            className="w-full h-80 object-cover cursor-pointer"
            onClick={() => setShowImageModal(true)}
            loading="lazy"
          />
          {savings > 0 && (
            <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">
              {Math.round(((displayOriginalPrice - displayPrice) / displayOriginalPrice) * 100)}% OFF
            </div>
          )}
          <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-medium ${
            product.stock > 0 ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
          }`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </div>
          {product.images.length > 1 && (
            <>
              <button
                onClick={() => setSelectedImage(prev => prev === 0 ? product.images.length - 1 : prev - 1)}
                className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition"
                aria-label="Previous image"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={() => setSelectedImage(prev => prev === product.images.length - 1 ? 0 : prev + 1)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition"
                aria-label="Next image"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>

        {/* Add Wishlist Button */}
        <div className="p-4 flex justify-end">
          <button onClick={handleWishlistToggle} className="flex items-center space-x-2 bg-red-500 text-white py-2 px-4 rounded-xl hover:bg-red-600 transition">
            <Heart size={18} className={isWishlisted ? "fill-current text-yellow-400" : ""} />
            <span>{isWishlisted ? "Wishlisted" : "Add to Wishlist"}</span>
          </button>
        </div>

        {/* Rest of your product info, reviews, similar products… */}
      </div>

      {/* Bottom Buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-card/80 backdrop-blur-lg border-t border-border p-4 z-40">
        <div className="flex space-x-3 max-w-md mx-auto">
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="flex-1 bg-primary/10 border border-primary/30 text-primary py-3 px-4 rounded-xl hover:bg-primary/20 transition flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingCart size={20} />
            <span className="font-medium">Add to Cart</span>
          </button>
          <button
            onClick={handleBuyNow}
            disabled={product.stock === 0}
            className="flex-1 bg-primary text-primary-foreground py-3 px-4 rounded-xl hover:bg-primary/90 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Buy Now
          </button>
        </div>
      </div>

      {/* Image Modal */}
      <AnimatePresence>
        {showImageModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
            onClick={() => setShowImageModal(false)}
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="relative max-w-4xl max-h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowImageModal(false)}
                className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition z-10"
                aria-label="Close image"
              >
                <X size={20} />
              </button>
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="max-w-full max-h-full object-contain rounded-lg"
                loading="lazy"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
