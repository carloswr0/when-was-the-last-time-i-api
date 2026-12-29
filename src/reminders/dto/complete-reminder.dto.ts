import { IsOptional, IsString } from "class-validator";
import { IsParsableDate } from "../../common/validation/validators.ts";

export class CompleteReminderDto {
  /** When the reminder was done. Defaults to now. */
  // Decorators run from the bottom up, so the type is checked before the date
  @IsOptional()
  @IsParsableDate("lastUpdateAt must be a valid date")
  @IsString({ message: "lastUpdateAt must be an ISO 8601 date string" })
  lastUpdateAt?: string | null;
}
