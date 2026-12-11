import { DataTypes } from 'sequelize';

const ChatRoom = (sequelize) => {
  return sequelize.define(
    'ChatRoom',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      appointment_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
      },

      status: {
        type: DataTypes.ENUM('SCHEDULED', 'ACTIVE', 'CLOSED'),
        allowNull: false,
        defaultValue: 'SCHEDULED',
      },

      started_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      ended_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'chat_rooms',
      timestamps: true,
      underscored: true,
    },
  );
};

export default ChatRoom;
