package com.projet.backend.controller;

import com.projet.backend.dto.ProductDTO;
import com.projet.backend.model.Product;
import com.projet.backend.model.Store;
import com.projet.backend.repository.ProductRepository;
import com.projet.backend.repository.StoreRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.stream.Collectors;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageOutputStream;

import jakarta.annotation.PostConstruct;


import java.io.ByteArrayOutputStream;
import java.awt.image.BufferedImage;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.util.Iterator;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "http://localhost:3000")
public class ProductController {

    private final ProductRepository productRepository;
    private final StoreRepository storeRepository;

    @Value("${file.upload-dir}")
    private String uploadDir;

    @PostConstruct
private void init() {
    createUploadDir();
}


    public ProductController(ProductRepository productRepository, StoreRepository storeRepository) {
        this.productRepository = productRepository;
        this.storeRepository = storeRepository;
        
    }

    private void createUploadDir() {
        File dir = new File(uploadDir);
        if (!dir.exists()) dir.mkdirs();
    }

    @GetMapping
    public List<ProductDTO> getAllProducts() {
        return productRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/by-store/{storeId}")
    public ResponseEntity<List<ProductDTO>> getProductsByStoreId(@PathVariable Long storeId) {
        return storeRepository.findById(storeId)
                .map(store -> store.getProducts()
                        .stream()
                        .map(this::mapToDTO)
                        .collect(Collectors.toList()))
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @PostMapping
    public ResponseEntity<ProductDTO> addProduct(@RequestParam String name,
                                                 @RequestParam Double price,
                                                 @RequestParam Double originalPrice,
                                                 @RequestParam String category,
                                                 @RequestParam Double rating,
                                                 @RequestParam Long storeId,
                                                 @RequestParam(required = false) MultipartFile imageFile) {

        return storeRepository.findById(storeId)
                .map(store -> {
                    Product product = new Product();
                    product.setName(name);
                    product.setPrice(price);
                    product.setOriginalPrice(originalPrice);
                    product.setCategory(category);
                    product.setRating(rating);
                    product.setStore(store);

                    if (imageFile != null && !imageFile.isEmpty()) {
                        String imageUrl = saveFileAndGetUrl(imageFile);
                        product.setImage(imageUrl);
                    }

                    Product saved = productRepository.save(product);
                    return new ResponseEntity<>(mapToDTO(saved), HttpStatus.CREATED);
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.BAD_REQUEST).build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductDTO> updateProduct(@PathVariable Long id,
                                                    @RequestParam String name,
                                                    @RequestParam Double price,
                                                    @RequestParam Double originalPrice,
                                                    @RequestParam String category,
                                                    @RequestParam Double rating,
                                                    @RequestParam(required = false) MultipartFile imageFile) {
        return productRepository.findById(id)
                .map(product -> {
                    product.setName(name);
                    product.setPrice(price);
                    product.setOriginalPrice(originalPrice);
                    product.setCategory(category);
                    product.setRating(rating);

                    if (imageFile != null && !imageFile.isEmpty()) {
                        String imageUrl = saveFileAndGetUrl(imageFile);
                        product.setImage(imageUrl);
                    }

                    Product saved = productRepository.save(product);
                    return ResponseEntity.ok(mapToDTO(saved));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteProduct(@PathVariable Long id) {
        if (!productRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Product not found with id " + id);
        }
        productRepository.deleteById(id);
        return ResponseEntity.ok("Product deleted successfully");
    }

    private ProductDTO mapToDTO(Product p) {
        Store store = p.getStore();
        return new ProductDTO(
                p.getId(),
                p.getName(),
                p.getPrice(),
                p.getOriginalPrice(),
                p.getImage(),
                p.getCategory(),
                p.getRating(),
                store != null ? store.getName() : null,
                store != null ? store.getLatitude() : null,
                store != null ? store.getLongitude() : null
        );
    }

    // StoreController.java and ProductController.java

// ------------------- Helper: Save File (Optimized for Clarity) -------------------
private String saveFileAndGetUrl(MultipartFile file) {
    try {
        // ... (Include ALL necessary image imports at the top of the file) ...

        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null) {
            throw new RuntimeException("File name cannot be null.");
        }
        
        String extension = "jpg"; // Standardize to JPEG for compression control
        String cleanOriginalName = StringUtils.cleanPath(originalFilename).replaceFirst("[.][^.]+$", "");
        String fileName = System.currentTimeMillis() + "_" + cleanOriginalName + "." + extension;
        
        Path path = Paths.get(uploadDir, fileName);

        // 1. Read file into buffer
        BufferedImage originalImage = ImageIO.read(new ByteArrayInputStream(file.getBytes()));
        
        if (originalImage == null) {
             // Fallback to simple write if image reading fails
             Files.write(path, file.getBytes());
             return "/uploads/" + fileName.replace("." + extension, originalFilename.substring(originalFilename.lastIndexOf('.')));
        }

        // 2. Define target size (Max 1000px width for best clarity)
        int targetWidth = 1000; 
        int targetHeight = (int) (originalImage.getHeight() * ((double) targetWidth / originalImage.getWidth()));
        
        if (originalImage.getWidth() < targetWidth) {
            targetWidth = originalImage.getWidth();
            targetHeight = originalImage.getHeight();
        }

        // 3. Resize/Scale Image using high-quality rendering hints
        BufferedImage resizedImage = new BufferedImage(targetWidth, targetHeight, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = resizedImage.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
        g.drawImage(originalImage, 0, 0, targetWidth, targetHeight, null);
        g.dispose();

        // 4. Compress and write the optimized image (MAX quality: 0.95)
        ByteArrayOutputStream os = new ByteArrayOutputStream();
        Iterator<ImageWriter> writers = ImageIO.getImageWritersByFormatName(extension);
        if (!writers.hasNext()) throw new IllegalStateException("No writer found for " + extension.toUpperCase() + " format.");
        
        ImageWriter writer = writers.next();
        ImageOutputStream ios = ImageIO.createImageOutputStream(os);
        writer.setOutput(ios);

        ImageWriteParam param = writer.getDefaultWriteParam();
        param.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
        param.setCompressionQuality(0.95f); // Use 0.95f for max clarity

        writer.write(null, new IIOImage(resizedImage, null, null), param);
        ios.close();
        writer.dispose();

        // 5. Save the optimized bytes to disk
        Files.write(path, os.toByteArray());
        return "/uploads/" + fileName; 
    } catch (IOException e) {
        throw new RuntimeException("Failed to store optimized file: " + e.getMessage(), e);
    }
}
}
