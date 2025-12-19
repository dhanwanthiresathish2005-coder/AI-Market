import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { 
  Home, 
  Tag, 
  Store, 
  Heart, 
  Bot, 
  ShoppingBag, 
  User 
} from "lucide-react";

interface BottomNavigationProps {
  cartCount?: number;
  onChatOpen?: () => void;
}

export default function BottomNavigation({ cartCount = 0, onChatOpen }: BottomNavigationProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { 
      id: 'home', 
      icon: Home, 
      label: 'Home', 
      path: '/shopping',
      color: 'from-blue-500 to-cyan-500' 
    },
    { 
      id: 'offers', 
      icon: Tag, 
      label: 'Offers', 
      path: '/offers',
      color: 'from-orange-500 to-red-500' 
    },
    { 
      id: 'shops', 
      icon: Store, 
      label: 'Shops', 
      path: '/shops',
      color: 'from-purple-500 to-pink-500' 
    },
    { 
      id: 'wishlist', 
      icon: Heart, 
      label: 'Wishlist', 
      path: '/wishlist',
      color: 'from-pink-500 to-rose-500' 
    },
    { 
      id: 'chat', 
      icon: Bot, 
      label: 'AI Chat', 
      path: '/ai-chat',
      color: 'from-green-500 to-emerald-500' 
    },
    { 
      id: 'orders', 
      icon: ShoppingBag, 
      label: 'Orders', 
      path: '/orders',
      color: 'from-indigo-500 to-blue-500',
      badge: cartCount > 0 ? cartCount : undefined
    },
    { 
      id: 'account', 
      icon: User, 
      label: 'Account', 
      path: '/account',
      color: 'from-gray-500 to-slate-500' 
    }
  ];

  const handleNavClick = (item: any) => {
    if (item.action === 'chat') {
      onChatOpen?.();
    } else if (item.path) {
      navigate(item.path);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card/80 backdrop-blur-lg border-t border-border z-50">
      <div className="flex justify-around items-center py-2">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const active = item.path ? isActive(item.path) : false;
          
          return (
            <motion.button
              key={item.id}
              onClick={() => handleNavClick(item)}
              className="relative flex flex-col items-center justify-center p-2 min-w-[60px]"
              whileTap={{ scale: 0.95 }}
              animate={{
                y: active ? -2 : 0,
              }}
              transition={{ duration: 0.2 }}
            >
              <div className={`relative p-2 rounded-xl transition-all duration-200 ${
                active 
                  ? `bg-gradient-to-r ${item.color} shadow-lg` 
                  : 'bg-transparent hover:bg-muted/50'
              }`}>
                <Icon 
                  size={20} 
                  className={`transition-colors duration-200 ${
                    active ? 'text-white' : 'text-muted-foreground'
                  }`}
                />
                
                {/* Badge for cart count */}
                {item.badge && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </motion.div>
                )}
              </div>
              
              <span className={`text-xs mt-1 transition-colors duration-200 ${
                active ? 'text-foreground' : 'text-muted-foreground'
              }`}>
                {item.label}
              </span>
              
              {/* Active indicator */}
              {active && (
                <motion.div
                  layoutId="activeTab"
                  className={`absolute -bottom-1 w-8 h-1 rounded-full bg-gradient-to-r ${item.color}`}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}