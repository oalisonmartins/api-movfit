import { mapPrismaUniqueViolation } from "./map-prisma-unique-violation"

export const retryOnUniqueViolation = async <T>(operation: () => Promise<T>): Promise<T> => {
  try {
    return await operation()
  } catch (error) {
    if (!mapPrismaUniqueViolation(error)) throw error

    return operation()
  }
}
