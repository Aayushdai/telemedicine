import { DataTypes } from 'sequelize';
import sequelize from '../../../../shared/config/database.js';

const Payment = sequelize.define(
  'Payment',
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
    patient_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    doctor_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    package_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    provider: {
      type: DataTypes.ENUM('KHALTI'),
      allowNull: false,
      defaultValue: 'KHALTI',
    },
    purchase_order_id: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    pidx: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: true,
    },
    transaction_id: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    amount: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'NPR',
    },
    status: {
      type: DataTypes.ENUM(
        'INITIATED',
        'PENDING',
        'COMPLETED',
        'FAILED',
        'CANCELLED',
        'EXPIRED',
        'REFUNDED',
      ),
      allowNull: false,
      defaultValue: 'INITIATED',
    },
    payment_url: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    paid_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    gateway_response: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    tableName: 'payments',
    timestamps: true,
    underscored: true,
  },
);

export default Payment;
