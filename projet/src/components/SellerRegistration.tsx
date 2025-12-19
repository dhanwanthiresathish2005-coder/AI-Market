import React, { useState,useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate,useLocation } from "react-router-dom";
import {
  Camera,
  MapPin,
  Phone,
  Mail,
  Store,
  Tag,
  Clock,
  Upload,
  Mic,
  MicOff,
  ArrowLeft,
} from "lucide-react";
import axios from "axios";


interface FormDataType {
  storeName: string;
  ownerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  pincode: string;
  category: string;
  description: string;
  businessHours: { open: string; close: string };
  businessLicense: File | null;
  storePhoto: File | null;
  ownerPhoto: File | null;
}
interface FormDataType {
  storeName: string;
  ownerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  pincode: string;
  category: string;
  description: string;
  businessHours: { open: string; close: string };
  businessLicense: File | null;
  storePhoto: File | null;
  ownerPhoto: File | null;
  latitude?: number;
  longitude?: number;
}


export default function SellerRegistration() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isListening, setIsListening] = useState(false);
  
  
  const [aiTips, setAiTips] = useState("");
  const [formData, setFormData] = useState<FormDataType>({
    storeName: "",
    ownerName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    pincode: "",
    category: "",
    description: "",
    businessHours: { open: "09:00", close: "18:00" },
    businessLicense: null,
    storePhoto: null,
    ownerPhoto: null,
  });

  const categories = [
    { id: "vegetables", name: "Vegetables & Fruits", icon: "🥬", color: "bg-green-500" },
    { id: "clothing", name: "Clothing & Fashion", icon: "👕", color: "bg-purple-500" },
    { id: "bakery", name: "Bakery & Food", icon: "🍞", color: "bg-orange-500" },
    { id: "handicrafts", name: "Handicrafts & Art", icon: "🎨", color: "bg-pink-500" },
    { id: "electronics", name: "Electronics", icon: "📱", color: "bg-blue-500" },
    { id: "general", name: "General Store", icon: "🏪", color: "bg-gray-500" },
  ];

  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

const fetchLocation = () => {
  if (!navigator.geolocation) {
    alert("Geolocation not supported by your browser.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      setLocation({ lat: latitude, lng: longitude });
      setFormData((prev) => ({ ...prev, latitude, longitude }));
      setAiTips(`📍 Location captured: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
    },
    (error) => {
      console.error(error);
      alert("Unable to fetch location. Please try again or enter manually.");
    },
    { enableHighAccuracy: true }
  );
};




  const startVoiceInput = (field: keyof FormDataType) => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Voice input not supported in this browser.");
      return;
    }
    try {
      const recognition = new (window as any).webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setFormData((prev) => ({ ...prev, [field]: transcript }));
        setAiTips(`🤖 Voice input captured: "${transcript}"`);
      };

      recognition.start();
    } catch (err) {
      alert("Voice input failed. Try again.");
      console.error(err);
    }
  };

  const getAITip = (step: number) => {
    const tips: { [key: number]: string } = {
      1: "💡 Choose a catchy store name and owner info!",
      2: "📍 Accurate location helps customers find you.",
      3: "🏷️ Choose the right category and describe your store.",
      4: "📄 Upload clear photos & documents for trust.",
    };
    return tips[step] || "";
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: keyof FormDataType) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, [field]: file }));
      setAiTips(`✅ ${field} uploaded successfully!`);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.storeName && formData.ownerName && formData.phone;
      case 2:
        return formData.address && formData.city && formData.pincode;
      case 3:
        return formData.category !== "";
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (canProceed() && currentStep < 4) {
      setCurrentStep(currentStep + 1);
      setAiTips(getAITip(currentStep + 1));
    } else if (!canProceed()) {
      alert("Please fill all required fields before proceeding.");
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setAiTips(getAITip(currentStep - 1));
    }
  };

  
const handleSubmit = async () => {
  if (!canProceed()) {
    alert("Please fill all required fields before submitting.");
    return;
  }

  try {
    const formDataToSend = new FormData();

    formDataToSend.append("storeName", formData.storeName);
    formDataToSend.append("ownerName", formData.ownerName);
    formDataToSend.append("email", formData.email || "");
    formDataToSend.append("phone", formData.phone);
    formDataToSend.append("address", formData.address);
    formDataToSend.append("city", formData.city || "");
    formDataToSend.append("pincode", formData.pincode || "");
    formDataToSend.append("category", formData.category || "");
    formDataToSend.append("description", formData.description || "");
    formDataToSend.append("businessHoursOpen", formData.businessHours.open);
    formDataToSend.append("businessHoursClose", formData.businessHours.close);
      // ✅ Add location info before sending
  formDataToSend.append("latitude", formData.latitude?.toString() || "");
  formDataToSend.append("longitude", formData.longitude?.toString() || "");

    if (formData.storePhoto) formDataToSend.append("storePhoto", formData.storePhoto);
    if (formData.ownerPhoto) formDataToSend.append("ownerPhoto", formData.ownerPhoto);
    if (formData.businessLicense) formDataToSend.append("businessLicense", formData.businessLicense);

    const res = await axios.post(
      "http://10.134.191.89:8080/api/sellers/register",
      formDataToSend,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

    const savedSeller = res.data;

    // ✅ Store seller info properly
    if (savedSeller?.id) {
      localStorage.setItem("currentSellerId", savedSeller.id.toString());
    }

    localStorage.setItem("sellerInfo", JSON.stringify(savedSeller));

    if (savedSeller.stores && savedSeller.stores.length > 0) {
      localStorage.setItem("storeInfo", JSON.stringify(savedSeller.stores[0]));
    }

    alert("✅ Seller and Store created successfully!");

    // ✅ Include sellerKey in URL too
    navigate(`/seller-dashboard?sellerKey=${savedSeller.id}`);

  } catch (err: any) {
    console.error(err);
    alert("❌ Failed to register seller/store. Check console.");
  }
};


 



  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl text-center text-gray-800">Basic Information</h2>
            <div className="space-y-4">
              {/* Store Name */}
              <div>
                <label className="block text-gray-700 mb-2">Store Name *</label>
                <div className="relative">
                  <Store className="absolute left-3 top-3 text-gray-400" size={20} />
                  <input
                    type="text"
                    name="storeName"
                    placeholder="Store Name"
                    className="border p-2 rounded w-full mb-3 pl-10"
                    value={formData.storeName}
                    onChange={handleInputChange}
                  />
                  <button
                    type="button"
                    onClick={() => startVoiceInput("storeName")}
                    className={`absolute right-2 top-2 p-1 rounded-full ${
                      isListening ? "bg-red-500 text-white animate-pulse" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                  </button>
                </div>
              </div>

              {/* Owner Name */}
              <div>
                <label className="block text-gray-700 mb-2">Owner Name *</label>
                <input
                  type="text"
                  name="ownerName"
                  placeholder="Owner Name"
                  className="border p-2 rounded w-full mb-3"
                  value={formData.ownerName}
                  onChange={handleInputChange}
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-gray-700 mb-2">Phone Number *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 text-gray-400" size={20} />
                  <input
                    type="text"
                    name="phone"
                    placeholder="Phone Number"
                    className="border p-2 rounded w-full mb-3 pl-10"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-gray-700 mb-2">Email (Optional)</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email (optional)"
                    className="border p-2 rounded w-full mb-3 pl-10"
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
  return (
    <div className="space-y-6">
      <h2 className="text-2xl text-center text-gray-800">Location Details</h2>
      <div className="space-y-4">
        {/* Address */}
        <div>
          <label className="block text-gray-700 mb-2">Full Address *</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 text-gray-400" size={20} />
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="Enter complete address"
              rows={3}
              className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={() => startVoiceInput("address")}
              className={`absolute right-2 top-2 p-1 rounded-full ${
                isListening ? "bg-red-500 text-white animate-pulse" : "bg-gray-100 text-gray-600"
              }`}
            >
              {isListening ? <MicOff size={20} /> : <Mic size={20} />}
            </button>
          </div>
        </div>

        {/* City & Pincode */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 mb-2">City *</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              placeholder="City"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">PIN Code *</label>
            <input
              type="text"
              name="pincode"
              value={formData.pincode}
              onChange={handleInputChange}
              placeholder="123456"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Location Button */}
        <div className="text-center mt-4">
          <button
            type="button"
            onClick={fetchLocation}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:from-blue-600 hover:to-indigo-700 transition"
          >
            📍 Use Current Location
          </button>

          {location && (
            <p className="mt-2 text-green-600 text-sm">
              Location Captured: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
            </p>
          )}
        </div>
      </div>
    </div>
  );

      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl text-center text-gray-800">Business Details</h2>

            {/* Category */}
            <div>
              <label className="block text-gray-700 mb-2">Store Category *</label>
              <div className="grid grid-cols-2 gap-3">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, category: cat.id }))}
                    className={`p-4 rounded-lg border-2 transition ${
                      formData.category === cat.id
                        ? `${cat.color} text-white border-transparent`
                        : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="text-2xl mb-1">{cat.icon}</div>
                    <div className="text-sm">{cat.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-gray-700 mb-2">Store Description</label>
              <div className="relative">
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Tell customers about your store..."
                  rows={4}
                  className="w-full px-4 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => startVoiceInput("description")}
                  className={`absolute right-2 top-2 p-1 rounded-full ${
                    isListening ? "bg-red-500 text-white animate-pulse" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                </button>
              </div>
            </div>

            {/* Business Hours */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 mb-2">Opening Time</label>
                <input
                  type="time"
                  value={formData.businessHours.open}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      businessHours: { ...prev.businessHours, open: e.target.value },
                    }))
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-2">Closing Time</label>
                <input
                  type="time"
                  value={formData.businessHours.close}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      businessHours: { ...prev.businessHours, close: e.target.value },
                    }))
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl text-center text-gray-800">Upload Documents</h2>

            {/* Store Photo */}
            <div>
              <label className="block text-gray-700 mb-2">Store Photo *</label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "storePhoto")}
                  className="hidden"
                  id="store-photo"
                />
                <label htmlFor="store-photo" className="cursor-pointer">
                  <Camera className="mx-auto text-gray-400 mb-2" size={32} />
                  <p className="text-gray-600">Click to upload store photo</p>
                  {formData.storePhoto && (
                    <img
                      src={URL.createObjectURL(formData.storePhoto)}
                      alt="Store"
                      className="mx-auto mt-2 w-32 h-32 object-cover rounded"
                    />
                  )}
                </label>
              </div>
            </div>

            {/* Owner Photo */}
            <div>
              <label className="block text-gray-700 mb-2">Owner Photo (Optional)</label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "ownerPhoto")}
                  className="hidden"
                  id="owner-photo"
                />
                <label htmlFor="owner-photo" className="cursor-pointer">
                  <Upload className="mx-auto text-gray-400 mb-2" size={32} />
                  <p className="text-gray-600">Upload your photo</p>
                  {formData.ownerPhoto && (
                    <img
                      src={URL.createObjectURL(formData.ownerPhoto)}
                      alt="Owner"
                      className="mx-auto mt-2 w-32 h-32 object-cover rounded"
                    />
                  )}
                </label>
              </div>
            </div>

            {/* Business License */}
            <div>
              <label className="block text-gray-700 mb-2">Business License (Optional)</label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileUpload(e, "businessLicense")}
                  className="hidden"
                  id="business-license"
                />
                <label htmlFor="business-license" className="cursor-pointer">
                  <Tag className="mx-auto text-gray-400 mb-2" size={32} />
                  <p className="text-gray-600">Upload business license</p>
                  {formData.businessLicense && (
                    <p className="text-green-600 mt-2">✅ {formData.businessLicense.name}</p>
                  )}
                </label>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-lg">
        <div className="flex items-center justify-between p-4">
          <button
            onClick={() => navigate("/")}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          <h1 className="text-xl text-gray-800">Seller Registration</h1>
          <div className="text-sm text-gray-600">Step {currentStep}/4</div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 h-2">
          <div
            className="bg-gradient-to-r from-cyan-500 to-blue-600 h-2 transition-all duration-300"
            style={{ width: `${(currentStep / 4) * 100}%` }}
          />
        </div>

        {/* AI Tips */}
        {aiTips && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-blue-100 to-purple-100 p-3 text-center"
          >
            <div className="flex items-center justify-center space-x-2 text-gray-700">{aiTips}</div>
          </motion.div>
        )}
      </div>

      {/* Form Content */}
      <div className="max-w-3xl mx-auto p-6">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          {renderStep()}

          <div className="flex justify-between mt-8">
            <button
              onClick={prevStep}
              disabled={currentStep === 1}
              className="px-6 py-3 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400"
            >
              Previous
            </button>

            {currentStep === 4 ? (
              <button
                onClick={handleSubmit}
                className="px-8 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition"
              >
                Create Store
              </button>
            ) : (
              <button
                onClick={nextStep}
                className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition"
              >
                Next
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
