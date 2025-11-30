import { useEffect, useState } from "react";
import WelcomePage from "./pages/WelcomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProductsPage from "./pages/ProductsPage";
import { getUser, clearAuth } from "./utils/api";

export default function App() {
    const [page, setPage] = useState<"welcome"|"login"|"register"|"products">("welcome");
    const [usuario, setUsuario] = useState<{ name: string; email: string } | null>(null);
    const [cart, setCart] = useState<any[]>([]);

    useEffect(() => {
        const u = getUser();
        if (u) {
            setUsuario({ name: u.name, email: u.email });
            setPage("products");
        }
    }, []);

    const handleLogin = (u: { nombre: string; email: string; token: string }) => {
        setUsuario({ name: u.nombre, email: u.email });
        setPage("products");
    };

    const handleLogout = () => {
        clearAuth();
        setUsuario(null);
        setPage("welcome");
    };

    return (
        <>
            {page === "welcome" && <WelcomePage onLogin={() => setPage("login")} onRegister={() => setPage("register")} />}
            {page === "login" && <LoginPage onLogin={handleLogin} onBack={() => setPage("welcome")} />}
            {page === "register" && <RegisterPage onBack={() => setPage("welcome")} onRegisterSuccess={() => setPage("login")} />}
            {page === "products" && (
                <ProductsPage
                    usuario={usuario}
                    carrito={cart}
                    onAddToCart={(p) => setCart(prev => [...prev, { ...p, cantidad: 1 }])}
                    onViewCart={() => setPage("cart")}
                    onLogout={handleLogout}
                />
            )}
        </>
    );
}
