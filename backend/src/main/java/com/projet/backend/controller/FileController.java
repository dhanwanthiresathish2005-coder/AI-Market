package com.projet.backend.controller;

import org.springframework.core.io.FileSystemResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.File;

@RestController
@RequestMapping("/uploads")
public class FileController {

    private final String uploadDir = "C:/Users/Lenovo/OneDrive/Desktop/projetbackend/backend/uploads/";

    @GetMapping("/{filename}")
    public ResponseEntity<FileSystemResource> serveFile(@PathVariable String filename) {
        File file = new File(uploadDir + filename);

        if (!file.exists()) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + file.getName() + "\"")
                .contentType(MediaType.IMAGE_JPEG) // change if your files can be PNG, GIF, etc.
                .body(new FileSystemResource(file));
    }
}
