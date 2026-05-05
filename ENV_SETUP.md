# Environment Variables Setup

## Local Development (.env.local)

```bash
# For local development, both frontend and socket run on localhost
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

Run locally:
```bash
# Terminal 1: Socket server
npm run dev:socket

# Terminal 2: Next.js dev server
npm run dev
```

## Railway Deployment

### Socket Server (Railway)

Add these environment variables in Railway dashboard:

| Variable | Value | Description |
|----------|-------|-------------|
| `PORT` | `3001` | Socket server port |
| `CORS_ORIGIN` | `https://your-vercel-app.vercel.app` | Your Vercel frontend URL |
| `NODE_ENV` | `production` | Production mode |

### Frontend (Vercel)

Add to Vercel environment variables:

| Variable | Value | Description |
|----------|-------|-------------|
| `NEXT_PUBLIC_SOCKET_URL` | `https://your-railway-app.up.railway.app` | Your Railway socket server URL |

## Deployment Steps

### 1. Deploy Socket Server to Railway

1. Go to [railway.app](https://railway.app) and sign up/login
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your clutchzone repository
4. Add environment variables in Railway dashboard (see above)
5. Set start command: `npm run start:socket`
6. Deploy and copy the generated URL

### 2. Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) and import your repo
2. Add `NEXT_PUBLIC_SOCKET_URL` with your Railway URL
3. Deploy

### 3. Update CORS (Important!)

After both are deployed, go back to Railway and update `CORS_ORIGIN` to your actual Vercel URL:

```bash
CORS_ORIGIN=https://clutchzone-yourname.vercel.app
```

Redeploy the socket server.

## Troubleshooting

**Socket not connecting?**
- Check Railway logs for errors
- Verify `NEXT_PUBLIC_SOCKET_URL` points to Railway (not localhost)
- Ensure `CORS_ORIGIN` matches your Vercel domain exactly

**CORS errors in browser?**
- Update `CORS_ORIGIN` in Railway to match your frontend URL
- Don't use wildcards (`*`) in production
