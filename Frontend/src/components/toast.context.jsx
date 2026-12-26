import { createContext, useCallback, useContext, useState } from "react"
import "./toast.scss"

const ToastContext = createContext(null)

let nextToastId = 1

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([])

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
    }, [])

    const addToast = useCallback((message, type = "info", duration = 3500) => {
        const id = nextToastId++
        setToasts((prev) => [...prev, { id, message, type }])
        window.setTimeout(() => {
            removeToast(id)
        }, duration)
    }, [removeToast])

    const toast = {
        success: (msg, duration) => addToast(msg, "success", duration),
        error: (msg, duration) => addToast(msg, "error", duration),
        info: (msg, duration) => addToast(msg, "info", duration)
    }

    return (
        <ToastContext.Provider value={{ toast }}>
            {children}
            <div className="toast-container" aria-live="polite" aria-atomic="true">
                {toasts.map((t) => (
                    <div key={t.id} className={`toast toast--${t.type}`} role="status">
                        <span className="toast__dot" aria-hidden="true" />
                        <p className="toast__message">{t.message}</p>
                        <button
                            type="button"
                            className="toast__close"
                            onClick={() => removeToast(t.id)}
                            aria-label="Dismiss notification"
                        >
                            &times;
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    )
}

export const useToast = () => {
    const ctx = useContext(ToastContext)
    if (!ctx) {
        throw new Error("useToast must be used within a ToastProvider")
    }
    return ctx.toast
}
