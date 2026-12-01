import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateBreweryDto {

    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    brewery_name: string;
}