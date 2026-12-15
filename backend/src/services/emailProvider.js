import nodemailer from "nodemailer";

const smtpConfiguration = () => {
  const host = process.env.SMTP_HOST?.trim();
  if (!host) return null;

  const port = Number(process.env.SMTP_PORT || 587);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT must be a valid port number");
  }

  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  if (Boolean(user) !== Boolean(pass)) {
    throw new Error("Set both SMTP_USER and SMTP_PASS, or leave both empty");
  }

  const from = process.env.EMAIL_FROM?.trim() || user;
  if (!from) {
    throw new Error("EMAIL_FROM is required when SMTP authentication is not used");
  }

  return {
    host,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    from,
    auth: user ? { user, pass } : undefined,
  };
};

export const emailProvider = {
  async send({ to, subject, url }) {
    const config = smtpConfiguration();
    if (!config) {
      if (process.env.NODE_ENV === "production") {
        throw new Error("Configure SMTP email settings before sending email");
      }

      console.info(`[mock-email] ${subject} to ${to}: ${url}`);
      return;
    }

    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: config.auth,
    });

    await transporter.sendMail({
      from: config.from,
      to,
      subject,
      text: `Open this link to continue:\n\n${url}`,
    });
  },
};
