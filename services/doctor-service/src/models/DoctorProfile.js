import { DataTypes } from 'sequelize';
import sequelize from '../../../../shared/config/database.js';

const DoctorProfile = sequelize.define(
  'DoctorProfile',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: 'users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    specialization_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'specializations',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    license_number: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: true,
    },
    qualification: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    experience_years: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 0,
      },
    },
    graduated_from: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'doctor_profiles',
    timestamps: true,
    underscored: true,
  },
);

export default DoctorProfile;
