import grpc from '@grpc/grpc-js';
import chatProto from '../proto/chat.proto.js';

const chatClient = new chatProto.ChatService(
  process.env.GRPC_CHAT_SERVICE_URL,
  grpc.credentials.createInsecure(),
);

export default chatClient;
