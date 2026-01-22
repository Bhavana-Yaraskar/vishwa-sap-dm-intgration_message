# Quick Vercel Deployment (No CLI Needed)

## Web-Based Deployment

Since Node.js is not installed, use Vercel's web interface:

### Step 1: Go to Vercel
Visit: **https://vercel.com/new**

### Step 2: Sign Up/Login
- Use GitHub account to login
- Authorize Vercel to access your GitHub

### Step 3: Import Repository

**If using Bosch GitHub Enterprise:**
1. You may need to connect via "Import Git Repository"
2. Enter: `https://github.boschdevcloud.com/MVH5KOR/vishwa-sap-dm.git`

**OR** push to public GitHub:
```bash
# Add public GitHub remote
git remote add vercel-deploy https://github.com/YOUR_USERNAME/vishwa-sap-dm.git
git push vercel-deploy main
```

Then import from your public GitHub in Vercel.

### Step 4: Configure Project

**Framework Preset:** SvelteKit
**Root Directory:** `./` (leave as root)
**Build Command:** `cd frontend && bun install && bun run build`
**Output Directory:** `frontend/.svelte-kit/vercel/output`
**Install Command:** `bun install`

### Step 5: Add Environment Variables

Click "Environment Variables" and add:

| Name | Value |
|------|-------|
| `CLIENT_ID` | `sb-b177b62d-0138-465e-afdd-7b0f30025408!b8088\|dmc-services!b330` |
| `CLIENT_SECRET` | `ea4cefe6-39f5-4256-a770-d7bc06e8b983$zZ_sdjZsMjQrAKmzJhztbS1wA9sZWYozKS_zD1QYFJo=` |
| `AUTH_URL` | `https://rb-dcmlp-d.authentication.eu20.hana.ondemand.com/oauth/token` |
| `API_URL` | `https://api.test.eu20.dmc.cloud.sap` |

### Step 6: Deploy

Click **"Deploy"** button.

Vercel will:
1. Clone your repository
2. Install dependencies with Bun
3. Build your SvelteKit app
4. Deploy to a public URL

### Your URL

After deployment (2-3 minutes), you'll get:
```
✅ https://vishwa-sap-dm-<random>.vercel.app
```

### Automatic Updates

Every push to `main` branch will automatically deploy to production.

---

## Alternative: Use Vercel CLI with Node.js

If you want to install Node.js:

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Then install Vercel CLI
npm install -g vercel

# Login and deploy
vercel login
cd /home/mvh5kor/vishwa-sap-dm-temp
vercel --prod
```

---

## Summary

**Easiest method:** Use https://vercel.com/new to deploy via web interface.

Your repository is already configured and ready to deploy!
