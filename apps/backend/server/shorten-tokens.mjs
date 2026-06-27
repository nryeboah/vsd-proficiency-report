import mysql from 'mysql2/promise';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL not set');
  process.exit(1);
}

async function shortenTokens() {
  const connection = await mysql.createConnection(connectionString);
  
  try {
    // Get all labs
    const [labs] = await connection.query('SELECT id, accessToken FROM laboratories');
    
    console.log(`Found ${labs.length} laboratories`);
    
    // Update each token to 10 characters
    for (const lab of labs) {
      const shortToken = lab.accessToken.substring(0, 10);
      await connection.query('UPDATE laboratories SET accessToken = ? WHERE id = ?', [shortToken, lab.id]);
      console.log(`Updated ${lab.id}: ${lab.accessToken} -> ${shortToken}`);
    }
    
    console.log('All tokens shortened to 10 characters');
  } finally {
    await connection.end();
  }
}

shortenTokens().catch(console.error);
