import emailjs from '@emailjs/nodejs';
import logger from '../../../../shared/utils/logger.js';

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

    logger.info('Welcome email sent successfully', {
      email,
      status: response.status,
    });

    return response;
  } catch (error) {
    logger.error('Welcome email sending failed', {
      email,
      error: error.message,
    });

    throw error;
  }
};
