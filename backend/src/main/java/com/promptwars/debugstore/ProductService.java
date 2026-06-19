package com.promptwars.debugstore;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ProductService {

    private final ProductRepository repository;

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Product> getAllProducts() {
        return repository.findAll();
    }

    public Product addProduct(Product product) {
        if (product == null) {
            throw new IllegalArgumentException("Product body is required");
        }

        product.setId(null);

        String name = product.getName();
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Product name is required");
        }
        product.setName(name.trim());

        validatePrice(product.getPrice());
        validateQuantity(product.getQuantity());

        return repository.save(product);
    }

    public void deleteProduct(Long id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException("Invalid product ID");
        }
        if (!repository.existsById(id)) {
            throw new IllegalArgumentException("Product not found");
        }
        repository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<Product> searchProducts(String q) {
        if (q == null || q.isBlank()) {
            throw new IllegalArgumentException("Search query is required");
        }
        return repository.findByNameContainingIgnoreCase(q.trim());
    }

    private void validatePrice(double price) {
        if (Double.isNaN(price) || Double.isInfinite(price) || price < 0) {
            throw new IllegalArgumentException("Price must be a valid non-negative number");
        }
    }

    private void validateQuantity(int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero");
        }
    }
}
