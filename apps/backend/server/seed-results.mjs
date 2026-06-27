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

// Test results data from Python script
const testResultsData = {
  TB: [
    { labName: 'Takoradi v', sampleId: 'TB001', labResult: 'Positive', expectedValue: 'Positive', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Takoradi v', sampleId: 'TB002', labResult: 'Negative', expectedValue: 'Negative', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Ho Veterir', sampleId: 'TB001', labResult: 'Positive', expectedValue: 'Positive', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Ho Veterir', sampleId: 'TB002', labResult: 'Negative', expectedValue: 'Negative', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'ACCRA VA', sampleId: 'TB001', labResult: 'Positive', expectedValue: 'Positive', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'ACCRA VA', sampleId: 'TB002', labResult: 'Positive', expectedValue: 'Negative', marksAwarded: 0, marksPossible: 1, interpretation: 'Incorrect' },
    { labName: 'Wa Veteri', sampleId: 'TB001', labResult: 'Positive', expectedValue: 'Positive', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Wa Veteri', sampleId: 'TB002', labResult: 'Negative', expectedValue: 'Negative', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'CENTRAL V', sampleId: 'TB001', labResult: 'Negative', expectedValue: 'Positive', marksAwarded: 0, marksPossible: 1, interpretation: 'Incorrect' },
    { labName: 'CENTRAL V', sampleId: 'TB002', labResult: 'Negative', expectedValue: 'Negative', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
  ],
  Brucellosis: [
    { labName: 'Takoradi v', sampleId: 'BR001', labResult: 'Positive', expectedValue: 'Positive', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Takoradi v', sampleId: 'BR002', labResult: 'Negative', expectedValue: 'Negative', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Ho Veterir', sampleId: 'BR001', labResult: 'Positive', expectedValue: 'Positive', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Ho Veterir', sampleId: 'BR002', labResult: 'Negative', expectedValue: 'Negative', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Wa Veteri', sampleId: 'BR001', labResult: 'Positive', expectedValue: 'Positive', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Wa Veteri', sampleId: 'BR002', labResult: 'Positive', expectedValue: 'Negative', marksAwarded: 0, marksPossible: 1, interpretation: 'Incorrect' },
    { labName: 'ACCRA VE', sampleId: 'BR001', labResult: 'Negative', expectedValue: 'Positive', marksAwarded: 0, marksPossible: 1, interpretation: 'Incorrect' },
    { labName: 'ACCRA VE', sampleId: 'BR002', labResult: 'Negative', expectedValue: 'Negative', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'CENTRAL V', sampleId: 'BR001', labResult: 'Positive', expectedValue: 'Positive', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'CENTRAL V', sampleId: 'BR002', labResult: 'Negative', expectedValue: 'Negative', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Koforidua', sampleId: 'BR001', labResult: 'Positive', expectedValue: 'Positive', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Koforidua', sampleId: 'BR002', labResult: 'Negative', expectedValue: 'Negative', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Dormaa V', sampleId: 'BR001', labResult: 'Positive', expectedValue: 'Positive', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Dormaa V', sampleId: 'BR002', labResult: 'Negative', expectedValue: 'Negative', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Bono East', sampleId: 'BR001', labResult: 'Positive', expectedValue: 'Positive', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Bono East', sampleId: 'BR002', labResult: 'Negative', expectedValue: 'Negative', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Kumasi Ve', sampleId: 'BR001', labResult: 'Positive', expectedValue: 'Positive', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Kumasi Ve', sampleId: 'BR002', labResult: 'Negative', expectedValue: 'Negative', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'VLD-veteri', sampleId: 'BR001', labResult: 'Positive', expectedValue: 'Positive', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'VLD-veteri', sampleId: 'BR002', labResult: 'Negative', expectedValue: 'Negative', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
  ],
  HA: [
    { labName: 'Ho Veterir', sampleId: 'HA001', labResult: '1:64', expectedValue: '1:64', acceptableRange: '1:32-1:128', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Ho Veterir', sampleId: 'HA002', labResult: '1:32', expectedValue: '1:32', acceptableRange: '1:16-1:64', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Koforidua', sampleId: 'HA001', labResult: '1:64', expectedValue: '1:64', acceptableRange: '1:32-1:128', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Koforidua', sampleId: 'HA002', labResult: '1:16', expectedValue: '1:32', acceptableRange: '1:16-1:64', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Dormaa V', sampleId: 'HA001', labResult: '1:128', expectedValue: '1:64', acceptableRange: '1:32-1:128', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Dormaa V', sampleId: 'HA002', labResult: '1:32', expectedValue: '1:32', acceptableRange: '1:16-1:64', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Wa Veterinary Laboratory', sampleId: 'HA001', labResult: '1:64', expectedValue: '1:64', acceptableRange: '1:32-1:128', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Wa Veterinary Laboratory', sampleId: 'HA002', labResult: '1:8', expectedValue: '1:32', acceptableRange: '1:16-1:64', marksAwarded: 0, marksPossible: 1, interpretation: 'Incorrect' },
    { labName: 'Kumasi Ve', sampleId: 'HA001', labResult: '1:64', expectedValue: '1:64', acceptableRange: '1:32-1:128', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Kumasi Ve', sampleId: 'HA002', labResult: '1:32', expectedValue: '1:32', acceptableRange: '1:16-1:64', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Takoradi v', sampleId: 'HA001', labResult: '1:64', expectedValue: '1:64', acceptableRange: '1:32-1:128', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
    { labName: 'Takoradi v', sampleId: 'HA002', labResult: '1:32', expectedValue: '1:32', acceptableRange: '1:16-1:64', marksAwarded: 1, marksPossible: 1, interpretation: 'Correct' },
  ],
};

async function seedResults() {
  const connection = await mysql.createConnection(config);

  try {
    console.log('Starting test results seeding...');

    for (const [testType, results] of Object.entries(testResultsData)) {
      for (const result of results) {
        try {
          // Get lab ID
          const [labs] = await connection.execute(
            'SELECT id FROM laboratories WHERE name = ?',
            [result.labName]
          );

          if (labs.length === 0) {
            console.log(`⊘ Lab not found: ${result.labName}`);
            continue;
          }

          const labId = labs[0].id;

          const query = `
            INSERT INTO testResults 
            (laboratoryId, testType, sampleId, labResult, expectedValue, acceptableRange, marksAwarded, marksPossible, interpretation)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `;

          await connection.execute(query, [
            labId,
            testType,
            result.sampleId,
            result.labResult,
            result.expectedValue,
            result.acceptableRange || null,
            result.marksAwarded,
            result.marksPossible,
            result.interpretation,
          ]);

          console.log(`✓ Added ${testType} result for ${result.labName} - ${result.sampleId}`);
        } catch (error) {
          if (error.code !== 'ER_DUP_ENTRY') {
            console.error(`✗ Error adding result:`, error.message);
          }
        }
      }
    }

    console.log('\nTest results seeding completed!');
  } finally {
    await connection.end();
  }
}

seedResults().catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
