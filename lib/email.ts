import nodemailer from "nodemailer"

// ─── Create the Email Transporter ──────────────────────────────────────────────
// A "transporter" is the connection that sends emails through Gmail's servers.
// We create it once and reuse it for every email.

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
})

// ─── Send Approval Email ────────────────────────────────────────────────────────
// Called when an admin approves a member's registration.

interface SendApprovalEmailParams {
  to: string          // member's email address
  firstName: string   // member's first name for personalization
}

export async function sendApprovalEmail({ to, firstName }: SendApprovalEmailParams) {
  try {
    await transporter.sendMail({
      from: `"ACM Member Directory" <${process.env.GMAIL_USER}>`,
      to,
      subject: "Your Registration Has Been Approved! 🎉",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
          <div style="background-color: #22c55e; padding: 24px; border-radius: 12px 12px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">ACM Member Directory</h1>
          </div>
          <div style="padding: 32px; background-color: #f9fafb; border-radius: 0 0 12px 12px;">
            <h2 style="color: #111827; margin-top: 0;">Hi ${firstName}! 👋</h2>
            <p style="color: #4b5563; line-height: 1.6;">
              Great news — your registration to the church directory has been
              <strong style="color: #16a34a;">approved</strong> by an admin.
            </p>
            <p style="color: #4b5563; line-height: 1.6;">
              You now appear in the member directory and can be found on the
              interactive map by other church members.
            </p>
            <div style="text-align: center; margin: 32px 0;">
              <a href="${process.env.NEXTAUTH_URL}/directory"
                 style="background-color: #22c55e; color: white; padding: 12px 32px;
                        border-radius: 8px; text-decoration: none; font-weight: 600;
                        display: inline-block;">
                View Directory
              </a>
            </div>
            <p style="color: #9ca3af; font-size: 12px; text-align: center; margin-top: 24px;">
              This is an automated message from ACM Member Directory.
            </p>
          </div>
        </div>
      `,
    })

    return { success: true }
  } catch (error) {
    console.error("Failed to send approval email:", error)
    return { success: false, error }
  }
}