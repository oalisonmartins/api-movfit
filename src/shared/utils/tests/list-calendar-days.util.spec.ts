import { listCalendarDays } from "../list-calendar-days.util"

describe("listCalendarDays", () => {
  it("lists every calendar day of the range, inclusive", () => {
    expect(
      listCalendarDays({ from: new Date("2026-01-30T00:00:00.000Z"), to: new Date("2026-02-01T00:00:00.000Z") }),
    ).toEqual([
      new Date("2026-01-30T00:00:00.000Z"),
      new Date("2026-01-31T00:00:00.000Z"),
      new Date("2026-02-01T00:00:00.000Z"),
    ])
  })
})
