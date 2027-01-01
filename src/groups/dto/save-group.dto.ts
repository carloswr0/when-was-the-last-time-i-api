import { Allow, IsIn } from "class-validator";
import { remindersGroupTypes } from "../../common/constants/index.ts";
import { IsNotBlank, Trim } from "../../common/validation/validators.ts";

/** Body for creating and editing a group. */
export class SaveGroupDto {
  @Trim()
  @IsNotBlank("Title is required")
  title!: string;

  @IsIn(remindersGroupTypes, {
    message: `type must be one of: ${remindersGroupTypes.join(", ")}`,
  })
  type!: string;

  // Checked by the Mongoose schema
  @Allow()
  description?: string;
}
