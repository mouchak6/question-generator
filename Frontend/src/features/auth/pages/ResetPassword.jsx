import React, { useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import "../auth.form.scss"
import { useAuth } from "../hooks/useAuth"

const ResetPassword = () => {
    const { token } = useParams()
    const navigate = useNavigate()
    const { handleResetPassword } = useAuth()

    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSuccess("")

        if (password.length < 6) {
            setError("Password must be at least 6 characters long.")
            return
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.")
            return
        }

        setSubmitting(true)
        try {
            const result = await handleResetPassword({ token, password })
            if (result.success) {
                setSuccess(result.message)
                setPassword("")
                setConfirmPassword("")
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
                    <h1>Reset <span className="highlight">password</span></h1>
                    <p className="auth-subtitle">Choose a strong new password for your account.</p>
                </div>

                {error && (
                    <div className="auth-alert auth-alert--error" role="alert">
                        {error}
                    </div>
                )}

                {success ? (
                    <div className="auth-success-state">
                        <div className="auth-alert auth-alert--success" role="status">
                            {success}
                        </div>
                        <button
                            type="button"
                            className="button primary-button auth-submit"
                            onClick={() => navigate("/login")}
                        >
                            Go to Login
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label htmlFor="password">New password</label>
                            <input
                                value={password}
                                onChange={(e) => { setPassword(e.target.value) }}
                                type="password"
                                id="password"
                                name="password"
                                autoComplete="new-password"
                                placeholder="At least 6 characters"
                                minLength={6}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="confirmPassword">Confirm new password</label>
                            <input
                                value={confirmPassword}
                                onChange={(e) => { setConfirmPassword(e.target.value) }}
                                type="password"
                                id="confirmPassword"
                                name="confirmPassword"
                                autoComplete="new-password"
                                placeholder="Re-enter new password"
                                minLength={6}
                                required
                            />
                        </div>

                        <button className="button primary-button auth-submit" type="submit" disabled={submitting}>
                            {submitting ? "Updating password..." : "Reset password"}
                        </button>
                    </form>
                )}

                <p className="auth-footer">
                    Need a new link? <Link to="/forgot-password">Request reset link</Link>
                </p>
            </div>
        </main>
    )
}

export default ResetPassword
