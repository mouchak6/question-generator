import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: [true, "username already taken"],
        required: true
    },

    email: {
        type: String,
        unique: [true, "Account already exists with this email address"],
        required: true
    },

    password: {
        type: String,
        required: false,
        default: null
    },

    googleId: {
        type: String,
        unique: true,
        sparse: true
    },

    avatar: {
        type: String,
        default: ""
    },

    authProvider: {
        type: String,
        enum: ["local", "google"],
        default: "local"
    },

    resetPasswordTokenHash: {
        type: String,
        default: null
    },

    resetPasswordExpiresAt: {
        type: Date,
        default: null
    }
})

export default mongoose.model("users", userSchema)
