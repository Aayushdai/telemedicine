export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('doctor_applications', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      doctor_profile_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'doctor_profiles',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      specialization_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'specializations',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      license_number: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      qualification: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      experience_years: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },

      graduated_from: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      bio: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      consultation_fee: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },

      kyc_status: {
        type: Sequelize.ENUM('PENDING', 'APPROVED', 'REJECTED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },

      rejection_reason: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      reviewed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      submitted_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('doctor_applications', ['doctor_profile_id'], {
      name: 'idx_doctor_applications_profile_id',
    });

    await queryInterface.addIndex('doctor_applications', ['specialization_id'], {
      name: 'idx_doctor_applications_specialization_id',
    });

    await queryInterface.addIndex('doctor_applications', ['kyc_status'], {
      name: 'idx_doctor_applications_kyc_status',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('doctor_applications');
  },
};
