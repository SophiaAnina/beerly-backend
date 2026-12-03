import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateAtmosphereDto {

    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    atmosphere_name: string;
}