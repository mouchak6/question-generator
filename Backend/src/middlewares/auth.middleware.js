import jwt from "jsonwebtoken"
import tokenBlacklistModel from "../models/blacklist.model.js"

function extractToken(req) {
    const authHeader = req.headers.authorization
    if (authHeader && authHeader.startsWith("Bearer ")) {
        const bearerToken = authHeader.slice(7).trim()
        if (bearerToken && bearerToken !== "null" && bearerToken !== "undefined") {
            return bearerToken
        }
    }

    return req.cookies?.token || null
}

async function authUser(req, res, next) {
    try {
        const token = extractToken(req)

        if (!token) {
            return res.status(401).json({
                message: "Token not provided."
            })
        }

        const isTokenBlacklisted = await tokenBlacklistModel.findOne({ token })

        if (isTokenBlacklisted) {
            return res.status(401).json({
                message: "Token is invalid."
            })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        req.user = decoded
        req.token = token

        next()
    } catch (err) {
        if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
            return res.status(401).json({
                message: "Invalid or expired token."
            })
        }

        console.error("Auth Middleware Error:", err)
        return res.status(500).json({
            message: "Authentication failed."
        })
    }
}

export { authUser as authMiddleware, extractToken }

