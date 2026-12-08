import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface) {
    await queryInterface.createTable('doctor_availabilities', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      doctor_profile_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'doctor_profiles',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      doctor_package_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'doctor_packages',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      available_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      start_time: {
        type: DataTypes.TIME,
        allowNull: false,
      },

      end_time: {
        type: DataTypes.TIME,
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM('AVAILABLE', 'BLOCKED', 'EXPIRED'),
        allowNull: false,
        defaultValue: 'AVAILABLE',
      },

      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },

      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
    });

    await queryInterface.addIndex(
      'doctor_availabilities',
      ['doctor_package_id', 'available_date'],
      { name: 'idx_availability_package_date' },
    );

    await queryInterface.addIndex(
      'doctor_availabilities',
      ['doctor_profile_id', 'available_date'],
      { name: 'idx_availability_doctor_date' },
    );

    await queryInterface.addIndex('doctor_availabilities', ['status'], {
      name: 'idx_availability_status',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('doctor_availabilities');
  },
};
