import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Send, Mic, MicOff } from "lucide-react";

interface AIChatBoxProps {
  isOpen: boolean;
  onClose: () => void;
  products?: any[];
  stores?: any[];
}

export default function AIChatBox({ isOpen, onClose, products = [], stores = [] }: AIChatBoxProps) {
  const [messages, setMessages] = useState([
    { 
      sender: "ai", 
      text: "👋 Hello! I'm your AI shopping assistant. I can help you find local products, suggest deals, or answer questions about nearby stores. What are you looking for today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);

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
      };

      recognition.start();
    }
  };

  const generateAIResponse = (userInput: string) => {
    const lowerInput = userInput.toLowerCase();
    // Your existing AI logic here...
    const generalResponses = [
      `🤖 That's interesting! I'm here to help you discover local products and stores. Try asking me about vegetables, clothing, deals, or nearby shops!`,
      `🛍️ I'd love to help you shop locally! What specific product are you looking for? I know all the best local sellers.`,
      `🌟 Let me help you find exactly what you need from our amazing local marketplace. What's on your shopping list today?`,
      `💡 Pro tip: Try searching for "deals", "trending", or specific products like "vegetables" to see personalized recommendations!`
    ];
    return generalResponses[Math.floor(Math.random() * generalResponses.length)];
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input, timestamp: new Date() };
    setMessages((prev) => [...prev, userMessage]);
    setTyping(true);

    setTimeout(() => {
      const aiResponse = generateAIResponse(input);
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: aiResponse, timestamp: new Date() },
      ]);
      setTyping(false);
    }, 1000 + Math.random() * 1500);

    setInput("");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black z-40"
            onClick={onClose}
          />

          {/* Chat Box */}
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ duration: 0.3 }}
            className="fixed bottom-4 right-4 bg-card rounded-xl shadow-2xl max-w-sm w-full max-h-[80vh] flex flex-col overflow-hidden border border-border backdrop-blur-lg z-50"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-cyan-500 to-blue-600 p-4 text-white">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">🤖</div>
                  <div>
                    <h3 className="text-sm">AI Shopping Assistant</h3>
                    <p className="text-xs text-white/80">Local marketplace expert</p>
                  </div>
                </div>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-white/20 transition">
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="p-3 bg-muted/50 border-b border-border">
              <p className="text-xs text-muted-foreground mb-2">Quick suggestions:</p>
              <div className="flex flex-wrap gap-1">
                {["Show deals", "Find vegetables", "Trending items", "Nearby stores"].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setInput(suggestion)}
                    className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full hover:bg-primary/20 transition"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 p-3 overflow-y-auto space-y-3 text-sm">
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] p-2 rounded-lg ${
                      msg.sender === "user"
                        ? "bg-primary text-primary-foreground rounded-br-none"
                        : "bg-muted text-muted-foreground rounded-bl-none"
                    }`}
                  >
                    <div className="whitespace-pre-line">{msg.text}</div>
                    <div className={`text-xs mt-1 ${msg.sender === "user" ? "text-primary-foreground/70" : "text-muted-foreground/70"}`}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </motion.div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="bg-muted text-muted-foreground p-2 rounded-lg rounded-bl-none">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-border bg-card/50">
              <div className="flex space-x-2">
                <div className="flex-1 flex">
                  <input
                    type="text"
                    className="flex-1 px-3 py-2 border border-border rounded-l-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm bg-input text-foreground"
                    placeholder="Ask about products, deals, stores..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  />
                  <button
                    onClick={startVoiceInput}
                    className={`px-3 border-t border-r border-b border-border hover:bg-muted/50 transition ${isListening ? 'bg-red-500/20 text-red-400' : 'text-muted-foreground'}`}
                  >
                    {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                  </button>
                </div>
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="bg-primary text-primary-foreground p-2 rounded-lg hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
