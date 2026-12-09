import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client"
import { ConflictError } from "src/shared/errors/conflict.error"
import { mapPrismaUniqueViolation } from "./map-prisma-unique-violation"

const makePrismaError = (code: string, meta?: Record<string, unknown>) =>
  new PrismaClientKnownRequestError("boom", { code, clientVersion: "7.8.0", meta })

describe("mapPrismaUniqueViolation", () => {
  it("maps P2002 to a ConflictError carrying the constraint name", () => {
    const result = mapPrismaUniqueViolation(makePrismaError("P2002", { target: ["diet_id", "name"] }))

    expect(result).toBeInstanceOf(ConflictError)
    expect(result?.code).toBe("UNIQUE_CONSTRAINT_VIOLATION")
    expect(result?.constraint).toBe("diet_id,name")
  })

  it("falls back to the serialized meta when the adapter gives no target", () => {
    const result = mapPrismaUniqueViolation(makePrismaError("P2002", { driverAdapterError: "x" }))

    expect(result?.constraint).toBe('{"driverAdapterError":"x"}')
  })

  it.each([
    ["another Prisma code", makePrismaError("P2025")],
    ["a generic error", new Error("boom")],
    ["a non-error", "boom"],
  ])("returns null for %s", (_label, error) => {
    expect(mapPrismaUniqueViolation(error)).toBeNull()
  })
})
