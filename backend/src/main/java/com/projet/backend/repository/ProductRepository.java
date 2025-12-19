package com.projet.backend.repository;

import com.projet.backend.model.Product;
import com.projet.backend.dto.ProductDTO;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    // Fetch all products with store info for DTO mapping
    @Query("SELECT new com.projet.backend.dto.ProductDTO(" +
           "p.id, p.name, p.price, p.originalPrice, p.image, " +
           "p.category, p.rating, s.name, s.latitude, s.longitude) " +
           "FROM Product p JOIN p.store s")
    List<ProductDTO> findAllWithStoreName();

    // Optional: find products by store ID
    List<Product> findByStoreId(Long storeId);
}
