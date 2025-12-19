package com.projet.backend.repository;

import com.projet.backend.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findBySellerId(Long sellerId);
    List<Order> findByBuyerId(Long buyerId);
    List<Order> findByBuyerKey(String buyerKey); // for offline sync
}
