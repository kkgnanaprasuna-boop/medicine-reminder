# Medicine Reminder (MERN)
Add your medicines, see today's list, get Upcoming / Due Now / Missed labels and mark them taken.
**Learning project only. Not a medical product. Use sample data only.**

## Features
Register, login, logout; add/view/edit/delete medicines; mark as taken; protected pages; labels refresh every minute.
Due Now lasts 30 minutes from the set time, then becomes Missed.

## Technologies
MongoDB, Mongoose, Express, React, React Router, Node.js, JWT, bcrypt, Vite

## Setup (Node 20+)
1. `cd server`, `npm install`, copy `.env.example` to `.env` and fill it in.
2. `npm run seed` (creates the test login), then `npm start`.
3. In a second terminal: `cd client`, `npm install`, copy `.env.example` to `.env`, `npm run dev`.

Environment variables: PORT, MONGO_URI, JWT_SECRET, CLIENT_URL (server); VITE_API_URL (client).

**Test login:** test@example.com / test123

## API endpoints
| Method | Path | Token |
|---|---|---|
| POST | /api/auth/register (name, email, password) | No |
| POST | /api/auth/login (email, password) | No |
| GET, POST | /api/medicines | Yes |
| GET, PUT, DELETE | /api/medicines/:id | Yes |

In Postman send `Authorization: Bearer <token>`. POST body:
`{"medicineName":"Sample A","dosage":"1 tablet","date":"2026-12-24","time":"08:00","notes":"after food"}`

## Deployment
- Database: MongoDB Atlas.
- API: Render web service, root `server`, build `npm install`, start `npm start`, add the server variables.
- Client: Vercel, root `client`, set VITE_API_URL to `<api-url>/api`.
- Set CLIENT_URL on the API to the Vercel URL (no trailing slash).

Live link:

## Screenshots
Add Login, Dashboard with labels, Add Medicine, Edit Medicine.

## AI usage
| Prompt used | How I checked it, and what I changed |
|---|---|
| | |
| | |
| | |
