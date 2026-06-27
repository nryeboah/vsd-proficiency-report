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

async function cleanupLabs() {
  const connection = await mysql.createConnection(config);

  try {
    console.log('Cleaning up duplicate laboratory entries...\n');

    // Delete incorrect entries (ACCRA VE and Wa Veteri are duplicates)
    await connection.execute('DELETE FROM laboratories WHERE id = 6');
    console.log('✓ Deleted duplicate: ACCRA VE (ID: 6)');

    await connection.execute('DELETE FROM laboratories WHERE id = 4');
    console.log('✓ Deleted duplicate: Wa Veteri (ID: 4)');

    // Get final list
    const [labs] = await connection.execute('SELECT id, name FROM laboratories ORDER BY id');
    
    console.log('\n--- Final Laboratory List ---');
    labs.forEach((lab, index) => {
      console.log(`${index + 1}. ${lab.name}`);
    });
    console.log(`\nTotal: ${labs.length} laboratories`);

  } finally {
    await connection.end();
  }
}

cleanupLabs().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
