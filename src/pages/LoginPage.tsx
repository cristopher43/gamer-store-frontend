import { useState } from "react";
import LoginForm from "../components/molecules/LoginForm";
import { saveAuth, fetchWithAuth } from "../utils/api";

type Props = {
    onLogin: (usuario: { nombre: string; email: string; token: string }) => void;
    onBack: () => void;
};

export default function LoginPage({ onLogin, onBack }: Props) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        setError("");

        if (!email || !password) {
            setError("Debes llenar todos los campos.");
            return;
        }

        setLoading(true);
        try {
            const res = await fetchWithAuth("/auth/login", {
                method: "POST",
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.message || "Credenciales incorrectas");
                setLoading(false);
                return;
            }

            const token = data.access_token;

            const usuario = {
                name: data.name,
                email: data.email,
                rol: data.rol,
            };

            // guardar credenciales
            saveAuth(token, usuario);

            // enviar al padre
            onLogin({ nombre: usuario.name, email: usuario.email, token });

        } catch (err) {
            console.error(err);
            setError("Error de conexión con el servidor.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="d-flex align-items-center justify-content-center"
            style={{
                width: "100vw",
                minHeight: "100vh",
                margin: 0,
                padding: "2rem",
                background: "linear-gradient(135deg, #1f2937, #7e22ce, #1f2937)",
                overflow: "hidden",
            }}
        >
            <button
                onClick={onBack}
                className="btn btn-dark position-absolute top-0 start-0 m-4 fw-bold text-white"
            >
                ← Volver
            </button>

            <LoginForm
                onSubmit={handleSubmit}
                email={email}
                setEmail={setEmail}
                password={password}
                setPassword={setPassword}
                error={error}
            />
        </div>
    );
}
