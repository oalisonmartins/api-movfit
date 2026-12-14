import { plainToInstance } from "class-transformer"
import { Trim } from "./trim.decorator"

class TestingDto {
  @Trim()
  value: unknown
}

describe("@Trim()", () => {
  it.each([
    ["   testing  ", "testing"],
    ["Alison  ", "Alison"],
    ["  whitespaces ", "whitespaces"],
  ])("should remove extra whitespaces from %p as %p", (input, expected) => {
    const dto = plainToInstance(TestingDto, {
      value: input,
    })
    expect(dto.value).toBe(expected)
  })

  it.each([
    [" Alison Gabriel  ", "Alison Gabriel"],
    [" another boring test   ", "another boring test"],
    [" second test     ", "second test"],
  ])("should preserve internal whitespaces from %p as %p", (input, expected) => {
    const dto = plainToInstance(TestingDto, {
      value: input,
    })
    expect(dto.value).toBe(expected)
  })

  it.each([null, undefined, 32])("should do nothing with non-string values: %p", value => {
    const dto = plainToInstance(TestingDto, { value })
    expect(dto.value).toBe(value)
  })
})
