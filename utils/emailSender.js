const nodemailer = require("nodemailer");
const { emailSettings } = require("../config/emailSettings.js");

async function sendEmail(email, subject, htmlMessage) {
  try {
    const toEmail = email || emailSettings.toEmail;

    const transporter = nodemailer.createTransport({
      host: emailSettings.primaryDomain,
      port: emailSettings.primaryPort,
      secure: false, // TLS auto for port 587
      auth: {
        user: emailSettings.usernameEmail,
        pass: emailSettings.usernamePassword
      }
    });

    const mailOptions = {
      from: `"Book Shopping" <${emailSettings.fromEmail}>`,
      to: toEmail,
      cc: emailSettings.ccEmail,
      subject: subject,
      html: htmlMessage
    };

    await transporter.sendMail(mailOptions);
    console.log(`📧 Email sent to ${toEmail} — Subject: ${subject}`);
  } catch (error) {
    console.error("❌ Email sending failed:", error.message);
  }
}

// ✅ CommonJS export
module.exports = sendEmail;
