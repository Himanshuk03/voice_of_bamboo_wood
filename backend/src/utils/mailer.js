let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  try {
    const nodemailer = require('nodemailer');
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    return transporter;
  } catch {
    return null; // Safe fallback if nodemailer is not installed yet
  }
}

exports.sendOtpEmail = async ({ to, otp }) => {
  const client = getTransporter();
  if (!client) {
    console.log(`\n>>> [DEV EMAIL OTP] to ${to}: ${otp}\n`);
    return;
  }
  await client.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: 'Your OTP - Voice of Bamboo Wood',
    text: `Your OTP is ${otp}. It is valid for 5 minutes.`,
  });
};