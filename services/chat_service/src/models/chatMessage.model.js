import { DataTypes } from 'sequelize';

const ChatMessage = (sequelize) => {
  return sequelize.define(
    'ChatMessage',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      chat_room_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      sender_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      content: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
    },
    {
      tableName: 'chat_messages',
      timestamps: true,
      underscored: true,
    },
  );
};

export default ChatMessage;
