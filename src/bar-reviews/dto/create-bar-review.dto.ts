
import { IsString, IsNotEmpty, IsUUID, IsArray, Min, Max, MaxLength, IsDate, IsInt, IsOptional } from "class-validator";

export class CreateBarReviewDto {

    // TODO : Once auth is in, remove user_id from the DTO and use req.user instead.

    @IsUUID()
    user_id: string;

    @IsUUID()
    bar_id: string;

    @IsInt()
    @IsNotEmpty()
    @Min(1)
    @Max(5)
    bar_rating: number;

    @IsString()
    @IsOptional()
    @MaxLength(200)
    bar_comment?: string;

    @IsArray()
    @IsUUID()
    atmosphere_ids: string[];

    @IsArray()
    @IsUUID()
    characteristic_ids: string[];

    @IsDate()
    bar_review_created: Date;











}
