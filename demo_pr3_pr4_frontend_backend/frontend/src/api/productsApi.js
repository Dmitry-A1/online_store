const API_URL = "http://localhost:3000/api/products";

/* ---------- GET all products ---------- */

export async function getProducts() {
    const res = await fetch(API_URL);

    if (!res.ok) {
        throw new Error("Failed to fetch products");
    }

    return res.json();
}

/* ---------- CREATE product ---------- */

export async function createProduct(product) {
    const formData = new FormData();

    formData.append("title", product.title);
    formData.append("price", product.price);
    formData.append("description", product.description);
    formData.append("stock", product.stock);
    formData.append("category", product.category);

    if (product.image) {
        formData.append("image", product.image);
    }

    const res = await fetch(API_URL, {
        method: "POST",
        body: formData,
    });

    if (!res.ok) {
        throw new Error("Failed to create product");
    }

    return res.json();
}

/* ---------- UPDATE product ---------- */

export async function updateProduct(id, updates) {
    const res = await fetch(`${API_URL}/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
    });

    if (!res.ok) {
        throw new Error("Failed to update product");
    }

    return res.json();
}

/* ---------- DELETE product ---------- */

export async function deleteProduct(id) {
    const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
    });

    if (!res.ok) {
        throw new Error("Failed to delete product");
    }

    return res.json();
}