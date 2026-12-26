import { api, setStoredToken } from "../../../services/api"

export async function register({ username, email, password }) {
    const response = await api.post("/api/auth/register", {
        username,
        email,
        password
    })

    if (response.data?.token) {
        setStoredToken(response.data.token)
    }

    return response.data
}

export async function login({ email, password }) {
    const response = await api.post("/api/auth/login", {
        email,
        password
    })

    if (response.data?.token) {
        setStoredToken(response.data.token)
    }

    return response.data
}

export async function logout() {
    try {
        const response = await api.get("/api/auth/logout")
        return response.data
    } finally {
        setStoredToken(null)
    }
}

export async function getMe() {
    const response = await api.get("/api/auth/get-me")
    return response.data
}

export async function forgotPassword({ email }) {
    const response = await api.post("/api/auth/forgot-password", { email })
    return response.data
}

export async function resetPassword({ token, password }) {
    const response = await api.post(`/api/auth/reset-password/${encodeURIComponent(token)}`, { password })
    return response.data
}

export async function googleAuth({ credential }) {
    const response = await api.post("/api/auth/google", { credential })

    if (response.data?.token) {
        setStoredToken(response.data.token)
    }

    return response.data
}
