import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Store, Globe, Smartphone, TrendingUp, Users, Star } from "lucide-react";

export default function HomePage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Globe size={32} />,
      title: "Instant Website",
      description: "Get your store website ready in minutes without any technical knowledge",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: <Smartphone size={32} />,
      title: "Mobile Friendly",
      description: "Your store automatically works perfectly on all devices",
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: <TrendingUp size={32} />,
      title: "Sales Analytics",
      description: "Track your business growth with easy-to-understand reports",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: <Users size={32} />,
      title: "Customer Management",
      description: "Manage orders, reviews, and customer relationships effortlessly",
      color: "from-orange-500 to-red-500"
    }
  ];

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 via-white to-purple-50 font-sans">
      {/* Header */}
      <header className="bg-white shadow-lg w-full">
        <div className="max-w-screen-xl mx-auto px-8 py-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-2 rounded-xl">
              <Store className="text-white" size={24} />
            </div>
            <h1 className="text-2xl text-gray-800 font-bold">StoreBuilder</h1>
          </div>
          <button
  onClick={() => navigate("/seller-entry")}
  className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-full hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg"
>
  Start Selling
</button>

        </div>
      </header>

    {/* Hero Section */}
<section className="max-w-6xl mx-auto px-4 py-24">
  <div className="grid lg:grid-cols-2 gap-12 items-center">
    
    {/* Left Text */}
    <motion.div
  initial={{ opacity: 0, x: -50 }}
  animate={{ opacity: 1, x: 0 }}
  transition={{ duration: 0.8 }}
>
  <h2 className="text-6xl lg:text-7xl font-extrabold mb-6 leading-tight text-gray-800">
    Create Your Online Store in{" "}
    <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
      Minutes
    </span>
  </h2>
  <p className="text-xl lg:text-2xl text-gray-600 mb-8 leading-relaxed">
    No technical skills needed. Just register your business details and get a professional website that grows your sales.
  </p>
  <div className="flex flex-col sm:flex-row gap-4">
    <button
      onClick={() => navigate("/seller-registration")}
      className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-full text-lg hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg"
    >
      Get Started Free
    </button>
    <button
      onClick={() => navigate("/store/demo")}
      className="bg-white text-blue-600 px-8 py-4 rounded-full text-lg hover:scale-105 transition-all shadow-lg"
    >
      View Demo Store
    </button>
  </div>
</motion.div>

    
    {/* Right Mockup */}
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="relative"
    >
      <motion.div
        animate={{ y: [0, -15, 0] }}  // up and down float
        transition={{
          duration: 3,
          repeat: Infinity,
          repeatType: "loop",
          ease: "easeInOut"
        }}
        className="bg-gradient-to-r from-blue-500 to-purple-600 p-8 rounded-2xl shadow-2xl"
      >
        <div className="bg-white rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-green-500 rounded-full"></div>
            <div className="w-8 h-8 bg-yellow-500 rounded-full"></div>
            <div className="w-8 h-8 bg-red-500 rounded-full"></div>
          </div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-32 bg-gradient-to-r from-blue-100 to-purple-100 rounded"></div>
            <div className="flex space-x-2">
              <div className="h-8 bg-blue-500 rounded flex-1"></div>
              <div className="h-8 bg-purple-500 rounded flex-1"></div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
    
  </div>
</section>

      {/* Features Section */}
      <section className="w-full bg-white py-20">
        <div className="max-w-screen-xl mx-auto px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h3 className="text-4xl lg:text-5xl mb-4 text-gray-800 font-bold">Everything You Need to Succeed</h3>
            <p className="text-xl lg:text-2xl text-gray-600 max-w-3xl mx-auto">
              Our platform provides all the tools small business owners need to create and manage their online presence.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center group"
              >
                <div
                  className={`bg-gradient-to-r ${feature.color} p-6 rounded-2xl text-white inline-block mb-4 group-hover:scale-110 transition-transform`}
                >
                  {feature.icon}
                </div>
                <h4 className="text-xl mb-3 text-gray-800 font-semibold">{feature.title}</h4>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="w-full bg-gradient-to-br from-blue-50 to-purple-50 py-20">
        <div className="max-w-screen-xl mx-auto px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h3 className="text-4xl lg:text-5xl mb-4 text-gray-800 font-bold">Join Thousands of Successful Sellers</h3>
            <p className="text-xl lg:text-2xl text-gray-600">See how our platform helped small businesses grow</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                name: "Priya's Handicrafts",
                growth: "300% sales increase",
                quote: "I went from local sales to customers across India!",
                category: "Handicrafts",
                rating: 4.8
              },
              {
                name: "Fresh Vegetables Co.",
                growth: "50+ daily orders",
                quote: "Managing my vegetable business is now so easy.",
                category: "Vegetables",
                rating: 4.9
              },
              {
                name: "Style Junction",
                growth: "200+ products online",
                quote: "My clothing store reaches customers 24/7 now.",
                category: "Fashion",
                rating: 4.7
              }
            ].map((story, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white p-6 rounded-2xl shadow-lg"
              >
                <div className="flex items-center space-x-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={`${i < Math.floor(story.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                    />
                  ))}
                  <span className="text-sm text-gray-600 ml-2">{story.rating}</span>
                </div>
                <h4 className="text-lg mb-2 text-gray-800 font-semibold">{story.name}</h4>
                <p className="text-green-600 mb-3">{story.growth}</p>
                <p className="text-gray-600 italic">"{story.quote}"</p>
                <div className="mt-4">
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                    {story.category}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-20">
        <div className="max-w-screen-md mx-auto px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h3 className="text-4xl lg:text-5xl mb-6 font-bold">Ready to Start Your Online Journey?</h3>
            <p className="text-xl lg:text-2xl mb-8 opacity-90">
              Join thousands of sellers who've already built their dream stores. No monthly fees, no hidden costs.
            </p>
            <button
              onClick={() => navigate("/seller-registration")}
              className="bg-white text-blue-600 px-8 py-4 rounded-full text-lg hover:bg-gray-100 transition-all shadow-lg"
            >
              Create Your Store Now
            </button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full bg-gray-800 text-white py-12">
        <div className="max-w-screen-xl mx-auto px-8 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-2 rounded-xl">
              <Store className="text-white" size={20} />
            </div>
            <span className="text-xl font-bold">StoreBuilder</span>
          </div>
          <p className="text-gray-400">
            Empowering small businesses to succeed online. Built with ❤️ for Indian entrepreneurs.
          </p>
        </div>
      </footer>
    </div>
  );
}