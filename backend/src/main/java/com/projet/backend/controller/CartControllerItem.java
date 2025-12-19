package com.projet.backend.controller;

import com.projet.backend.model.Buyer;
import com.projet.backend.model.CartItem;
import com.projet.backend.repository.BuyerRepository;
import com.projet.backend.repository.CartRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = {"http://localhost:3000", "http://10.190.52.89:3000","http://10.215.148.89:3000","http://10.134.191.89:3000"})
public class CartControllerItem {

    @Autowired
    private CartRepository cartRepo;

    @Autowired
    private BuyerRepository buyerRepo;

    @GetMapping("/{buyerId}")
    public List<CartItem> getCart(@PathVariable Long buyerId) {
        Buyer buyer = buyerRepo.findById(buyerId).orElseThrow();
        return cartRepo.findByBuyer(buyer);
    }

    @PostMapping("/{buyerId}")
    public CartItem addToCart(@PathVariable Long buyerId, @RequestBody CartItem item) {
        try {
            Buyer buyer = buyerRepo.findById(buyerId).orElseThrow();

            // Safety checks
            if (item.getProductId() == null || item.getProductId().isEmpty()) {
                item.setProductId(item.getId() != null ? item.getId().toString() : "unknown");
            }
            if (item.getQuantity() <= 0) item.setQuantity(1);
            if (item.getPrice() <= 0) item.setPrice(0);

            item.setBuyer(buyer);

            // Check if item already exists in cart → increase quantity
            return cartRepo.findByBuyerAndProductId(buyer, item.getProductId())
                    .map(existing -> {
                        existing.setQuantity(existing.getQuantity() + item.getQuantity());
                        return cartRepo.save(existing);
                    })
                    .orElseGet(() -> cartRepo.save(item));

        } catch (Exception e) {
            e.printStackTrace(); // This will log why 500 happens
            throw e;
        }
    }

    @PutMapping("/{buyerId}/{productId}")
    public CartItem updateQuantity(@PathVariable Long buyerId,
                                   @PathVariable String productId,
                                   @RequestParam int quantity) {
        Buyer buyer = buyerRepo.findById(buyerId).orElseThrow();
        CartItem item = cartRepo.findByBuyerAndProductId(buyer, productId).orElseThrow();
        item.setQuantity(Math.max(quantity, 1));
        return cartRepo.save(item);
    }

    @DeleteMapping("/{buyerId}/{productId}")
    public void removeFromCart(@PathVariable Long buyerId, @PathVariable String productId) {
        Buyer buyer = buyerRepo.findById(buyerId).orElseThrow();
        cartRepo.deleteByBuyerAndProductId(buyer, productId);
    }

    @DeleteMapping("/{buyerId}")
    public void clearCart(@PathVariable Long buyerId) {
        Buyer buyer = buyerRepo.findById(buyerId).orElseThrow();
        cartRepo.deleteByBuyer(buyer);
    }
}
