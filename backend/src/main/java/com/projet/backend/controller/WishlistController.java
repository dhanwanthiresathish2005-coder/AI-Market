package com.projet.backend.controller;

import com.projet.backend.model.Buyer;
import com.projet.backend.model.WishlistItem;
import com.projet.backend.repository.BuyerRepository;
import com.projet.backend.repository.WishlistRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    @Autowired
    private WishlistRepository wishlistRepository;

    @Autowired
    private BuyerRepository buyerRepository;

    // Get wishlist of a buyer
    @GetMapping("/{buyerId}")
    public List<WishlistItem> getWishlist(@PathVariable Long buyerId) {
        Buyer buyer = buyerRepository.findById(buyerId)
                .orElseThrow(() -> new RuntimeException("Buyer not found"));
        return wishlistRepository.findByBuyer(buyer);
    }

    // Add item to wishlist
    @PostMapping("/{buyerId}")
    public WishlistItem addToWishlist(@PathVariable Long buyerId, @RequestBody WishlistItem item) {
        Buyer buyer = buyerRepository.findById(buyerId)
                .orElseThrow(() -> new RuntimeException("Buyer not found"));
        // check if already exists
        wishlistRepository.findByBuyerAndProductId(buyer, item.getProductId())
                .ifPresent(existing -> { throw new RuntimeException("Item already in wishlist"); });
        item.setBuyer(buyer);
        return wishlistRepository.save(item);
    }

    // Remove item from wishlist
    @DeleteMapping("/{buyerId}/{productId}")
    public void removeFromWishlist(@PathVariable Long buyerId, @PathVariable String productId) {
        Buyer buyer = buyerRepository.findById(buyerId)
                .orElseThrow(() -> new RuntimeException("Buyer not found"));
        wishlistRepository.deleteByBuyerAndProductId(buyer, productId);
    }

    // Clear entire wishlist
    @DeleteMapping("/{buyerId}")
    public void clearWishlist(@PathVariable Long buyerId) {
        Buyer buyer = buyerRepository.findById(buyerId)
                .orElseThrow(() -> new RuntimeException("Buyer not found"));
        wishlistRepository.deleteByBuyer(buyer);
    }
}
