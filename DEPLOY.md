# Quick Deploy Commands

## Build and Push to GitHub

```bash
# Navigate to project
cd /home/mvh5kor/vishwa-sap-dm-temp

# Build the frontend
cd frontend
bun run build
cd ..

# Commit and push changes
git add .
git commit -m "build: Production build $(date +%Y-%m-%d)"
git push origin main
```

## One-Line Build & Push

```bash
cd /home/mvh5kor/vishwa-sap-dm-temp && cd frontend && bun run build && cd .. && git add . && git commit -m "build: Production build $(date +%Y-%m-%d)" && git push origin main
```

## GitHub Actions CI/CD

The `.github/workflows/deploy.yml` workflow automatically:
- Builds on every push to `main`
- Runs tests on pull requests
- Deploys to GitHub Pages branch `gh-pages`

### Enable GitHub Pages Hosting

1. Go to: https://github.boschdevcloud.com/MVH5KOR/vishwa-sap-dm/settings/pages
2. Under "Source", select `gh-pages` branch
3. Click "Save"
4. Your site will be available at: `https://mvh5kor.github.boschdevcloud.com/vishwa-sap-dm/`

Note: GitHub Enterprise may have different Pages configuration.

## Manual Deployment

To run the server locally:
```bash
cd /home/mvh5kor/vishwa-sap-dm-temp/frontend
bun ./build/index.js
```

## Environment Variables

Ensure `.env` file exists with:
```
CLIENT_ID=your_client_id
CLIENT_SECRET=your_client_secret
AUTH_URL=https://rb-dcmlp-d.authentication.eu20.hana.ondemand.com/oauth/token
API_URL=https://api.test.eu20.dmc.cloud.sap
```

**Important**: Never commit `.env` to git. It's already in `.gitignore`.
