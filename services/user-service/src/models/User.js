import { DataTypes} from "sequelize";
import sequelize from "../config/database.js";

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },

    first_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    last_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },

    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },

    phone_number: {
      type: DataTypes.STRING(20),
      allowNull: true,
      unique: true
    },

    password: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    is_email_verified: {
      type: DataTypes.ENUM(
        "Activate",
        "INACTIVE",
        "SUSPENDED"
      ),
      defaultValue: "ACTIVE"
    }
  },
  {
    tableName: "users",
    timestamps: true,
    underscored: true
  }
);

export default User;