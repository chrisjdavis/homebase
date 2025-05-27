export function getPasswordResetEmailTemplate({ resetUrl, userName }: { resetUrl: string; userName?: string }) {
  return `
    <div style="font-family: 'Inter', Arial, sans-serif; background: #f8fafc; padding: 32px;">
      <div style="max-width: 480px; margin: 0 auto; background: #fff; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.04); padding: 32px;">
        <h2 style="color: #1e293b; font-size: 24px; font-weight: 700; margin-bottom: 12px;">Reset your password</h2>
        <p style="color: #334155; font-size: 16px; margin-bottom: 24px;">
          ${userName ? `Hi ${userName},` : 'Hello,'}<br />
          We received a request to reset your password. Click the button below to set a new password.
        </p>
        <a href="${resetUrl}" style="display: inline-block; background: #2563eb; color: #fff; font-weight: 600; padding: 12px 32px; border-radius: 6px; text-decoration: none; font-size: 16px; margin-bottom: 24px;">Reset Password</a>
        <p style="color: #64748b; font-size: 14px; margin-top: 24px;">
          If you did not request a password reset, you can safely ignore this email.<br />
          This link will expire in 1 hour for your security.
        </p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 32px 0;" />
        <p style="color: #94a3b8; font-size: 12px; text-align: center;">
          If the button above does not work, copy and paste this link into your browser:<br />
          <a href="${resetUrl}" style="color: #2563eb; word-break: break-all;">${resetUrl}</a>
        </p>
      </div>
    </div>
  `;
} 