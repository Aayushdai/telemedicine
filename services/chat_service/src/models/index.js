import sequelize from '../../../../shared/config/database.js';
import defineChatRoom from './chatRoom.model.js';
import defineChatMessage from './chatMessage.model.js';

const ChatRoomModel = defineChatRoom(sequelize);
const ChatMessageModel = defineChatMessage(sequelize);

ChatRoomModel.hasMany(ChatMessageModel, {
  foreignKey: 'chat_room_id',
  as: 'messages',
});

ChatMessageModel.belongsTo(ChatRoomModel, {
  foreignKey: 'chat_room_id',
  as: 'chatRoom',
});

export { ChatRoomModel, ChatMessageModel };
