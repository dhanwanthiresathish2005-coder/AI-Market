import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Mic, MicOff, Send, ShoppingCart, Star, MapPin, Sparkles, Bot, Camera, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "./CartContext";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: Date;
  type?: "text" | "product-suggestion" | "voice" | "image";
  data?: any;
}

export default function AIChatPage() {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      sender: "ai",
      text: "🛍️ Hello! I'm your AI shopping assistant powered by advanced local marketplace intelligence. I can help you:\n\n• Find specific products near you\n• Compare prices across local stores\n• Get personalized recommendations\n• Check real-time inventory\n• Voice shopping assistance\n• Product identification from images\n\nWhat would you like to explore today?",
      timestamp: new Date(),
      type: "text"
    }
  ]);
  
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [chatMode, setChatMode] = useState<"text" | "voice" | "smart">("text");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock data
  const mockProducts = [
    {
      id: "prod1",
      name: "Fresh Tomatoes",
      price: 40,
      originalPrice: 50,
      image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
      storeName: "Ravi's Fresh Vegetables",
      category: "Vegetables",
      rating: 4.5,
      distance: "0.2 km"
    },
    {
      id: "prod2",
      name: "Handwoven Saree",
      price: 2500,
      originalPrice: 3000,
      image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400",
      storeName: "Meera's Boutique",
      category: "Clothing",
      rating: 4.8,
      distance: "0.5 km"
    }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Enhanced AI Response Generation
  const generateAIResponse = (userInput: string): Message => {
    const lowerInput = userInput.toLowerCase();
    
    // Product search with recommendations
    if (lowerInput.includes('tomato') || lowerInput.includes('vegetable')) {
      const productData = mockProducts.filter(p => p.category === 'Vegetables');
      return {
        id: Date.now().toString(),
        sender: "ai",
        text: `🥬 Found fresh vegetables for you! Here are the best local options:`,
        timestamp: new Date(),
        type: "product-suggestion",
        data: productData
      };
    }
    
    if (lowerInput.includes('price') || lowerInput.includes('cost') || lowerInput.includes('cheap')) {
      return {
        id: Date.now().toString(),
        sender: "ai", 
        text: `💰 **Smart Price Analysis**\n\nI've analyzed local market prices and found:\n\n📊 **Vegetables**: 15-20% cheaper at Ravi's compared to market average\n📊 **Clothing**: Best deals at Meera's Boutique (up to 30% off)\n📊 **Bakery Items**: Fresh daily at Krishnan's with bulk discounts\n\n🎯 **Pro Tip**: Shop in the morning for freshest produce and best selection!\n\nWould you like me to set up price alerts for specific items?`,
        timestamp: new Date(),
        type: "text"
      };
    }
    
    if (lowerInput.includes('voice') || lowerInput.includes('speak') || lowerInput.includes('talk')) {
      return {
        id: Date.now().toString(),
        sender: "ai",
        text: `🎤 **Voice Shopping Activated!**\n\nI understand both English and Tamil. Try saying:\n\n🗣️ "Find me fresh vegetables"\n🗣️ "Show me clothing deals"\n🗣️ "வெஜிடபிள் காட்டு" (Show vegetables)\n🗣️ "விலை என்ன?" (What's the price?)\n\nJust tap the microphone and start speaking naturally!`,
        timestamp: new Date(),
        type: "text"
      };
    }
    
    if (lowerInput.includes('scan') || lowerInput.includes('camera') || lowerInput.includes('photo')) {
      return {
        id: Date.now().toString(),
        sender: "ai",
        text: `📸 **AI Product Scanner Ready!**\n\nI can identify products from photos and find local matches instantly!\n\n✨ **Features**:\n• 95%+ accuracy product identification\n• Real-time price comparison\n• Local availability check\n• Quality assessment\n• Alternative suggestions\n\nWould you like me to open the scanner for you?`,
        timestamp: new Date(),
        type: "text"
      };
    }
    
    if (lowerInput.includes('tamil') || lowerInput.includes('தமிழ்')) {
      return {
        id: Date.now().toString(),
        sender: "ai",
        text: `🇮🇳 **Tamil Support Enabled!**\n\nவணக்கம்! நான் தமிழிலும் உதவ முடியும்.\n\n🛍️ கேட்கலாம்:\n• "காய்கறி எங்கே கிடைக்கும்?"\n• "விலை என்ன?"\n• "அருகில் உள்ள கடைகள் காட்டு"\n• "சிறந்த டீல்கள் காட்டு"\n\nஉங்களுக்கு எது வேண்டும்?`,
        timestamp: new Date(),
        type: "text"
      };
    }
    
    if (lowerInput.includes('deal') || lowerInput.includes('offer') || lowerInput.includes('discount')) {
      return {
        id: Date.now().toString(),
        sender: "ai",
        text: `🔥 **Today's Hottest Deals!**\n\n⚡ **Flash Sales** (Next 2 hours):\n• Fresh Tomatoes: 20% off at Ravi's\n• Traditional Kurtas: Buy 2 Get 1 Free\n• Fresh Bread: ₹20 instead of ₹25\n\n🎊 **Weekly Specials**:\n• Bulk vegetable orders: Extra 15% off\n• Handwoven sarees: Up to 25% discount\n• Artisan crafts: Free delivery above ₹500\n\n💡 **AI Tip**: These deals are based on your shopping patterns and location!`,
        timestamp: new Date(),
        type: "text"
      };
    }

    // General AI responses
    const responses = [
      `🤖 **AI Analysis Complete!**\n\nBased on your query, I recommend exploring our local marketplace. I've learned your preferences and can suggest:\n\n• Personalized product recommendations\n• Best price-quality combinations\n• Fastest delivery options\n• Similar customers also bought...\n\nTry asking me something specific like "find fresh vegetables" or "show me deals"!`,
      
      `🎯 **Smart Shopping Assistant**\n\nI'm constantly learning about local inventory, prices, and quality. Right now I can help you with:\n\n🔍 **Product Discovery**: "Show me organic options"\n💰 **Price Optimization**: "Find the cheapest rice"\n⭐ **Quality Insights**: "Best rated stores near me"\n🚚 **Delivery Planning**: "What's available for quick delivery?"\n\nWhat interests you most?`,
      
      `✨ **Rural Commerce AI**\n\nI specialize in connecting rural communities with local businesses. My capabilities include:\n\n📊 **Market Intelligence**: Real-time price tracking\n🗺️ **Hyperlocal Search**: Within 5km radius\n🎤 **Voice Commerce**: Shop hands-free\n📱 **Offline Mode**: Works without internet\n🤝 **Community Focus**: Supporting local sellers\n\nHow can I help your community today?`
    ];
    
    return {
      id: Date.now().toString(),
      sender: "ai",
      text: responses[Math.floor(Math.random() * responses.length)],
      timestamp: new Date(),
      type: "text"
    };
  };

  // Voice Recognition
  const startVoiceInput = () => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new (window as any).webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        
        // Add voice message
        const voiceMessage: Message = {
          id: Date.now().toString(),
          sender: "user",
          text: transcript,
          timestamp: new Date(),
          type: "voice"
        };
        
        setMessages(prev => [...prev, voiceMessage]);
        handleAIResponse(transcript);
        setInput("");
      };

      recognition.start();
    }
  };

  const handleAIResponse = (userText: string) => {
    setIsTyping(true);
    
    setTimeout(() => {
      const aiResponse = generateAIResponse(userText);
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1500);
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: input,
      timestamp: new Date(),
      type: "text"
    };

    setMessages(prev => [...prev, userMessage]);
    handleAIResponse(input);
    setInput("");
  };

  const handleAddToCart = (product: any) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      storeId: 1,
      storeName: product.storeName,
      category: product.category,
      originalPrice: product.originalPrice
    });
  };

  const QuickActions = () => (
    <div className="grid grid-cols-2 gap-3 mb-4">
      <button
        onClick={() => navigate("/scanner")}
        className="flex items-center space-x-2 bg-card/50 hover:bg-card/70 border border-border rounded-xl p-3 transition"
      >
        <Camera size={20} className="text-primary" />
        <span className="text-sm">Scan Product</span>
      </button>
      
      <button
        onClick={() => setInput("Show me today's deals")}
        className="flex items-center space-x-2 bg-card/50 hover:bg-card/70 border border-border rounded-xl p-3 transition"
      >
        <Sparkles size={20} className="text-yellow-400" />
        <span className="text-sm">Today's Deals</span>
      </button>
      
      <button
        onClick={() => setInput("Find fresh vegetables")}
        className="flex items-center space-x-2 bg-card/50 hover:bg-card/70 border border-border rounded-xl p-3 transition"
      >
        <Search size={20} className="text-green-400" />
        <span className="text-sm">Fresh Produce</span>
      </button>
      
      <button
        onClick={() => setChatMode(chatMode === "voice" ? "text" : "voice")}
        className="flex items-center space-x-2 bg-card/50 hover:bg-card/70 border border-border rounded-xl p-3 transition"
      >
        <Mic size={20} className="text-blue-400" />
        <span className="text-sm">Voice Mode</span>
      </button>
    </div>
  );

  const ProductSuggestion = ({ data }: { data: any[] }) => (
    <div className="space-y-3 mt-3">
      {data.map((product) => (
        <div key={product.id} className="bg-muted/30 rounded-lg p-3 border border-border">
          <div className="flex items-center space-x-3">
            <img src={product.image} alt={product.name} className="w-12 h-12 rounded-lg object-cover" />
            <div className="flex-1">
              <h4 className="font-medium text-sm">{product.name}</h4>
              <p className="text-xs text-muted-foreground">{product.storeName}</p>
              <div className="flex items-center justify-between mt-1">
                <div className="flex items-center space-x-2">
                  <span className="text-green-400 font-medium">₹{product.price}</span>
                  {product.originalPrice && (
                    <span className="text-muted-foreground line-through text-xs">₹{product.originalPrice}</span>
                  )}
                </div>
                <button
                  onClick={() => handleAddToCart(product)}
                  className="bg-primary text-primary-foreground px-2 py-1 rounded text-xs hover:bg-primary/90 transition"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-950 to-[#170e28] text-foreground flex flex-col">
      {/* Header */}
      <div className="bg-card/70 backdrop-blur-lg border-b border-border sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full bg-muted/50 hover:bg-muted transition"
          >
            <ArrowLeft size={20} />
          </button>
          
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center">
              <Bot size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-medium">AI Shopping Assistant</h1>
              <p className="text-xs text-muted-foreground">
                {chatMode === "voice" ? "🎤 Voice mode active" : "💬 Text mode"}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-xs text-muted-foreground">Online</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <QuickActions />
        
        {messages.map((message) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
          >
            <div className={`max-w-[85%] ${message.sender === "user" ? "order-1" : "order-2"}`}>
              {message.sender === "ai" && (
                <div className="flex items-center space-x-2 mb-1">
                  <div className="w-6 h-6 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center">
                    <Bot size={12} className="text-white" />
                  </div>
                  <span className="text-xs text-muted-foreground">AI Assistant</span>
                </div>
              )}
              
              <div className={`rounded-xl p-3 ${
                message.sender === "user"
                  ? "bg-primary text-primary-foreground rounded-br-sm"
                  : "bg-muted/50 text-foreground rounded-bl-sm border border-border"
              }`}>
                {message.type === "voice" && (
                  <div className="flex items-center space-x-2 mb-1">
                    <Mic size={12} className="text-blue-400" />
                    <span className="text-xs opacity-70">Voice message</span>
                  </div>
                )}
                
                <div className="whitespace-pre-line text-sm">{message.text}</div>
                
                {message.type === "product-suggestion" && message.data && (
                  <ProductSuggestion data={message.data} />
                )}
                
                <div className={`text-xs mt-2 opacity-70`}>
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          </motion.div>
        ))}

        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-muted/50 text-foreground rounded-xl rounded-bl-sm p-3 border border-border">
              <div className="flex items-center space-x-2">
                <Bot size={16} className="text-cyan-400" />
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              </div>
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-card/70 backdrop-blur-lg border-t border-border p-4">
        <div className="flex items-center space-x-3">
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder={chatMode === "voice" ? "Tap mic or type..." : "Ask me anything about local shopping..."}
              className="w-full bg-input border border-border rounded-xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-primary text-foreground placeholder-muted-foreground"
            />
            <button
              onClick={startVoiceInput}
              className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1.5 rounded-full transition ${
                isListening 
                  ? 'bg-red-500 text-white animate-pulse' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
          </div>
          
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground p-3 rounded-xl transition"
          >
            <Send size={20} />
          </button>
        </div>
        
        <div className="flex items-center justify-center mt-2 space-x-4 text-xs text-muted-foreground">
          <span>🇬🇧 English</span>
          <span>•</span>
          <span>🇮🇳 தமிழ்</span>
          <span>•</span>
          <span>🎤 Voice enabled</span>
        </div>
      </div>
    </div>
  );
}