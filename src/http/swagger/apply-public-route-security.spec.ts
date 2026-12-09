import type { OpenAPIObject } from "@nestjs/swagger"
import { applyPublicRouteSecurity } from "./apply-public-route-security"

describe("applyPublicRouteSecurity", () => {
  it("empties the security of public operations and keeps the others untouched", () => {
    const document = {
      openapi: "3.0.0",
      info: { title: "t", version: "1" },
      security: [{ bearer: [] }],
      paths: {
        "/signin": { post: { "x-public": true, responses: {} } },
        "/me": { get: { responses: {} }, parameters: [] },
      },
    } as unknown as OpenAPIObject

    const result = applyPublicRouteSecurity(document)

    expect(result.paths["/signin"].post).toEqual({ security: [], responses: {} })
    expect(result.paths["/me"].get).toEqual({ responses: {} })
  })
})
