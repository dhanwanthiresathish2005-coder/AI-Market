import React, { useState, useRef } from "react";
import { motion } from "motion/react";
import { Camera, Upload, Scan, X, CheckCircle, ShoppingCart, Star, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "./CartContext";

interface ScanResult {
  id: string;
  name: string;
  confidence: number;
  price: number;
  originalPrice?: number;
  description: string;
  category: string;
  alternatives: Array<{
    id: string;
    name: string;
    price: number;
    storeName: string;
    distance: string;
    rating: number;
    image: string;
  }>;
}

export default function ProductScanner() {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);


  const fileInputRef = useRef<HTMLInputElement>(null);  // for camera
  const fileUploadRef = useRef<HTMLInputElement>(null); // for gallery upload
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  

 const openCamera = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
    }
    setIsCameraOpen(true);
  } catch (err) {
    console.error("Camera access denied or not supported", err);
  }
};



const capturePhoto = () => {
  if (!videoRef.current || !canvasRef.current) return;
  
  const video = videoRef.current;
  const canvas = canvasRef.current;
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageData = canvas.toDataURL("image/png");
    setSelectedImage(imageData);
    performAIScan(imageData);
  }

  // Stop camera after capture
  const stream = video.srcObject as MediaStream;
  stream.getTracks().forEach(track => track.stop());
  setIsCameraOpen(false);
};



  // Mock AI scanning function
  const performAIScan = (imageData: string) => {
    setIsScanning(true);
    
    // Simulate AI processing time
    setTimeout(() => {
      // Mock scan results - in real app, this would call an AI service
      const mockResults: ScanResult[] = [
        {
          id: "scan_tomato",
          name: "Fresh Tomatoes",
          confidence: 92,
          price: 40,
          originalPrice: 50,
          description: "Fresh, locally grown tomatoes. Perfect for cooking and salads.",
          category: "Vegetables",
          alternatives: [
            {
              id: "alt1",
              name: "Organic Tomatoes",
              price: 35,
              storeName: "Ravi's Fresh Vegetables",
              distance: "0.2 km",
              rating: 4.8,
              image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200"
            },
            {
              id: "alt2", 
              name: "Premium Tomatoes",
              price: 45,
              storeName: "Green Valley Farm",
              distance: "0.5 km",
              rating: 4.6,
              image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200"
            }
          ]
        },
        {
          id: "scan_bread",
          name: "Whole Wheat Bread",
          confidence: 88,
          price: 25,
          description: "Fresh baked whole wheat bread, available daily.",
          category: "Bakery",
          alternatives: [
            {
              id: "alt3",
              name: "Artisan Bread",
              price: 30,
              storeName: "Krishnan's Bakery",
              distance: "0.8 km",
              rating: 4.9,
              image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200"
            }
          ]
        }
      ];
      
      // Randomly select a result based on the image
      const randomResult = mockResults[Math.floor(Math.random() * mockResults.length)];
      setScanResult(randomResult);
      setIsScanning(false);
    }, 2000);
  };

  const handleImageCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageData = e.target?.result as string;
        setSelectedImage(imageData);
        performAIScan(imageData);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddToCart = (product: any) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image || selectedImage || "",
      storeId: 1,
      quantity:1,
      rating: product.rating ?? 0 ,
      storeName: product.storeName || "Local Store",
      category: product.category || scanResult?.category || "General"
    });
  };

  const resetScanner = () => {
    setScanResult(null);
    setSelectedImage(null);
    setIsScanning(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-950 to-[#170e28] text-foreground">
      {/* Header */}
      <div className="bg-card/70 backdrop-blur-lg border-b border-border sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full bg-muted/50 hover:bg-muted transition"
          >
            <X size={20} />
          </button>
          <h1 className="text-xl font-medium">AI Product Scanner</h1>
          <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center">
            <Scan size={20} className="text-white" />
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Scanner UI */}
        {!scanResult && !isScanning && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-6"
          >
            <div className="space-y-4">
              <div className="w-24 h-24 mx-auto bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center">
                <Camera size={48} className="text-white" />
              </div>
              <h2 className="text-2xl font-medium">Scan Any Product</h2>
              <p className="text-muted-foreground">
                Use AI to identify products and find the best local deals instantly
              </p>
            </div>

            {/* Selected Image Preview */}
            {selectedImage && (
              <div className="relative w-48 h-48 mx-auto rounded-xl overflow-hidden border border-border">
                <img src={selectedImage} alt="Selected" className="w-full h-full object-cover" />
              </div>
            )}

            {/* Action Buttons */}
            
            <div className="grid grid-cols-1 gap-4 max-w-md mx-auto">
              {/* Take Photo Button */}
<button
  onClick={openCamera}
  className="flex items-center justify-center space-x-3 bg-primary hover:bg-primary/90 text-primary-foreground py-4 px-6 rounded-xl transition"
>
  <Camera size={20} />
  <span>Take Photo</span>
</button>

{/* Upload Image Button */}
<button
  onClick={() => fileUploadRef.current?.click()}
  className="flex items-center justify-center space-x-3 bg-muted hover:bg-muted/80 text-foreground py-4 px-6 rounded-xl transition"
>
  <Upload size={20} />
  <span>Upload Image</span>
</button>

{/* Hidden Inputs */}
<input
  type="file"
  ref={fileInputRef}
  onChange={handleImageCapture}
  accept="image/*"
  capture="environment" // important for opening camera
  className="hidden"
/>

<input
  type="file"
  ref={fileUploadRef}
  onChange={handleImageCapture}
  accept="image/*"
  className="hidden"
/>
</div>

            {/* How it works */}
            <div className="bg-card/50 backdrop-blur-sm rounded-xl p-6 border border-border mt-8">
              <h3 className="text-lg font-medium mb-4 text-center">How It Works</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="space-y-2">
                  <div className="w-12 h-12 mx-auto bg-cyan-500/20 rounded-full flex items-center justify-center">
                    <Camera size={24} className="text-cyan-400" />
                  </div>
                  <h4 className="font-medium">1. Capture</h4>
                  <p className="text-sm text-muted-foreground">Take a photo of any product</p>
                </div>
                <div className="space-y-2">
                  <div className="w-12 h-12 mx-auto bg-blue-500/20 rounded-full flex items-center justify-center">
                    <Scan size={24} className="text-blue-400" />
                  </div>
                  <h4 className="font-medium">2. Analyze</h4>
                  <p className="text-sm text-muted-foreground">AI identifies the product</p>
                </div>
                <div className="space-y-2">
                  <div className="w-12 h-12 mx-auto bg-purple-500/20 rounded-full flex items-center justify-center">
                    <ShoppingCart size={24} className="text-purple-400" />
                  </div>
                  <h4 className="font-medium">3. Shop</h4>
                  <p className="text-sm text-muted-foreground">Find best local prices</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}


        {isCameraOpen && (
  <div className="w-full max-w-md mx-auto mt-4">
    <video
      ref={videoRef}
      className="w-full h-64 object-cover rounded-xl border border-border"
      autoPlay
      playsInline
    />
    <button
      onClick={capturePhoto}
      className="mt-4 bg-primary text-white px-4 py-2 rounded-xl"
    >
      Capture
    </button>
    <canvas ref={canvasRef} className="hidden" />
  </div>
)}


        {/* Scanning State */}
        {isScanning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center space-y-6"
          >
            <div className="relative">
              {selectedImage && (
                <div className="w-64 h-64 mx-auto rounded-xl overflow-hidden border border-border">
                  <img src={selectedImage} alt="Scanning" className="w-full h-full object-cover" />
                </div>
              )}
              
              {/* Scanning overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-blue-600/20 rounded-xl">
                <div className="flex items-center justify-center h-full">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-medium">AI Analysis in Progress...</h3>
              <p className="text-muted-foreground">Identifying product and finding local matches</p>
            </div>

            <div className="flex justify-center space-x-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }}
                  className="w-2 h-2 bg-cyan-400 rounded-full"
                />
              ))}
            </div>
          </motion.div>
        )}

        {/* Results */}
        {scanResult && !isScanning && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Scan Result Header */}
            <div className="bg-card/70 backdrop-blur-sm rounded-xl p-6 border border-border">
              <div className="flex items-center space-x-3 mb-4">
                <CheckCircle className="text-green-400" size={24} />
                <h3 className="text-xl font-medium">Product Identified</h3>
                <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded-full text-sm">
                  {scanResult.confidence}% match
                </span>
              </div>
              
              <div className="flex space-x-4">
                {selectedImage && (
                  <img src={selectedImage} alt="Scanned" className="w-20 h-20 rounded-lg object-cover" />
                )}
                <div className="flex-1">
                  <h4 className="text-lg font-medium">{scanResult.name}</h4>
                  <p className="text-muted-foreground text-sm">{scanResult.description}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <span className="text-2xl font-bold text-green-400">₹{scanResult.price}</span>
                    {scanResult.originalPrice && (
                      <span className="text-muted-foreground line-through">₹{scanResult.originalPrice}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Local Alternatives */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Available Nearby</h3>
              
              {scanResult.alternatives.map((alt, index) => (
                <motion.div
                  key={alt.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card/50 backdrop-blur-sm rounded-xl p-4 border border-border"
                >
                  <div className="flex items-center space-x-4">
                    <img src={alt.image} alt={alt.name} className="w-16 h-16 rounded-lg object-cover" />
                    
                    <div className="flex-1">
                      <h4 className="font-medium">{alt.name}</h4>
                      <p className="text-sm text-muted-foreground">{alt.storeName}</p>
                      
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center space-x-3">
                          <span className="text-lg font-bold text-green-400">₹{alt.price}</span>
                          <div className="flex items-center space-x-1">
                            <Star className="text-yellow-400 fill-current" size={12} />
                            <span className="text-sm">{alt.rating}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                            <MapPin size={12} />
                            <span>{alt.distance}</span>
                          </div>
                          <button
                            onClick={() => handleAddToCart(alt)}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground px-3 py-1.5 rounded-lg text-sm transition flex items-center space-x-1"
                          >
                            <ShoppingCart size={14} />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={resetScanner}
                className="bg-muted hover:bg-muted/80 text-foreground py-3 px-6 rounded-xl transition"
              >
                Scan Another
              </button>
              <button
                onClick={() => navigate("/shopping")}
                className="bg-primary hover:bg-primary/90 text-primary-foreground py-3 px-6 rounded-xl transition"
              >
                Browse More
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}