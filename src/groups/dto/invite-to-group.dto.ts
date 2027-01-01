import { Transform } from "class-transformer";
import { Matches } from "class-validator";
import { IsNotBlank } from "../../common/validation/validators.ts";

export class InviteToGroupDto {
  // Decorators run from the bottom up, so the email is required before its format is checked
  @Transform(({ value }: { value: unknown }) =>
    typeof value === "string" ? value.trim().toLowerCase() : value,
  )
  @Matches(/^\S+@\S+\.\S+$/, { message: "Please provide a valid email" })
  @IsNotBlank("email is required")
  email!: string;
}
