package com.projet.backend.dto;

public class ProductDTO {
    private Long id;
    private String name;
    private Double price;
    private Double originalPrice;
    private String image;
    private String category;
    private Double rating;
    private String storeName;
    private Double storeLatitude;
    private Double storeLongitude;

    // Constructor with coordinates
    public ProductDTO(Long id, String name, Double price, Double originalPrice, String image,
                      String category, Double rating, String storeName,
                      Double storeLatitude, Double storeLongitude) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.originalPrice = originalPrice;
        this.image = image;
        this.category = category;
        this.rating = rating;
        this.storeName = storeName;
        this.storeLatitude = storeLatitude;
        this.storeLongitude = storeLongitude;
    }

    // Optional constructor without coordinates (for flexibility)
    public ProductDTO(Long id, String name, Double price, Double originalPrice, String image,
                      String category, Double rating, String storeName) {
        this(id, name, price, originalPrice, image, category, rating, storeName, null, null);
    }

    // Getters
    public Long getId() { return id; }
    public String getName() { return name; }
    public Double getPrice() { return price; }
    public Double getOriginalPrice() { return originalPrice; }
    public String getImage() { return image; }
    public String getCategory() { return category; }
    public Double getRating() { return rating; }
    public String getStoreName() { return storeName; }
    public Double getStoreLatitude() { return storeLatitude; }
    public Double getStoreLongitude() { return storeLongitude; }
}
