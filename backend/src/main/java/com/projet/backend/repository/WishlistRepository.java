package com.projet.backend.repository;

import com.projet.backend.model.WishlistItem;
import com.projet.backend.model.Buyer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import jakarta.transaction.Transactional;
import java.util.List;
import java.util.Optional;

@Repository
public interface WishlistRepository extends JpaRepository<WishlistItem, Long> {
    List<WishlistItem> findByBuyer(Buyer buyer);

    Optional<WishlistItem> findByBuyerAndProductId(Buyer buyer, String productId);

    @Modifying
    @Transactional
    @Query("DELETE FROM WishlistItem w WHERE w.buyer = :buyer")
    void deleteByBuyer(@Param("buyer") Buyer buyer);

    @Modifying
    @Transactional
    @Query("DELETE FROM WishlistItem w WHERE w.buyer = :buyer AND w.productId = :productId")
    void deleteByBuyerAndProductId(@Param("buyer") Buyer buyer, @Param("productId") String productId);
}
