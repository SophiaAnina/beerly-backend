
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateBeerFlavorDto {

    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    beer_flavor_name: string;
}


