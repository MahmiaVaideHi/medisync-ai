const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendOTPEmail(to, otp) {
  const isResetLink = String(otp).startsWith("http");

  await resend.emails.send({
    from: "MediSync AI <onboarding@resend.dev>",
    to: to,
    subject: isResetLink
      ? "MediSync AI Password Reset"
      : "MediSync AI OTP Verification",
    html: isResetLink
      ? `
        <div style="font-family:Arial;padding:20px">
          <h2>MediSync AI</h2>
          <p>Click below to reset your password:</p>
          <a href="${otp}">${otp}</a>
          <p>This link expires soon.</p>
        </div>`
      : `
        <div style="font-family:Arial;padding:20px">
          <h2>MediSync AI Verification</h2>
          <p>Your OTP is:</p>
          <h1 style="letter-spacing:4px">${otp}</h1>
          <p>This OTP expires in 5 minutes.</p>
        </div>`,
  });
}

module.exports = sendOTPEmail;