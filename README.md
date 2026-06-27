# VSD Proficiency Testing Portal - Full Stack on Vercel

This is a complete monorepo containing both frontend and backend applications, ready to deploy on Vercel.

## Architecture

- **Frontend**: React 19 + Vite → Vercel Static
- **Backend**: Express + tRPC → Vercel Serverless
- **Database**: TiDB (MySQL-compatible)
- **Storage**: S3-compatible via Manus Forge API

## Project Structure

```
apps/
  backend/          - Express server with tRPC
  frontend/         - React app with Vite
```

## Deployment to Vercel

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git push origin main
```

### Step 2: Create Vercel Project

1. Go to https://vercel.com
2. Click "New Project"
3. Import your GitHub repository
4. Select "Other" as framework
5. Leave settings as default
6. Click "Deploy"

### Step 3: Set Environment Variables

In Vercel project settings, add these environment variables:

**Backend Variables:**
- `DATABASE_URL` - MySQL/TiDB connection string
- `VITE_APP_ID` - Manus OAuth app ID
- `OAUTH_SERVER_URL` - https://api.manus.im
- `JWT_SECRET` - Random secret key
- `BUILT_IN_FORGE_API_URL` - https://forge.manus.ai
- `BUILT_IN_FORGE_API_KEY` - Your Forge API key
- `OWNER_NAME` - Your name
- `OWNER_OPEN_ID` - Your Manus open ID
- `ADMIN_PASSWORD` - Admin password

**Frontend Variables:**
- `VITE_API_URL` - https://your-project.vercel.app (same as backend)
- `VITE_APP_ID` - Manus OAuth app ID
- `VITE_OAUTH_PORTAL_URL` - https://portal.manus.im
- `VITE_FRONTEND_FORGE_API_URL` - https://forge.manus.ai
- `VITE_FRONTEND_FORGE_API_KEY` - Your Forge API key

### Step 4: Redeploy

After setting environment variables, trigger a redeploy in Vercel dashboard.

## Local Development

```bash
# Install dependencies
npm install

# Start backend (port 3000)
npm run dev --workspace=apps/backend

# In another terminal, start frontend (port 5173)
npm run dev --workspace=apps/frontend
```

## API Endpoints

- `/api/trpc/*` - tRPC procedures
- `/api/download/*` - File downloads
- `/manus-storage/*` - Storage proxy

## Features

✅ Lab token-based authentication
✅ Admin dashboard
✅ File upload/download with S3
✅ Rate limiting
✅ Real-time data with tRPC
✅ Responsive design
✅ Type-safe API calls

## Important Notes

1. **File Paths**: Spaces in test type names are converted to underscores
2. **Database**: Run migrations after first deployment
3. **OAuth**: Update redirect URL to https://your-project.vercel.app
4. **Security**: Never commit .env files

## Troubleshooting

### Build fails
- Check build logs in Vercel
- Verify all environment variables are set
- Ensure package.json scripts are correct

### Frontend not loading
- Clear browser cache
- Check API URL in environment variables
- Verify backend is running

### API calls failing
- Check backend logs in Vercel
- Verify database connection
- Check environment variables

## Database Setup

First time deployment:

```bash
npm run db:push --workspace=apps/backend
```

## Support

- React: https://react.dev
- Vite: https://vitejs.dev
- Express: https://expressjs.com
- tRPC: https://trpc.io
- Vercel: https://vercel.com/docs
