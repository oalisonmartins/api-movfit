function snakeToCamel(key: string): string {
  return key.replace(/_([a-zA-Z0-9])/g, (_, char: string) => char.toUpperCase())
}

export function toCamelCase<T>(obj: Record<string, unknown>): T {
  const result: Record<string, unknown> = {}

  for (const key in obj) {
    result[snakeToCamel(key)] = obj[key]
  }

  return result as T
}
