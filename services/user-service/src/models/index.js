import User from './User.js';
import UserProfile from './UserProfile.js';
import Appointment from './Appointment.js';
import UserDeletionRequest from './UserDeletionRequest.js';

Appointment.belongsTo(UserProfile, {
  foreignKey: 'patient_id',
  as: 'userProfile',
});

UserProfile.hasMany(Appointment, {
  foreignKey: 'patient_id',
  as: 'appointments',
});

User.hasOne(UserProfile, {
  foreignKey: 'user_id',
  as: 'userProfile',
});

UserProfile.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

User.hasMany(UserDeletionRequest, {
  foreignKey: 'user_id',
  as: 'deletionRequests',
});

UserDeletionRequest.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

export { User, UserProfile, Appointment, UserDeletionRequest };
