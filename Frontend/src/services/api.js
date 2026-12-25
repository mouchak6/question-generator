import axios from "axios"

const TOKEN_STORAGE_KEY = "auth_token"

const baseURL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "")

export const getStoredToken = () => {
    try {
        return localStorage.getItem(TOKEN_STORAGE_KEY)
    } catch {
        return null
    }
}

export const setStoredToken = (token) => {
    try {
        if (token) {
            localStorage.setItem(TOKEN_STORAGE_KEY, token)
        } else {
            localStorage.removeItem(TOKEN_STORAGE_KEY)
        }
    } catch {
        // Ignore storage access errors
    }
}

export const api = axios.create({
    baseURL,
    withCredentials: true
})

api.interceptors.request.use((config) => {
    const token = getStoredToken()
    if (token) {
        config.headers = config.headers || {}
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})
