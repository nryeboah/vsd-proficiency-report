import mysql from 'mysql2/promise';

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error('DATABASE_URL not set');
  process.exit(1);
}

// Parse MySQL connection string with SSL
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

// Mapping of old names to actual laboratory names
const nameMapping = {
  'Takoradi v': 'Takoradi Veterinary Laboratory',
  'Ho Veterir': 'Ho Veterinary Laboratory',
  'ACCRA VA': 'Accra Veterinary Laboratory',
  'Wa Veteri': 'Wa Veterinary Laboratory',
  'CENTRAL V': 'Central Veterinary Laboratory',
  'ACCRA VE': 'Accra Veterinary Laboratory',
  'Koforidua': 'Koforidua Veterinary Laboratory',
  'Dormaa V': 'Dormaa Veterinary Laboratory',
  'Bono East': 'Donkorkrom Veterinary Laboratory',
  'Kumasi Ve': 'Kumasi Veterinary Laboratory',
  'VLD-veteri': 'Bolga Veterinary Laboratory',
  'Wa Veterinary Laboratory': 'Wa Veterinary Laboratory',
};

async function updateLabNames() {
  const connection = await mysql.createConnection(config);

  try {
    console.log('Starting laboratory name update...\n');

    for (const [oldName, newName] of Object.entries(nameMapping)) {
      try {
        // Check if old name exists
        const [labs] = await connection.execute(
          'SELECT id FROM laboratories WHERE name = ?',
          [oldName]
        );

        if (labs.length === 0) {
          console.log(`⊘ Laboratory not found: ${oldName}`);
          continue;
        }

        const labId = labs[0].id;

        // Update the laboratory name
        await connection.execute(
          'UPDATE laboratories SET name = ? WHERE id = ?',
          [newName, labId]
        );

        console.log(`✓ Updated: ${oldName} → ${newName}`);
      } catch (error) {
        console.error(`✗ Error updating ${oldName}:`, error.message);
      }
    }

    // Add missing laboratories
    const missingLabs = [
      'Donkorkrom Veterinary Laboratory',
      'Techiman Veterinary Laboratory',
      'Bolga Veterinary Laboratory',
    ];

    console.log('\nChecking for missing laboratories...');
    for (const labName of missingLabs) {
      const [existing] = await connection.execute(
        'SELECT id FROM laboratories WHERE name = ?',
        [labName]
      );

      if (existing.length === 0) {
        // Generate a unique token
        const token = `token_${Math.random().toString(36).substring(2, 15)}_${Date.now()}`;
        
        await connection.execute(
          'INSERT INTO laboratories (name, accessToken) VALUES (?, ?)',
          [labName, token]
        );
        console.log(`✓ Added new laboratory: ${labName}`);
      }
    }

    console.log('\nLaboratory name update completed!');
  } finally {
    await connection.end();
  }
}

updateLabNames().catch(err => {
  console.error('Update failed:', err);
  process.exit(1);
});
