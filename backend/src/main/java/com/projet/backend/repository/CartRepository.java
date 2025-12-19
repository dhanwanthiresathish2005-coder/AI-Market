package com.projet.backend.repository;

import com.projet.backend.model.CartItem;
import com.projet.backend.model.Buyer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CartRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByBuyer(Buyer buyer);
    Optional<CartItem> findByBuyerAndProductId(Buyer buyer, String productId);
    void deleteByBuyerAndProductId(Buyer buyer, String productId);
    void deleteByBuyer(Buyer buyer);
}
