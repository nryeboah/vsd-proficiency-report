# Quick Start - Deploy to Vercel in 5 Minutes

## Prerequisites
- GitHub account
- Vercel account
- TiDB database (or MySQL)
- Manus account with API keys

## Step 1: Push to GitHub (2 minutes)

```bash
git init
git add .
git commit -m "VSD PT Portal - Full Stack"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/vsd-pt-portal.git
git push -u origin main
```

## Step 2: Create Vercel Project (2 minutes)

1. Go to https://vercel.com/new
2. Select "Import Git Repository"
3. Paste your GitHub URL
4. Click "Import"
5. Select "Other" as framework
6. Click "Deploy"

## Step 3: Set Environment Variables (1 minute)

After deployment starts, go to Settings → Environment Variables and add:

```
DATABASE_URL=mysql://user:password@host:port/database
VITE_APP_ID=your_app_id
OAUTH_SERVER_URL=https://api.manus.im
JWT_SECRET=your_random_secret_key
BUILT_IN_FORGE_API_URL=https://forge.manus.ai
BUILT_IN_FORGE_API_KEY=your_api_key
OWNER_NAME=Your Name
OWNER_OPEN_ID=your_open_id
ADMIN_PASSWORD=your_password
VITE_API_URL=https://your-project.vercel.app
VITE_OAUTH_PORTAL_URL=https://portal.manus.im
VITE_FRONTEND_FORGE_API_URL=https://forge.manus.ai
VITE_FRONTEND_FORGE_API_KEY=your_frontend_api_key
```

## Step 4: Redeploy

Click "Redeploy" in Vercel dashboard to apply environment variables.

## Done! 🎉

Your app is now live at `https://your-project.vercel.app`

### First Time Setup

Run database migrations:
```bash
npm run db:push --workspace=apps/backend
```

### Test It

1. Visit https://your-project.vercel.app
2. Click "Lab Login"
3. Enter a lab token
4. Try uploading a report
5. Download to verify

## Need Help?

- Check Vercel logs: Dashboard → Deployments → Logs
- Check environment variables are all set
- Verify database connection string
- Check Manus API credentials
