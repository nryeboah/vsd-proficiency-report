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

async function mergeLabs() {
  const connection = await mysql.createConnection(config);

  try {
    console.log('Merging duplicate laboratory entries...\n');

    // Merge ACCRA VE (ID: 6) into Accra Veterinary Laboratory (ID: 3)
    console.log('Merging ACCRA VE (ID: 6) → Accra Veterinary Laboratory (ID: 3)');
    await connection.execute(
      'UPDATE testResults SET laboratoryId = 3 WHERE laboratoryId = 6'
    );
    console.log('✓ Updated test results');
    
    await connection.execute('DELETE FROM laboratories WHERE id = 6');
    console.log('✓ Deleted duplicate laboratory\n');

    // Merge Wa Veteri (ID: 4) into Wa Veterinary Laboratory (ID: 12)
    console.log('Merging Wa Veteri (ID: 4) → Wa Veterinary Laboratory (ID: 12)');
    await connection.execute(
      'UPDATE testResults SET laboratoryId = 12 WHERE laboratoryId = 4'
    );
    console.log('✓ Updated test results');
    
    await connection.execute('DELETE FROM laboratories WHERE id = 4');
    console.log('✓ Deleted duplicate laboratory\n');

    // Get final list
    const [labs] = await connection.execute('SELECT id, name FROM laboratories ORDER BY id');
    
    console.log('--- Final Laboratory List ---');
    labs.forEach((lab, index) => {
      console.log(`${index + 1}. ${lab.name}`);
    });
    console.log(`\nTotal: ${labs.length} laboratories`);

  } finally {
    await connection.end();
  }
}

mergeLabs().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
