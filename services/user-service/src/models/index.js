import User from './User.js';
import PatientProfile from './PatientProfile.js';

User.hasOne(PatientProfile, {
  foreignKey: 'user_id',
  as: 'patientProfile',
});

PatientProfile.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

export { User, PatientProfile };
