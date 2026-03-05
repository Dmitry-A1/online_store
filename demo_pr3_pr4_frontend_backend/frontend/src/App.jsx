import { useEffect, useMemo, useState } from "react";
import {
    createProduct,
    deleteProduct,
    getProducts,
    updateProduct,
} from "./api/productsApi";

import "./app.css";

export default function App() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [title, setTitle] = useState("");
    const [price, setPrice] = useState("");
    const [description, setDescription] = useState("");
    const [stock, setStock] = useState("");
    const [category, setCategory] = useState("");
    const [img, setImg] = useState("");

    const canSubmit = useMemo(
        () => title.trim() !== "" && price !== "",
        [title, price]
    );

    async function load() {
        setError("");
        setLoading(true);

        try {
            const data = await getProducts();
            setItems(data);
        } catch (e) {
            setError(String(e?.message || e));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    function handleImageUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        const url = URL.createObjectURL(file);
        setImg(url);
    }

    async function onAdd(e) {
        e.preventDefault();
        if (!canSubmit) return;

        setError("");

        try {
            await createProduct({
                title: title.trim(),
                price: Number(price),
                description: description.trim(),
                stock: Number(stock),
                category: category.trim(),
                imageUrl: img,
            });

            setTitle("");
            setPrice("");
            setDescription("");
            setStock("");
            setCategory("");
            setImg("");

            await load();
        } catch (e) {
            setError(String(e?.message || e));
        }
    }

    async function onDelete(id) {
        setError("");

        try {
            await deleteProduct(id);
            await load();
        } catch (e) {
            setError(String(e?.message || e));
        }
    }

    async function onPricePlus(id, currentPrice) {
        setError("");

        try {
            await updateProduct(id, { price: Number(currentPrice) + 10 });
            await load();
        } catch (e) {
            setError(String(e?.message || e));
        }
    }

    return (
        <div className="container">
            <h1>Product Dashboard</h1>

            <section className="add-form">
                <h2>Добавить товар</h2>

                <form onSubmit={onAdd}>

                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Название"
                    />

                    <input
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="Цена"
                        type="number"
                    />

                    <input
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Категория"
                    />

                    <input
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Описание"
                    />

                    <input
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        placeholder="Остаток"
                        type="number"
                    />

                    <label className="file-upload">
                        Выбрать картинку
                        <input type="file" accept="image/*" onChange={handleImageUpload} />
                    </label>

                    <button disabled={!canSubmit}>Добавить</button>

                </form>
            </section>

            <section>

                <h2>Список товаров</h2>

                {loading && <p>Загрузка...</p>}

                {error && <p className="error">Ошибка: {error}</p>}

                <div className="products">

                    {items.map((p) => (
                        <div key={p.id} className="card">

                            <img src={p.imageUrl} alt={p.title} />

                            <h3>{p.title}</h3>

                            <p className="category">{p.category}</p>

                            <p className="desc">{p.description}</p>

                            <p className="price">Price: {p.price} ₽</p>

                            <p className="stock">Stock: {p.stock}</p>

                            <div className="card-buttons">

                                <button onClick={() => onPricePlus(p.id, p.price)}>
                                    +10 ₽
                                </button>

                                <button
                                    className="delete"
                                    onClick={() => onDelete(p.id)}
                                >
                                    Удалить
                                </button>

                            </div>
                        </div>
                    ))}

                </div>
            </section>
        </div>
    );
}