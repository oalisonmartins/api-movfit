import * as dotenv from "dotenv"

dotenv.config({ path: ".env.development", quiet: true })

const testDatabaseUrl = process.env.TEST_DATABASE_URL

if (!testDatabaseUrl) {
  throw new Error("Defina TEST_DATABASE_URL no .env.development para rodar os testes e2e.")
}

if (testDatabaseUrl === process.env.DATABASE_URL) {
  throw new Error("TEST_DATABASE_URL não pode ser o mesmo banco de DATABASE_URL: os testes e2e apagam dados.")
}

process.env.DATABASE_URL = testDatabaseUrl
