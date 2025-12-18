# Local PostgreSQL Setup Guide

This guide will help you set up PostgreSQL locally on your computer to run the Personnel Management System.

## Step 1: Install PostgreSQL

### Windows:
1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. Run the installer
3. During installation:
   - Remember the password you set for the `postgres` user
   - Default port is 5432 (keep this)
   - Install pgAdmin if you want a GUI tool

### Alternative: Using Docker (Easier)
If you have Docker installed:
```bash
docker run --name personnel-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=personnel_db -p 5432:5432 -d postgres:15
```

## Step 2: Create the Database

### Using psql (Command Line):
1. Open Command Prompt or PowerShell
2. Navigate to PostgreSQL bin directory (usually `C:\Program Files\PostgreSQL\15\bin`)
3. Run:
```bash
psql -U postgres
```
4. Enter your PostgreSQL password when prompted
5. Create the database:
```sql
CREATE DATABASE personnel_db;
\q
```

### Using pgAdmin (GUI):
1. Open pgAdmin
2. Connect to your PostgreSQL server
3. Right-click "Databases" → Create → Database
4. Name: `personnel_db`
5. Click Save

## Step 3: Update Environment Variables

The `.env.local` file has been created with default local settings:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/personnel_db
ADMIN_PASSWORD=admin123
SESSION_SECRET=your-secret-key-change-in-production-XXXX
```

**Important:** Update the password in `DATABASE_URL` to match your PostgreSQL password:
- If your PostgreSQL password is `mypassword`, change it to:
  ```
  DATABASE_URL=postgresql://postgres:mypassword@localhost:5432/personnel_db
  ```

## Step 4: Run Database Migrations

```bash
npx tsx scripts/migrate.ts
```

You should see: `✅ Database migrations completed successfully!`

## Step 5: Start the Application

```bash
npm run dev
```

## Step 6: Access the Application

1. Open http://localhost:3000
2. Login with password: `admin123` (or whatever you set in `ADMIN_PASSWORD`)

## Troubleshooting

### Connection Refused Error
- Make sure PostgreSQL is running
- Check if PostgreSQL service is started (Windows Services)
- Verify the port is 5432
- Check if the password in `.env.local` matches your PostgreSQL password

### Authentication Failed
- Verify the username is `postgres` (or your custom user)
- Verify the password in `.env.local` matches your PostgreSQL password
- Check if the database `personnel_db` exists

### Test Connection
Run the connection test script:
```bash
npx tsx scripts/test-connection.ts
```

This will verify your database connection and show any issues.

