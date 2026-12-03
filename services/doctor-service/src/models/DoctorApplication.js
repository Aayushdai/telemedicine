import { DataTypes } from 'sequelize';
import sequelize from '../../../../shared/config/database.js';

const DoctorApplication = sequelize.define(
  'DoctorApplication',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },

    specialization_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'specializations',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },

    license_number: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    qualification: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    experience_years: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    graduated_from: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    consultation_fee: {
      type: DataTypes.DECIMAL(10, 2), //ignore this
      allowNull: true,
    },

    kyc_status: {
      type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'),
      allowNull: false,
      defaultValue: 'PENDING',
    },

    rejection_reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    reviewed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    submitted_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'doctor_applications',
    timestamps: true,
    underscored: true,
  },
);

export default DoctorApplication;
