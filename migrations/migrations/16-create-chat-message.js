export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('chat_messages', {
    id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },

    chat_room_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'chat_rooms',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },

    sender_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },

    content: {
      type: Sequelize.TEXT,
      allowNull: false,
    },

    created_at: {
      type: Sequelize.DATE,
      allowNull: false,
    },

    updated_at: {
      type: Sequelize.DATE,
      allowNull: false,
    },
  });

  await queryInterface.addIndex('chat_messages', ['chat_room_id', 'id'], {
    name: 'chat_messages_room_id_id_idx',
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable('chat_messages');
}
