import { Router } from "express"
import {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController,
    forgotPasswordController,
    resetPasswordController,
    googleAuthController
} from "../controllers/auth.controller.js"
import { authMiddleware } from "../middlewares/auth.middleware.js"

const authRouter = Router()

/**
 * @route POST /api/auth/register
 * @description Register a new user
 * @access Public
 */
authRouter.post("/register", registerUserController)

/**
 * @route POST /api/auth/login
 * @description login user with email and password
 * @access Public
 */
authRouter.post("/login", loginUserController)

/**
 * @route GET /api/auth/logout
 * @description clear token from user cookie and add the token in blacklist
 * @access public
 */
authRouter.get("/logout", logoutUserController)

/**
 * @route GET /api/auth/get-me
 * @description get the current logged in user details
 * @access private
 */
authRouter.get("/get-me", authMiddleware, getMeController)

/**
 * @route POST /api/auth/forgot-password
 * @description request a password reset link by email
 * @access public
 */
authRouter.post("/forgot-password", forgotPasswordController)

/**
 * @route POST /api/auth/reset-password/:token
 * @description reset password using a valid reset token
 * @access public
 */
authRouter.post("/reset-password/:token", resetPasswordController)

/**
 * @route POST /api/auth/google
 * @description sign in or register using a verified Google ID token
 * @access public
 */
authRouter.post("/google", googleAuthController)

export { authRouter }
