import Redis from "ioredis"
import { RedisTokenBlacklist } from "./redis-token-blacklist.provider"

describe("RedisTokenBlacklist (integration)", () => {
  const redis = new Redis(process.env.REDIS_URL as string)
  const blacklist = new RedisTokenBlacklist(redis)
  const jtis: string[] = []

  const newJti = () => {
    const jti = `int-${crypto.randomUUID()}`
    jtis.push(jti)
    return jti
  }

  afterAll(async () => {
    await redis.del(...jtis.map(jti => `blacklist:${jti}`))
    redis.disconnect()
  })

  it("lets exactly one of many concurrent claims win", async () => {
    const jti = newJti()

    const results = await Promise.all(Array.from({ length: 10 }, () => blacklist.claim(jti, 30)))

    expect(results.filter(Boolean)).toHaveLength(1)
    expect(await blacklist.has(jti)).toBe(true)
  })

  it("refuses to claim a jti already added and sets an expiry", async () => {
    const jti = newJti()
    await blacklist.add(jti, 30)

    expect(await blacklist.claim(jti, 30)).toBe(false)
    expect(await redis.ttl(`blacklist:${jti}`)).toBeGreaterThan(0)
  })
})
