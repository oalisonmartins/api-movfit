import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client"
import { UniqueConstraintViolationError } from "./unique-constraint-violation.error"

const UNIQUE_VIOLATION_CODE = "P2002"

/** Com driver adapter o `meta.target` pode faltar; nesse caso o `meta` inteiro vai para o log. */
const describeConstraint = (meta: Record<string, unknown> | undefined): string => {
  const target = meta?.target

  if (Array.isArray(target)) return target.join(",")
  if (typeof target === "string") return target

  return JSON.stringify(meta ?? {})
}

export const mapPrismaUniqueViolation = (exception: unknown): UniqueConstraintViolationError | null => {
  if (!(exception instanceof PrismaClientKnownRequestError) || exception.code !== UNIQUE_VIOLATION_CODE) return null

  return new UniqueConstraintViolationError(describeConstraint(exception.meta), exception)
}
