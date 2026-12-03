
import { IsString, IsNotEmpty, IsUUID, MaxLength, IsNumber, Min, Max, IsArray } from 'class-validator';

export class CreateBarDto {

    @IsNotEmpty()
    @IsString()
    @MaxLength(150)
    bar_name: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(255)
    bar_address: string;

    @IsNotEmpty()
    @IsNumber()
    @Min(-90) @Max(90)
    bar_latitude: number;

    @IsNotEmpty()
    @IsNumber() @Min(-180) @Max(180)
    bar_longitude: number;


    // change these to match bar review
    @IsNotEmpty()
    @IsArray()
    @IsUUID('4', { each: true })
    atmosphere_ids: string[];

    @IsNotEmpty()
    @IsArray()
    @IsUUID('4', { each: true })
    characteristic_ids: string[];


    // remove when auth is set up, use token
    @IsNotEmpty()
    @IsString()
    created_by: string;


}