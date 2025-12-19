package com.projet.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "wishlist_items")
public class WishlistItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String productId;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private double price;

    private Double originalPrice;

    private String image;

    private int storeId;

    private String storeName;

    private String category;

    private double rating;

    private LocalDateTime dateAdded;

    @ManyToOne
    @JoinColumn(name = "buyer_id", nullable = false)
    private Buyer buyer;

    // Default constructor
    public WishlistItem() {
    }

    // Constructor with fields
    public WishlistItem(String productId, String name, double price, Double originalPrice, String image,
                        int storeId, String storeName, String category, double rating, Buyer buyer) {
        this.productId = productId;
        this.name = name;
        this.price = price;
        this.originalPrice = originalPrice;
        this.image = image;
        this.storeId = storeId;
        this.storeName = storeName;
        this.category = category;
        this.rating = rating;
        this.buyer = buyer;
        this.dateAdded = LocalDateTime.now();
    }

    // PrePersist to set dateAdded if null
    @PrePersist
    public void prePersist() {
        if (dateAdded == null) {
            dateAdded = LocalDateTime.now();
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getProductId() { return productId; }
    public void setProductId(String productId) { this.productId = productId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public double getPrice() { return price; }
    public void setPrice(double price) { this.price = price; }

    public Double getOriginalPrice() { return originalPrice; }
    public void setOriginalPrice(Double originalPrice) { this.originalPrice = originalPrice; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }

    public int getStoreId() { return storeId; }
    public void setStoreId(int storeId) { this.storeId = storeId; }

    public String getStoreName() { return storeName; }
    public void setStoreName(String storeName) { this.storeName = storeName; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }

    public LocalDateTime getDateAdded() { return dateAdded; }
    public void setDateAdded(LocalDateTime dateAdded) { this.dateAdded = dateAdded; }

    public Buyer getBuyer() { return buyer; }
    public void setBuyer(Buyer buyer) { this.buyer = buyer; }
}
