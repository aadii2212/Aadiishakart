# Aadiishakart

A full-stack e-commerce web application with a React storefront, an Express REST API and an admin dashboard.

## Features

- User signup and login with JWT cookies, with refresh tokens stored in Redis
- Product catalogue with categories, search, featured items and recommendations
- Shopping cart and discount coupons
- Checkout with Stripe
- Order management and sales analytics for admins
- FAQ chatbot
- Product image uploads through Cloudinary

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, Zustand, React Router, Framer Motion, Recharts |
| Backend | Node.js, Express, Mongoose, JSON Web Tokens |
| Database and cache | MongoDB, Redis |
| Services | Stripe, Cloudinary |
| DevOps | Docker, Docker Compose, Git |

## Project structure

```
.
├── backend/                 # Express API
├── frontend/vite-project/   # React app
├── package.json             # Backend dependencies
├── Dockerfile
├── docker-compose.yml
└── .env                     # Local secrets (never committed)
```

## Getting started

### Prerequisites

- Git
- Node.js 22.12 or newer (for local development)
- Docker Desktop (for Docker)
- Cloudinary and Stripe accounts

### Clone the repository

```bash
git clone https://github.com/aadii2212/Aadiishakart.git
cd Aadiishakart
```

### Environment variables

Create a `.env` file in the project root:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

MONGO_URI=your_mongodb_connection_string
UPSTASH_REDIS_URL=your_redis_connection_string

ACCESS_TOKEN_SECRET=a_long_random_string
REFRESH_TOKEN_SECRET=another_long_random_string

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

STRIPE_SECRET_KEY=your_stripe_secret_key
```

## Run locally

Install dependencies once, from the project root:

```bash
npm install
cd frontend/vite-project
npm install
```

Then use two terminals, both starting in the project root.

**Terminal 1 (backend)**

```bash
cd backend
npm run dev
```

**Terminal 2 (frontend)**

```bash
cd frontend/vite-project
npm run dev
```

Open http://localhost:5173.

### Frontend scripts

Run these inside `frontend/vite-project`:

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Check the code |

## Run with Docker

`docker-compose.yml` must set these values for the `app` service, so your development settings in `.env` don't apply inside Docker:

```yaml
    environment:
      NODE_ENV: production
      CLIENT_URL: http://localhost:5000
      UPSTASH_REDIS_URL: redis://redis:6379
```

The database comes from `MONGO_URI` in `.env`. To use the local MongoDB container instead, also add `MONGO_URI: mongodb://mongo:27017/ecommerce` under `environment`.

```bash
docker compose up -d --build     # build and start
docker compose ps                # check status
docker compose logs -f app       # view logs
docker compose down              # stop
```

Open http://localhost:5000.

> `docker compose down -v` also deletes the local Docker database.

## Git workflow

```bash
git pull origin main
git status
git add .
git commit -m "Describe your change"
git push origin main
```

Before committing, check `git status` and make sure `.env` and `node_modules` are not listed as new or modified.

## Security

- Never commit `.env` or put real keys in this README.
- If a secret is ever pushed to GitHub, replace it immediately.
