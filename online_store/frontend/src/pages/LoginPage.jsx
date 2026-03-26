import { useState } from "react";

export default function LoginPage({ onLoginSuccess, switchToRegister }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try{
            const response = await fetch("http://localhost:3000/api/auth/login", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({ email, password }),
            });
            const data = await response.json();

            if (response.ok) {
                localStorage.setItem("accessToken", data.accessToken);
                onLoginSuccess(data.accessToken);
            } else {
                setError(data.message || "Неверный логин или пароль");
            }
        }catch(err) {
            setError("Ошибка соединения с сервером");
        }
    };

    return(
        <div className="auth-container">
            <h2>Вход в систему</h2>
            <form onSubmit={handleSubmit} className="add-form">
                {error && <p className="error">{error}</p>}
                <input
                    type="email" placeholder="Email" required
                    value={email} onChange={(e) => setEmail(e.target.value)}
                />
                <input
                    type="password" placeholder="Пароль" required
                    value={password} onChange={(e) => setPassword(e.target.value)}
                />
                <button type="submit">Войти</button>
                <button type="button" className="refresh-btn" onClick={switchToRegister}>
                    Нет аккаунта? Регистрация
                </button>
            </form>
        </div>
    );
};