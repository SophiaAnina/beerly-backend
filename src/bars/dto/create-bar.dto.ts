
import { IsString, IsNotEmpty, IsNumber, Min, Max, MaxLength } from 'class-validator';

export class CreateBarDto {

    @IsNotEmpty()
    @IsString()
    @MaxLength(100)
    bar_name: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(100)
    bar_address: string;

    @IsNumber()
    @Min(-90)
    @Max(90)
    bar_latitude: number;

    @IsNumber()
    @Min(-180)
    @Max(180)
    bar_longitude: number;
}