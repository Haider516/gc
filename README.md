# Personnel Management System

A comprehensive Next.js application for managing and tracking personnel across multiple companies with working tenure calculation, leave management, and configurable highlighting rules.

## Features

- **Personnel Management**: Add, edit, and remove individual records
- **Working Tenure Calculation**: Automatic calculation of working days based on active duty
- **Leave Management**: Track leave periods with start/end dates and extensions
- **Highlighting System**:
  - Company Level: Top 5 individuals per company (automatic or manual threshold)
  - Unit Level: Top 25 individuals across all companies
  - Officers Leave: Individuals with ≥80 days working tenure
- **Admin Controls**: Configure highlighting thresholds and manage all personnel

## Tech Stack

- **Framework**: Next.js 16+ (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM
- **UI Components**: shadcn/ui
- **Styling**: Tailwind CSS
- **Form Handling**: React Hook Form + Zod

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL database

## Setup Instructions

1. **Clone and install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   Create a `.env.local` file in the root directory:
   ```env
   DATABASE_URL=postgresql://user:password@localhost:5432/personnel_db
   ADMIN_PASSWORD=admin123
   SESSION_SECRET=your-secret-key-change-in-production
   ```

3. **Set up the database**:
   ```bash
   # Option 1: Use Drizzle Kit (recommended)
   # Generate migration files
   npm run db:generate
   
   # Apply migrations to database
   npm run db:push
   
   # Option 2: Use the migration script
   # npx tsx scripts/migrate.ts
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Access the application**:
   - Open [http://localhost:3000](http://localhost:3000)
   - You'll be redirected to the login page
   - Use the password set in `ADMIN_PASSWORD` environment variable

## Database Schema

### Tables

- **individuals**: Core personnel records
- **leave_extensions**: History of leave extensions
- **system_settings**: Configuration for highlighting thresholds

## API Routes

- `/api/individuals` - CRUD operations for individuals
- `/api/leave` - Start/end leave operations
- `/api/leave/extend` - Extend existing leave
- `/api/tenure` - Recalculate working tenure
- `/api/settings` - System settings management
- `/api/auth/login` - Admin authentication
- `/api/auth/logout` - Logout

## Working Tenure Logic

- Working tenure is calculated automatically based on active duty days
- When leave starts: tenure resets to 0
- When leave ends: tenure calculation restarts from the leave end date
- Tenure is recalculated on page loads for accurate data

## Leave Management

- Set leave start and end dates manually
- Extend existing leave periods
- Automatic comment generation for extensions
- Total leave days tracking

## Highlighting Rules

### Company Level
- **Automatic Mode**: Always shows top 5 individuals by working tenure
- **Manual Mode**: Admin sets a threshold, individuals above threshold are highlighted

### Unit Level
- Top 25 individuals across all companies

### Officers Leave
- Individuals with working tenure ≥ 80 days (2 months 20 days)

## Project Structure

```
app/
  ├── (auth)/login/          # Login page
  ├── (dashboard)/            # Protected dashboard routes
  │   ├── page.tsx            # Unit overview (Top 25)
  │   ├── companies/[company]/ # Company-specific views
  │   ├── officers-leave/     # Officers Leave section
  │   └── admin/              # Admin management pages
  └── api/                    # API routes

components/
  ├── ui/                     # shadcn/ui components
  ├── individuals/            # Individual-related components
  ├── leave-management/       # Leave management components
  ├── highlighting/           # Highlighting components
  └── admin/                  # Admin components

lib/
  ├── db/                     # Database schema and connection
  ├── utils/                  # Utility functions
  └── auth.ts                 # Authentication logic
```

## Development

- **Run migrations**: `npm run db:generate` then `npm run db:push`
- **Database studio**: `npm run db:studio` (opens Drizzle Studio)
- **Build**: `npm run build`
- **Start production**: `npm start`

## Notes

- The system is designed for 785 individuals across 5 companies
- All dates are stored in UTC and displayed in local time
- Working tenure is recalculated on each page load for accuracy
- Leave extensions automatically generate comments with date information
