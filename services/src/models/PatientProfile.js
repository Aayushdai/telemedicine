import { DataTypes} from "sequelize";
import sequelize from "../config/database.js";

const PatientProfile = sequelize.define(
    "PatientProfile",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: "users",
                key: "id"
            },
            unique: true,
            onUpdate: "CASCADE",
            onDelete: "CASCADE"
        },
        date_of_birth: {
            type: DataTypes.DATEONLY,
            allowNull: true
    },
    gender: {
        type: DataTypes.ENUM("MALE", "FEMALE", "OTHER"),
        allowNull: true
    },
    address: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    emergency_contact_name: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    emergency_contact_phone: {
        type: DataTypes.STRING(20),
        allowNull: true
    }
},
{
    tableName: "patient_profiles",
    timestamps: true,
    underscored: true
}
);
export default PatientProfile;
