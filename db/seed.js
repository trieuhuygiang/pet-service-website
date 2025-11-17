require('dotenv').config(); // Add this at the very top
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER || 'pawsco_user',
  password: process.env.DB_PASS || 'pawsco_secure_password_123',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'pawsco_dev',
});

async function seed() {
  try {
    console.log('🌱 Seeding database...');

    // ===== SERVICES =====
    await pool.query(`
      INSERT INTO services (name, description, base_price, duration_minutes)
      VALUES
        ('Full Grooming', 'Bath, brush, nail trim, ear cleaning', 55.00, 90),
        ('Overnight Boarding', 'Safe, cozy suites with daily updates', 45.00, 1440),
        ('Daycare (Full Day)', 'Structured playgroups, rest time, enrichment', 30.00, 480),
        ('Obedience Training', 'Private or small-group sessions with certified trainers', 60.00, 60),
        ('Dog Walking', 'Solo or small-pack walks, GPS-tracked', 20.00, 30),
        ('Vet Telehealth', 'Chat or video with licensed vets', 35.00, 30)
      ON CONFLICT DO NOTHING;
    `);
    console.log('✅ Services seeded');

    // ===== SERVICE ADD-ONS =====
    await pool.query(`
      INSERT INTO service_addons (name, price)
      VALUES
        ('De-shedding', 10.00),
        ('Nail Trim', 12.00),
        ('Teeth Cleaning', 15.00),
        ('Flea & Tick Treatment', 20.00),
        ('Gland Expression', 8.00)
      ON CONFLICT DO NOTHING;
    `);
    console.log('✅ Add-ons seeded');

    // ===== STAFF =====
    await pool.query(`
      INSERT INTO staff (name, role, email, bio)
      VALUES
        ('Jake W', 'Owner', 'jake@pawsco.com', 'Founder & Operations Lead. Passionate about pet safety and customer care.'),
        ('Shanghong', 'Head Groomer', 'shanghong@pawsco.com', 'Certified groomer specializing in breed-standard cuts and creative styling.'),
        ('Huy Huy', 'Trainer', 'huyhuy@pawsco.com', 'Certified trainer focusing on puppy basics and socialization.'),
        ('Edward', 'Trainer', 'edward@pawsco.com', 'Advanced obedience and behavior modification specialist.')
      ON CONFLICT DO NOTHING;
    `);
    console.log('✅ Staff seeded');

    console.log('✨ Database seeding complete!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
}

seed();