import type Redis from "ioredis"
import { RedisTokenBlacklist } from "./redis-token-blacklist.provider"

describe("RedisTokenBlacklist", () => {
  const set = jest.fn()
  const blacklist = new RedisTokenBlacklist({ set } as unknown as Redis)

  beforeEach(() => set.mockReset())

  it("claim devolve true quando a chave não existia (SET EX NX = OK)", async () => {
    set.mockResolvedValue("OK")

    await expect(blacklist.claim("jti-1", 60)).resolves.toBe(true)
    expect(set).toHaveBeenCalledWith("blacklist:jti-1", "1", "EX", 60, "NX")
  })

  it("claim devolve false quando a chave já existia (SET EX NX = null)", async () => {
    set.mockResolvedValue(null)

    await expect(blacklist.claim("jti-1", 60)).resolves.toBe(false)
  })
})
