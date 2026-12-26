import { useContext } from "react"
import { AuthContext } from "../auth.context"
import { login, register, logout, forgotPassword, resetPassword, googleAuth } from "../services/auth.api"

export const useAuth = () => {
    const context = useContext(AuthContext)
    const { user, setUser, loading, setLoading } = context

    const handleLogin = async ({ email, password }) => {
        try {
            const data = await login({ email, password })
            setUser(data.user)
            return { success: true, user: data.user }
        } catch (err) {
            const message = err.response?.data?.message || "Login failed. Please check your credentials."
            return { success: false, message }
        }
    }

    const handleRegister = async ({ username, email, password }) => {
        try {
            const data = await register({ username, email, password })
            setUser(data.user)
            return { success: true, user: data.user }
        } catch (err) {
            const message = err.response?.data?.message || "Registration failed. Please try again."
            return { success: false, message }
        }
    }

    const handleLogout = async () => {
        setLoading(true)
        try {
            await logout()
        } catch (err) {
            console.error(err)
        } finally {
            setUser(null)
            setLoading(false)
        }
    }

    const handleForgotPassword = async ({ email }) => {
        try {
            const data = await forgotPassword({ email })
            return {
                success: true,
                message: data.message,
                devResetUrl: data.devResetUrl || null
            }
        } catch (err) {
            const message = err.response?.data?.message || "Unable to send reset link. Please try again."
            return { success: false, message }
        }
    }

    const handleResetPassword = async ({ token, password }) => {
        try {
            const data = await resetPassword({ token, password })
            return { success: true, message: data.message }
        } catch (err) {
            const message = err.response?.data?.message || "Failed to reset password. Please try again."
            return { success: false, message }
        }
    }

    const handleGoogleLogin = async (credential) => {
        try {
            const data = await googleAuth({ credential })
            setUser(data.user)
            return { success: true, user: data.user }
        } catch (err) {
            const message = err.response?.data?.message || "Google sign-in failed. Please try again."
            return { success: false, message }
        }
    }

    return {
        user,
        loading,
        handleRegister,
        handleLogin,
        handleLogout,
        handleForgotPassword,
        handleResetPassword,
        handleGoogleLogin
    }
}
