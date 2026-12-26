import React, { useState } from "react"
import { useNavigate, Link } from "react-router"
import "../auth.form.scss"
import { useAuth } from "../hooks/useAuth"
import { useToast } from "../../../components/toast.context.jsx"
import GoogleAuthButton from "../components/GoogleAuthButton.jsx"
import PasswordInput from "../components/PasswordInput.jsx"

const Login = () => {
    const { handleLogin } = useAuth()
    const toast = useToast()
    const navigate = useNavigate()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSubmitting(true)
        try {
            const result = await handleLogin({ email: email.trim(), password })
            if (result.success) {
                toast.success(`Welcome back, ${result.user?.username || ""}!`)
                navigate("/")
            } else {
                setError(result.message)
            }
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <main className="auth-page">
            <div className="form-container">
                <div className="auth-header">
                    <h1>Welcome <span className="highlight">back</span></h1>
                    <p className="auth-subtitle">Log in to access your custom interview plans.</p>
                </div>

                {error && (
                    <div className="auth-alert auth-alert--error" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input
                            value={email}
                            onChange={(e) => { setEmail(e.target.value) }}
                            type="email"
                            id="email"
                            name="email"
                            autoComplete="email"
                            placeholder="Enter email address"
                            required
                        />
                    </div>
                    <div className="input-group">
                        <div className="label-row">
                            <label htmlFor="password">Password</label>
                            <Link to="/forgot-password" className="forgot-link">Forgot password?</Link>
                        </div>
                        <PasswordInput
                            value={password}
                            onChange={(e) => { setPassword(e.target.value) }}
                            id="password"
                            name="password"
                            autoComplete="current-password"
                            placeholder="Enter password"
                            required
                        />
                    </div>
                    <button className="button primary-button auth-submit" type="submit" disabled={submitting}>
                        {submitting ? "Logging in..." : "Login"}
                    </button>
                </form>

                <GoogleAuthButton text="continue_with" onError={setError} />

                <p className="auth-footer">
                    Don't have an account? <Link to="/register">Register</Link>
                </p>
            </div>
        </main>
    )
}

export default Login
