import emailjs from '@emailjs/nodejs';

export const sendWelcomeEmail = async ({ firstName, email }) => {
  try {
    const response = await emailjs.send(
      process.env.EMAILJS_SERVICE_ID,
      process.env.EMAILJS_TEMPLATE_ID,
      {
        first_name: firstName,
        to_email: email,
      },
      {
        publicKey: process.env.EMAILJS_PUBLIC_KEY,
        privateKey: process.env.EMAILJS_PRIVATE_KEY,
      },
    );

    console.log('Welcome email sent successfully:', response.status);

    return response;
  } catch (error) {
    console.error('Welcome email sending failed:', error);
    throw error;
  }
};
