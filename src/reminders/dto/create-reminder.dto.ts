import { Transform } from "class-transformer";
import { Allow, IsIn } from "class-validator";
import { reminderTypes } from "../../common/constants/index.ts";
import { IsNotBlank, Trim } from "../../common/validation/validators.ts";

/** Saves anything other than a string as `null` instead of rejecting it. */
const StringOrNull = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === "string" ? value : null,
  );

export class CreateReminderDto {
  @Trim()
  @IsNotBlank("Title is required")
  title!: string;

  @IsIn(reminderTypes, {
    message: `type must be one of: ${reminderTypes.join(", ")}`,
  })
  type!: string;

  // Checked by the Mongoose schema
  @Allow()
  frequency!: number;

  @Allow()
  @StringOrNull()
  description?: string | null;

  @Allow()
  @StringOrNull()
  icon?: string | null;

  @Allow()
  @StringOrNull()
  bannerImage?: string | null;
}
