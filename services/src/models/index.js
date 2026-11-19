import User from "./User.js";
import Role from "./Role.js";
import UserRole from "./UserRole.js";
import PatientProfile from "./PatientProfile.js";
import DoctorProfile from "./DoctorProfile.js";
import Specialization from "./Specialization.js";

// User - PatientProfile (One-to-One)
User.hasOne(PatientProfile, {
    foreignKey: "user_id",
    as: "patientProfile"
});

PatientProfile.belongsTo(User, {
    foreignKey: "user_id",
    as: "user"
});

// User - DoctorProfile (One-to-One)
User.hasOne(DoctorProfile, {
    foreignKey: "user_id",
    as: "doctorProfile"
});

DoctorProfile.belongsTo(User, {
    foreignKey: "user_id",
    as: "user"
});

// User - Role (Many-to-Many)
User.belongsToMany(Role, {
    through: UserRole,
    foreignKey: "user_id",
    otherKey: "role_id",
    as: "roles"
});

Role.belongsToMany(User, {
    through: UserRole,
    foreignKey: "role_id",
    otherKey: "user_id",
    as: "users"
});

// User - UserRole
User.hasMany(UserRole, {
    foreignKey: "user_id",
    as: "userRoles"
});

UserRole.belongsTo(User, {
    foreignKey: "user_id",
    as: "user"
});

// Role - UserRole
Role.hasMany(UserRole, {
    foreignKey: "role_id",
    as: "userRoles"
});

UserRole.belongsTo(Role, {
    foreignKey: "role_id",
    as: "role"
});

// DoctorProfile - Specialization
DoctorProfile.belongsTo(Specialization, {
    foreignKey: "specialization_id",
    as: "specialization"
});

Specialization.hasMany(DoctorProfile, {
    foreignKey: "specialization_id",
    as: "doctors"
});

// User - DoctorProfile (Admin who approved the doctor)
User.hasMany(DoctorProfile, {
    foreignKey: "approved_by",
    as: "approvedDoctorProfiles"
});

DoctorProfile.belongsTo(User, {
    foreignKey: "approved_by",
    as: "approver"
});

const db = {
    User,
    Role,
    UserRole,
    PatientProfile,
    DoctorProfile,
    Specialization
};

export default db;
