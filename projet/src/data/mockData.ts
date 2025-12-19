export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  date: Date;
  verified: boolean;
  helpful: number;
  images?: string[];
}

export interface ProductVariant {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  stock: number;
  attributes: Record<string, string>; // e.g., { size: "1kg", color: "red" }
}

export interface ProductDetail {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  images: string[];
  storeId: number;
  storeName: string;
  storeRating: number;
  storeDistance: string;
  category: string;
  subCategory: string;
  rating: number;
  totalReviews: number;
  description: string;
  features: string[];
  specifications: Record<string, string>;
  variants?: ProductVariant[];
  stock: number;
  trending: boolean;
  dailyDeal: boolean;
  festive: boolean;
  tags: string[];
  reviews: Review[];
  similarProducts: string[]; // Array of product IDs
  deliveryInfo: {
    estimatedDays: string;
    freeDelivery: boolean;
    minimumOrderValue?: number;
    cashOnDelivery: boolean;
  };
  returnPolicy: {
    returnable: boolean;
    days: number;
    conditions: string[];
  };
}

export const mockProducts: Record<string, ProductDetail> = {
  "prod1": {
    id: "prod1",
    name: "Fresh Organic Tomatoes",
    price: 40,
    originalPrice: 50,
    images: [
      "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800",
      "https://images.unsplash.com/photo-1574594068537-a05d2c0db64a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800",
      "https://images.unsplash.com/photo-1582169296591-d3edb7c38ac6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800"
    ],
    storeId: 1,
    storeName: "Ravi's Fresh Vegetables",
    storeRating: 4.8,
    storeDistance: "0.2 km",
    category: "Vegetables",
    subCategory: "Fresh Produce",
    rating: 4.5,
    totalReviews: 127,
    description: "Farm-fresh organic tomatoes, hand-picked daily from our local farms. These juicy, red tomatoes are perfect for cooking, salads, and making fresh sauces. Grown without harmful pesticides and chemicals.",
    features: [
      "100% Organic",
      "Hand-picked daily",
      "No pesticides",
      "Rich in Vitamin C and Lycopene",
      "Perfect for cooking and salads"
    ],
    specifications: {
      "Origin": "Local farms, Tamil Nadu",
      "Variety": "Hybrid Tomato",
      "Shelf Life": "3-5 days",
      "Storage": "Cool, dry place",
      "Nutritional Value": "Rich in Vitamin C, Lycopene, Potassium"
    },
    variants: [
      { id: "tom-500g", name: "500g Pack", price: 40, originalPrice: 50, stock: 25, attributes: { weight: "500g" } },
      { id: "tom-1kg", name: "1kg Pack", price: 75, originalPrice: 90, stock: 18, attributes: { weight: "1kg" } },
      { id: "tom-2kg", name: "2kg Pack", price: 140, originalPrice: 170, stock: 12, attributes: { weight: "2kg" } }
    ],
    stock: 55,
    trending: true,
    dailyDeal: true,
    festive: false,
    tags: ["organic", "fresh", "local", "healthy", "vitamin-c"],
    reviews: [
      {
        id: "rev1",
        userId: "user1",
        userName: "Priya Sharma",
        rating: 5,
        comment: "அருமையான தக்காளி! Very fresh and tasty. Perfect for making sambar and curry. Will definitely buy again!",
        date: new Date(2024, 0, 15),
        verified: true,
        helpful: 12,
        images: ["https://images.unsplash.com/photo-1546094096-0df4bcaaa337?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200"]
      },
      {
        id: "rev2", 
        userId: "user2",
        userName: "Raj Kumar",
        rating: 4,
        comment: "Good quality tomatoes. Fresh delivery and reasonable price. Packaging could be better.",
        date: new Date(2024, 0, 12),
        verified: true,
        helpful: 8
      },
      {
        id: "rev3",
        userId: "user3", 
        userName: "Meera Devi",
        rating: 5,
        comment: "பல நாட்களாக இந்த கடையில் இருந்து வாங்குகிறேன். எப்போதும் நல்ல குணமான காய்கறிகள் கிடைக்கும்!",
        date: new Date(2024, 0, 10),
        verified: true,
        helpful: 15
      }
    ],
    similarProducts: ["prod5", "prod7", "prod8"],
    deliveryInfo: {
      estimatedDays: "Same day delivery",
      freeDelivery: true,
      minimumOrderValue: 200,
      cashOnDelivery: true
    },
    returnPolicy: {
      returnable: true,
      days: 1,
      conditions: ["Fresh produce guarantee", "Quality issues only"]
    }
  },

  "prod2": {
    id: "prod2",
    name: "Handwoven Kanchipuram Silk Saree",
    price: 2500,
    originalPrice: 3000,
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800",
      "https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800",
      "https://images.unsplash.com/photo-1617087625185-6c5ff24db63a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800"
    ],
    storeId: 2,
    storeName: "Meera's Boutique",
    storeRating: 4.6,
    storeDistance: "0.5 km",
    category: "Clothing",
    subCategory: "Traditional Wear",
    rating: 4.8,
    totalReviews: 89,
    description: "Exquisite handwoven Kanchipuram silk saree with traditional motifs and gold zari work. Made by skilled artisans using pure mulberry silk. Perfect for weddings, festivals, and special occasions.",
    features: [
      "100% Pure Kanchipuram Silk",
      "Hand-woven by master artisans",
      "Traditional gold zari work",
      "Temple border design",
      "Includes matching blouse piece"
    ],
    specifications: {
      "Material": "Pure Mulberry Silk",
      "Length": "6.5 meters",
      "Blouse": "0.8 meters included",
      "Care": "Dry clean only",
      "Origin": "Kanchipuram, Tamil Nadu",
      "Zari": "Pure gold zari"
    },
    variants: [
      { id: "saree-red", name: "Deep Red", price: 2500, originalPrice: 3000, stock: 3, attributes: { color: "Deep Red" } },
      { id: "saree-blue", name: "Royal Blue", price: 2650, originalPrice: 3200, stock: 2, attributes: { color: "Royal Blue" } },
      { id: "saree-green", name: "Emerald Green", price: 2800, originalPrice: 3400, stock: 1, attributes: { color: "Emerald Green" } }
    ],
    stock: 6,
    trending: false,
    dailyDeal: false,
    festive: true,
    tags: ["silk", "traditional", "wedding", "handwoven", "kanchipuram"],
    reviews: [
      {
        id: "rev4",
        userId: "user4",
        userName: "Lakshmi Venkat",
        rating: 5,
        comment: "Absolutely stunning saree! The quality is exceptional and the zari work is beautiful. Perfect for my daughter's wedding. வெꮓ룠 பிரமாத சேலை!",
        date: new Date(2024, 0, 8),
        verified: true,
        helpful: 23,
        images: ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200"]
      },
      {
        id: "rev5",
        userId: "user5", 
        userName: "Divya Raman",
        rating: 4,
        comment: "Beautiful saree, good quality silk. Only issue was slight delay in delivery but worth the wait!",
        date: new Date(2024, 0, 5),
        verified: true,
        helpful: 11
      }
    ],
    similarProducts: ["prod6", "prod9", "prod10"],
    deliveryInfo: {
      estimatedDays: "2-3 days",
      freeDelivery: false,
      cashOnDelivery: true
    },
    returnPolicy: {
      returnable: true,
      days: 7,
      conditions: ["Unused with tags", "Original packaging", "No alterations"]
    }
  },

  "prod3": {
    id: "prod3",
    name: "Artisan Whole Wheat Bread",
    price: 25,
    originalPrice: 30,
    images: [
      "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800",
      "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800"
    ],
    storeId: 3,
    storeName: "Krishnan's Bakery",
    storeRating: 4.9,
    storeDistance: "0.8 km",
    category: "Bakery",
    subCategory: "Fresh Bread",
    rating: 4.9,
    totalReviews: 234,
    description: "Freshly baked whole wheat bread made with organic flour and natural ingredients. No preservatives added. Baked fresh daily in our traditional wood-fired oven.",
    features: [
      "100% Whole Wheat Flour",
      "No Preservatives",
      "Wood-fired oven baked",
      "Rich in Fiber",
      "Fresh daily"
    ],
    specifications: {
      "Weight": "400g",
      "Ingredients": "Whole wheat flour, water, yeast, salt, olive oil",
      "Shelf Life": "2-3 days",
      "Storage": "Cool, dry place",
      "Calories": "240 per 100g"
    },
    stock: 45,
    trending: true,
    dailyDeal: false,
    festive: false,
    tags: ["fresh", "healthy", "whole-wheat", "no-preservatives", "daily"],
    reviews: [
      {
        id: "rev6",
        userId: "user6",
        userName: "Suresh Babu",
        rating: 5,
        comment: "Best bread in the area! Fresh every morning and tastes amazing. My family loves it for breakfast.",
        date: new Date(2024, 0, 18),
        verified: true,
        helpful: 19
      }
    ],
    similarProducts: ["prod11", "prod12"],
    deliveryInfo: {
      estimatedDays: "Same day",
      freeDelivery: true,
      minimumOrderValue: 100,
      cashOnDelivery: true
    },
    returnPolicy: {
      returnable: false,
      days: 0,
      conditions: ["Fresh items not returnable"]
    }
  },

  "prod4": {
    id: "prod4", 
    name: "Traditional Clay Pottery Set",
    price: 800,
    originalPrice: 1000,
    images: [
      "https://images.unsplash.com/photo-1578662996442-48f60103fc96?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800",
      "https://images.unsplash.com/photo-1613544591623-38e1d59c20fe?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800"
    ],
    storeId: 4,
    storeName: "Artisan Crafts",
    storeRating: 4.7,
    storeDistance: "1.2 km",
    category: "Handicrafts",
    subCategory: "Pottery",
    rating: 4.7,
    totalReviews: 56,
    description: "Handcrafted traditional clay pottery set made by local artisans. Perfect for storing water, cooking, and serving. Made from natural clay without any chemicals.",
    features: [
      "Handmade by local artisans",
      "100% Natural Clay",
      "Chemical-free",
      "Traditional design",
      "Set of 6 pieces"
    ],
    specifications: {
      "Material": "Natural Clay",
      "Set Includes": "2 Water pots, 2 Serving bowls, 2 Cups",
      "Capacity": "Various sizes (500ml to 2L)",
      "Care": "Hand wash with mild soap",
      "Origin": "Tamil Nadu"
    },
    stock: 15,
    trending: false,
    dailyDeal: true,
    festive: true,
    tags: ["handmade", "traditional", "eco-friendly", "artisan", "clay"],
    reviews: [
      {
        id: "rev7",
        userId: "user7",
        userName: "Kamala Devi",
        rating: 5,
        comment: "Beautiful craftsmanship! The pottery is well-made and looks gorgeous in my kitchen. Water tastes so much better!",
        date: new Date(2024, 0, 14),
        verified: true,
        helpful: 8
      }
    ],
    similarProducts: ["prod13", "prod14"],
    deliveryInfo: {
      estimatedDays: "3-4 days",
      freeDelivery: false,
      cashOnDelivery: true
    },
    returnPolicy: {
      returnable: true,
      days: 5,
      conditions: ["Undamaged items only", "Original packaging"]
    }
  },

  "prod5": {
    id: "prod5",
    name: "Organic Baby Spinach",
    price: 30,
    images: [
      "https://images.unsplash.com/photo-1576045057995-568f588f82fb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800"
    ],
    storeId: 1,
    storeName: "Ravi's Fresh Vegetables",
    storeRating: 4.8,
    storeDistance: "0.2 km",
    category: "Vegetables",
    subCategory: "Leafy Greens",
    rating: 4.6,
    totalReviews: 43,
    description: "Fresh organic baby spinach leaves, perfect for salads and cooking. Rich in iron and vitamins.",
    features: [
      "100% Organic",
      "Baby leaves",
      "Rich in Iron",
      "Perfect for salads"
    ],
    specifications: {
      "Weight": "250g",
      "Origin": "Local organic farms",
      "Shelf Life": "2-3 days",
      "Storage": "Refrigerated"
    },
    stock: 20,
    trending: true,
    dailyDeal: false,
    festive: false,
    tags: ["organic", "healthy", "leafy", "iron"],
    reviews: [
      {
        id: "rev8",
        userId: "user8",
        userName: "Asha Menon",
        rating: 5,
        comment: "Very fresh spinach! Perfect for my daily salads. Great quality.",
        date: new Date(2024, 0, 16),
        verified: true,
        helpful: 5
      }
    ],
    similarProducts: ["prod1", "prod7"],
    deliveryInfo: {
      estimatedDays: "Same day",
      freeDelivery: true,
      minimumOrderValue: 200,
      cashOnDelivery: true
    },
    returnPolicy: {
      returnable: true,
      days: 1,
      conditions: ["Fresh produce guarantee"]
    }
  },

  "prod6": {
    id: "prod6",
    name: "Traditional Cotton Kurta",
    price: 1200,
    originalPrice: 1500,
    images: [
      "https://images.unsplash.com/photo-1583743814966-8936f37f3823?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800"
    ],
    storeId: 2,
    storeName: "Meera's Boutique",
    storeRating: 4.6,
    storeDistance: "0.5 km",
    category: "Clothing",
    subCategory: "Traditional Wear",
    rating: 4.5,
    totalReviews: 67,
    description: "Handcrafted traditional cotton kurta with intricate embroidery. Perfect for festivals and casual wear.",
    features: [
      "100% Cotton",
      "Hand embroidery",
      "Comfortable fit",
      "Traditional design"
    ],
    specifications: {
      "Material": "Pure Cotton",
      "Sizes": "S, M, L, XL",
      "Care": "Machine wash cold",
      "Origin": "Tamil Nadu"
    },
    variants: [
      { id: "kurta-s", name: "Small", price: 1200, originalPrice: 1500, stock: 5, attributes: { size: "S" } },
      { id: "kurta-m", name: "Medium", price: 1200, originalPrice: 1500, stock: 8, attributes: { size: "M" } },
      { id: "kurta-l", name: "Large", price: 1200, originalPrice: 1500, stock: 6, attributes: { size: "L" } },
      { id: "kurta-xl", name: "Extra Large", price: 1200, originalPrice: 1500, stock: 3, attributes: { size: "XL" } }
    ],
    stock: 22,
    trending: false,
    dailyDeal: false,
    festive: true,
    tags: ["cotton", "traditional", "embroidery", "comfortable"],
    reviews: [
      {
        id: "rev9",
        userId: "user9",
        userName: "Arjun Singh",
        rating: 4,
        comment: "Good quality kurta. Comfortable and fits well. The embroidery work is nice.",
        date: new Date(2024, 0, 11),
        verified: true,
        helpful: 7
      }
    ],
    similarProducts: ["prod2", "prod9"],
    deliveryInfo: {
      estimatedDays: "2-3 days",
      freeDelivery: false,
      cashOnDelivery: true
    },
    returnPolicy: {
      returnable: true,
      days: 7,
      conditions: ["Unused with tags", "Original packaging"]
    }
  }
};



export const additionalMockProducts: Record<string, {
  id: string;
  name: string;
  category: string;
  price: number;
  rating: number;
}> = {
  "prod7": { id: "prod7", name: "Fresh Onions", category: "Vegetables", price: 35, rating: 4.3 },
  "prod8": { id: "prod8", name: "Bell Peppers", category: "Vegetables", price: 60, rating: 4.4 },
  "prod9": { id: "prod9", name: "Designer Lehenga", category: "Clothing", price: 4500, rating: 4.7 },
  "prod10": { id: "prod10", name: "Banarasi Saree", category: "Clothing", price: 3200, rating: 4.6 },
  "prod11": { id: "prod11", name: "Multigrain Bread", category: "Bakery", price: 35, rating: 4.8 },
  "prod12": { id: "prod12", name: "Sourdough Bread", category: "Bakery", price: 45, rating: 4.9 },
  "prod13": { id: "prod13", name: "Ceramic Dinnerware", category: "Handicrafts", price: 1200, rating: 4.5 },
  "prod14": { id: "prod14", name: "Wooden Bowls Set", category: "Handicrafts", price: 650, rating: 4.4 }
};
