// src/main/java/com/projet/backend/controller/SellerController.java

package com.projet.backend.controller;

import com.projet.backend.model.Seller;
import com.projet.backend.model.Store;
import com.projet.backend.repository.SellerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.Map;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.ArrayList;
//import java.util.Optional; // Added import for Optional

@RestController
@RequestMapping("/api/sellers")
@CrossOrigin(origins = "*")
public class SellerController {

    @Value("${file.upload-dir}")
    private String uploadDir;

    @Autowired
    private SellerRepository sellerRepository;

    // ------------------- POST: Register Seller -------------------
    @PostMapping("/register")
    public ResponseEntity<Seller> registerSeller(
            @RequestParam("storeName") String storeName,
            @RequestParam("ownerName") String ownerName,
            @RequestParam("email") String email,
            @RequestParam("phone") String phone,
            @RequestParam("address") String address,
            @RequestParam("city") String city,
            @RequestParam("pincode") String pincode,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "businessHoursOpen", required = false) String businessHoursOpen,
            @RequestParam(value = "businessHoursClose", required = false) String businessHoursClose,
            @RequestParam(value = "ownerPhoto", required = false) MultipartFile ownerPhotoFile,
            @RequestParam(value = "businessLicense", required = false) MultipartFile businessLicenseFile,
            @RequestParam(value = "storePhoto", required = false) MultipartFile storePhotoFile,
            @RequestParam(value = "latitude", required = false) Double latitude,
            @RequestParam(value = "longitude", required = false) Double longitude

    ) {
        try {
            // Check if seller already exists
            if (sellerRepository.findByEmailIgnoreCase(email).isPresent()) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body(null);
            }

            // Upload files and get filenames
            Path uploadPath = Paths.get(uploadDir);
            Files.createDirectories(uploadPath);

            String ownerPhoto = uploadFile(ownerPhotoFile, uploadPath);
            String businessLicense = uploadFile(businessLicenseFile, uploadPath);
            String storePhoto = uploadFile(storePhotoFile, uploadPath);

            // 1. Create and Save Seller
            Seller seller = new Seller();
            seller.setOwnerName(ownerName);
            seller.setEmail(email);
            seller.setPhone(phone);
            seller.setAddress(address);
            seller.setCity(city);
            seller.setPincode(pincode);
            seller.setOwnerPhoto(ownerPhoto);
            seller.setBusinessLicense(businessLicense);
            // ✅ CRITICAL FIX: Set Latitude and Longitude
            if (latitude != null) {
                seller.setLatitude(latitude);
            }
            if (longitude != null) {
                seller.setLongitude(longitude);
            }
            Seller savedSeller = sellerRepository.save(seller);

            // 2. Create and Link Store
            Store store = new Store();
            store.setName(storeName);
            store.setCategory(category);
            store.setDescription(description);
            store.setBusinessHoursOpen(businessHoursOpen);
            store.setBusinessHoursClose(businessHoursClose);
            store.setStorePhoto(storePhoto);
            store.setBusinessLicense(businessLicense);

            // Link Seller to Store (This will save the store due to CascadeType.ALL)
            savedSeller.addStore(store);

            // Re-save the seller to persist the linked store
            return ResponseEntity.status(HttpStatus.CREATED).body(sellerRepository.save(savedSeller));

        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    // ------------------- File Upload Helper -------------------
    private String uploadFile(MultipartFile file, Path uploadPath) throws IOException {
        if (file != null && !file.isEmpty()) {
            String filename = System.currentTimeMillis() + "_" + StringUtils.cleanPath(file.getOriginalFilename());
            Files.copy(file.getInputStream(), uploadPath.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
            return filename;
        }
        return null;
    }

    // ------------------- GET: Test GET on /register -------------------
    @GetMapping("/register")
    public String registerTest() {
        return "Seller registration POST endpoint is live. Use POST request!";
    }

    // ------------------- GET: Get all sellers with their stores -------------------
    @GetMapping
    public ResponseEntity<Iterable<Seller>> getAllSellers() {
        Iterable<Seller> sellers = sellerRepository.findAll();
        return ResponseEntity.ok(sellers);
    }

    // ------------------- GET: Check seller by email -------------------
    @GetMapping("/check")
    public ResponseEntity<Map<String, Object>> checkSellerByEmail(@RequestParam String email) {
        // This returns the full Seller object, which includes the List<Store>
        return sellerRepository.findByEmailIgnoreCase(email)
                .map(seller -> ResponseEntity.ok(
                        Map.of("exists", true, "seller", seller)
                ))
                .orElseGet(() -> ResponseEntity.ok(
                        Map.of("exists", false)
                ));
    }

    // ✅ FIX: Get seller by ID (Crucial for the dashboard data fetch)
    // The frontend calls: http://localhost:8080/api/sellers/{id}
    @GetMapping("/{id}")
 public ResponseEntity<Seller> getSellerById(@PathVariable Long id) {
 return sellerRepository.findById(id)
.map(seller -> ResponseEntity.ok(seller))
.orElseGet(() -> ResponseEntity.notFound().build());
}
@GetMapping("/nearby")
    public ResponseEntity<List<Seller>> getNearbySellers(
            @RequestParam double buyerLatitude,
            @RequestParam double buyerLongitude,
            @RequestParam int radius
    ) {
        // NOTE: This logic should ideally be pushed into the SellerRepository 
        // as a native SQL query for the best performance. This example shows the 
        // calculation in the controller for demonstration.

        // Fetch ALL sellers (in a real app, only fetch sellers from the correct region first)
        List<Seller> allSellers = (List<Seller>) sellerRepository.findAll();
        List<Seller> nearbySellers = new ArrayList<>();
        
        // Earth's radius in kilometers
        final int R = 6371; 
        
        for (Seller seller : allSellers) {
            double sellerLat = seller.getLatitude();
            double sellerLon = seller.getLongitude();

            // Haversine implementation in Java
            double latDistance = Math.toRadians(sellerLat - buyerLatitude);
            double lonDistance = Math.toRadians(sellerLon - buyerLongitude);
            
            double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                    + Math.cos(Math.toRadians(buyerLatitude)) * Math.cos(Math.toRadians(sellerLat))
                    * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
            double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            double distance = R * c; // distance in km
            
            if (distance <= radius) {
                nearbySellers.add(seller);
            }
        }

        return ResponseEntity.ok(nearbySellers);
    }
}
 
    

