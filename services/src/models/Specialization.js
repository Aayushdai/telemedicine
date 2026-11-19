import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Specialization = sequelize.define(
    "Specialization",
    {
        id: { type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        is_active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        }
    },
    {
        tableName: "specializations",
        timestamps: true,
        underscored: true
    }
);
export default Specialization;