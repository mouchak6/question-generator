import React, { useState } from "react"
import { Link } from "react-router"
import "../auth.form.scss"
import { useAuth } from "../hooks/useAuth"

const ForgotPassword = () => {
    const { handleForgotPassword } = useAuth()

    const [email, setEmail] = useState("")
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [devResetUrl, setDevResetUrl] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSuccess("")
        setDevResetUrl("")

        if (!email.trim()) {
            setError("Please enter your email address.")
            return
        }

        setSubmitting(true)
        try {
            const result = await handleForgotPassword({ email: email.trim() })
            if (result.success) {
                setSuccess(result.message)
                if (result.devResetUrl) {
                    setDevResetUrl(result.devResetUrl)
                }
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
                    <h1>Forgot <span className="highlight">password?</span></h1>
                    <p className="auth-subtitle">
                        Enter the email associated with your account and we'll send you a reset link.
                    </p>
                </div>

                {error && (
                    <div className="auth-alert auth-alert--error" role="alert">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="auth-alert auth-alert--success" role="status">
                        <p>{success}</p>
                        {devResetUrl && (
                            <p className="dev-reset-note">
                                Dev link:{" "}
                                <a href={devResetUrl}>Open reset page</a>
                            </p>
                        )}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="email">Email address</label>
                        <input
                            value={email}
                            onChange={(e) => { setEmail(e.target.value) }}
                            type="email"
                            id="email"
                            name="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <button className="button primary-button auth-submit" type="submit" disabled={submitting}>
                        {submitting ? "Sending link..." : "Send reset link"}
                    </button>
                </form>

                <p className="auth-footer">
                    Remembered your password? <Link to="/login">Back to login</Link>
                </p>
            </div>
        </main>
    )
}

export default ForgotPassword
