import {config} from "dotenv";

import type { PrismaConfig } from 'prisma'
import { env } from "prisma/config";

config({ path: `.env.${process.env.NODE_ENV ?? "development"}`})

export default({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "ts-node -r tsconfig-paths/register src/infra/database/prisma/seed.ts"
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
}) satisfies PrismaConfig;
