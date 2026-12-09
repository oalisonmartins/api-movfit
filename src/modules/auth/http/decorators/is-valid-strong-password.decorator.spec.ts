import { validate } from "class-validator"
import { SignupRequestDto } from "../dtos/signup.dto"

const build = (overrides: Partial<SignupRequestDto>) =>
  Object.assign(new SignupRequestDto(), { name: "Alison", email: "a@b.com", password: "Abcdef1@", ...overrides })

describe("IsValidStrongPassword / SignupRequestDto limits", () => {
  it("aceita senha de exatamente 72 bytes", async () => {
    expect(await validate(build({ password: `Aa1@${"x".repeat(68)}` }))).toHaveLength(0)
  })

  it("rejeita senha com mais de 72 bytes ASCII", async () => {
    const errors = await validate(build({ password: `Aa1@${"x".repeat(69)}` }))

    expect(errors.map(e => e.property)).toEqual(["password"])
  })

  it("conta bytes e não caracteres: 40 caracteres de 2 bytes passam de 72 bytes", async () => {
    const password = `Aa1@${"é".repeat(40)}`

    expect(password).toHaveLength(44)
    expect((await validate(build({ password }))).map(e => e.property)).toEqual(["password"])
  })

  it("rejeita nome com mais de 100 caracteres e aceita 100", async () => {
    expect((await validate(build({ name: "a".repeat(101) }))).map(e => e.property)).toEqual(["name"])
    expect(await validate(build({ name: "a".repeat(100) }))).toHaveLength(0)
  })
})
