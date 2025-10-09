const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function testConnection() {
  try {
    console.log('Testing Neon connection...');
    const DATABASE_URL = process.env.DATABASE_URL;
    if (!DATABASE_URL) {
      throw new Error('DATABASE_URL environment variable is not set');
    }
    const sql = neon(DATABASE_URL);
    
    // Test basic connection
    const result = await sql`SELECT version();`;
    console.log('✅ Connection successful!');
    console.log('Database version:', result[0].version.substring(0, 50) + '...');
    
    // Test if tables exist
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public';
    `;
    console.log('📋 Tables in database:', tables.map(t => t.table_name));
    
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
  }
}

testConnection();
