export const mockEmailProvider = {
  async send({ to, subject, url }) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Configure a production email provider before sending email");
    }

    console.info(`[mock-email] ${subject} to ${to}: ${url}`);
  },
};

export const emailProvider = mockEmailProvider;
