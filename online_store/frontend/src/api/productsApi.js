import { api } from "./apiClient";


const getAuthHeader = (token) => ({
    headers: {
        Authorization: `Bearer ${token}`,
    }
})

/*GET all products*/

export async function getProducts(token) {
    const res = await api.get("/products", getAuthHeader(token));
    return res.data;
}

/*CREATE product*/

export async function createProduct(product, token) {

    const formData = new FormData();

    formData.append("title", product.title);
    formData.append("price", product.price);
    formData.append("description", product.description);
    formData.append("stock", product.stock);
    formData.append("category", product.category);

    if (product.image) {
        formData.append("image", product.image);
    }

    const res = await api.post("/products", formData, getAuthHeader(token));

    return res.data;
}

/*UPDATE product*/

export async function updateProduct(id, updates, token) {

    const res = await api.patch(`/products/${id}`, updates, getAuthHeader(token));

    return res.data;
}

/*DELETE product*/

export async function deleteProduct(id,token) {

    const res = await api.delete(`/products/${id}`, getAuthHeader(token));

    return res.data;
}

/* STATS */

export async function getCategoryStats(token) {

    const res = await api.get("/products/category-stats", getAuthHeader(token));

    return res.data;

}