import { RouterProvider } from "react-router"
import { GoogleOAuthProvider } from "@react-oauth/google"
import { router } from "./app.routes.jsx"
import { AuthProvider } from "./features/auth/auth.context.jsx"
import { InterviewProvider } from "./features/interview/interview.context.jsx"
import { ToastProvider } from "./components/toast.context.jsx"

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim()

function App() {
    const content = (
        <ToastProvider>
            <AuthProvider>
                <InterviewProvider>
                    <RouterProvider router={router} />
                </InterviewProvider>
            </AuthProvider>
        </ToastProvider>
    )

    if (GOOGLE_CLIENT_ID) {
        return (
            <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
                {content}
            </GoogleOAuthProvider>
        )
    }

    return content
}

export default App
