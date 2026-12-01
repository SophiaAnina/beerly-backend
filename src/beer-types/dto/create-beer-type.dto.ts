import {
    IsString,
    IsNotEmpty,
    MaxLength,
    MinLength,
} from 'class-validator';


export class CreateBeerTypeDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(2)
    @MaxLength(50)
    beer_type_name: string;
}