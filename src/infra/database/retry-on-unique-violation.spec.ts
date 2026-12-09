import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client"
import { retryOnUniqueViolation } from "./retry-on-unique-violation"

const uniqueViolation = () =>
  new PrismaClientKnownRequestError("unique", { code: "P2002", clientVersion: "test", meta: { target: ["a"] } })

describe("retryOnUniqueViolation", () => {
  it("retries once after a unique violation", async () => {
    const operation = jest.fn().mockRejectedValueOnce(uniqueViolation()).mockResolvedValueOnce("ok")

    await expect(retryOnUniqueViolation(operation)).resolves.toBe("ok")
    expect(operation).toHaveBeenCalledTimes(2)
  })

  it("does not retry other errors", async () => {
    const operation = jest.fn().mockRejectedValue(new Error("boom"))

    await expect(retryOnUniqueViolation(operation)).rejects.toThrow("boom")
    expect(operation).toHaveBeenCalledTimes(1)
  })
})
