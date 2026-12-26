import { useEffect, useState } from "react"
import { useAuth } from "../hooks/useAuth"
import { Navigate } from "react-router"
import React from "react"

const Protected = ({ children }) => {
    const { loading, user } = useAuth()
    const [slowLoad, setSlowLoad] = useState(false)

    useEffect(() => {
        if (!loading) {
            setSlowLoad(false)
            return
        }

        const timer = window.setTimeout(() => {
            setSlowLoad(true)
        }, 3000)

        return () => window.clearTimeout(timer)
    }, [loading])

    if (loading) {
        return (
            <main className="loading-screen">
                <div className="spinner" aria-hidden="true" />
                <h1>{slowLoad ? "Waking up server..." : "Loading..."}</h1>
                {slowLoad && (
                    <p className="loading-screen__hint">
                        First load can take 30–50 seconds while the server wakes up. Hang tight!
                    </p>
                )}
            </main>
        )
    }

    if (!user) {
        return <Navigate to="/login" replace />
    }

    return children
}

export default Protected
