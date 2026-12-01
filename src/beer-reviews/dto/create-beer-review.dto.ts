import { IsString, IsNotEmpty, IsUUID, IsArray, Min, Max, MaxLength, IsDate, IsInt, IsOptional } from "class-validator";


export class CreateBeerReviewDto {


    // TODO : remove the user from dto when auth funct
    @IsUUID()
    user_id: string;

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
    @IsUUID()
    beer_flavor_ids: string[];

    @IsDate()
    beer_review_created: Date;
}



