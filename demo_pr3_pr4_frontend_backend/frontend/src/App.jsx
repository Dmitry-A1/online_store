import { useEffect, useState } from "react";
import { getProducts, createProduct, deleteProduct } from "./api/productsApi";
import "./app.scss";

function App() {

    const [products, setProducts] = useState([]);

    const [title, setTitle] = useState("");
    const [price, setPrice] = useState("");
    const [description, setDescription] = useState("");
    const [stock, setStock] = useState("");
    const [category, setCategory] = useState("");

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");

    const [error, setError] = useState("");

    async function loadProducts() {
        const data = await getProducts();
        setProducts(data);
    }

    useEffect(() => {
        loadProducts();
    }, []);

    function handleImageUpload(e) {

        const file = e.target.files[0];
        if (!file) return;

        const maxSize = 2 * 1024 * 1024;

        if (file.size > maxSize) {
            setError("Картинка должна быть меньше 2MB");
            return;
        }

        setImage(file);
        const url = URL.createObjectURL(file);
        setPreview(url);
    }

    async function handleSubmit(e) {

        e.preventDefault();
        setError("");

        if (!title.trim()) {
            setError("Введите название товара");
            return;
        }

        if (!price || Number(price) <= 0) {
            setError("Цена должна быть больше 0");
            return;
        }

        if (!stock || Number(stock) < 0) {
            setError("Неверное количество");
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

            loadProducts();

        } catch (err) {
            setError("Ошибка при добавлении товара");
        }

    }

    async function handleDelete(id) {

        if (!confirm("Удалить товар?")) return;

        await deleteProduct(id);
        loadProducts();

    }

    return (

        <div className="container">

            <h1>Online Store</h1>

            <form onSubmit={handleSubmit} className="add-form">

                <h2>Добавить товар</h2>

                {error && <p className="error">{error}</p>}

                <div className="form-grid">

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

                </div>

                <textarea
                    className="description"
                    placeholder="Описание товара"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                />

                <input
                    type="file"
                    className="file-input"
                    accept="image/*"
                    onChange={handleImageUpload}
                />

                {preview && (
                    <div className="preview-wrapper">
                        <img
                            src={preview}
                            alt="preview"
                            className="preview"
                        />
                    </div>
                )}

                <button type="submit">
                    Добавить товар
                </button>

            </form>

            <div className="products-header">
                <h2>Список товаров</h2>

                <button
                    className="refresh"
                    onClick={loadProducts}
                >
                    Обновить список
                </button>
            </div>

            <div className="products">

                {products.map(product => (

                    <div key={product.id} className="card">

                        {product.imageUrl && (
                            <div className="image-wrapper">
                                <img
                                    src={`http://localhost:3000${product.imageUrl}`}
                                    alt={product.title}
                                />
                            </div>
                        )}

                        <div className="card-body">

                            <h3 className="product-title">
                                {product.title}
                            </h3>

                            <p className="price">
                                Цена: {product.price}
                            </p>

                            <p className="description">
                                Описание: {product.description}
                            </p>

                            <div className="product-info">
                                <span>Цена: {product.stock}</span>
                                <span>Категория: {product.category}</span>
                            </div>

                            <button
                                onClick={() => handleDelete(product.id)}
                                className="delete"
                            >
                                Удалить
                            </button>

                        </div>

                    </div>

                ))}

            </div>

        </div>

    );

}

export default App;