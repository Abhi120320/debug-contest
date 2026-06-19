const API_BASE = "http://localhost:8080/api";
const REQUEST_TIMEOUT_MS = 10000;

function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = value ?? "";
    return div.innerHTML;
}

async function fetchWithTimeout(url, options = {}) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        return await fetch(url, { ...options, signal: controller.signal });
    } finally {
        clearTimeout(timeoutId);
    }
}

function renderProducts(products, container) {
    if (!Array.isArray(products)) {
        container.innerHTML = "Failed to load products";
        return;
    }

    if (products.length === 0) {
        container.innerHTML = "<p>No products found.</p>";
        return;
    }

    container.innerHTML = products.map((product) => {
        const id = Number(product.id);
        const deleteButton = Number.isFinite(id)
            ? `<button type="button" onclick="deleteProduct(${id})">Delete</button>`
            : "";

        return `
            <div class="product">
                <h3>${escapeHtml(product.name ?? "Unknown")}</h3>
                <p>Price: ₹${escapeHtml(String(product.price ?? ""))}</p>
                <p>Quantity: ${escapeHtml(String(product.quantity ?? ""))}</p>
                ${deleteButton}
            </div>
        `;
    }).join("");
}

async function checkHealth() {
    const result = document.getElementById("healthResult");

    try {
        const res = await fetchWithTimeout(`${API_BASE}/health`);
        result.innerText = await res.text();

        if (!res.ok) {
            result.innerText = "Backend not connected";
        }
    } catch (err) {
        result.innerText = "Backend not connected";
    }
}

async function loadProducts() {
    const container = document.getElementById("products");
    container.innerHTML = "Loading...";

    try {
        const res = await fetchWithTimeout(`${API_BASE}/products`);

        if (!res.ok) {
            container.innerHTML = "Failed to load products";
            return;
        }

        const products = await res.json();
        renderProducts(products, container);
    } catch (err) {
        container.innerHTML = "Failed to load products";
    }
}

async function addProduct() {
    const nameInput = document.getElementById("name");
    const priceInput = document.getElementById("price");
    const quantityInput = document.getElementById("quantity");

    const name = nameInput.value.trim();
    const priceValue = priceInput.value.trim();
    const quantityValue = quantityInput.value.trim();

    if (!name) {
        alert("Product name is required");
        return;
    }

    if (!priceValue || !quantityValue) {
        alert("Price and quantity are required");
        return;
    }

    const price = Number(priceValue);
    const quantity = Number(quantityValue);

    if (!Number.isFinite(price) || price < 0) {
        alert("Enter a valid price");
        return;
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
        alert("Enter a valid quantity greater than zero");
        return;
    }

    try {
        const res = await fetchWithTimeout(`${API_BASE}/products`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, price, quantity })
        });

        if (!res.ok) {
            alert(await res.text());
            return;
        }

        nameInput.value = "";
        priceInput.value = "";
        quantityInput.value = "";
        await loadProducts();
    } catch (err) {
        alert("Failed to add product");
    }
}

async function deleteProduct(id) {
    if (!Number.isFinite(id)) {
        alert("Invalid product ID");
        return;
    }

    if (!confirm("Delete this product?")) {
        return;
    }

    try {
        const res = await fetchWithTimeout(`${API_BASE}/products/${id}`, {
            method: "DELETE"
        });

        if (!res.ok) {
            alert(await res.text());
            return;
        }

        await loadProducts();
    } catch (err) {
        alert("Failed to delete product");
    }
}

async function searchProducts() {
    const query = document.getElementById("searchBox").value.trim();
    const container = document.getElementById("products");

    if (!query) {
        alert("Enter a search term");
        return;
    }

    container.innerHTML = "Loading...";

    try {
        const res = await fetchWithTimeout(
            `${API_BASE}/products/search?q=${encodeURIComponent(query)}`
        );

        if (!res.ok) {
            container.innerHTML = "Failed to search products";
            return;
        }

        const products = await res.json();
        renderProducts(products, container);
    } catch (err) {
        container.innerHTML = "Failed to search products";
    }
}

document.getElementById("searchBox").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchProducts();
    }
});

document.getElementById("name").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        addProduct();
    }
});

loadProducts();
