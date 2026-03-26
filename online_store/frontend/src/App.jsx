import { useState, useEffect } from "react";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import StorePage from "./pages/StorePage";

function App() {

    const [token, setToken] = useState(localStorage.getItem("accessToken") || "");
    const [view, setView] = useState("login");


    useEffect(() => {
        if (token) {
            setView("store");
        } else {
            setView("login");
        }
    }, [token]);

    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        setToken("");
        setView("login");
    };


    return (
        <div className="app-wrapper">
            {view === "login" && (
                <LoginPage
                    onLoginSuccess={(t) => setToken(t)}
                    switchToRegister={() => setView("register")}
                />
            )}

            {view === "register" && (
                <RegisterPage
                    onRegisterSuccess={() => setView("login")}
                    switchToLogin={() => setView("login")}
                />
            )}

            {view === "store" && (
                <StorePage
                    token={token}
                    onLogout={handleLogout}
                />
            )}
        </div>
    );
}

export default App;