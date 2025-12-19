package com.projet.backend.controller;

import com.projet.backend.model.Order;
import com.projet.backend.model.OrderItem; // 💡 NEW: Import OrderItem
import com.projet.backend.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.util.List;
import java.time.LocalDateTime;
import java.math.BigDecimal;
import java.util.Map; // 💡 NEW: Import Map
import java.util.stream.Collectors; // 💡 NEW: Import Collectors
import org.springframework.http.HttpStatus; // 💡 NEW: Import HttpStatus
import java.util.ArrayList; // 💡 NEW: Import ArrayList
 // Import for calculations

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate; 

    // ----------------------------------------------------------------------
    // 🛑 CRITICAL FIX: Order Splitting and Multi-Seller Notification
    // ----------------------------------------------------------------------
   @PostMapping("/create")
    public ResponseEntity<List<Order>> createOrder(@RequestBody Order orderDetails) {
        try {
            // 1. Group items by the sellerId (which must be present on the OrderItem model)
            Map<Long, List<OrderItem>> itemsBySeller = orderDetails.getItems().stream()
                .collect(Collectors.groupingBy(OrderItem::getSellerId));

            List<Order> savedOrders = new ArrayList<>();

            // 2. Iterate over each seller's group of items
            for (Map.Entry<Long, List<OrderItem>> entry : itemsBySeller.entrySet()) {
                Long sellerId = entry.getKey();
                List<OrderItem> items = entry.getValue();

                // 3. Create a new Order for this seller
                Order newOrder = new Order();
                newOrder.setBuyerId(orderDetails.getBuyerId()); 
                newOrder.setSellerId(sellerId);
                newOrder.setItems(items);
                newOrder.setOrderStatus("Pending");
                newOrder.setOrderTime(LocalDateTime.now()); // FIX APPLIED
                newOrder.setSynced(true);
                newOrder.setBuyerKey(orderDetails.getBuyerKey());

                // Recalculate total for this specific sub-order
                BigDecimal totalAmount = items.stream()
                    .map(item -> item.getPrice().multiply(new BigDecimal(item.getQuantity())))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
                newOrder.setTotalAmount(totalAmount);

                // 4. Save the order to the database
                Order savedOrder = orderRepository.save(newOrder);
                savedOrders.add(savedOrder);
                
                // 🟢 CRITICAL STEP: Send real-time notification to the specific seller
                // This payload is received by the STOMP client in SellerBluetooth.tsx
                messagingTemplate.convertAndSend(
                    "/topic/orders/" + sellerId, 
                    Map.of("message", "New order received!", "orderId", savedOrder.getId())
                ); 
            }

            return ResponseEntity.ok(savedOrders);

        } catch (Exception e) {
            System.err.println("Error creating order: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    // ----------------------------------------------------------------------
    // Bulk Order Creation (for Offline Sync) - No change needed here, 
    // it assumes the list of incoming orders is already split/single-seller.
    // ----------------------------------------------------------------------
    @PostMapping("/bulk-create")
    public ResponseEntity<List<Order>> createBulkOrders(@RequestBody List<Order> orders) {
        try {
            for (Order o : orders) {
                if (o.getOrderStatus() == null || o.getOrderStatus().isEmpty()) {
                    o.setOrderStatus("Pending"); 
                }
                o.setOrderTime(LocalDateTime.now());
                o.setSynced(true); // Now successfully synced to the backend
            }
            List<Order> savedOrders = orderRepository.saveAll(orders);

            // 💡 TRIGGER BULK SELLER NOTIFICATIONS
            savedOrders.stream()
                .filter(o -> o.getSellerId() != null)
                .collect(java.util.stream.Collectors.groupingBy(Order::getSellerId))
                .forEach((sellerId, sellerOrders) -> {
                    BigDecimal totalSyncedAmount = sellerOrders.stream()
                        .map(Order::getTotalAmount)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);

                    String message = String.format("%d new offline orders synced! Total: ₹%s", 
                                                    sellerOrders.size(), 
                                                    totalSyncedAmount.toString());
                    
                    messagingTemplate.convertAndSend(
                        "/topic/orders/" + sellerId, 
                        message
                    );
                });
            
            return ResponseEntity.ok(savedOrders);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
    
    // ... [Other methods remain the same] ...
    @GetMapping("/all")
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAll());
    }

    @GetMapping("/buyer/{buyerId}")
    public ResponseEntity<List<Order>> getOrdersByBuyer(@PathVariable Long buyerId) {
        List<Order> orders = orderRepository.findByBuyerId(buyerId);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/seller/{sellerId}")
    public ResponseEntity<List<Order>> getOrdersBySeller(@PathVariable Long sellerId) {
        List<Order> orders = orderRepository.findBySellerId(sellerId);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/buyerKey/{buyerKey}")
    public ResponseEntity<List<Order>> getOrdersByBuyerKey(@PathVariable String buyerKey) {
        List<Order> orders = orderRepository.findByBuyerKey(buyerKey);
        return ResponseEntity.ok(orders);
    }

    @PutMapping("/{orderId}/status")
    public ResponseEntity<Order> updateOrderStatus(@PathVariable Long orderId, @RequestParam String status) {
        return orderRepository.findById(orderId)
                .map(order -> {
                    order.setOrderStatus(status);
                    Order updated = orderRepository.save(order);
                    return ResponseEntity.ok(updated);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{orderId}")
    public ResponseEntity<Void> deleteOrder(@PathVariable Long orderId) {
        if (!orderRepository.existsById(orderId)) {
            return ResponseEntity.notFound().build();
        }
        orderRepository.deleteById(orderId);
        return ResponseEntity.noContent().build();
    }
}