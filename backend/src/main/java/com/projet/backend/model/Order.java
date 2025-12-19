package com.projet.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.math.BigDecimal;
import java.util.List;

@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long buyerId;         // Optional if user is online
    private Long sellerId;
    
    // FIX 1: Replaced ALL single-product fields with a list of OrderItem
    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id") 
    private List<OrderItem> items; 

    // FIX 2: Added total amount (Required by SellerOrders.tsx)
    private BigDecimal totalAmount; 

    // FIX 3: Added location for distance calculation (Required by SellerOrders.tsx)
    private Double buyerLatitude; 
    private Double buyerLongitude; 

    private String orderStatus;   
    private LocalDateTime orderTime;
    private String buyerKey;      
    private boolean synced;       

    // Default constructor for JPA. No need for the old constructor that took single-item fields.
    public Order() {
        this.orderTime = LocalDateTime.now();
        this.orderStatus = "Pending";
        this.synced = false;
    }

    // ---------------- Getters and Setters ----------------
    // Only the getters and setters for the fields above are included.

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getBuyerId() { return buyerId; }
    public void setBuyerId(Long buyerId) { this.buyerId = buyerId; }

    public Long getSellerId() { return sellerId; }
    public void setSellerId(Long sellerId) { this.sellerId = sellerId; }

    public List<OrderItem> getItems() { return items; }
    public void setItems(List<OrderItem> items) { this.items = items; }

    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public Double getBuyerLatitude() { return buyerLatitude; }
    public void setBuyerLatitude(Double buyerLatitude) { this.buyerLatitude = buyerLatitude; }

    public Double getBuyerLongitude() { return buyerLongitude; }
    public void setBuyerLongitude(Double buyerLongitude) { this.buyerLongitude = buyerLongitude; }

    public String getOrderStatus() { return orderStatus; }
    public void setOrderStatus(String orderStatus) { this.orderStatus = orderStatus; }

    public LocalDateTime getOrderTime() { return orderTime; }
    public void setOrderTime(LocalDateTime orderTime) { this.orderTime = orderTime; }

    public String getBuyerKey() { return buyerKey; }
    public void setBuyerKey(String buyerKey) { this.buyerKey = buyerKey; }

    public boolean isSynced() { return synced; }
    public void setSynced(boolean synced) { this.synced = synced; }
}
