import User from "./User.js";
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



// DoctorProfile - Specialization
DoctorProfile.belongsTo(Specialization, {
    foreignKey: "specialization_id",
    as: "specialization"
});

Specialization.hasMany(DoctorProfile, {
    foreignKey: "specialization_id",
    as: "doctors"
});



const db = {
    User,
    PatientProfile,
    DoctorProfile,
    Specialization
};

export default db;
