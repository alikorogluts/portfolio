# Ali Köroğlu · Portfolio archive

> This version is preserved for reference. For the maintained portfolio and CMS, see [portfolio-alikoroglu](https://github.com/alikorogluts/portfolio-alikoroglu) or [visit the current site](https://alikoroglu.vercel.app).

Full-stack developer portfolio built with Next.js, React, TypeScript, Tailwind CSS, Three.js, Prisma, and PostgreSQL.

## Features

- Interactive hero and project showcase
- Three.js / React Three Fiber MacBook scene
- Database-driven projects, about cards, site settings, and contact messages
- Protected admin dashboard at `/admin`
- Contact form with validation, database persistence, and optional email notifications
- Bundle analyzer and production-oriented Next.js config

## Tech Stack

- Next.js 16 and React 19
- TypeScript
- Tailwind CSS 4
- Framer Motion and GSAP
- Three.js, React Three Fiber, Drei, and OGL
- Prisma and PostgreSQL
- Nodemailer

## Getting Started

Install dependencies:

```bash
npm ci
```

Create your local environment file:

```bash
cp .env.example .env
```

Set the environment variables listed below before proceeding. Use an empty development database. The schema push changes tables and the seed script writes sample records.

```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

Run the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run analyze
```

## Environment Variables

See `.env.example` for the full list.

Required:

- `DATABASE_URL`
- `DIRECT_URL`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`

Optional for contact email notifications:

- `EMAIL_USER`
- `EMAIL_PASS`

## Admin Panel

The `/admin` route is protected by Basic Authentication in `middleware.ts`. Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` before opening the admin panel.

## Project Structure

```text
src/app/(root)/page.tsx        Main portfolio page
src/app/admin/                 Protected dashboard and server actions
src/app/api/contact/route.ts   Contact form API
src/components/canvas/         3D scene components
src/components/sections/       Hero, About, Projects, Contact
src/components/layout/         Navbar and Footer
src/components/ui/             Shared UI pieces
prisma/schema.prisma           Database schema
prisma/seed.ts                 Seed data
```
