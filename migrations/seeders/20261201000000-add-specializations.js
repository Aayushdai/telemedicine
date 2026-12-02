import { QueryTypes } from 'sequelize';

const specializations = [
  {
    name: 'Cardiology',
    description: 'Diagnosis and treatment of heart and blood vessel conditions.',
  },
  {
    name: 'Dermatology',
    description: 'Care for conditions affecting the skin, hair, and nails.',
  },
  {
    name: 'Endocrinology',
    description: 'Diagnosis and treatment of hormone and endocrine system disorders.',
  },
  {
    name: 'Family Medicine',
    description: 'Comprehensive primary care for people of all ages.',
  },
  {
    name: 'Gastroenterology',
    description: 'Care for conditions affecting the digestive system.',
  },
];

export async function up(queryInterface) {
  const existing = await queryInterface.sequelize.query(
    'SELECT id, name FROM specializations WHERE name IN (:names)',
    {
      replacements: { names: specializations.map(({ name }) => name) },
      type: QueryTypes.SELECT,
    },
  );
  const existingByName = new Map(existing.map((row) => [row.name, row]));
  const now = new Date();
  const rows = specializations
    .filter(({ name }) => !existingByName.has(name))
    .map(({ name, description }) => ({
      name,
      description,
      created_at: now,
      updated_at: now,
    }));

  if (rows.length > 0) {
    await queryInterface.bulkInsert('specializations', rows);
  }

  for (const { name, description } of specializations) {
    const existingSpecialization = existingByName.get(name);
    if (existingSpecialization) {
      await queryInterface.bulkUpdate(
        'specializations',
        { description, updated_at: now },
        { id: existingSpecialization.id },
      );
    }
  }
}

export async function down(queryInterface) {
  await queryInterface.bulkDelete('specializations', {
    name: specializations.map(({ name }) => name),
  });
}
