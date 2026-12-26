import React from "react"
import { GoogleLogin } from "@react-oauth/google"
import { useNavigate } from "react-router"
import { useAuth } from "../hooks/useAuth"
import { useToast } from "../../../components/toast.context.jsx"

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim()

const GoogleAuthButton = ({ text = "continue_with", onError }) => {
    const { handleGoogleLogin } = useAuth()
    const navigate = useNavigate()
    const toast = useToast()

    if (!GOOGLE_CLIENT_ID) {
        return null
    }

    const handleSuccess = async (credentialResponse) => {
        const credential = credentialResponse?.credential
        if (!credential) {
            const msg = "Google did not return a login credential."
            onError?.(msg)
            toast.error(msg)
            return
        }

        const result = await handleGoogleLogin(credential)
        if (result.success) {
            toast.success(`Welcome, ${result.user?.username || ""}!`)
            navigate("/")
        } else {
            onError?.(result.message)
            toast.error(result.message)
        }
    }

    const handleFailure = () => {
        const msg = "Google sign-in was cancelled or failed."
        onError?.(msg)
        toast.error(msg)
    }

    return (
        <div className="google-auth-section">
            <div className="auth-divider">
                <span>OR</span>
            </div>
            <div className="google-btn-wrap">
                <GoogleLogin
                    onSuccess={handleSuccess}
                    onError={handleFailure}
                    text={text}
                    theme="filled_black"
                    shape="rectangular"
                    size="large"
                    width="320"
                />
            </div>
        </div>
    )
}

export default GoogleAuthButton
