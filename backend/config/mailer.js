const nodemailer = require('nodemailer');

async function sendOTPEmail(to, otp) {
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.verify();

  const isResetLink = String(otp).startsWith('http');

  await transporter.sendMail({
    from: `"MediSync AI" <${process.env.EMAIL_USER}>`,
    to,
    subject: isResetLink ? 'MediSync AI Password Reset' : 'MediSync AI OTP Verification',
    html: isResetLink
      ? `<div style="font-family:Arial;padding:20px"><h2>MediSync AI</h2><p>Click below to reset your password:</p><a href="${otp}">${otp}</a><p>This link expires soon.</p></div>`
      : `<div style="font-family:Arial;padding:20px"><h2>MediSync AI Verification</h2><p>Your OTP is:</p><h1 style="letter-spacing:4px">${otp}</h1><p>This OTP expires in 5 minutes.</p></div>`,
  });
}

module.exports = sendOTPEmail;
