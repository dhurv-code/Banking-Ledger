const nodemailer = require("nodemailer");

const sendEmail = async (to, subject, text) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "guptadhur2005@gmail.com",
      pass: "dsmj jtcr lehu hhtu"
    }
  });

  await transporter.sendMail({
    from: "your_email@gmail.com",
    to,
    subject,
    text
  });
};

module.exports = sendEmail;