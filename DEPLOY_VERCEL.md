# Deploying to Vercel

## ⚠️ Important: JSON File Storage Limitation

**The current JSON file storage will NOT work on Vercel** because:
- Vercel is a serverless platform
- File writes are ephemeral and don't persist between function invocations
- Each request may be handled by a different serverless function instance

## Solution Options

### Option 1: Use Vercel Postgres (Recommended)

Vercel offers a managed Postgres database that integrates seamlessly:

1. **Install Vercel Postgres:**
   ```bash
   npm install @vercel/postgres
   ```

2. **Update your database connection** to use Vercel Postgres instead of JSON files

3. **Add environment variables** in Vercel dashboard:
   - `POSTGRES_URL` (automatically provided by Vercel)
   - `POSTGRES_PRISMA_URL` (if using Prisma)
   - `POSTGRES_URL_NON_POOLING` (for migrations)

### Option 2: Use Supabase (Free Tier Available)

1. Create a Supabase project at https://supabase.com
2. Get your connection string
3. Add `DATABASE_URL` environment variable in Vercel
4. Update the code to use PostgreSQL instead of JSON storage

### Option 3: Use Other Database Services

- **PlanetScale** (MySQL) - Free tier available
- **Neon** (PostgreSQL) - Free tier available
- **Railway** (PostgreSQL) - Free tier available

## Deployment Steps

### Step 1: Prepare Your Code

1. **Remove or update JSON storage** - Convert to a database solution
2. **Update environment variables** - Ensure all required env vars are documented
3. **Test locally** - Make sure everything works before deploying

### Step 2: Deploy to Vercel

#### Method A: Using Vercel CLI

1. **Install Vercel CLI:**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   vercel
   ```

4. **For production:**
   ```bash
   vercel --prod
   ```

#### Method B: Using Vercel Dashboard

1. **Push your code to GitHub/GitLab/Bitbucket**

2. **Go to https://vercel.com and sign in**

3. **Click "Add New Project"**

4. **Import your repository**

5. **Configure project:**
   - Framework Preset: Next.js (auto-detected)
   - Root Directory: `./` (or your project root)
   - Build Command: `npm run build` (default)
   - Output Directory: `.next` (default)
   - Install Command: `npm install` (default)

6. **Add Environment Variables:**
   - `ADMIN_PASSWORD` - Your admin password
   - `SESSION_SECRET` - A random secret string
   - `DATABASE_URL` - Your database connection string (if using database)

7. **Click "Deploy"**

### Step 3: Post-Deployment

1. **Verify deployment** - Check that the site loads
2. **Test functionality** - Ensure all features work
3. **Set up custom domain** (optional) - Add your domain in Vercel settings

## Environment Variables for Vercel

Add these in Vercel Dashboard → Project Settings → Environment Variables:

```
ADMIN_PASSWORD=your-secure-password
SESSION_SECRET=generate-a-random-secret-string
DATABASE_URL=your-database-connection-string
```

## Migration from JSON to Database

If you want to migrate existing JSON data to a database:

1. **Export your JSON data:**
   - Copy data from `data/individuals.json`
   - Copy data from `data/leave-extensions.json`
   - Copy data from `data/settings.json`

2. **Create migration script** to import JSON data into database

3. **Run migration** after setting up database

## Quick Start with Vercel Postgres

1. **In Vercel Dashboard:**
   - Go to your project
   - Click "Storage" tab
   - Create a Postgres database

2. **Update your code:**
   ```typescript
   import { sql } from '@vercel/postgres';
   
   // Use sql`...` for queries instead of JSON files
   ```

3. **Deploy** - Vercel will automatically connect your database

## Troubleshooting

### Build Fails
- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Verify TypeScript compilation passes locally

### Runtime Errors
- Check function logs in Vercel dashboard
- Verify environment variables are set correctly
- Ensure database connection is working

### File System Errors
- This is expected - Vercel doesn't support persistent file storage
- Must use a database or external storage service

## Notes

- Vercel has a free tier with generous limits
- Automatic HTTPS
- Global CDN
- Automatic deployments from Git
- Preview deployments for pull requests

