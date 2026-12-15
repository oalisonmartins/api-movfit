import { type ArgumentMetadata, BadRequestException, ValidationPipe } from "@nestjs/common"
import { ListFoodsRequestQueryDto } from "./list-foods.dto"

const validationPipe = new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })
const queryMetadata: ArgumentMetadata = { type: "query", metatype: ListFoodsRequestQueryDto }

describe("ListFoodsRequestQueryDto", () => {
  it.each([
    { limit: "1000000" },
    { limit: "51" },
    { limit: "0" },
    { offset: "-1" },
    { offset: "10001" },
  ])("rejects %j", async query => {
    await expect(validationPipe.transform(query, queryMetadata)).rejects.toBeInstanceOf(BadRequestException)
  })

  it.each([
    [{}, {}],
    [{ name: "arroz" }, { name: "arroz" }],
    [
      { limit: "1", offset: "0" },
      { limit: 1, offset: 0 },
    ],
    [
      { limit: "50", offset: "10000" },
      { limit: 50, offset: 10000 },
    ],
  ])("accepts %j", async (query, expected) => {
    await expect(validationPipe.transform(query, queryMetadata)).resolves.toMatchObject(expected)
  })
})
