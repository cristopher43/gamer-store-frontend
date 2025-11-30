import React from "react";

type Product = {
    id: number;
    nombre: string;
    precio: number | string;
    stock: number;
    categoria: string;
    cantidad: number;
};

type User = {
    id: number;
    name: string;
    email: string;
    rol: string;
};

type Props = {
    carrito: Product[];
    setCarrito: (c: Product[]) => void;
    usuario: User | null;
    onBack: () => void;
};

export default function CartPage({ carrito = [], setCarrito, usuario, onBack }: Props) {
    // Asegurarnos de que carrito siempre es un array
    const carritoSeguro = carrito ?? [];

    const increaseQty = (id: number) => {
        setCarrito(
            carritoSeguro.map((p) =>
                p.id === id ? { ...p, cantidad: (p.cantidad ?? 1) + 1 } : p
            )
        );
    };

    const decreaseQty = (id: number) => {
        setCarrito(
            carritoSeguro
                .map((p) =>
                    p.id === id && (p.cantidad ?? 1) > 1
                        ? { ...p, cantidad: (p.cantidad ?? 1) - 1 }
                        : p
                )
                .filter((p) => (p.cantidad ?? 1) > 0)
        );
    };

    const removeItem = (id: number) => {
        setCarrito(carritoSeguro.filter((p) => p.id !== id));
    };

    const total = carritoSeguro.reduce(
        (sum, item) => sum + (Number(item.precio) || 0) * (item.cantidad || 1),
        0
    );

    const handleCheckout = async () => {
        if (!usuario) {
            alert("Debes iniciar sesión para comprar.");
            return;
        }

        if (carritoSeguro.length === 0) {
            alert("Tu carrito está vacío.");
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
                    items: carritoSeguro.map((item) => ({
                        productoId: item.id,
                        cantidad: item.cantidad ?? 1,
                    })),
                }),
            });

            const venta = await ventaRes.json();
            if (!ventaRes.ok) {
                alert(venta.message || "Error al procesar la venta.");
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
                alert("Venta creada pero error al generar boleta.");
                return;
            }

            alert(`Compra realizada. Boleta Nº: ${boleta.numero}`);
            setCarrito([]);
        } catch (error) {
            console.error(error);
            alert("Error de conexión con el servidor.");
        }
    };

    return (
        <div
            className="d-flex flex-column p-4"
            style={{
                width: "100vw",
                minHeight: "100vh",
                height: "auto",
                margin: 0,
                paddingTop: "2rem",
                overflowX: "hidden",
                background: "linear-gradient(135deg, #1f2937 0%, #7e22ce 50%, #1f2937 100%)",
            }}
        >
            <button onClick={onBack} className="btn btn-dark mb-4 fw-bold text-white">
                ← Volver
            </button>

            <h2 className="text-white fw-bold mb-4">🛒 Tu Carrito</h2>

            {carritoSeguro.length === 0 ? (
                <p className="text-white fs-4">El carrito está vacío.</p>
            ) : (
                <div className="card p-4 bg-dark text-white border-2" style={{ borderColor: "#a855f7" }}>
                    {carritoSeguro.map((item) => (
                        <div
                            key={item.id}
                            className="d-flex justify-content-between align-items-center border-bottom py-3"
                            style={{ borderColor: "#4b5563" }}
                        >
                            <div>
                                <h5 className="fw-bold">{item.nombre ?? "Producto"}</h5>
                                <p className="m-0">${(Number(item.precio) || 0).toLocaleString()}</p>
                            </div>

                            <div className="d-flex align-items-center gap-2">
                                <button className="btn btn-sm btn-warning fw-bold" onClick={() => decreaseQty(item.id)}>
                                    -
                                </button>

                                <span className="fw-bold">{item.cantidad ?? 1}</span>

                                <button className="btn btn-sm btn-info fw-bold text-white" onClick={() => increaseQty(item.id)}>
                                    +
                                </button>

                                <button className="btn btn-sm btn-danger fw-bold ms-3" onClick={() => removeItem(item.id)}>
                                    X
                                </button>
                            </div>
                        </div>
                    ))}

                    <h3 className="text-end mt-4">
                        Total: <span className="text-success">${total.toLocaleString()}</span>
                    </h3>

                    <button
                        onClick={handleCheckout}
                        className="btn btn-lg w-100 fw-bold text-white mt-4"
                        style={{ background: "linear-gradient(to right, #22d3ee, #3b82f6)", border: "none" }}
                    >
                        🧾 Finalizar Compra
                    </button>
                </div>
            )}
        </div>
    );
}
