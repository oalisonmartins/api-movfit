import { normalizeFoodName } from "src/modules/food/application/utils/normalize-food-name.util"

export const resolveFoodBaseName = (name: string): string => normalizeFoodName(name.split(",")[0] ?? name)
