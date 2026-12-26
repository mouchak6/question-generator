const isEmailConfigured = () => Boolean(process.env.RESEND_API_KEY)

/**
 * Sends a password reset email via Resend HTTP API (zero extra dependencies).
 * Returns { sent: true } if sent, or { sent: false, reason: "not_configured" } if env vars are missing.
 */
async function sendPasswordResetEmail({ to, username, resetUrl }) {
    const apiKey = process.env.RESEND_API_KEY
    const from = process.env.EMAIL_FROM || "Interview AI <onboarding@resend.dev>"

    if (!apiKey) {
        return { sent: false, reason: "not_configured" }
    }

    const safeName = (username || "there").replace(/[<>]/g, "")

    const html = `
        <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #0d1117; color: #e6edf3; border-radius: 12px;">
            <h2 style="margin: 0 0 12px; color: #ffffff;">Reset Your Password</h2>
            <p style="color: #9ba3b0; line-height: 1.6; margin: 0 0 20px;">
                Hi ${safeName}, we received a request to reset your password. Click the button below to choose a new password. This link expires in <strong>15 minutes</strong>.
            </p>
            <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background: #ff2d78; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600;">
                Reset Password
            </a>
            <p style="color: #7d8590; font-size: 13px; line-height: 1.5; margin: 24px 0 0;">
                If the button doesn't work, copy and paste this link into your browser:<br />
                <a href="${resetUrl}" style="color: #ff6b9d; word-break: break-all;">${resetUrl}</a>
            </p>
            <p style="color: #7d8590; font-size: 12px; margin: 20px 0 0;">
                If you didn't request this, you can safely ignore this email.
            </p>
        </div>
    `

    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            from,
            to: [to],
            subject: "Reset your password",
            html
        })
    })

    if (!response.ok) {
        const errorText = await response.text().catch(() => "")
        throw new Error(`Email delivery failed (${response.status}): ${errorText}`)
    }

    return { sent: true }
}

export { sendPasswordResetEmail, isEmailConfigured }
