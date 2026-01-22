# Vercel Deployment Guide

## Prerequisites

1. Install Vercel CLI:
   ```bash
   bun add -g vercel
   ```

2. Login to Vercel:
   ```bash
   vercel login
   ```

## Environment Variables Setup

Before deploying, set up your environment variables in Vercel:

```bash
# Navigate to project root
cd /home/mvh5kor/vishwa-sap-dm-temp

# Add environment variables
vercel env add CLIENT_ID
# Paste: sb-b177b62d-0138-465e-afdd-7b0f30025408!b8088|dmc-services!b330

vercel env add CLIENT_SECRET
# Paste: ea4cefe6-39f5-4256-a770-d7bc06e8b983$zZ_sdjZsMjQrAKmzJhztbS1wA9sZWYozKS_zD1QYFJo=

vercel env add AUTH_URL
# Paste: https://rb-dcmlp-d.authentication.eu20.hana.ondemand.com/oauth/token

vercel env add API_URL
# Paste: https://api.test.eu20.dmc.cloud.sap
```

## Deploy

### Option 1: Deploy from Local (Recommended)

```bash
cd /home/mvh5kor/vishwa-sap-dm-temp
vercel --prod
```

This will:
1. Build your project
2. Deploy to Vercel
3. Provide a production URL like: `https://vishwa-sap-dm.vercel.app`

### Option 2: Deploy from GitHub

1. Push your code to GitHub (already done)
2. Go to: https://vercel.com/new
3. Import your repository: `https://github.boschdevcloud.com/MVH5KOR/vishwa-sap-dm`
4. Configure environment variables in Vercel dashboard
5. Deploy

## Post-Deployment

After deployment, your app will be available at:
- **Production URL**: `https://vishwa-sap-dm-<random>.vercel.app`
- **Custom domain**: Configure in Vercel dashboard (optional)

## Automatic Deployments

Once connected to GitHub:
- Every push to `main` → Production deployment
- Every push to other branches → Preview deployment

## Access Your Deployment

After running `vercel --prod`, you'll get a URL like:
```
✅ Production: https://vishwa-sap-dm.vercel.app [copied to clipboard]
```

Visit that URL to see your deployed app!

## Troubleshooting

If build fails:
1. Check environment variables are set correctly
2. Verify Bun is available in build environment
3. Check logs: `vercel logs <deployment-url>`

## Note

Vercel's free tier includes:
- Unlimited deployments
- 100 GB bandwidth/month
- Automatic HTTPS
- Global CDN
- Serverless functions (for your API routes)
