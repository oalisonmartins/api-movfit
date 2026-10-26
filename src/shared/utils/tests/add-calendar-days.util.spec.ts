import { addCalendarDays } from "../add-calendar-days.util"

describe("addCalendarDays", () => {
  it("adds and subtracts days keeping UTC midnight, across month boundaries", () => {
    const day = new Date("2026-03-01T00:00:00.000Z")

    expect(addCalendarDays({ day, amount: -1 })).toEqual(new Date("2026-02-28T00:00:00.000Z"))
    expect(addCalendarDays({ day, amount: 31 })).toEqual(new Date("2026-04-01T00:00:00.000Z"))
  })
})
