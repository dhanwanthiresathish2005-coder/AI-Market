package com.projet.backend.controller;

import com.projet.backend.model.Buyer;
import com.projet.backend.model.Seller; // ADDED BACK
import com.projet.backend.repository.BuyerRepository;
import com.projet.backend.repository.SellerRepository; // ADDED BACK
import com.projet.backend.util.JwtUtil;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCrypt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List; // ADDED BACK
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors; // ADDED BACK

@RestController
@RequestMapping("/api/buyers")
@CrossOrigin(origins = "*")
public class BuyerController {

    private final BuyerRepository buyerRepository;
    private final SellerRepository sellerRepository; // ADDED BACK
    private final JwtUtil jwtUtil;
    private final String folder = "C:/Users/Lenovo/OneDrive/Desktop/projetbackend/backend/uploads/";

    // CONSTRUCTOR UPDATED TO INCLUDE SellerRepository
    public BuyerController(BuyerRepository buyerRepository, JwtUtil jwtUtil, SellerRepository sellerRepository) {
        this.buyerRepository = buyerRepository;
        this.jwtUtil = jwtUtil;
        this.sellerRepository = sellerRepository; // ADDED BACK
    }

    // ------------------- Register Buyer -------------------
    @PostMapping("/register")
    public ResponseEntity<?> registerBuyer(@RequestBody Buyer buyer) {
        Optional<Buyer> existing = buyerRepository.findByPhoneOrEmail(buyer.getPhone(), buyer.getEmail());
        if (existing.isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Buyer already exists");
        }

        // Hash password
        if (buyer.getPassword() != null) {
            String hashed = BCrypt.hashpw(buyer.getPassword(), BCrypt.gensalt());
            buyer.setPassword(hashed);
        }

        Buyer saved = buyerRepository.save(buyer);
        String token = jwtUtil.generateToken(saved.getId());

        return ResponseEntity.ok(Map.of("buyer", saved, "token", token));
    }

    // ------------------- Login Buyer -------------------
    @PostMapping("/login")
    public ResponseEntity<?> loginBuyer(@RequestBody Map<String, String> payload) {
        String emailOrPhone = payload.get("emailOrPhone");
        String password = payload.get("password");

        Optional<Buyer> buyerOpt = buyerRepository.findByPhoneOrEmail(emailOrPhone, emailOrPhone);
        if (buyerOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials");
        }

        Buyer buyer = buyerOpt.get();

        if (buyer.getPassword() == null || !BCrypt.checkpw(password, buyer.getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials");
        }

        // Optional: update buyer location if passed
        if (payload.containsKey("latitude") && payload.containsKey("longitude")) {
            buyer.setLatitude(Double.parseDouble(payload.get("latitude")));
            buyer.setLongitude(Double.parseDouble(payload.get("longitude")));
            buyerRepository.save(buyer);
        }

        String token = jwtUtil.generateToken(buyer.getId());
        return ResponseEntity.ok(Map.of("buyer", buyer, "token", token));
    }

    // ------------------- Get Buyer by ID -------------------
    @GetMapping("/{id}")
    public ResponseEntity<?> getBuyerById(@PathVariable Long id) {
        return buyerRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ------------------- Upload Avatar -------------------
    @PostMapping("/{id}/avatar")
    public ResponseEntity<?> uploadAvatar(
                @PathVariable Long id,
                @RequestParam("file") MultipartFile file) {

        Optional<Buyer> buyerOpt = buyerRepository.findById(id);
        if (buyerOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Buyer not found");
        }

        Buyer buyer = buyerOpt.get();

        try {
            Files.createDirectories(Paths.get(folder));

            String filename = "buyer_" + id + "_" + System.currentTimeMillis() + "_" + file.getOriginalFilename();
            Path filepath = Paths.get(folder, filename);
            Files.write(filepath, file.getBytes());

            buyer.setAvatar("/uploads/" + filename);
            buyerRepository.save(buyer);

            return ResponseEntity.ok(Map.of(
                    "message", "Avatar uploaded successfully",
                    "avatarUrl", buyer.getAvatar()
            ));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to upload avatar");
        }
    }

    // ------------------- Get Nearby Stores (FIXED) -------------------
    @GetMapping("/{buyerId}/nearby-stores")
    public ResponseEntity<?> getNearbyStores(@PathVariable Long buyerId) {
        Optional<Buyer> buyerOpt = buyerRepository.findById(buyerId);
        if (buyerOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Buyer not found");
        }

        Buyer buyer = buyerOpt.get();
        // The lat, lon, and radius are now used below, fixing the unused variable warnings.
        final double buyerLat = buyer.getLatitude();
        final double buyerLon = buyer.getLongitude();
        final double searchRadius = buyer.getRadius(); // in KM

        // Fetch ALL sellers and filter them using the haversine formula
        List<Seller> allSellers = (List<Seller>) sellerRepository.findAll();
        
        List<Seller> nearbySellers = allSellers.stream()
            // 1. Filter out invalid (0, 0) coordinates (as a necessary cleanup)
            .filter(seller -> seller.getLatitude() != 0.0 || seller.getLongitude() != 0.0)
            
            // ✅ FIX: Apply the Haversine distance check and filter by the buyer's radius.
            // This also resolves the "haversine method is never used" warning.
            .filter(seller -> haversine(buyerLat, buyerLon, seller.getLatitude(), seller.getLongitude()) <= searchRadius)
            
            .collect(Collectors.toList());

        return ResponseEntity.ok(nearbySellers);
    }
    

    // ------------------- Haversine Distance Formula (RESTORED WITH DEBUGGING) -------------------
    private double haversine(double lat1, double lon1, double lat2, double lon2) {

        // --- CRITICAL DEBUG LOG (Check the coordinates being used) ---
        // lat1/lon1 is the Buyer's location
        // lat2/lon2 is the Seller's location (the one we want to check)
        System.out.println("DEBUG: Haversine check - Buyer (lat1, lon1): " + lat1 + ", " + lon1 + 
                           " | Seller (lat2, lon2): " + lat2 + ", " + lon2);
        // ------------------------------------------------------------

        final int R = 6371; // Radius of the earth in km
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                   Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                   Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        double distance = R * c; // distance in km

        // --- DEBUG LOG (Check the resulting distance) ---
        System.out.println("DEBUG: Calculated distance (km): " + distance);
        // -----------------------------------------------

        return distance;
    }
}

