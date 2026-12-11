# Movfit API

Backend for Movfit, an Android/iOS fitness app for all experience levels: workouts, nutrition, hydration, and progress tracking.

**Stack:** Node 24, NestJS 11 on Fastify, Prisma 7 with PostgreSQL, TypeScript, Jest, Biome, pnpm.
**Commands:** `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm test:integration`, `pnpm test:e2e`, `pnpm build`, `pnpm start:dev`.

## Core Features

- **Auth:** email/password, Google, and Apple; access and refresh tokens.
- **Onboarding:** minimal and streamlined; collects essential user data.
- **Dashboard:** daily or upcoming workout; hydration, macro, and weight goals; consumption; progress; weekly summary.
- **Nutrition:** manual and suggested diet plans; macro goals adjustable by training or rest day.
- **Food database:** USDA, TACO, and barcode lookup.
- **Workouts:** basic mode counts every set as a working set; advanced mode adds set classification, rep ranges, and RIR.
- **Progress:** weight and body-measurement history, with charts and comparisons over time.
- **Hydration:** daily goal, consumption history, and remaining intake; goal can vary with weather and activity.
- **Local notifications:** hydration and meal reminders, biweekly weigh-in reminders, and workout session events (including rest and workout completion).
- **Subscriptions:** PRO and Performance plans, billed monthly or annually.
