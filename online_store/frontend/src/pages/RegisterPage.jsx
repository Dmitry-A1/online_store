import { useState } from "react";

export default function RegisterPage({ onRegisterSuccess, switchToLogin }) {
    const [formData, setFormData] = useState({
        email: "",
        first_name: "",
        last_name: "",
        password: ""
    });
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const response = await fetch("http://localhost:3000/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                alert("Регистрация успешна!");
                onRegisterSuccess();
            } else {
                const data = await response.json();
                setError(data.message || "Ошибка регистрации");
            }
        } catch (err) {
            setError("Ошибка сети");
        }
    };

    return (
        <div className="auth-container">
            <h2>Регистрация</h2>
            <form onSubmit={handleSubmit} className="add-form">
                {error && <p className="error">{error}</p>}
                <input
                    placeholder="Имя" required
                    onChange={e => setFormData({...formData, first_name: e.target.value})}
                />
                <input
                    placeholder="Фамилия" required
                    onChange={e => setFormData({...formData, last_name: e.target.value})}
                />
                <input
                    type="email" placeholder="Email" required
                    onChange={e => setFormData({...formData, email: e.target.value})}
                />
                <input
                    type="password" placeholder="Пароль" required
                    onChange={e => setFormData({...formData, password: e.target.value})}
                />
                <button type="submit">Создать аккаунт</button>
                <button type="button" className="refresh-btn" onClick={switchToLogin}>
                    Уже есть аккаунт? Войти
                </button>
            </form>
        </div>
    );
}