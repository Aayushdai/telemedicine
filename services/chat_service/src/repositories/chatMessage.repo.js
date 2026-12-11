import { ChatMessageModel } from '../models/index.js';

class ChatMessageRepository {
  async create({ chat_room_id, sender_id, content }, options = {}) {
    return ChatMessageModel.create(
      {
        chat_room_id,
        sender_id,
        content,
      },
      options,
    );
  }

  async findByChatRoomId(chatRoomId, { limit, offset }) {
    return ChatMessageModel.findAndCountAll({
      where: { chat_room_id: chatRoomId },
      order: [['id', 'ASC']],
      limit,
      offset,
    });
  }
}

export default new ChatMessageRepository();
