export const removeTrailingSlashes = (value: string): string => {
  return value.replace(/\/+$/, "")
}
