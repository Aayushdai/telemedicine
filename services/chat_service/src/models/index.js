import ChatRoomModel from './chatRoom.model.js';
import ChatMessageModel from './chatMessage.model.js';

ChatRoomModel.hasMany(ChatMessageModel, {
  foreignKey: 'chat_room_id',
  as: 'messages',
});

ChatMessageModel.belongsTo(ChatRoomModel, {
  foreignKey: 'chat_room_id',
  as: 'chatRoom',
});

export { ChatRoomModel, ChatMessageModel };
