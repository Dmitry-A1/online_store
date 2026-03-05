import { useEffect, useState } from "react";
import { getProducts, createProduct, deleteProduct } from "./api/productsApi";
import "./app.css";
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

    /* загрузка товаров */

    async function loadProducts() {
        const data = await getProducts();
        setProducts(data);
    }

    useEffect(() => {
        loadProducts();
    }, []);

    /* загрузка картинки */

    function handleImageUpload(e) {

        const file = e.target.files[0];

        if (!file) return;

        setImage(file);

        const url = URL.createObjectURL(file);
        setPreview(url);

    }

    /* отправка формы */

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

            /* очистка формы */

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

    /* удаление товара */

    async function handleDelete(id) {

        if (!confirm("Удалить товар?")) return;

        await deleteProduct(id);

        loadProducts();

    }

    return (

        <div className="container">

            <h1>Online Store</h1>

            {/* форма */}

            <form onSubmit={handleSubmit} className="add-form">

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

            {/* список товаров */}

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

                        <p className="price">
                            ${product.price}
                        </p>

                        <p>{product.description}</p>

                        <p>Stock: {product.stock}</p>

                        <button
                            onClick={() => handleDelete(product.id)}
                            className="delete"
                        >
                            Delete
                        </button>

                    </div>

                ))}

            </div>

        </div>

    );

}

export default App;