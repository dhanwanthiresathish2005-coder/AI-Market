package com.projet.backend;

import com.projet.backend.model.Product;
import com.projet.backend.model.Seller;
import com.projet.backend.model.Store;
import com.projet.backend.repository.SellerRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataLoader implements CommandLineRunner {

    private final SellerRepository sellerRepository;

    public DataLoader(SellerRepository sellerRepository) {
        this.sellerRepository = sellerRepository;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {

    // 🛑 MODIFICATION STARTS HERE 🛑
        // 1. Check if the sample seller already exists using the unique email.
        if (sellerRepository.findByEmailIgnoreCase("john@example.com").isPresent()) {
            System.out.println("Sample data already loaded. Skipping data initialization.");
            return; // Exit the method immediately if data is found.
        }
        // 🛑 MODIFICATION ENDS HERE 🛑





        // 1️⃣ Create Seller
        Seller seller = new Seller();
        seller.setOwnerName("John Doe");
        seller.setEmail("john@example.com");
        seller.setPhone("1234567890");
        seller.setAddress("123 Main Street");

        // 2️⃣ Create Store linked to Seller
        Store store = new Store();
        store.setName("John's Electronics");
        store.setCategory("Electronics");
        store.setDescription("Best gadgets in town");

        // 3️⃣ Create Products linked to Store
        Product product1 = new Product();
        product1.setName("Smartphone X");
        product1.setPrice(500.0);
        product1.setOriginalPrice(550.0);
        product1.setCategory("Mobile");
        product1.setImage("smartphone.jpg");
        product1.setRating(4.5);

        Product product2 = new Product();
        product2.setName("Wireless Earbuds");
        product2.setPrice(100.0);
        product2.setOriginalPrice(120.0);
        product2.setCategory("Accessories");
        product2.setImage("earbuds.jpg");
        product2.setRating(4.2);

        // ✅ Set relationships
        store.addProduct(product1);
        store.addProduct(product2);
        seller.addStore(store);

        // Save Seller (cascades to stores and products)
        sellerRepository.save(seller);

        System.out.println("Sample data loaded successfully!");
    }
}
