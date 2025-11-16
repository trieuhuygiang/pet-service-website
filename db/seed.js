require('dotenv').config();
const pool = require('./pool');

async function seed() {
  try {
    console.log('🌱 Seeding database...');

    // Insert staff
    await pool.query(`
      INSERT INTO staff (name, roles, availability_notes) VALUES
      ('Jake W', 'Owner,Sitter', 'Available weekdays 8-18'),
      ('Shanghong', 'Head Groomer,Sitter', 'Expert in breed cuts'),
      ('Huy Huy', 'Trainer,Sitter', 'Specializes in puppy basics'),
      ('Edward', 'Trainer,Sitter', 'Advanced obedience')
      ON CONFLICT DO NOTHING;
    `);

    // Insert sample user (optional)
    await pool.query(`
      INSERT INTO users (email, password_hash, first_name, last_name, phone) VALUES
      ('demo@pawsco.com', '$2b$10$demo', 'Demo', 'User', '(555) 555-5555')
      ON CONFLICT DO NOTHING;
    `);

    console.log('✅ Seed data inserted');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();