# Deployment Guide

This guide will help you deploy the API Explorer application with the backend on Render and frontend on Vercel.

## Prerequisites

- GitHub repository: https://github.com/rohit2212kr/API-Explorer
- Render account: https://render.com
- Vercel account: https://vercel.com
- MongoDB Atlas cluster (already configured)

---

## Backend Deployment on Render

### Step 1: Create a New Web Service

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub account if not already connected
4. Select the repository: `rohit2212kr/API-Explorer`

### Step 2: Configure the Service

Fill in the following details:

- **Name**: `api-explorer-backend` (or your preferred name)
- **Region**: Choose closest to your users
- **Branch**: `main`
- **Root Directory**: `backend`
- **Runtime**: `Node`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Instance Type**: Free (or upgrade as needed)

### Step 3: Add Environment Variables

Click on **"Advanced"** and add the following environment variables:

```
PORT=5000
MONGODB_URI=mongodb+srv://rohit-k:akwjndkjawndohjabsi@cluster0.rf20jpn.mongodb.net/ai-exp
```

**⚠️ IMPORTANT**: For security, consider creating a new MongoDB user with a more secure password!

### Step 4: Deploy

1. Click **"Create Web Service"**
2. Wait for the deployment to complete (usually 2-5 minutes)
3. Once deployed, you'll get a URL like: `https://api-explorer-backend.onrender.com`
4. Test your backend by visiting: `https://your-backend-url.onrender.com/api/health`

### Step 5: Note Your Backend URL

Copy your Render backend URL - you'll need it for the frontend deployment.

---

## Frontend Deployment on Vercel

### Step 1: Import Project

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New..."** → **"Project"**
3. Import your GitHub repository: `rohit2212kr/API-Explorer`

### Step 2: Configure the Project

Fill in the following details:

- **Framework Preset**: `Vite`
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### Step 3: Add Environment Variables

Click on **"Environment Variables"** and add:

```
Variable Name: VITE_API_URL
Value: https://your-backend-url.onrender.com/api
```

**Replace** `your-backend-url` with your actual Render backend URL from Step 5 of Backend Deployment.

Example:
```
VITE_API_URL=https://api-explorer-backend.onrender.com/api
```

### Step 4: Deploy

1. Click **"Deploy"**
2. Wait for the build to complete (usually 1-3 minutes)
3. Once deployed, you'll get a URL like: `https://api-explorer-xyz.vercel.app`

### Step 5: Test Your Application

Visit your Vercel URL and test all features:
- ✅ API Explorer working
- ✅ Favorites can be saved
- ✅ History is tracked
- ✅ Notes can be created

---

## Post-Deployment Configuration

### Update CORS (if needed)

If you encounter CORS errors, update your backend `server.js` to allow your Vercel domain:

```javascript
app.use(cors({
  origin: ['https://your-vercel-app.vercel.app', 'http://localhost:5173'],
  credentials: true
}));
```

Then commit and push:
```bash
git add .
git commit -m "Update CORS configuration"
git push origin main
```

Render will automatically redeploy.

### Custom Domain (Optional)

#### For Vercel Frontend:
1. Go to your project settings in Vercel
2. Navigate to **"Domains"**
3. Add your custom domain and follow the DNS configuration instructions

#### For Render Backend:
1. Go to your web service settings in Render
2. Navigate to **"Custom Domain"**
3. Add your domain and configure DNS

---

## Troubleshooting

### Backend Issues

**Problem**: Backend not connecting to MongoDB
- **Solution**: Check that MONGODB_URI is correctly set in Render environment variables
- Test the connection string in MongoDB Atlas

**Problem**: 502 Bad Gateway
- **Solution**: Check Render logs for errors. Usually means the app crashed on startup.

### Frontend Issues

**Problem**: API calls failing
- **Solution**: Verify VITE_API_URL is correct in Vercel environment variables
- Check that backend is running and accessible

**Problem**: Blank page after deployment
- **Solution**: Check Vercel build logs for errors
- Ensure all dependencies are in package.json

### General Tips

1. **Check Logs**: Both Render and Vercel provide detailed logs
2. **Redeploy**: Sometimes a fresh deployment fixes issues
3. **Environment Variables**: Always double-check these are set correctly
4. **Free Tier Limitations**: Render free tier spins down after inactivity (may cause slow first load)

---

## Monitoring

### Render
- View logs: Dashboard → Your Service → Logs
- Monitor metrics: Dashboard → Your Service → Metrics

### Vercel
- View deployments: Dashboard → Your Project → Deployments
- Check analytics: Dashboard → Your Project → Analytics

---

## Updating Your Application

When you make changes to your code:

```bash
git add .
git commit -m "Your commit message"
git push origin main
```

- **Render**: Auto-deploys on push to main branch
- **Vercel**: Auto-deploys on push to main branch

Both platforms support auto-deployment from GitHub!

---

## Security Recommendations

1. **Rotate MongoDB credentials** - Create a new user with a strong password
2. **Enable IP whitelist** in MongoDB Atlas (add Render's IP ranges)
3. **Add rate limiting** to prevent API abuse
4. **Use environment variables** for all sensitive data
5. **Enable HTTPS only** (both platforms do this by default)

---

## Cost Considerations

### Free Tier Limits

**Render**:
- 750 hours/month of free usage
- Spins down after 15 minutes of inactivity
- 512 MB RAM

**Vercel**:
- 100 GB bandwidth/month
- Unlimited personal projects
- Serverless functions included

---

## Support

- Render Documentation: https://render.com/docs
- Vercel Documentation: https://vercel.com/docs
- MongoDB Atlas: https://docs.atlas.mongodb.com

---

## Next Steps

After successful deployment:

1. ✅ Test all features thoroughly
2. ✅ Set up custom domains (optional)
3. ✅ Configure monitoring and alerts
4. ✅ Share your live application URL
5. ✅ Consider adding analytics (Google Analytics, Vercel Analytics)

**Your Application URLs**:
- Frontend: `https://your-app.vercel.app`
- Backend: `https://your-backend.onrender.com`
- Backend Health Check: `https://your-backend.onrender.com/api/health`

Good luck with your deployment! 🚀
