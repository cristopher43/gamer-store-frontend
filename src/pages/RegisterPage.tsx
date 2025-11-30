import { useState } from "react";
import RegisterForm from "../components/molecules/RegisterForm";
import { fetchWithAuth } from "../utils/api";

type Props = {
    onBack: () => void;
    onRegisterSuccess: () => void;
};

export default function RegisterPage({ onBack, onRegisterSuccess }: Props) {
    const [nombre, setNombre] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        setError("");

        if (!nombre || !email || !password) {
            setError("Todos los campos son obligatorios");
            return;
        }

        if (password.length < 6) {
            setError("La contraseña debe tener al menos 6 caracteres");
            return;
        }

        setLoading(true);
        try {
            const res = await fetchWithAuth("/auth/register", {
                method: "POST",
                body: JSON.stringify({ name: nombre, email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.message || "Error al registrarse");
                setLoading(false);
                return;
            }

            alert("Registro exitoso. Ahora inicia sesión.");
            onRegisterSuccess();
        } catch (err) {
            console.error(err);
            setError("Error de conexión con el servidor");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                width: "100vw",
                height: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                padding: "2rem",
                margin: 0,
                background: "linear-gradient(135deg, #1f2937, #7e22ce, #1f2937)",
                position: "relative",
            }}
        >
            <button
                onClick={onBack}
                className="btn btn-dark fw-bold text-white"
                style={{
                    position: "absolute",
                    top: "20px",
                    left: "20px",
                }}
            >
                ← Volver
            </button>

            <RegisterForm
                onSubmit={handleSubmit}
                nombre={nombre}
                setNombre={setNombre}
                email={email}
                setEmail={setEmail}
                password={password}
                setPassword={setPassword}
                error={error}
            />
        </div>
    );
}
