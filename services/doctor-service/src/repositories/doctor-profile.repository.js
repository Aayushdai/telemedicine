import { DoctorProfile, Specialization } from '../models/index.js';

export const doctorProfileExists = async (userId) => {
  const profile = await DoctorProfile.findOne({
    attributes: ['id'],
    where: {
      user_id: userId,
    },
  });

  return profile?.id;
};

export const createDoctorProfile = async (application, transaction) => {
  return await DoctorProfile.create(
    {
      user_id: application.user_id,
      specialization_id: application.specialization_id,
      license_number: application.license_number,
      qualification: application.qualification,
      experience_years: application.experience_years,
      graduated_from: application.graduated_from,
      bio: application.bio,
    },
    { transaction },
  );
};

export const getDoctorProfile = async (userId) => {
  return await DoctorProfile.findOne({
    where: {
      user_id: userId,
    },
    attributes: [
      'id',
      'user_id',
      'license_number',
      'qualification',
      'experience_years',
      'graduated_from',
      'bio',
      'created_at',
    ],
    include: [
      {
        model: Specialization,
        as: 'specialization',
        attributes: ['name', 'description'],
      },
    ],
  });
};

export const getAllDoctorProfiles = async ({ limit, offset }) => {
  return await DoctorProfile.findAndCountAll({
    attributes: ['qualification', 'experience_years', 'graduated_from', 'bio', 'created_at'],
    include: [
      {
        model: Specialization,
        as: 'specialization',
        attributes: ['name', 'description'],
      },
    ],
    limit,
    offset,
    order: [['id', 'ASC']],
  });
};
