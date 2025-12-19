import React, { useState, useEffect } from "react";
import { motion } from "motion/react"; 
import { useNavigate } from "react-router-dom";
import { ShoppingBag, DollarSign, Truck, Store, HelpCircle } from "lucide-react";
import AIChatBox from "./AIChatBox";

// Type for trail points
type TrailPoint = { x: number; y: number; opacity: number };
type Language = "EN" | "TA";

/**
 * Renders the moving 'jet' with a fading trail, orbiting the center of the screen.
 * Logic is adapted from the original Welcome.jsx file.
 */
function JetWithTrail() {
  const [position, setPosition] = React.useState({ x: 0, y: 0 }); 
  const [trail, setTrail] = React.useState<TrailPoint[]>([]); 
  const [color, setColor] = React.useState("#38bdf8");

  React.useEffect(() => {
    const colors = ["#38bdf8", "#22c55e", "#6366f1", "#8b5cf6"];
    let angle = 0;
    
    // Use 40% of window size for the orbit radius to ensure visibility 
    const orbitScale = 0.4; 
    const radiusX = window.innerWidth * orbitScale; 
    const radiusY = window.innerHeight * orbitScale; 
    
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    
    const loopDuration = 8000;
    let startTime = performance.now();

    const animate = (time: number) => {
      const elapsed = time - startTime;
      angle = (elapsed / loopDuration) * 2 * Math.PI;

      const x = centerX + radiusX * Math.cos(angle);
      const y = centerY + radiusY * Math.sin(angle);
      
      // Offset by half the ball size (approx 6px for 6x6 ball) to center it on the calculated point
      const centeredX = x - 6; 
      const centeredY = y - 6; 
      
      setPosition({ x: centeredX, y: centeredY }); 

      // 🛑 FIXED: Slices the array before passing the result to setTrail 🛑
      setTrail((t) => [...t, { x: centeredX, y: centeredY, opacity: 1 }].slice(-60) as TrailPoint[]); 

      if (elapsed >= loopDuration) {
        setColor(colors[Math.floor(Math.random() * colors.length)]);
        startTime = time;
        setTrail([]);
      }

      requestAnimationFrame(animate);
    };

    const requestId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestId);
  }, []);

  // Removed the explicit z-index from the parent to rely on the surrounding context
  return (
    <div className="absolute inset-0 pointer-events-none"> 
      {trail.map((p, idx) => (
        <div
          key={idx}
          className="absolute w-3 h-3 rounded-full blur-md"
          style={{ left: p.x, top: p.y, opacity: p.opacity, backgroundColor: color }}
        />
      ))}
      <div
        className="absolute w-6 h-6 rounded-full shadow-xl"
        style={{ left: position.x, top: position.y, backgroundColor: color }}
      />
    </div>
  );
}


export default function WelcomeScreen() {
  const [language, setLanguage] = useState<Language>("EN");
  const [chatOpen, setChatOpen] = useState(false);
  const navigate = useNavigate();

  const texts = {
    EN: {
      title: "Welcome to Shop360",
      tagline: "AI-Powered Hyperlocal Marketplace",
      shop: "Shop Local",
      shopDesc: "Discover nearby sellers and unique products.",
      price: "Best Prices",
      priceDesc: "Get affordable deals directly from local sellers.",
      delivery: "Fast Delivery",
      deliveryDesc: "Quick delivery to your doorstep.",
      sell: "Start Selling",
      sellDesc: "Easily list your products and reach buyers.",
      shopNow: "Start Shopping",
      sellNow: "Start Selling",
      help: "Need AI Help?",
    },
    TA: {
      title: "ஷாப்360",
      tagline: "ஏஐ சார்ந்த ஹைப்பர்லோகல் சந்தை",
      shop: "உள்ளூரில் வாங்க",
      shopDesc: "அருகிலுள்ள விற்பனையாளர்களையும் பொருட்களையும் கண்டறியுங்கள்.",
      price: "சிறந்த விலை",
      priceDesc: "உள்ளூர் விற்பனையாளர்களிடமிருந்து நேரடியாக சலுகைகள் பெறுங்கள்.",
      delivery: "வேகமான டெலிவரி",
      deliveryDesc: "உங்கள் வீட்டு வாசலுக்கு விரைவான டெலிவரி.",
      sell: "விற்கத் தொடங்குங்கள்",
      sellDesc: "உங்கள் பொருட்களை எளிதில் பட்டியலிட்டு விற்பனை செய்யுங்கள்.",
      shopNow: "வாங்க தொடங்குங்கள்",
      sellNow: "விற்க தொடங்குங்கள்",
      help: "ஏஐ உதவி வேண்டுமா?",
    },
  };

  const features = [
    { icon: <ShoppingBag size={32} />, title: texts[language].shop, desc: texts[language].shopDesc, gradient: "linear-gradient(90deg, #38bdf8, #06b6d4)" },
    { icon: <DollarSign size={32} />, title: texts[language].price, desc: texts[language].priceDesc, gradient: "linear-gradient(90deg, #22c55e, #a3e635)" },
    { icon: <Truck size={32} />, title: texts[language].delivery, desc: texts[language].deliveryDesc, gradient: "linear-gradient(90deg, #6366f1, #a855f7)" },
    { icon: <Store size={32} />, title: texts[language].sell, desc: texts[language].sellDesc, gradient: "linear-gradient(90deg, #8b5cf6, #ec4899)" },
  ];

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-between bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white overflow-hidden px-6 py-8">
      
      {/* 🛑 JetWithTrail component placed here 🛑 */}
      <JetWithTrail />

      <div className="absolute inset-0 -z-10">
        {[...Array(40)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 bg-cyan-400 rounded-full opacity-70"
            initial={{ x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight }}
            animate={{ y: [null, -10, 10, -10], opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 5 + Math.random() * 5 }}
          />
        ))}
      </div>

      <button
        onClick={() => setLanguage(language === "EN" ? "TA" : "EN")}
        className="absolute top-5 right-5 px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 shadow-lg hover:scale-105 transition"
      >
        {language === "EN" ? "தமிழ்" : "EN"}
      </button>

      <div className="flex flex-col items-center mt-8">
        <motion.h1
          className="text-4xl md:text-6xl text-center bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          {texts[language].title}
        </motion.h1>
        <motion.p
          className="mt-2 text-base md:text-xl text-cyan-300 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
        >
          {texts[language].tagline}
        </motion.p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6 w-full max-w-6xl mt-6 flex-grow">
        {features.map((feature, index) => (
          <div key={index} className="relative rounded-2xl overflow-hidden group h-40 sm:h-48 md:h-52 lg:h-56">
            <div className="absolute inset-0 rounded-2xl p-[2px] opacity-80 group-hover:opacity-100 transition" style={{ background: feature.gradient }} />
            <div className="relative z-10 p-6 sm:p-8 bg-white/10 backdrop-blur-lg rounded-2xl h-full flex flex-col justify-center">
              {feature.icon}
              <h3 className="mt-4 text-lg md:text-xl">{feature.title}</h3>
              <p className="mt-2 text-sm md:text-base opacity-80">{feature.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <motion.button
          whileHover={{ scale: 1.05 }}
          onClick={() => navigate("/buyer-registration")}
          className="px-6 py-3 rounded-full bg-gradient-to-r from-cyan-400 to-blue-600 text-black shadow-lg hover:shadow-cyan-500/50"
        >
          {texts[language].shopNow}
        </motion.button>
         {/* Start Selling → SellerRegistration */}
       <motion.button
  whileHover={{ scale: 1.05 }}
  onClick={() => {
    // mock sellerId (later set after real registration/login)
    const sellerId = "demo-123"; 
    localStorage.setItem("sellerId", sellerId); // store sellerId persistently
    navigate("/seller-home"); // go to seller home
  }}
  className="px-6 py-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-black shadow-lg hover:shadow-pink-500/50"
>
  {texts[language].sellNow}
</motion.button>


      </div>

      <div className="mt-6 mb-4 text-center">
        <button
          onClick={() => setChatOpen(true)}
          className="flex items-center justify-center space-x-2 text-cyan-400 hover:text-cyan-300 transition mx-auto"
        >
          <HelpCircle size={20} />
          <span>{texts[language].help}</span>
        </button>
      </div>

      <AIChatBox isOpen={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
}