import Navbar from "../components/molecules/Navbar";
import React from "react";

type CartItemType = {
    id: number;
    nombre: string;
    precio: number;
    cantidad: number;
};

type User = {
    id: number;
    name: string;
    email: string;
};

type Props = {
    carrito: CartItemType[];
    setCarrito: (c: CartItemType[]) => void;
    usuario: User | null;
    onBack: () => void;
};

export default function CheckoutPage({ carrito, setCarrito, usuario, onBack }: Props) {
    const total = carrito.reduce((s, i) => s + i.precio * i.cantidad, 0);

    const handleFinalizarCompra = async () => {
        if (!usuario) {
            alert("Debes iniciar sesión para comprar.");
            return;
        }

        if (carrito.length === 0) {
            alert("El carrito está vacío.");
            return;
        }

        try {
            // 1. Crear venta
            const ventaRes = await fetch("http://localhost:3000/api/v1/ventas", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify({
                    usuarioId: usuario.id,
                    items: carrito.map((item) => ({
                        productoId: item.id,
                        cantidad: item.cantidad,
                    })),
                }),
            });

            const venta = await ventaRes.json();

            if (!ventaRes.ok) {
                alert(venta.message || "Error al crear la venta");
                return;
            }

            // 2. Crear boleta
            const boletaRes = await fetch("http://localhost:3000/api/v1/boletas", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify({
                    ventaId: venta.id,
                    cliente: usuario.name,
                    rut: "Sin-Rut",
                }),
            });

            const boleta = await boletaRes.json();

            if (!boletaRes.ok) {
                alert("Venta creada pero error al generar boleta");
                return;
            }

            alert(`Compra realizada con éxito. Boleta Nº: ${boleta.numero}`);

            // 3. Vaciar carrito
            setCarrito([]);

        } catch (error) {
            alert("Error de conexión con el servidor");
            console.error(error);
        }
    };

    return (
        <div
            className="d-flex flex-column"
            style={{
                width: "100vw",
                minHeight: "100vh",
                height: "auto",
                margin: 0,
                padding: 0,
                overflowX: "hidden",
                background:
                    "linear-gradient(135deg, #1f2937 0%, #7e22ce 50%, #1f2937 100%)",
            }}
        >
            <Navbar cartCount={carrito.length} />

            <div className="container py-5" style={{ maxWidth: "900px" }}>
                {/* HEADER */}
                <div className="d-flex align-items-center gap-3 mb-5">
                    <span style={{ fontSize: "3rem" }}>🛒</span>
                    <h1 className="display-4 fw-bold text-white mb-0">CHECKOUT</h1>
                </div>

                <div
                    className="card bg-dark text-white border-2 p-4"
                    style={{ borderColor: "#a855f7" }}
                >
                    <h2 className="fs-3 fw-bold mb-4">Resumen de Compra</h2>

                    {carrito.length === 0 ? (
                        <p className="text-center text-muted fs-5">Tu carrito está vacío.</p>
                    ) : (
                        carrito.map((item) => (
                            <div
                                key={item.id}
                                className="card bg-black border p-3 mb-3 text-white"
                                style={{ borderColor: "#4b5563" }}
                            >
                                <div className="d-flex justify-content-between">
                                    <div>
                                        <p className="fw-bold mb-1">{item.nombre}</p>
                                        <p className="mb-0">Cantidad: {item.cantidad}</p>
                                    </div>
                                    <p className="fw-bold fs-4 text-info">
                                        ${(item.precio * item.cantidad).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}

                    <hr />

                    <div className="p-4 rounded mb-3 bg-warning text-dark fw-bold fs-3">
                        Total a pagar: ${total.toLocaleString()}
                    </div>

                    <div className="row g-3">
                        <div className="col-6">
                            <button
                                onClick={onBack}
                                className="btn btn-dark w-100 fw-bold"
                                style={{ border: "2px solid #4b5563" }}
                            >
                                ← Volver
                            </button>
                        </div>
                        <div className="col-6">
                            <button
                                onClick={handleFinalizarCompra}
                                disabled={carrito.length === 0}
                                className="btn btn-success w-100 fw-bold"
                            >
                                ✓ Finalizar Compra
                            </button>
                        </div>
                    </div>

                    <div className="text-center mt-4">
                        <p className="small fw-bold" style={{ color: "#facc15" }}>
                            🔒 Pago seguro y protegido
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
