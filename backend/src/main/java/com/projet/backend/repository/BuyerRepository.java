package com.projet.backend.repository;

import com.projet.backend.model.Buyer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BuyerRepository extends JpaRepository<Buyer, Long> {
    Optional<Buyer> findByEmailIgnoreCase(String email);
    Optional<Buyer> findByPhoneOrEmail(String phone, String email);
}
