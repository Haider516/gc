/**
 * Database migration script
 * Run this after setting up your database to create the initial schema
 */

import { config } from 'dotenv';
import { resolve } from 'path';
import postgres from 'postgres';

// Load .env.local file
config({ path: resolve(process.cwd(), '.env.local') });

async function migrate() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL environment variable is not set');
    process.exit(1);
  }

  // Local PostgreSQL connection
  const connectionString = process.env.DATABASE_URL;
  const isLocal = connectionString.includes('localhost') || connectionString.includes('127.0.0.1');
  
  const sql = postgres(connectionString, {
    ssl: false,
    connect_timeout: 5,
    max: 1, // Use single connection for migrations
  });

  try {
    console.log('Running database migrations...');

    // Create enums
    await sql`
      DO $$ BEGIN
        CREATE TYPE company AS ENUM ('Alpha', 'Bravo', 'Charlie', 'Delta', 'CS');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `;

    await sql`
      DO $$ BEGIN
        CREATE TYPE leave_status AS ENUM ('Active', 'On Leave');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `;

    // Create tables
    await sql`
      CREATE TABLE IF NOT EXISTS individuals (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        serial_number VARCHAR(255) NOT NULL UNIQUE,
        enrollment_number VARCHAR(255) NOT NULL UNIQUE,
        rank VARCHAR(255) NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        company company NOT NULL,
        working_tenure_days INTEGER DEFAULT 0 NOT NULL,
        leave_status leave_status DEFAULT 'Active' NOT NULL,
        leave_start_date DATE,
        leave_end_date DATE,
        total_leave_days INTEGER DEFAULT 0 NOT NULL,
        last_tenure_calculation_date DATE,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS leave_extensions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        individual_id UUID NOT NULL REFERENCES individuals(id) ON DELETE CASCADE,
        original_end_date DATE NOT NULL,
        new_end_date DATE NOT NULL,
        extension_comment TEXT,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS system_settings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        key VARCHAR(255) NOT NULL UNIQUE,
        value TEXT,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `;

    // Create indexes
    await sql`
      CREATE INDEX IF NOT EXISTS idx_individuals_company ON individuals(company);
    `;

    await sql`
      CREATE INDEX IF NOT EXISTS idx_individuals_leave_status ON individuals(leave_status);
    `;

    await sql`
      CREATE INDEX IF NOT EXISTS idx_individuals_working_tenure_days ON individuals(working_tenure_days);
    `;

    await sql`
      CREATE INDEX IF NOT EXISTS idx_individuals_enrollment_number ON individuals(enrollment_number);
    `;

    console.log('✅ Database migrations completed successfully!');
    await sql.end();
  } catch (error) {
    console.error('❌ Migration failed:', error);
    await sql.end();
    process.exit(1);
  }
}

migrate();

