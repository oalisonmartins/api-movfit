import "reflect-metadata"
import { plainToInstance } from "class-transformer"
import { validate } from "class-validator"
import { PaginationRequestDto } from "./pagination-request.dto"

const errorsFor = (query: Partial<Record<string, string>>) => validate(plainToInstance(PaginationRequestDto, query))

describe("PaginationRequestDto", () => {
  it.each([{}, { limit: "1" }, { limit: "50", offset: "0" }, { offset: "10000" }])("accepts %j", async query => {
    await expect(errorsFor(query)).resolves.toHaveLength(0)
  })

  it.each([
    { limit: "0" },
    { limit: "51" },
    { limit: "abc" },
    { offset: "-1" },
    { offset: "10001" },
  ])("rejects %j", async query => {
    await expect(errorsFor(query)).resolves.toHaveLength(1)
  })
})
