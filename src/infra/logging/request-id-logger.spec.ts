import { CLS_ID, ClsServiceManager } from "nestjs-cls"
import { RequestIdLogger } from "./request-id-logger"

describe("RequestIdLogger", () => {
  let lines: string[]

  beforeEach(() => {
    lines = []

    jest.replaceProperty(process, "env", {
      ...process.env,
      NODE_ENV: "production",
    })

    jest.spyOn(process.stdout, "write").mockImplementation((chunk: string | Uint8Array) => {
      lines.push(String(chunk))
      return true
    })
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it("writes one JSON object per line with the request id of the current request", () => {
    const cls = ClsServiceManager.getClsService()

    cls.run(() => {
      cls.set(CLS_ID, "req-1")
      new RequestIdLogger().log("hello", "Ctx")
    })

    expect(JSON.parse(lines[0])).toMatchObject({
      level: "log",
      message: "hello",
      context: "Ctx",
      requestId: "req-1",
    })
  })

  it("omits the request id outside a request", () => {
    new RequestIdLogger().log("startup")

    const line = JSON.parse(lines[0])

    expect(line.message).toBe("startup")
    expect(line).not.toHaveProperty("requestId")
  })

  it("should use plain text format outside production", () => {
    jest.replaceProperty(process, "env", {
      ...process.env,
      NODE_ENV: "development",
    })

    new RequestIdLogger().log("startup", "Ctx")

    expect(lines[0]).toContain("startup")
    expect(lines[0]).toContain("Ctx")
    expect(() => JSON.parse(lines[0])).toThrow(SyntaxError)
  })
})
