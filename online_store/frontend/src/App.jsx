import { useEffect, useState, useRef } from "react";
import {
    getProducts,
    createProduct,
    deleteProduct,
    updateProduct,
    getCategoryStats
} from "./api/productsApi";

import "./app.scss";

function App() {

    const [products, setProducts] = useState([]);
    const [stats, setStats] = useState([]);

    const [title, setTitle] = useState("");
    const [price, setPrice] = useState("");
    const [description, setDescription] = useState("");
    const [stock, setStock] = useState("");
    const [category, setCategory] = useState("");

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");

    const [error, setError] = useState("");

    const fileInputRef = useRef(null);

    async function loadProducts() {
        const data = await getProducts();
        setProducts(data);
    }

    async function loadStats() {
        const data = await getCategoryStats();
        setStats(data);
    }

    useEffect(() => {
        loadProducts();
        loadStats();
        requestNotificationPermission();
    }, []);

    function requestNotificationPermission() {
        if ("Notification" in window) {
            Notification.requestPermission();
        }
    }

    function handleImageUpload(e) {

        const file = e.target.files[0];

        if (!file) return;

        setImage(file);
        setPreview(URL.createObjectURL(file));

    }

    async function handleSubmit(e) {

        e.preventDefault();
        setError("");

        if (!title.trim()) {
            setError("Введите название товара");
            return;
        }

        try {

            await createProduct({
                title: title.trim(),
                price: Number(price),
                description: description.trim(),
                stock: Number(stock),
                category: category.trim(),
                image: image
            });

            setTitle("");
            setPrice("");
            setDescription("");
            setStock("");
            setCategory("");
            setImage(null);
            setPreview("");

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            loadProducts();
            loadStats();

        } catch {
            setError("Ошибка при добавлении товара");
        }

    }

    async function handleDelete(id) {

        if (!confirm("Удалить товар?")) return;

        await deleteProduct(id);

        loadProducts();
        loadStats();

    }

    async function refreshProducts() {

        for (let product of products) {
            await updateProduct(product.id, {
                updatedAt: new Date()
            });
        }

        await loadProducts();
        await loadStats();

       alert("Товары обновлены");

    }

    return (

        <div className="container">

            <h1>Online Store</h1>

            <form onSubmit={handleSubmit} className="add-form">
                <h2>Добавление товара </h2>

                {error && <p className="error">{error}</p>}

                <input
                    type="text"
                    placeholder="Название"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                />

                <input
                    type="number"
                    placeholder="Цена"
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                />

                <input
                    type="number"
                    placeholder="Количество"
                    value={stock}
                    onChange={e => setStock(e.target.value)}
                />

                <input
                    type="text"
                    placeholder="Категория"
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                />

                <textarea
                    placeholder="Описание"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                />

                <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                />

                {preview && (
                    <img
                        src={preview}
                        alt="preview"
                        className="preview"
                    />
                )}

                <button type="submit">
                    Добавить товар
                </button>

            </form>

            <div className="stats-card">

                <h2>Статистика</h2>
                {stats.map(stat => (

                    <div key={stat.category} className="stat-item">

                        <h3>{stat.category}</h3>

                        <p>Количество: {stat.productCount}</p>

                        <p>Общая цена: {stat.totalPrice} руб.</p>

                    </div>

                ))}

            </div>

            <div className="products-section">

                <div className="products-header">

                    <h2>Список товаров</h2>

                    <button
                        className="refresh-btn"
                        onClick={refreshProducts}
                    >
                        Обновить список товаров
                    </button>

                </div>

                <div className="products">

                    {products.map(product => (

                        <div key={product.id} className="card">

                            {product.imageUrl && (
                                <img
                                    src={`http://localhost:3000${product.imageUrl}`}
                                    alt={product.title}
                                />
                            )}

                            <h3>{product.title}</h3>

                            <p>Количество: {product.stock}</p>

                            <p className="price">
                                Цена: {product.price} руб.
                            </p>

                            <p>Описание: {product.description}</p>

                            <button
                                onClick={() => handleDelete(product.id)}
                                className="delete"
                            >
                                Удалить
                            </button>

                        </div>

                    ))}

                </div>

            </div>

        </div>

    );

}

export default App;