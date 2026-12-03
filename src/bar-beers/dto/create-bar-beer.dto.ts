

import { IsString, IsNotEmpty, MaxLength, IsUUID, IsBoolean, IsNumber, IsDate, Max, Min } from 'class-validator';
export class CreateBarBeerDto {



    @IsUUID()
    bar_id: string;

    @IsUUID()
    beer_id: string;

    @IsUUID()
    beer_serving_id: string

    @IsNumber({ maxDecimalPlaces: 10 })
    @IsNotEmpty()
    @Min(0)
    @Max(100)
    bar_beer_size: number;


    @IsNumber({ maxDecimalPlaces: 2 })
    @IsNotEmpty()
    @Min(0)
    @Max(1000)
    bar_beer_price: number;

    @IsDate()
    @IsNotEmpty()
    bar_beer_created: string;

    @IsDate()
    @IsNotEmpty()
    bar_beer_updated: string;

    @IsBoolean()
    @IsNotEmpty()
    bar_beer_is_active: boolean;



}
