import formData from "form-data";
import Mailgun from "mailgun.js";

const mailgun = new Mailgun(formData);
const mg = mailgun.client({
  username: "api",
  key: process.env.MAILGUN_API_KEY!,
});

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailOptions) {
  try {
    await mg.messages.create(process.env.MAILGUN_DOMAIN!, {
      from: `Home Base <noreply@${process.env.MAILGUN_DOMAIN}>`,
      to: [to],
      subject,
      html,
    });
  } catch (error) {
    console.error("[EMAIL_SEND]", error);
    throw error;
  }
} 