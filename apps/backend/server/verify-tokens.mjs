import mysql from 'mysql2/promise';

const connectionString = process.env.DATABASE_URL;

async function verifyTokens() {
  const connection = await mysql.createConnection(connectionString);
  
  try {
    const [labs] = await connection.query('SELECT name, accessToken FROM laboratories ORDER BY name');
    
    console.log('\n=== Laboratory Access Tokens (10 characters) ===\n');
    labs.forEach(lab => {
      console.log(`${lab.name}: ${lab.accessToken}`);
    });
  } finally {
    await connection.end();
  }
}

verifyTokens().catch(console.error);
