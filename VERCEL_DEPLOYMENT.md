# Vercel Frontend Deployment Guide

Your backend is deployed at: **https://api-explorer-uody.onrender.com**

## Quick Deployment Steps

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. **Go to Vercel**: https://vercel.com/new

2. **Import Git Repository**:
   - Click "Import Project"
   - Select "Import Git Repository"
   - Paste: `https://github.com/rohit2212kr/API-Explorer`
   - Click "Continue"

3. **Configure Project**:
   ```
   Framework Preset: Vite
   Root Directory: frontend
   Build Command: npm run build (auto-detected)
   Output Directory: dist (auto-detected)
   Install Command: npm install (auto-detected)
   ```

4. **Add Environment Variable**:
   - Click "Environment Variables"
   - Add:
     ```
     Name: VITE_API_URL
     Value: https://api-explorer-uody.onrender.com/api
     ```
   - Select all environments (Production, Preview, Development)

5. **Deploy**:
   - Click "Deploy"
   - Wait 1-3 minutes
   - You'll get a URL like: `https://api-explorer-xyz.vercel.app`

---

### Option 2: Deploy via Vercel CLI

If you have Vercel CLI installed:

```bash
cd frontend
npm install -g vercel
vercel login
vercel --prod
```

When prompted:
- Set up and deploy? `Y`
- Which scope? Select your account
- Link to existing project? `N`
- Project name? `api-explorer` (or your choice)
- Directory? `./`
- Override settings? `N`

Then set environment variable:
```bash
vercel env add VITE_API_URL production
# Enter: https://api-explorer-uody.onrender.com/api
```

---

## After Deployment

### 1. Test Your Application

Visit your Vercel URL and test:
- ✅ Home page loads
- ✅ API Explorer shows APIs
- ✅ Can view API details
- ✅ Favorites can be saved (check network tab)
- ✅ History is tracked
- ✅ Notes functionality works

### 2. Check Backend Connection

Open browser DevTools (F12) → Network tab:
- API calls should go to: `https://api-explorer-uody.onrender.com/api`
- Status should be `200 OK`

### 3. Handle CORS (if needed)

If you see CORS errors, we need to update the backend. Let me know!

---

## Important Notes

### Render Free Tier Behavior
- ⚠️ **Cold Starts**: Backend spins down after 15 minutes of inactivity
- First API call after sleep takes ~30-60 seconds to wake up
- Subsequent calls are fast
- This is normal for Render's free tier

### Environment Variables
- The frontend is configured to use: `https://api-explorer-uody.onrender.com/api`
- For local development, use: `http://localhost:5000/api`

---

## Troubleshooting

### Problem: API calls fail with CORS error

**Solution**: Update backend CORS configuration

We need to allow your Vercel domain in the backend. Once you have your Vercel URL, let me know and I'll update the CORS settings.

### Problem: 503 errors on first load

**Solution**: This is normal! Render is waking up your backend. Wait 30-60 seconds and refresh.

### Problem: Build fails on Vercel

**Solution**: Check these:
1. Root directory is set to `frontend`
2. Build command is `npm run build`
3. Node version compatibility (Vercel uses Node 18+ by default)

---

## Your Deployment URLs

- **Backend**: https://api-explorer-uody.onrender.com
- **Backend Health**: https://api-explorer-uody.onrender.com/api/health
- **Frontend**: (You'll get this after Vercel deployment)

---

## Need Help?

Common issues:
1. **CORS errors** → Update backend to allow Vercel domain
2. **503 errors** → Backend is waking up (wait 30-60s)
3. **Build fails** → Check root directory and build settings
4. **API not connecting** → Verify VITE_API_URL environment variable

Let me know your Vercel URL once deployed, and I'll help with any final configurations! 🚀
