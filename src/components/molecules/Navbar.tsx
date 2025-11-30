import React from "react";

type Props = {
    usuario?: { name?: string; email?: string } | null;
    cartCount?: number;
    onViewCart?: () => void;
    onLogout?: () => void;
};

export default function Navbar({ usuario, cartCount = 0, onViewCart, onLogout }: Props) {
    return (
        <nav className="navbar navbar-dark bg-dark py-3">
            <div className="container">
                <a className="navbar-brand fw-bold text-white" href="#">
                    🎮 Gamer Store
                </a>

                <div className="d-flex align-items-center gap-3">
                    <button className="btn btn-outline-light" onClick={onViewCart}>
                        Carrito ({cartCount})
                    </button>

                    {usuario ? (
                        <>
                            <span className="text-white">Hola, {usuario.name}</span>
                            <button className="btn btn-warning" onClick={onLogout}>
                                Cerrar sesión
                            </button>
                        </>
                    ) : (
                        <span className="text-muted">Invitado</span>
                    )}
                </div>
            </div>
        </nav>
    );
}
