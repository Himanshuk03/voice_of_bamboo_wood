const nodemailer = require('nodemailer');
const AppError = require('./AppError');

let transporter = null;

const configured = () => !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const getTransport = () => {
    if (!transporter) {
        const port = Number(process.env.SMTP_PORT) || 587;
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port,
            secure: port === 465,
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        });
    }
    return transporter;
};

exports.sendMail = async ({ to, subject, text, html }) => {
    if (!configured()) {
        if (process.env.NODE_ENV === 'production') {
            throw new AppError('The email service is not set up. Please contact support.', 503);
        }
        console.log(`\n>>> EMAIL to ${to}\n${subject}\n${text}\n`); // development only
        return;
    }
    try {
        await getTransport().sendMail({
            from: process.env.MAIL_FROM || process.env.SMTP_USER,
            to,
            subject,
            text,
            html,
        });
    } catch (err) {
        console.error('Mail error:', err.message);
        throw new AppError('Could not send the email right now. Please try again in a moment.', 502);
    }
};