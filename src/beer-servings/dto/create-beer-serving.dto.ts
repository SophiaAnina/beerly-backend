import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateBeerServingDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    beer_serving_name: string;
}
