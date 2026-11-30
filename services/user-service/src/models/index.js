import User from './User.js';
import PatientProfile from './PatientProfile.js';
import Appointment from './Appointment.js';

// Patient - Appointment
Appointment.belongsTo(PatientProfile, {
  foreignKey: 'patient_id',
  as: 'patientProfile',
});

PatientProfile.hasMany(Appointment, {
  foreignKey: 'patient_id',
  as: 'appointments',
});

// User - PatientProfile
User.hasOne(PatientProfile, {
  foreignKey: 'user_id',
  as: 'patientProfile',
});

PatientProfile.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

export { User, PatientProfile, Appointment };
