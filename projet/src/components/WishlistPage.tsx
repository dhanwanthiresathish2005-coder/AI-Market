import React, { useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  Plus,
  Trash2,
  Star,
  ShoppingCart,
  Share2,
  Grid3X3,
  List,
  Eye,
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import BottomNavigation from "./BottomNavigation";
import { useCart } from "./CartContext";
import { useWishlist, WishlistItem } from "./WishlistContext";
import { toast } from "sonner";
import clsx from "clsx";

interface WishlistItemCardProps {
  item: WishlistItem;
  index: number;
  viewMode: "grid" | "list";
  onAddToCart: (item: WishlistItem) => void;
  onRemove: (id: string) => void;
  navigateToProduct: (id: string) => void;
}

const WishlistItemCard: React.FC<WishlistItemCardProps> = ({
  item,
  index,
  viewMode,
  onAddToCart,
  onRemove,
  navigateToProduct,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.9 }}
    transition={{ delay: index * 0.05 }}
    className="bg-card/70 backdrop-blur-sm rounded-xl border border-border overflow-hidden hover:shadow-xl transition-all duration-300"
  >
    <div className={clsx("flex", viewMode === "grid" ? "flex-col" : "flex-row")}>
      <div
        className={clsx(
          "relative",
          viewMode === "grid" ? "w-full h-48" : "w-24 h-24 sm:w-32 sm:h-32"
        )}
      >
        <ImageWithFallback
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover cursor-pointer"
          onClick={() => navigateToProduct(item.id)}
        />
        {item.originalPrice && (
          <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium">
            {Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}% OFF
          </div>
        )}
        <button
          onClick={() => onRemove(item.id)}
          className="absolute top-2 right-2 p-2 rounded-full bg-black/50 hover:bg-red-500 transition-all duration-200 text-white"
        >
          <Heart size={16} fill="white" />
        </button>
      </div>

      <div className="flex-1 p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1">
            <h3 className="text-foreground font-medium mb-1 line-clamp-2">{item.name}</h3>
            <p className="text-muted-foreground text-sm">{item.storeName}</p>
            <div className="flex items-center space-x-2 mt-2">
              <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                {item.category}
              </span>
              <span className="text-xs text-muted-foreground">{formatTimeAgo(item.dateAdded)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1">
              <span className="text-green-400 font-bold">₹{item.price.toLocaleString()}</span>
              {item.originalPrice && (
                <span className="text-muted-foreground line-through text-sm">
                  ₹{item.originalPrice.toLocaleString()}
                </span>
              )}
            </div>
            <div className="flex items-center space-x-1">
              <Star className="text-yellow-400 fill-current" size={12} />
              <span className="text-xs text-muted-foreground">{item.rating}</span>
            </div>
          </div>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={() => onAddToCart(item)}
            className="flex-1 bg-primary text-primary-foreground py-2 px-3 rounded-lg hover:bg-primary/90 transition-all duration-200 flex items-center justify-center space-x-1"
          >
            <Plus size={14} />
            <span className="text-sm font-medium">Add to Cart</span>
          </button>
          <button
            onClick={() => navigateToProduct(item.id)}
            className="px-4 py-2 border border-border rounded-lg hover:bg-muted/50 transition text-sm text-muted-foreground flex items-center space-x-1"
          >
            <Eye size={14} />
            <span>View</span>
          </button>
        </div>
      </div>
    </div>
  </motion.div>
);

const formatTimeAgo = (date: string) => {
  const now = new Date();
  const past = new Date(date);
  const diffInHours = Math.floor((now.getTime() - past.getTime()) / (1000 * 60 * 60));
  if (diffInHours < 1) return "Just now";
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  const diffInWeeks = Math.floor(diffInDays / 7);
  if (diffInWeeks < 4) return `${diffInWeeks}w ago`;
  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) return `${diffInMonths}mo ago`;
  return `${Math.floor(diffInDays / 365)}y ago`;
};


export default function WishlistPage() {
  const navigate = useNavigate();
  const { addToCart, state: cartState } = useCart();
  const { state: wishlistState, removeFromWishlist, clearWishlist, reload } = useWishlist();
  const wishlistLoading = wishlistState.loading; // use state property

  const [viewMode, setViewMode] = React.useState<"grid" | "list">("list");
  const [sortBy, setSortBy] = React.useState<"recent" | "price" | "name" | "rating">("recent");

  // Reload wishlist on mount
  React.useEffect(() => {
    reload();
  }, []);

  const sortedItems = useMemo(() => {
    const items = [...wishlistState.items];
    switch (sortBy) {
      case "recent":
        return items.sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime());
      case "price":
        return items.sort((a, b) => a.price - b.price);
      case "name":
        return items.sort((a, b) => a.name.localeCompare(b.name));
      case "rating":
        return items.sort((a, b) => b.rating - a.rating);
      default:
        return items;
    }
  }, [wishlistState.items, sortBy]);

  const handleAddToCart = (item: WishlistItem) => {
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      storeId: Number(item.storeId),
      storeName: item.storeName,
      quantity: 1,
      rating: item.rating ?? 0,
      category: item.category,
      originalPrice: item.originalPrice,
    });
    toast.success(`${item.name} added to cart!`);
  };

  const addAllToCart = () => {
    sortedItems.forEach(handleAddToCart);
    toast.success(`Added ${sortedItems.length} items to cart!`);
  };

  const shareWishlist = () => {
    if (navigator.share) {
      navigator.share({
        title: "My Shop360 Wishlist",
        text: `Check out my wishlist of ${wishlistState.totalItems} amazing local products!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Wishlist link copied to clipboard!");
    }
  };

  const totalSavings = wishlistState.items.reduce(
    (sum, item) => sum + (item.originalPrice ? item.originalPrice - item.price : 0),
    0
  );

  const avgRating = wishlistState.items.length
    ? (wishlistState.items.reduce((sum, item) => sum + item.rating, 0) / wishlistState.items.length).toFixed(1)
    : "0";

  // --- Show loader if wishlist is loading ---
  if (wishlistLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-gradient-to-br from-slate-950 via-gray-950 to-[#170e28]">
        Loading wishlist...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-950 to-[#170e28] text-foreground pb-20">
      {/* Header */}
      <div className="bg-card/70 backdrop-blur-lg border-b border-border sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate("/shopping")}
              className="p-2 rounded-full bg-muted/50 hover:bg-muted transition"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-xl text-foreground font-medium">My Wishlist</h1>
              <p className="text-sm text-muted-foreground">{wishlistState.totalItems} items saved</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {wishlistState.totalItems > 0 && (
              <>
                <button onClick={shareWishlist} className="p-2 rounded-full bg-muted/50 hover:bg-muted transition">
                  <Share2 size={20} />
                </button>
                <button
                  onClick={addAllToCart}
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition flex items-center space-x-1"
                >
                  <ShoppingCart size={16} />
                  <span className="text-sm font-medium">Add All</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Controls */}
        {wishlistState.totalItems > 0 && (
          <div className="px-4 pb-4">
            <div className="flex items-center justify-between">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm text-foreground"
              >
                <option value="recent">Recently Added</option>
                <option value="price">Price: Low to High</option>
                <option value="name">Name: A to Z</option>
                <option value="rating">Highest Rated</option>
              </select>

              <div className="flex items-center space-x-1 bg-muted/30 rounded-lg p-1">
                <button
                  onClick={() => setViewMode("list")}
                  className={clsx("p-2 rounded-md transition", {
                    "bg-primary text-primary-foreground": viewMode === "list",
                    "text-muted-foreground": viewMode !== "list",
                  })}
                >
                  <List size={16} />
                </button>
                <button
                  onClick={() => setViewMode("grid")}
                  className={clsx("p-2 rounded-md transition", {
                    "bg-primary text-primary-foreground": viewMode === "grid",
                    "text-muted-foreground": viewMode !== "grid",
                  })}
                >
                  <Grid3X3 size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Wishlist Content */}
      <div className="p-4">
        {wishlistState.totalItems > 0 ? (
          <>
            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-card/50 backdrop-blur-sm p-4 rounded-lg border border-border text-center">
                <div className="text-2xl font-bold text-primary">{wishlistState.totalItems}</div>
                <div className="text-sm text-muted-foreground">Items Saved</div>
              </div>
              <div className="bg-card/50 backdrop-blur-sm p-4 rounded-lg border border-border text-center">
                <div className="text-2xl font-bold text-green-400">₹{totalSavings.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Total Savings</div>
              </div>
              <div className="bg-card/50 backdrop-blur-sm p-4 rounded-lg border border-border text-center">
                <div className="text-2xl font-bold text-purple-400">{avgRating}</div>
                <div className="text-sm text-muted-foreground">Avg Rating</div>
              </div>
            </div>

            {/* Items */}
            <div
              className={clsx(
                viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-4"
              )}
            >
              <AnimatePresence>
                {sortedItems.map((item, index) => (
                  <WishlistItemCard
                    key={item.id}
                    item={item}
                    index={index}
                    viewMode={viewMode}
                    onAddToCart={handleAddToCart}
                    onRemove={removeFromWishlist}
                    navigateToProduct={(id) => navigate(`/product/${id}`)}
                  />
                ))}
              </AnimatePresence>
            </div>

            {/* Clear All Button */}
            <div className="mt-8 text-center">
              <button
                onClick={clearWishlist}
                className="text-red-400 hover:text-red-300 text-sm border border-red-400/30 hover:border-red-400/50 px-4 py-2 rounded-lg transition flex items-center justify-center mx-auto"
              >
                <Trash2 size={16} className="inline mr-2" />
                Clear All Items
              </button>
            </div>
          </>
        ) : (
          <div className="text-center py-20">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.5 }}>
              <Heart size={80} className="text-primary/30 mx-auto mb-4" />
            </motion.div>
            <h3 className="text-xl text-foreground mb-2">Your wishlist is empty</h3>
            <p className="text-muted-foreground mb-6">Start adding products you love to your wishlist</p>
            <button
              onClick={() => navigate("/shopping")}
              className="bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:bg-primary/90 transition-all duration-200 font-medium"
            >
              Start Shopping
            </button>
          </div>
        )}
      </div>

      <BottomNavigation cartCount={cartState.itemCount} />
    </div>
  );
}
