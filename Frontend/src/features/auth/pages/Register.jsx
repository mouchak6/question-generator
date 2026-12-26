import React, { useState } from "react"
import { useNavigate, Link } from "react-router"
import "../auth.form.scss"
import { useAuth } from "../hooks/useAuth"
import { useToast } from "../../../components/toast.context.jsx"
import GoogleAuthButton from "../components/GoogleAuthButton.jsx"
import PasswordInput from "../components/PasswordInput.jsx"

const Register = () => {
    const navigate = useNavigate()
    const toast = useToast()
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const { handleRegister } = useAuth()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")

        if (password.length < 6) {
            setError("Password must be at least 6 characters long.")
            return
        }

        setSubmitting(true)
        try {
            const result = await handleRegister({
                username: username.trim(),
                email: email.trim(),
                password
            })
            if (result.success) {
                toast.success("Account created! Welcome aboard.")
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
                    <h1>Create <span className="highlight">account</span></h1>
                    <p className="auth-subtitle">Start generating personalized interview strategies.</p>
                </div>

                {error && (
                    <div className="auth-alert auth-alert--error" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="username">Username</label>
                        <input
                            value={username}
                            onChange={(e) => { setUsername(e.target.value) }}
                            type="text"
                            id="username"
                            name="username"
                            autoComplete="username"
                            placeholder="Enter username"
                            required
                        />
                    </div>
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
                        <label htmlFor="password">Password</label>
                        <PasswordInput
                            value={password}
                            onChange={(e) => { setPassword(e.target.value) }}
                            id="password"
                            name="password"
                            autoComplete="new-password"
                            placeholder="At least 6 characters"
                            minLength={6}
                            required
                        />
                    </div>

                    <button className="button primary-button auth-submit" type="submit" disabled={submitting}>
                        {submitting ? "Creating account..." : "Register"}
                    </button>
                </form>

                <GoogleAuthButton text="signup_with" onError={setError} />

                <p className="auth-footer">
                    Already have an account? <Link to="/login">Login</Link>
                </p>
            </div>
        </main>
    )
}

export default Register
