import React from "react"
import { Link } from "react-router"
import "./notFound.scss"

const NotFound = () => {
    return (
        <main className="not-found-page">
            <div className="not-found-card">
                <p className="not-found-code">404</p>
                <h1>Page not found</h1>
                <p className="not-found-text">
                    The page you're looking for doesn't exist or may have been moved.
                </p>
                <div className="not-found-actions">
                    <Link to="/" className="button primary-button">
                        Go back Home
                    </Link>
                    <Link to="/login" className="not-found-link">
                        Sign in
                    </Link>
                </div>
            </div>
        </main>
    )
}

export default NotFound
