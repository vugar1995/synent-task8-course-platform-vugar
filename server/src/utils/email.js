import nodemailer from 'nodemailer';

export async function sendEmail({ to, subject, html }) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.log('\n--- Development Email Notification ---');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(html.replace(/<[^>]*>/g, ' '));
    console.log('--- End Email Notification ---\n');
    return { logged: true };
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: false,
    auth: { user: SMTP_USER, pass: SMTP_PASS }
  });

  return transporter.sendMail({
    from: MAIL_FROM || 'RHCSA Course Platform <no-reply@rhcsa.local>',
    to,
    subject,
    html
  });
}
