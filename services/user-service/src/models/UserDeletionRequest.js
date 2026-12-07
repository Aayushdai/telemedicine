import { DataTypes } from 'sequelize';
import sequelize from '../../../../shared/config/database.js';

const UserDeletionRequest = sequelize.define(
  'UserDeletionRequest',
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
      onDelete: 'CASCADE',
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'REJECTED'),
      allowNull: false,
      defaultValue: 'PENDING',
    },
    rejection_reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    reviewed_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    reviewed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'user_deletion_requests',
    timestamps: true,
    underscored: true,
  },
);

export default UserDeletionRequest;
