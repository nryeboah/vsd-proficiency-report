import { randomBytes } from 'crypto';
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

console.log('Connecting to:', config.host, 'database:', config.database);

// Lab data from Python script
const labsData = {
  TB: ['Takoradi v', 'Ho Veterir', 'ACCRA VA', 'Wa Veteri', 'CENTRAL V'],
  Brucellosis: ['Takoradi v', 'Ho Veterir', 'Wa Veteri', 'ACCRA VE', 'CENTRAL V', 'Koforidua', 'Dormaa V', 'Bono East', 'Kumasi Ve', 'VLD-veteri'],
  HA: ['Ho Veterir', 'Koforidua', 'Dormaa V', 'Wa Veterinary Laboratory', 'Kumasi Ve', 'Takoradi v'],
};

// Get unique lab names
const uniqueLabs = new Set();
Object.values(labsData).forEach(labs => labs.forEach(lab => uniqueLabs.add(lab)));

async function generateToken() {
  return randomBytes(32).toString('hex');
}

async function seedLabs() {
  const connection = await mysql.createConnection(config);
  
  try {
    console.log('Starting lab seeding...');
    
    for (const labName of uniqueLabs) {
      const token = await generateToken();
      
      try {
        const query = 'INSERT INTO laboratories (name, accessToken) VALUES (?, ?)';
        await connection.execute(query, [labName, token]);
        console.log(`✓ Created lab: ${labName} with token: ${token.substring(0, 8)}...`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`⊘ Lab already exists: ${labName}`);
        } else {
          throw error;
        }
      }
    }
    
    console.log('\nLab seeding completed!');
  } finally {
    await connection.end();
  }
}

seedLabs().catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
