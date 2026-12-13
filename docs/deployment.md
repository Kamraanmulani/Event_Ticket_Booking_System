# Deployment

MongoDB Atlas holds the data, Render runs the API (`render.yaml`) and Vercel serves the frontend (`frontend/vercel.json`).

## 1. Database: MongoDB Atlas

1. Create a cluster and a database user with a strong password.
2. Under Network Access, allow your own IP and Render. `0.0.0.0/0` is the easy option, and it lets any address try to connect.
3. Copy the connection string and add the database name: `mongodb+srv://USER:PASSWORD@HOST/event_booking?retryWrites=true&w=majority`.

## 2. API: Render

1. New, then Blueprint, and pick this repository.
2. Enter `MONGODB_URI` (the Atlas string). For `CORS_ORIGIN` enter `http://localhost:5173` for now.
3. Deploy, then open `https://<your-api>/api/health`.

## 3. Seed the live database

From your computer, in PowerShell. Do not use the `change-me-...` passwords: they are public.

```powershell
cd backend
$env:MONGODB_URI='<atlas string>'
$env:ADMIN_EMAIL='<admin email>'
$env:ADMIN_PASSWORD='<strong password>'
$env:DEMO_USER_EMAIL='<demo email>'
$env:DEMO_USER_PASSWORD='<demo password>'
npm run seed
```

Close that terminal afterwards, so later commands do not reach the live database.

## 4. Frontend: Vercel

1. Add a new project from this repository with root directory `frontend`.
2. Set `VITE_API_URL` to the Render address. It is built into the app, so redeploy after changing it.
3. Deploy.

## 5. Connect the two

In Render, set `CORS_ORIGIN` to the Vercel address, with no trailing slash, and save. Then log in on the live site.

## Good to know

- A free API may sleep, so the first request can be slow.
- Sample events are dated from the day you seed. Seed again if they have passed.
