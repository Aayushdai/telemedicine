import { DataTypes } from 'sequelize';
import sequelize from "../config/database.js";

const DoctorProfile = sequelize.define(
    "DoctoreProfile",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            unique: true,
            references: {
                model: "users",
                key: "id"
            },
            onUpdate: "CASCADE",
            onDelete: "RESTRICT"
        },

        license_number: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true
        },
        qualification: {
            type: DataTypes.STRING(255),
            allowNull: true
        },

        experience_years: {
            type: DataTypes.INTEGER,
            allowNull: true,
            validate: {
                min: 0
            }
        },

        bio: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        consultation_fee: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
    },
    kyc_status: {
        type: DataTypes.ENUM(
            "NOT_SUBMITTED",
            "PENDING",
            "APPROVED",
            "REJECTED"
        ),
        allowNull: false,
        defaultValue: "NOT_SUBMITTED"
    },

    approved_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: "users",
            key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL"
    },

    rejection_reason: {
        type: DataTypes.TEXT,
        allowNull: true
    }
},
{
    tableName: "doctor_profiles",
    timestamps: true,
    underscored: true
}
);
export default DoctorProfile;