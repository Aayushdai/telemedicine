export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('chat_rooms', {
    id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },

    appointment_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      unique: true,
    },

    status: {
      type: Sequelize.ENUM('SCHEDULED', 'ACTIVE', 'CLOSED'),
      allowNull: false,
      defaultValue: 'SCHEDULED',
    },

    started_at: {
      type: Sequelize.DATE,
      allowNull: true,
    },

    ended_at: {
      type: Sequelize.DATE,
      allowNull: true,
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
}

export async function down(queryInterface) {
  await queryInterface.dropTable('chat_rooms');
}
