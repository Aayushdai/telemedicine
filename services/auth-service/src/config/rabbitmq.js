import amqp from 'amqplib';

let connection;
let channel;

export const connectRabbitMQ = async () => {
  try {
    connection = await amqp.connect(process.env.RABBITMQ_URL);

    channel = await connection.createConfirmChannel();

    connection.on('error', (error) => {
      console.log('RabbitMQ connection error:', error);
    });

    connection.on('close', () => {
      console.log('RabbitMQ connection closed');
      connection = null;
      channel = null;
    });

    console.log('RabbitMQ connected successfully');

    return channel;
  } catch (error) {
    console.error('RabbitMQ connection failed:', error);
    throw error;
  }
};

export const getRabbitMQChannel = () => {
  if (!channel) {
    throw new Error('RabbitMQ channel is not initialized');
  }

  return channel;
};

export const closeRabbitMQ = async () => {
  try {
    if (channel) await channel.close();
    if (connection) await connection.close();

    channel = null;
    connection = null;

    console.log('RabbitMQ connection closed successfully');
  } catch (error) {
    console.log('Error closing RabbitMQ connection:', error);
    throw error;
  }
};
