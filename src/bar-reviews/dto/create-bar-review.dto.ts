
import { IsString, IsUUID, IsArray, Min, Max, MaxLength, IsInt, IsOptional } from "class-validator";

export class CreateBarReviewDto {

    @IsUUID()
    bar_id: string;

    @IsInt()
    @Min(1)
    @Max(5)
    bar_rating: number;

    @IsString()
    @IsOptional()
    @MaxLength(200)
    bar_comment?: string;

    @IsArray()
    @IsUUID('4', { each: true })
    atmosphere_ids: string[];

    @IsArray()
    @IsUUID('4', { each: true })
    characteristic_ids: string[];













}
