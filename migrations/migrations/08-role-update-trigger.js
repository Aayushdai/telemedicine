export async function up(queryInterface) {
  await queryInterface.sequelize.query(`
    CREATE TRIGGER after_doctor_profile_insert
    AFTER INSERT ON doctor_profiles
    FOR EACH ROW
    BEGIN
      UPDATE users
      SET role = 'DOCTOR',
          updated_at = CURRENT_TIMESTAMP
      WHERE id = NEW.user_id;
    END;
  `);

  await queryInterface.sequelize.query(`
    CREATE TRIGGER after_doctor_profile_delete
    AFTER DELETE ON doctor_profiles
    FOR EACH ROW
    BEGIN
      UPDATE users
      SET role = 'PATIENT',
          updated_at = CURRENT_TIMESTAMP
      WHERE id = OLD.user_id
        AND role = 'DOCTOR';
    END;
  `);
}

export async function down(queryInterface) {
  await queryInterface.sequelize.query(`
    DROP TRIGGER IF EXISTS after_doctor_profile_insert;
  `);

  await queryInterface.sequelize.query(`
    DROP TRIGGER IF EXISTS after_doctor_profile_delete;
  `);
}
