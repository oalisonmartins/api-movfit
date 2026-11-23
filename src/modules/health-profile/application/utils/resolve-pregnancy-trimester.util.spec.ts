import { resolvePregnancyTrimester } from "./resolve-pregnancy-trimester.util"

const today = new Date("2026-11-22T00:00:00.000Z")

describe("resolvePregnancyTrimester", () => {
  it("returns the first trimester early in the pregnancy", () => {
    expect(resolvePregnancyTrimester({ dueDate: new Date("2027-07-20T00:00:00.000Z"), today })).toBe(1)
  })

  it("returns the second trimester from week 14 on", () => {
    expect(resolvePregnancyTrimester({ dueDate: new Date("2027-04-01T00:00:00.000Z"), today })).toBe(2)
  })

  it("returns the third trimester from week 28 on", () => {
    expect(resolvePregnancyTrimester({ dueDate: new Date("2027-01-10T00:00:00.000Z"), today })).toBe(3)
  })

  it("returns null after the due date", () => {
    expect(resolvePregnancyTrimester({ dueDate: new Date("2026-11-01T00:00:00.000Z"), today })).toBeNull()
  })
})
