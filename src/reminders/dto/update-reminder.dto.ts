import { IsIn, IsOptional, IsString } from "class-validator";
import { reminderTypes } from "../../common/constants/index.ts";
import {
  IfPresent,
  IsNotBlank,
  Trim,
} from "../../common/validation/validators.ts";

export class UpdateReminderDto {
  @IfPresent()
  @Trim()
  @IsNotBlank("title must be a non-empty string")
  title?: string;

  @IfPresent()
  @IsIn(reminderTypes, {
    message: `type must be one of: ${reminderTypes.join(", ")}`,
  })
  type?: string;

  @IsOptional()
  @IsString({ message: "description must be a string or null" })
  description?: string | null;

  @IsOptional()
  @IsString({ message: "icon must be a string or null" })
  icon?: string | null;

  @IsOptional()
  @IsString({ message: "bannerImage must be a string or null" })
  bannerImage?: string | null;
}
