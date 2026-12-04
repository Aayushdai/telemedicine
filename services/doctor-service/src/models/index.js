import DoctorApplication from './DoctorApplication.js';
import Specialization from './Specialization.js';
import DoctorProfile from './DoctorProfile.js';
import Appointment from './Appointment.js';
import DoctorPackage from './Doctor-Package.js';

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

export { DoctorApplication, Specialization, DoctorProfile, Appointment, DoctorPackage };
