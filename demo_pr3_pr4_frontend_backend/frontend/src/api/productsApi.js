import { api } from "./apiClient";

/*GET all products*/

export async function getProducts() {
    const res = await api.get("/products");
    return res.data;
}

/*CREATE product*/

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

    const res = await api.post("/products", formData);

    return res.data;
}

/*UPDATE product*/

export async function updateProduct(id, updates) {

    const res = await api.patch(`/products/${id}`, updates);

    return res.data;
}

/*DELETE product*/

export async function deleteProduct(id) {

    const res = await api.delete(`/products/${id}`);

    return res.data;
}

/* STATS */

export async function getCategoryStats() {

    const res = await api.get("/products/category-stats");

    return res.data;

}