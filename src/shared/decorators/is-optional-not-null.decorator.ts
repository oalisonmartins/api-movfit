import { ValidateIf } from "class-validator"

/** Como `@IsOptional()`, mas só `undefined` dispensa a validação: `null` é rejeitado nos campos não anuláveis. */
export const IsOptionalNotNull = () => ValidateIf((_object, value) => value !== undefined)
