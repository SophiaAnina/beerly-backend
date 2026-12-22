import { Type } from "class-transformer";
import { IsString, IsNotEmpty, IsUUID, IsArray, Min, Max, MaxLength, IsInt, IsOptional, IsDate, ValidateNested } from "class-validator";
import { CreateBarBeerForBarDto } from "../../bars/dto/create-bar-beer-for-bar.dto";
import { NewBarBeerForReviewDto } from "./create-new-bar-beer-for-review.dto";


export class CreateBeerReviewDto {
    @IsUUID()
    @IsOptional()
    bar_beer_id?: string;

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

    @IsOptional()
    @ValidateNested()
    @Type(() => NewBarBeerForReviewDto)
    new_bar_beer?: NewBarBeerForReviewDto;


}



