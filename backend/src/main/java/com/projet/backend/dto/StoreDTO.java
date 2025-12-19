package com.projet.backend.dto;

import java.util.List;

public class StoreDTO {
    private Long id;
    private String name;
    private String storePhoto;
    private String category;
    private String businessHoursOpen;
    private String businessHoursClose;
    private Double latitude;
    private Double longitude;
    private String description;
    private Long sellerId;

    // 🛑 CRITICAL ADDITIONS FOR FRONTEND COMPATIBILITY 🛑
    private Double rating;      
    private String distance;    
    private Boolean isOnline;   
    private Integer pendingOrders; 
    private String specialOffer; 
    // ----------------------------------------------------

    private List<ProductDTO> products;

    public StoreDTO() {}

    public StoreDTO(Long id, String name, String storePhoto, String category,
                    String businessHoursOpen, String businessHoursClose,
                    Double latitude, Double longitude,String description, Long sellerId,
                    List<ProductDTO> products,
                    // New fields for frontend
                    Double rating, String distance, Boolean isOnline, Integer pendingOrders, String specialOffer) {
        this.id = id;
        this.name = name;
        this.storePhoto = storePhoto;
        this.category = category;
        this.businessHoursOpen = businessHoursOpen;
        this.businessHoursClose = businessHoursClose;
        this.latitude = latitude;
        this.longitude = longitude;
        this.sellerId = sellerId;
        this.description = description;
        this.products = products;
        
        // Map new fields
        this.rating = rating;
        this.distance = distance;
        this.isOnline = isOnline;
        this.pendingOrders = pendingOrders;
        this.specialOffer = specialOffer;
    }

    // ------------------- Getters & Setters (Existing) -------------------
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getStorePhoto() { return storePhoto; }
    public void setStorePhoto(String storePhoto) { this.storePhoto = storePhoto; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getBusinessHoursOpen() { return businessHoursOpen; }
    public void setBusinessHoursOpen(String businessHoursOpen) { this.businessHoursOpen = businessHoursOpen; }

    public String getBusinessHoursClose() { return businessHoursClose; }
    public void setBusinessHoursClose(String businessHoursClose) { this.businessHoursClose = businessHoursClose; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }


     public Long getSellerId() { return sellerId; }
    public void setSellerId(Long sellerId) { this.sellerId = sellerId; }


    public List<ProductDTO> getProducts() { return products; }
    public void setProducts(List<ProductDTO> products) { this.products = products; }

    // ------------------- Getters & Setters (New Fields) -------------------
    public Double getRating() { return rating; }
    public void setRating(Double rating) { this.rating = rating; }

    public String getDistance() { return distance; }
    public void setDistance(String distance) { this.distance = distance; }

    public Boolean getIsOnline() { return isOnline; }
    public void setIsOnline(Boolean isOnline) { this.isOnline = isOnline; }

    public Integer getPendingOrders() { return pendingOrders; }
    public void setPendingOrders(Integer pendingOrders) { this.pendingOrders = pendingOrders; }

    public String getSpecialOffer() { return specialOffer; }
    public void setSpecialOffer(String specialOffer) { this.specialOffer = specialOffer; }
}