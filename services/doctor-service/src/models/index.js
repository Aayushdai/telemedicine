import DoctorApplication from './DoctorApplication.js';
import Specialization from './Specialization.js';
import DoctorProfile from './DoctorProfile.js';

DoctorApplication.belongsTo(Specialization, {
  foreignKey: 'specialization_id',
});

Specialization.hasMany(DoctorApplication, {
  foreignKey: 'specialization_id',
});

DoctorProfile.belongsTo(Specialization, {
  foreignKey: 'specialization_id',
});

Specialization.hasMany(DoctorProfile, {
  foreignKey: 'specialization_id',
});
