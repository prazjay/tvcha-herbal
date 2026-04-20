# Tvacha Herbal Backend

Backend API for:
- `tvachaherbal-website` (customer app)
- `tvachaherbal-admin` (admin panel)

## Stack
- Node.js + Express
- MongoDB + Mongoose
- JWT auth (admin + customer)
- Multer image upload

## Run
1. Ensure MongoDB is running locally.
2. Use `.env` (already created):
   - `PORT=1313`
   - `MONGODB_URI=mongodb://localhost:27017/tvacha-herbal`
3. Install + start:
   - `npm install --prefix backend`
   - `npm run dev --prefix backend`

## Default Admin Login
- Email: `admin@tvachaherbal.com`
- Password: `Admin@123`

Created automatically at startup if not already present.

## API Base URL
- `http://localhost:1313`
- Health: `GET /health`
- API prefix: `/api/*`

## Postman
Import these files:
- `backend/postman/Tvacha-Herbal.postman_collection.json`
- `backend/postman/Tvacha-Herbal.postman_environment.json`

Environment variable to use:
- `baseUrl = http://localhost:1313`
