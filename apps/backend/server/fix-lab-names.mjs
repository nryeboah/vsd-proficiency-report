import mysql from 'mysql2/promise';

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error('DATABASE_URL not set');
  process.exit(1);
}

const url = new URL(dbUrl);
const sslConfig = url.searchParams.get('ssl');
let ssl = false;
if (sslConfig) {
  try {
    ssl = JSON.parse(sslConfig);
  } catch (e) {
    ssl = true;
  }
}

const config = {
  host: url.hostname,
  user: url.username,
  password: url.password,
  database: url.pathname.slice(1),
  port: parseInt(url.port) || 3306,
  ssl: ssl,
};

// Corrected mapping based on user input
const nameMapping = {
  'Takoradi Veterinary Laboratory': 'Takoradi Veterinary Laboratory',
  'Ho Veterinary Laboratory': 'Ho Veterinary Laboratory',
  'Accra Veterinary Laboratory': 'Accra Veterinary Laboratory',
  'Central Veterinary Laboratory': 'Central Veterinary Laboratory',
  'Koforidua Veterinary Laboratory': 'Koforidua Veterinary Laboratory',
  'Dormaa Veterinary Laboratory': 'Dormaa Veterinary Laboratory',
  'Donkorkrom Veterinary Laboratory': 'Donkorkrom Veterinary Laboratory',
  'Kumasi Veterinary Laboratory': 'Kumasi Veterinary Laboratory',
  'Techiman Veterinary Laboratory': 'Techiman Veterinary Laboratory',
  'Bolga Veterinary Laboratory': 'Bolga Veterinary Laboratory',
  'Wa Veterinary Laboratory': 'Wa Veterinary Laboratory',
};

async function fixLabNames() {
  const connection = await mysql.createConnection(config);

  try {
    console.log('Verifying laboratory names...\n');

    // Get all current laboratories
    const [labs] = await connection.execute('SELECT id, name FROM laboratories');
    
    console.log('Current laboratories in database:');
    labs.forEach(lab => {
      console.log(`  ID: ${lab.id}, Name: ${lab.name}`);
    });

    console.log('\n--- Verification Complete ---');
    console.log(`Total laboratories: ${labs.length}`);
    console.log('\nExpected laboratories:');
    Object.values(nameMapping).forEach(name => {
      console.log(`  - ${name}`);
    });

  } finally {
    await connection.end();
  }
}

fixLabNames().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
