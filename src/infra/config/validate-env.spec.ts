import { validateEnv } from "./validate-env"

const completeEnv: Record<string, unknown> = {
  PORT: "3000",
  DATABASE_URL: "postgresql://fake",
  REDIS_URL: "redis://fake",
  JWT_SECRET: "fake-secret",
  JWT_TOKEN_AUDIENCE: "fake-audience",
  JWT_TOKEN_ISSUER: "fake-issuer",
  JWT_TOKEN_TTL: "900",
  JWT_REFRESH_TOKEN_TTL: "604800",
  JWT_PASSWORD_RESET_TOKEN_TTL: "900",
  SMTP_HOST: "smtp.fake",
  SMTP_PORT: "587",
  SMTP_USER: "fake-user",
  SMTP_PASS: "fake-pass",
  PASSWORD_RESET_URL: "https://fake.example/reset",
  PASSWORD_RESET_DEEP_LINK: "movfit://reset",
}

describe("validateEnv", () => {
  it("accepts a complete environment without the optional integrations", () => {
    expect(validateEnv(completeEnv)).toEqual(completeEnv)
  })

  it.each(Object.keys(completeEnv))("names %s when it is missing", name => {
    const { [name]: _removed, ...incomplete } = completeEnv

    expect(() => validateEnv(incomplete)).toThrow(name)
  })

  it("rejects an empty required variable", () => {
    expect(() => validateEnv({ ...completeEnv, JWT_SECRET: "" })).toThrow("JWT_SECRET")
  })

  it("rejects a non numeric port", () => {
    expect(() => validateEnv({ ...completeEnv, PORT: "abc" })).toThrow("PORT")
  })

  it("keeps S3, social, weather and USDA optional", () => {
    expect(() =>
      validateEnv({
        ...completeEnv,
        AWS_REGION: "",
        GOOGLE_CLIENT_IDS: "",
        MET_NORWAY_USER_AGENT: "",
        USDA_API_KEY: "",
      }),
    ).not.toThrow()
  })
})
