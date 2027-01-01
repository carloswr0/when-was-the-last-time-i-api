import { Transform } from "class-transformer";
import { ValidateBy, ValidateIf } from "class-validator";

/** Requires a string with at least one non-whitespace character. */
export const IsNotBlank = (message: string) =>
  ValidateBy(
    {
      name: "isNotBlank",
      validator: {
        validate: (value: unknown) =>
          typeof value === "string" && value.trim() !== "",
      },
    },
    { message },
  );

/** Requires a string that `Date.parse` understands. */
export const IsParsableDate = (message: string) =>
  ValidateBy(
    {
      name: "isParsableDate",
      validator: {
        validate: (value: unknown) =>
          typeof value === "string" && !Number.isNaN(Date.parse(value)),
      },
    },
    { message },
  );

/** Skips validation when the field is missing. Unlike `IsOptional`, `null` is still validated. */
export const IfPresent = () =>
  ValidateIf((_object, value: unknown) => value !== undefined);

/** Trims strings and leaves other values for the validators to reject. */
export const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === "string" ? value.trim() : value,
  );
