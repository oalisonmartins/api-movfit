import { FastifyAdapter } from "@nestjs/platform-fastify"

import { parseTrustProxy } from "./parse-trust-proxy"

describe("parseTrustProxy", () => {
  it("returns the configured IP/CIDR list", () => {
    expect(parseTrustProxy("10.0.1.6")).toEqual(["10.0.1.6"])
    expect(parseTrustProxy(" 10.0.1.6, 192.168.0.0/24 ")).toEqual(["10.0.1.6", "192.168.0.0/24"])
  })

  it("trusts no proxy when unset or blank", () => {
    expect(parseTrustProxy(undefined)).toBe(false)
    expect(parseTrustProxy("  ")).toBe(false)
    expect(parseTrustProxy("false")).toBe(false)
  })

  it("rejects true because it trusts every hop", () => {
    expect(() => parseTrustProxy("true")).toThrow("TRUST_PROXY")
    expect(() => parseTrustProxy("TRUE")).toThrow("TRUST_PROXY")
  })

  describe("request.ip (the throttler key source) with Fastify trustProxy", () => {
    const ipFor = async (remoteAddress: string, forwardedFor: string) => {
      const adapter = new FastifyAdapter({ trustProxy: parseTrustProxy("10.0.1.6") })
      const fastify = adapter.getInstance()
      fastify.get("/ip", request => request.ip)
      const response = await fastify.inject({
        method: "GET",
        url: "/ip",
        remoteAddress,
        headers: { "x-forwarded-for": forwardedFor },
      })
      await fastify.close()
      return response.body
    }

    it("ignores a forged X-Forwarded-For from an untrusted peer", async () => {
      await expect(ipFor("203.0.113.9", "1.2.3.4")).resolves.toBe("203.0.113.9")
    })

    it("honors X-Forwarded-For from the trusted proxy", async () => {
      await expect(ipFor("10.0.1.6", "1.2.3.4")).resolves.toBe("1.2.3.4")
    })
  })
})
