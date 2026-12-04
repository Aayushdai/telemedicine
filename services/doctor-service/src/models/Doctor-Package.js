import { DataTypes } from 'sequelize';
import sequelize from '../../../../shared/config/database.js';

const DoctorPackage = sequelize.define(
  'DoctorPackage',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },

    doctor_profile_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },

    title: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    consultation_type: {
      type: DataTypes.ENUM('VIDEO', 'AUDIO', 'CHAT'),
      allowNull: false,
    },

    duration_minutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },

    consultation_fee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0,
      },
    },

    terms_and_conditions: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    status: {
      type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED', 'INACTIVE'),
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
  },
  {
    tableName: 'doctor_packages',
    timestamps: true,
    underscored: true,
  },
);

export default DoctorPackage;
