import express from "express"
import cookieParser from "cookie-parser"
import cors from "cors"
import multer from "multer"
import dotenv from "dotenv"

dotenv.config()

const app = express()

app.set("trust proxy", 1)

app.use(express.json())
app.use(cookieParser())

const normalizeOrigin = (url) => url.trim().replace(/\/+$/, "")

const allowedOrigins = Array.from(new Set([
    "http://localhost:5173",
    "https://question-generator-frontend-beta.vercel.app",
    ...(process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(",") : [])
].filter(Boolean).map(normalizeOrigin)))

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true)
        const normalized = normalizeOrigin(origin)
        if (allowedOrigins.includes(normalized)) {
            return callback(null, true)
        }
        return callback(new Error(`Origin ${origin} is not allowed by CORS`))
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}))

/* health check route */
app.get("/", (_req, res) => {
    res.status(200).json({ status: "ok", message: "Backend API is running" })
})

/* require all the routes here */
import { authRouter } from "./routes/auth.routes.js"
import { interviewRouter } from "./routes/interview.routes.js"

/* using all the routes here */
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)

/* global error handler */
app.use((err, _req, res, _next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                message: "File size exceeds the 5MB limit."
            })
        }
        return res.status(400).json({
            message: err.message || "File upload failed."
        })
    }

    if (err) {
        console.error("Server Error:", err)
        const statusCode = err.statusCode || err.status || 500
        return res.status(statusCode).json({
            message: err.message || "Internal server error."
        })
    }

    return res.status(500).json({ message: "Internal server error." })
})

export { app }