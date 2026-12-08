import { DataTypes } from 'sequelize';
import sequelize from '../../../../shared/config/database.js';

const DoctorAvailability = sequelize.define(
  'DoctorAvailability',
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
    },

    doctor_package_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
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
  },
  {
    tableName: 'doctor_availabilities',
    timestamps: true,
  },
);

export default DoctorAvailability;
