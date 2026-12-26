import crypto from "crypto"
import userModel from "../models/user.model.js"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import tokenBlacklistModel from "../models/blacklist.model.js"
import { extractToken } from "../middlewares/auth.middleware.js"
import { sendPasswordResetEmail } from "../services/email.service.js"

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000 // 15 minutes

const isProductionEnv = () =>
    process.env.NODE_ENV === "production" || Boolean(process.env.RENDER)

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const getFrontendBaseUrl = () => {
    const raw = process.env.FRONTEND_URL
        ? process.env.FRONTEND_URL.split(",")[0]
        : "http://localhost:5173"
    return raw.trim().replace(/\/+$/, "")
}

const getCookieOptions = () => {
    const isProduction = isProductionEnv()
    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}

/**
 * @name registerUserController
 * @description register a new user, expects username, email and password in the request body
 * @access Public
 */
async function registerUserController(req, res) {
    try {
        const { username, email, password } = req.body

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "Please provide username, email and password"
            })
        }

        const isUserAlreadyExists = await userModel.findOne({
            $or: [{ username }, { email }]
        })

        if (isUserAlreadyExists) {
            return res.status(400).json({
                message: "Account already exists with this email address or username"
            })
        }

        const hash = await bcrypt.hash(password, 10)

        const user = await userModel.create({
            username,
            email,
            password: hash
        })

        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )

        res.cookie("token", token, getCookieOptions())

        return res.status(201).json({
            message: "User registered successfully",
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
    } catch (err) {
        console.error("Register Error:", err)
        if (err.code === 11000) {
            return res.status(400).json({
                message: "Account already exists with this email address or username"
            })
        }
        return res.status(500).json({
            message: "Failed to register user."
        })
    }
}

/**
 * @name loginUserController
 * @description login a user, expects email and password in the request body
 * @access Public
 */
async function loginUserController(req, res) {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            })
        }

        const user = await userModel.findOne({ email })

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            })
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)

        if (!isPasswordValid) {
            return res.status(400).json({
                message: "Invalid email or password"
            })
        }

        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )

        res.cookie("token", token, getCookieOptions())

        return res.status(200).json({
            message: "User logged in successfully.",
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
    } catch (err) {
        console.error("Login Error:", err)
        return res.status(500).json({
            message: "Failed to log in."
        })
    }
}

/**
 * @name logoutUserController
 * @description clear token from user cookie and add the token in blacklist
 * @access public
 */
async function logoutUserController(req, res) {
    try {
        const token = extractToken(req)

        if (token) {
            await tokenBlacklistModel.create({ token })
        }

        const { httpOnly, secure, sameSite } = getCookieOptions()
        res.clearCookie("token", { httpOnly, secure, sameSite })

        return res.status(200).json({
            message: "User logged out successfully"
        })
    } catch (err) {
        console.error("Logout Error:", err)
        return res.status(500).json({
            message: "Failed to log out."
        })
    }
}

/**
 * @name getMeController
 * @description get the current logged in user details.
 * @access private
 */
async function getMeController(req, res) {
    try {
        const user = await userModel.findById(req.user.id).select("-password")

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            })
        }

        return res.status(200).json({
            message: "User details fetched successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
    } catch (err) {
        console.error("Get Me Error:", err)

        return res.status(500).json({
            message: "Failed to fetch user details."
        })
    }
}

/**
 * @name forgotPasswordController
 * @description generate a short-lived password reset token and email a reset link
 * @access public
 */
async function forgotPasswordController(req, res) {
    try {
        const email = (req.body?.email || "").trim()

        if (!email) {
            return res.status(400).json({
                message: "Please enter your email address."
            })
        }

        if (isProductionEnv() && !process.env.RESEND_API_KEY) {
            console.error("Forgot Password Error: RESEND_API_KEY is not configured.")
            return res.status(503).json({
                message: "Password reset email service is not configured yet. Please contact the administrator."
            })
        }

        const genericMessage = "If an account exists with that email, a password reset link has been sent."

        const user = await userModel.findOne({
            email: { $regex: `^${escapeRegex(email)}$`, $options: "i" }
        })

        if (!user) {
            return res.status(200).json({ message: genericMessage })
        }

        const rawToken = crypto.randomBytes(32).toString("hex")
        const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex")

        user.resetPasswordTokenHash = tokenHash
        user.resetPasswordExpiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS)
        await user.save()

        const resetUrl = `${getFrontendBaseUrl()}/reset-password/${rawToken}`

        try {
            const emailResult = await sendPasswordResetEmail({
                to: user.email,
                username: user.username,
                resetUrl
            })

            if (!emailResult.sent) {
                console.log(`[DEV] Password reset link for ${user.email}: ${resetUrl}`)
                return res.status(200).json({
                    message: "Password reset link generated (development mode).",
                    devResetUrl: resetUrl
                })
            }
        } catch (emailErr) {
            user.resetPasswordTokenHash = null
            user.resetPasswordExpiresAt = null
            await user.save()
            throw emailErr
        }

        return res.status(200).json({ message: genericMessage })
    } catch (err) {
        console.error("Forgot Password Error:", err)
        return res.status(500).json({
            message: "Unable to send password reset email right now. Please try again later."
        })
    }
}

/**
 * @name resetPasswordController
 * @description verify reset token and update the user's password
 * @access public
 */
async function resetPasswordController(req, res) {
    try {
        const rawToken = (req.params?.token || "").trim()
        const password = req.body?.password || ""

        if (!rawToken) {
            return res.status(400).json({
                message: "Reset token is missing."
            })
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters long."
            })
        }

        const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex")

        const user = await userModel.findOne({
            resetPasswordTokenHash: tokenHash,
            resetPasswordExpiresAt: { $gt: new Date() }
        })

        if (!user) {
            return res.status(400).json({
                message: "This password reset link is invalid or has expired. Please request a new one."
            })
        }

        user.password = await bcrypt.hash(password, 10)
        user.resetPasswordTokenHash = null
        user.resetPasswordExpiresAt = null
        await user.save()

        return res.status(200).json({
            message: "Password has been reset successfully. You can now log in."
        })
    } catch (err) {
        console.error("Reset Password Error:", err)
        return res.status(500).json({
            message: "Failed to reset password. Please try again."
        })
    }
}

export {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController,
    forgotPasswordController,
    resetPasswordController
}

