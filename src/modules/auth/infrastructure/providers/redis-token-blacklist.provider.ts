import { Injectable } from "@nestjs/common"
import { InjectRedis } from "@nestjs-modules/ioredis"
import Redis from "ioredis"
import { TokenBlacklist } from "src/modules/auth/domain/contracts/token-blacklist.contract"

@Injectable()
export class RedisTokenBlacklist implements TokenBlacklist {
  constructor(@InjectRedis() private readonly redis: Redis) {}

  async add(jti: string, ttl: number): Promise<void> {
    await this.redis.set(`blacklist:${jti}`, "1", "EX", ttl)
  }

  async claim(jti: string, ttl: number): Promise<boolean> {
    return (await this.redis.set(`blacklist:${jti}`, "1", "EX", ttl, "NX")) === "OK"
  }

  async has(jti: string): Promise<boolean> {
    return (await this.redis.exists(`blacklist:${jti}`)) === 1
  }
}
