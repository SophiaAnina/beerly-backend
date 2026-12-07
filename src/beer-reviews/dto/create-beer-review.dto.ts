import { IsString, IsNotEmpty, IsUUID, IsArray, Min, Max, MaxLength, IsInt, IsOptional } from "class-validator";

export class CreateBeerReviewDto {
    @IsUUID()
    bar_beer_id: string;

    @IsInt()
    @IsNotEmpty()
    @Min(1)
    @Max(5)
    beer_rating: number;

    @IsOptional()
    @IsString()
    @MaxLength(200)
    beer_comment?: string;

    @IsArray()
    @IsUUID('4', { each: true })
    beer_flavor_ids: string[];

    @IsDate()
    beer_review_created: Date;
}



