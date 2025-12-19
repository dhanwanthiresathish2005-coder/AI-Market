package com.projet.backend.repository;

import com.projet.backend.model.Seller;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface SellerRepository extends JpaRepository<Seller, Long> {
    //find by email
    Optional<Seller> findByEmailIgnoreCase(String email);
    
}
   