import DoctorApplication from './DoctorApplication.js';
import Specialization from './Specialization.js';
import DoctorProfile from './DoctorProfile.js';
import Appointment from './Appointment.js';
import DoctorPackage from './Doctor-Package.js';
import DoctorAvailability from './DoctorAvailability.js';

DoctorApplication.belongsTo(Specialization, {
  foreignKey: 'specialization_id',
  as: 'specialization',
});

Specialization.hasMany(DoctorApplication, {
  foreignKey: 'specialization_id',
  as: 'applications',
});

DoctorProfile.belongsTo(Specialization, {
  foreignKey: 'specialization_id',
  as: 'specialization',
});

Specialization.hasMany(DoctorProfile, {
  foreignKey: 'specialization_id',
  as: 'doctorProfiles',
});

Appointment.belongsTo(DoctorProfile, {
  foreignKey: 'doctor_id',
  as: 'doctorProfile',
});

DoctorProfile.hasMany(Appointment, {
  foreignKey: 'doctor_id',
  as: 'appointments',
});

DoctorPackage.belongsTo(DoctorProfile, {
  foreignKey: 'doctor_profile_id',
  as: 'doctorProfile',
});

DoctorProfile.hasOne(DoctorPackage, {
  foreignKey: 'doctor_profile_id',
  as: 'doctorPackage',
});

DoctorAvailability.belongsTo(DoctorProfile, {
  foreignKey: 'doctor_profile_id',
  as: 'doctorProfile',
});

DoctorProfile.hasMany(DoctorAvailability, {
  foreignKey: 'doctor_profile_id',
  as: 'availabilities',
});

DoctorAvailability.belongsTo(DoctorPackage, {
  foreignKey: 'doctor_package_id',
  as: 'doctorPackage',
});

DoctorPackage.hasMany(DoctorAvailability, {
  foreignKey: 'doctor_package_id',
  as: 'availabilities',
});

Appointment.belongsTo(DoctorPackage, {
  foreignKey: 'package_id',
  as: 'doctorPackage',
});

DoctorPackage.hasMany(Appointment, {
  foreignKey: 'package_id',
  as: 'appointments',
});

export {
  DoctorApplication,
  Specialization,
  DoctorProfile,
  Appointment,
  DoctorPackage,
  DoctorAvailability,
};
