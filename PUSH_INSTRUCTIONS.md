# Push to Bosch GitHub Enterprise

## Current Status
✅ Repository configured: `https://github.boschdevcloud.com/MVH5KOR/vishwa-sap-dm.git`
✅ Branch: `main`
✅ Local commits ready to push

## Push Commands

### Option 1: Using Personal Access Token (Recommended)

1. **Create Personal Access Token**:
   - Visit: https://github.boschdevcloud.com/settings/tokens
   - Click "Generate new token" or "Personal access tokens" → "Tokens (classic)"
   - Select scopes: `repo` (all repository permissions)
   - Copy the generated token

2. **Push to repository**:
   ```bash
   cd /home/mvh5kor/vishwa-sap-dm-temp
   
   # Push to main branch
   git push -u origin main
   
   # You'll be prompted for:
   # Username: MVH5KOR (or your Bosch username)
   # Password: <paste your personal access token>
   ```

### Option 2: Using Token in URL

```bash
cd /home/mvh5kor/vishwa-sap-dm-temp

# Replace YOUR_TOKEN with your actual token
git remote set-url origin https://YOUR_TOKEN@github.boschdevcloud.com/MVH5KOR/vishwa-sap-dm.git
git push -u origin main
```

### Option 3: Using SSH (if configured)

```bash
cd /home/mvh5kor/vishwa-sap-dm-temp

# Change to SSH URL
git remote set-url origin git@github.boschdevcloud.com:MVH5KOR/vishwa-sap-dm.git
git push -u origin main
```

## Verify After Push

Visit: https://github.boschdevcloud.com/MVH5KOR/vishwa-sap-dm

## Current Commits Ready to Push

```
835f191 - integration message project commit
e6ebf67 - Initial commit: Complete SAP DM Insights project with Integration Messages feature
```

## Build Commands (After Push)

### Frontend Build:
```bash
cd frontend
bun install
bun run build
```

### Run Development Server:
```bash
cd frontend
bun run dev
```

## Troubleshooting

If you get authentication errors:
1. Ensure you're using a personal access token, not your password
2. Check if your token has expired
3. Verify you have push access to the repository
4. Try using SSH if HTTPS doesn't work

If repository doesn't exist on GitHub:
1. Create it first at: https://github.boschdevcloud.com/new
2. Repository name: `vishwa-sap-dm`
3. Keep it empty (no README, no .gitignore)
4. Then push using the commands above
