# Project_ricko

A modern full-stack e-commerce platform for browsing and purchasing watches.

Ricko Watch is built with a React + TypeScript frontend and a Node.js + TypeScript backend, with Prisma and SQLite powering the database.

The project is being developed with a focus on clean architecture, separation of concerns, reusable services, and a maintainable e-commerce domain.

---

## Features

- Product browsing
- Product search
- Category filtering
- Product details
- User registration and authentication
- Admin and customer roles
- Shopping cart
- Checkout flow
- Responsive UI
- Product images
- SQLite database
- Database migrations and seed data
- Domain/service-oriented backend architecture

---

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- CSS / UI components

### Backend

- Node.js
- TypeScript
- Express
- Prisma ORM

### Database

- SQLite

### Development Tools

- npm
- Prisma Studio
- tsx
- ESLint
- Git / GitHub

---

## Project Structure

```text
ricko-watch/
│
├── client/                    # React frontend
│   ├── public/
│   │   └── images/
│   │       └── watches/
│   ├── src/
│   └── package.json
│
├── server/                    # Node.js backend
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   ├── seed.ts
│   │   └── dev.db
│   │
│   ├── src/
│   │   ├── domain/
│   │   ├── services/
│   │   ├── routes/
│   │   └── ...
│   │
│   ├── prisma.config.ts
│   ├── .env
│   └── package.json
│
└── README.md
