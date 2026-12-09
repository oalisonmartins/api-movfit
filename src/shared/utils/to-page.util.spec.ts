import { toPage } from "./to-page.util"

describe("toPage", () => {
  it("cuts the extra item and flags a next page", () => {
    expect(toPage([1, 2, 3], { limit: 2, offset: 4 })).toEqual({
      items: [1, 2],
      pagination: { limit: 2, offset: 4, hasMore: true },
    })
  })

  it("flags the last page", () => {
    expect(toPage([1, 2], { limit: 2, offset: 0 }).pagination.hasMore).toBe(false)
  })
})
