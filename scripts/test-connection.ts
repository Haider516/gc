/**
 * Test database connection script
 * This helps diagnose connection issues
 */

import { config } from 'dotenv';
import { resolve } from 'path';
import postgres from 'postgres';

// Load .env.local file
config({ path: resolve(process.cwd(), '.env.local') });

async function testConnection() {
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL environment variable is not set');
    process.exit(1);
  }

  const connectionString = process.env.DATABASE_URL;
  const isLocal = connectionString.includes('localhost') || connectionString.includes('127.0.0.1');
  
  console.log('🔍 Testing database connection...');
  console.log(`   Connection string: ${connectionString.substring(0, 50)}...`);
  console.log(`   Is Local: ${isLocal}`);
  console.log(`   Port: ${connectionString.match(/:(\d+)\//)?.[1] || 'Unknown'}`);
  
  const sql = postgres(connectionString, {
    ssl: false,
    connect_timeout: 5,
    max: 1,
  });

  try {
    console.log('\n⏳ Attempting to connect...');
    const startTime = Date.now();
    
    // Test basic connection
    const result = await sql`SELECT version() as version, current_database() as database`;
    const endTime = Date.now();
    
    console.log(`✅ Connection successful! (${endTime - startTime}ms)`);
    console.log(`   PostgreSQL version: ${result[0].version}`);
    console.log(`   Database name: ${result[0].database}`);
    
    // Test if tables exist
    console.log('\n🔍 Checking for tables...');
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `;
    
    if (tables.length === 0) {
      console.log('⚠️  No tables found. Run migrations first: npx tsx scripts/migrate.ts');
    } else {
      console.log(`✅ Found ${tables.length} table(s):`);
      tables.forEach((table: any) => {
        console.log(`   - ${table.table_name}`);
      });
    }
    
    await sql.end();
    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ Connection failed!');
    console.error(`   Error: ${error.message}`);
    console.error(`   Code: ${error.code || 'N/A'}`);
    console.error(`   Address: ${error.address || 'N/A'}`);
    console.error(`   Port: ${error.port || 'N/A'}`);
    
    if (error.code === 'CONNECT_TIMEOUT' || error.code === 'ETIMEDOUT') {
      console.error('\n💡 This is a network connectivity issue. Try:');
      console.error('   1. Check your firewall/network settings');
      console.error('   2. Use Supabase Connection Pooler (port 6543)');
      console.error('   3. Test from a different network');
      console.error('   4. Check if your ISP blocks database connections');
    }
    
    await sql.end();
    process.exit(1);
  }
}

testConnection();

