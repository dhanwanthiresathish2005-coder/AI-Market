package com.projet.backend.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "stores")
public class Store {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    
    // Core geographical coordinates for location-based services
    private Double latitude; 
    private Double longitude;
    
    private String category;
    private String description;
    private String businessHoursOpen;
    private String businessHoursClose;
    private String storePhoto; // URL/Path to the store photo
    private String businessLicense; // URL/Path to the business license

    // Relationship: Many Stores belong to One Seller
    @ManyToOne
    @JoinColumn(name = "seller_id")
    @JsonBackReference // Prevents infinite recursion during serialization
    private Seller seller;

    // Relationship: One Store has Many Products
    @OneToMany(mappedBy = "store", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference // Prevents infinite recursion during serialization
    private List<Product> products = new ArrayList<>();

    // Default Constructor
    public Store() {}

    // Getters & Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getBusinessHoursOpen() { return businessHoursOpen; }
    public void setBusinessHoursOpen(String businessHoursOpen) { this.businessHoursOpen = businessHoursOpen; }

    public String getBusinessHoursClose() { return businessHoursClose; }
    public void setBusinessHoursClose(String businessHoursClose) { this.businessHoursClose = businessHoursClose; }

    public String getStorePhoto() { return storePhoto; }
    public void setStorePhoto(String storePhoto) { this.storePhoto = storePhoto; }

    public String getBusinessLicense() { return businessLicense; }
    public void setBusinessLicense(String businessLicense) { this.businessLicense = businessLicense; }

    public Seller getSeller() { return seller; }
    public void setSeller(Seller seller) { this.seller = seller; }

    public List<Product> getProducts() { return products; }
    public void setProducts(List<Product> products) { this.products = products; }

    // Convenience Methods
    public void addProduct(Product product) {
        products.add(product);
        product.setStore(this);
    }

    public void removeProduct(Product product) {
        products.remove(product);
        product.setStore(null);
    }
}
