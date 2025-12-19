package com.projet.backend.controller;

import com.projet.backend.dto.ProductDTO;
import com.projet.backend.dto.StoreDTO;
import com.projet.backend.model.Store;
import com.projet.backend.model.Product; 
import com.projet.backend.repository.StoreRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.HttpStatus; 

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.ArrayList; 
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.util.StringUtils; 
import java.nio.file.Path; 

@RestController
@RequestMapping("/api/stores")
@CrossOrigin(origins = "*") 
public class StoreController {

    private final StoreRepository storeRepository;
    
    @Value("${file.upload-dir}")
    private String uploadDir;

    public StoreController(StoreRepository storeRepository) {
        this.storeRepository = storeRepository;
    }

    // =================================================================
    // FIX #1: Private Helper Class for Geo-Filtering (Fixes compiler error)
    // =================================================================
    private static class StoreDistancePair {
        final Store store;
        final double distance;

        StoreDistancePair(Store store, double distance) {
            this.store = store;
            this.distance = distance;
        }
    }
    
    // ------------------- Helper Method: Haversine Distance Formula -------------------
    private double haversine(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Radius of the earth in km
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                   Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                   Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c; // distance in km
    }

    // ------------------- GET: Get Nearby Stores (FIXED LOGIC) -------------------
    /**
     * Fetches stores within a specified radius (in kilometers) of the buyer's location.
     * The results are sorted by distance, nearest first.
     */
    @GetMapping("/nearby")
    public List<StoreDTO> getNearbyStores(
            @RequestParam double buyerLat,
            @RequestParam double buyerLng,
            @RequestParam double radiusKm) {

        List<Store> allStores = storeRepository.findAll();

        return allStores.stream()
                // 1. Filter: Keep only stores with valid coordinates
                .filter(store -> store.getLatitude() != null && store.getLongitude() != null)
                
                // 2. Map and calculate distance using the StoreDistancePair helper
                .map(store -> {
                    double distanceKm = haversine(buyerLat, buyerLng, store.getLatitude(), store.getLongitude());
                    return new StoreDistancePair(store, distanceKm);
                })
                
                // 3. Filter: Keep only stores within the specified radius
                .filter(pair -> pair.distance <= radiusKm)
                
                // 4. Sort: Sort by distance (nearest first)
                .sorted((a, b) -> Double.compare(a.distance, b.distance))
                
                // 5. Map to DTO and set the calculated distance string
                .map(pair -> {
                    StoreDTO dto = mapStoreToDTO(pair.store);
                    // Overwrite the placeholder distance with the calculated value
                    dto.setDistance(String.format("%.2f km", pair.distance));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    // ------------------- GET: Get All Stores -------------------
    @GetMapping
    public List<StoreDTO> getAllStores() {
        List<Store> stores = storeRepository.findAll();

        return stores.stream()
            .map(store -> {
                StoreDTO dto = new StoreDTO();
                dto.setId(store.getId());
                dto.setName(store.getName());
                dto.setStorePhoto(store.getStorePhoto());
                dto.setCategory(store.getCategory());
                dto.setBusinessHoursOpen(store.getBusinessHoursOpen());
                dto.setBusinessHoursClose(store.getBusinessHoursClose());
                dto.setLatitude(store.getLatitude());
                dto.setLongitude(store.getLongitude());
                
                // Set sellerId
                if (store.getSeller() != null) {
                    dto.setSellerId(store.getSeller().getId()); 
                }

                // Supply required fields with default/placeholder values 
                dto.setRating(4.5); 
                dto.setDistance("0.5 km"); 
                dto.setIsOnline(true); 
                dto.setPendingOrders(0); 
                dto.setSpecialOffer(null); 
                
                // Safely map products to ProductDTOs
                try {
                    if (store.getProducts() != null) {
                        dto.setProducts(store.getProducts().stream()
                            .map(this::mapProductToDTO) 
                            .collect(Collectors.toList()));
                    } else {
                        dto.setProducts(new ArrayList<>());
                    }
                } catch (Exception e) {
                    System.err.println("Error mapping products for store " + store.getId() + ": " + e.getMessage());
                    dto.setProducts(new ArrayList<>()); 
                }
                
                return dto;
            })
            .collect(Collectors.toList());
    }

    // ------------------- Helper Method: Map Product to DTO -------------------
    private ProductDTO mapProductToDTO(Product p) {
        Store store = p.getStore();
        return new ProductDTO(
            p.getId(),
            p.getName(),
            p.getPrice(),
            p.getOriginalPrice(),
            p.getImage(),
            p.getCategory(),
            p.getRating(),
            store != null ? store.getName() : null,
            store != null ? store.getLatitude() : null,
            store != null ? store.getLongitude() : null
        );
    }
    
    // ------------------- GET: Get Store by ID -------------------
    @GetMapping("/{id}")
    public ResponseEntity<StoreDTO> getStoreById(@PathVariable Long id) {
        return storeRepository.findById(id)
                .map(this::mapStoreToDTO) 
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // ------------------- Helper Method: Map Store to DTO -------------------
    private StoreDTO mapStoreToDTO(Store store) {
        StoreDTO dto = new StoreDTO();
        dto.setId(store.getId());
        dto.setName(store.getName());
        dto.setStorePhoto(store.getStorePhoto());
        dto.setCategory(store.getCategory());
        dto.setBusinessHoursOpen(store.getBusinessHoursOpen());
        dto.setBusinessHoursClose(store.getBusinessHoursClose());
        dto.setLatitude(store.getLatitude());
        dto.setLongitude(store.getLongitude());
        
        if (store.getSeller() != null) {
            dto.setSellerId(store.getSeller().getId());
        }

        // Supply required fields with default/placeholder values 
        dto.setRating(4.5); 
        // This distance will be overwritten by /nearby, but kept for /api/stores/{id}
        dto.setDistance("0.5 km"); 
        dto.setIsOnline(true); 
        dto.setPendingOrders(0); 
        dto.setSpecialOffer(null); 
        
        try {
            if (store.getProducts() != null) {
                dto.setProducts(store.getProducts().stream()
                    .map(this::mapProductToDTO) 
                    .collect(Collectors.toList()));
            } else {
                dto.setProducts(new ArrayList<>());
            }
        } catch (Exception e) {
            System.err.println("Error mapping products for store " + store.getId() + ": " + e.getMessage());
            dto.setProducts(new ArrayList<>());
        }
        
        return dto;
    }

    // ------------------- Helper Method: Map DTO to Store (NEW) -------------------
    private Store convertToStoreEntity(StoreDTO dto) {
        Store store = new Store();
        store.setName(dto.getName());
        store.setStorePhoto(dto.getStorePhoto()); 
        store.setCategory(dto.getCategory());
        store.setBusinessHoursOpen(dto.getBusinessHoursOpen());
        store.setBusinessHoursClose(dto.getBusinessHoursClose());
        store.setLatitude(dto.getLatitude());
        store.setLongitude(dto.getLongitude());
        
        return store;
    }

    // ------------------- POST: Create New Store (PERMANENT FIX) -------------------
    @PostMapping
    public ResponseEntity<StoreDTO> createStore(@RequestBody StoreDTO storeDTO) {
        Store newStore = convertToStoreEntity(storeDTO);
        
        String photoPath = newStore.getStorePhoto();

        // 🛑 PERMANENT FIX LOGIC 🛑
        if (photoPath == null || photoPath.trim().isEmpty()) {
            // Case 1: No photo provided -> use correct default path
            newStore.setStorePhoto("/uploads/default-store.png");
            
        } else if (!photoPath.startsWith("/uploads/")) {
            // Case 2: Raw filename provided (e.g., "1760540728096_bron.jpeg") -> prepend prefix
            newStore.setStorePhoto("/uploads/" + photoPath);
        }
        
        Store savedStore = storeRepository.save(newStore);
        return ResponseEntity.status(HttpStatus.CREATED).body(mapStoreToDTO(savedStore));
    }
    
    // ------------------- POST: Upload Photo -------------------
    @PostMapping("/uploadPhoto/{storeId}")
    public ResponseEntity<String> uploadStorePhoto(
            @PathVariable Long storeId,
            @RequestParam("file") MultipartFile file) {
        
        try {
            Store store = storeRepository.findById(storeId)
                    .orElseThrow(() -> new RuntimeException("Store not found with ID: " + storeId));
            
            String fileUrl = saveFileAndGetUrl(file);
            
            store.setStorePhoto(fileUrl);
            storeRepository.save(store);
            
            return ResponseEntity.ok(fileUrl);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    // ------------------- Helper: Save File -------------------
    private String saveFileAndGetUrl(MultipartFile file) {
        try {
            String fileName = System.currentTimeMillis() + "_" + StringUtils.cleanPath(file.getOriginalFilename());
            Path path = Paths.get(uploadDir, fileName);
            Files.write(path, file.getBytes());
            return "/uploads/" + fileName; 
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file: " + e.getMessage(), e);
        }
    }
}