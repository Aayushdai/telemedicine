import { getRabbitMQChannel } from '../config/rabbitmq.js';

const EXCHANGE_NAME = 'telemedicine.events';

export const publishUserRegistered = async (userData) => {
  const channel = getRabbitMQChannel();

  const message = {
    event: 'user.registered',
    data: {
      userId: userData.userId,
      firstName: userData.firstName,
      email: userData.email,
    },
    timestamp: new Date().toISOString(),
  };

  const messageBuffer = Buffer.from(JSON.stringify(message));

  try {
    await channel.assertExchange(EXCHANGE_NAME, 'direct', {
      durable: true,
    });

    // Publish the event.
    channel.publish(EXCHANGE_NAME, 'user.registered', messageBuffer, {
      persistent: true,
      contentType: 'application/json',
      messageId: `${message.event}:${message.data.userId}`,
      timestamp: Date.now(),
    });

    // Wait for RabbitMQ publisher confirmation.
    await channel.waitForConfirms();

    return true;
  } catch (error) {
    throw new Error(`Failed to publish user registration event: ${error.message}`, {
      cause: error,
    });
  }
};
