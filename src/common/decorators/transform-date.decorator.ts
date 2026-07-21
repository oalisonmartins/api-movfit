import { Transform } from "class-transformer"

export const TransformDate = () =>
  Transform(({ value }) => {
    if (value === undefined || typeof value !== "string") {
      return value
    }

    const [day, month, year] = value.split("/").map(Number)

    return new Date(Date.UTC(year, month - 1, day))
  })
