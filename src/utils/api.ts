export const API_URL = "http://localhost:3000/api/v1";

export const TOKEN_KEY = "gamer_token";
export const USER_KEY = "gamer_user";


// AUTH STORAGE

export function saveAuth(token: string, user: { name: string; email: string; rol?: string }) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

export function getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
}

export function getUser(): { name: string; email: string; rol?: string } | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
}

// FETCH con token
export async function fetchWithAuth(endpoint: string, init?: RequestInit) {
    const token = getToken();

    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(init?.headers ? (init.headers as Record<string, string>) : {}),
    };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_URL}${endpoint}`, {
        ...init,
        headers,
    });

    return res;
}
