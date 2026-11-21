export const parseCommaSeparatedList = (value: string | undefined): string[] =>
  (value ?? "")
    .split(",")
    .map(item => item.trim())
    .filter(item => item.length > 0)
