const SibApiV3Sdk = require("sib-api-v3-sdk");

const sendEmail = async (emailContent) => {
  const defaultClient = SibApiV3Sdk.ApiClient.instance;
  const apiKey = defaultClient.authentications["api-key"];

  apiKey.apiKey = process.env.BREVO_API_KEY;

  const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

  const sendSmtpEmail = {
    sender: {
      name: process.env.SENDER_NAME,
      email: process.env.SENDER_EMAIL,
    },
    to: [
      {
        email: emailContent.email,
        name: emailContent.name,
      },
    ],
    subject: emailContent.subject,
    htmlContent: emailContent.htmlContent,
  };

  return await apiInstance.sendTransacEmail(sendSmtpEmail);
};

module.exports = sendEmail;
