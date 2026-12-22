
import { IsString, IsNotEmpty, IsUUID, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer'
import { CreateBarBeerForBarDto } from './create-bar-beer-for-bar.dto';

export class CreateBarDto {

    @IsNotEmpty()
    @IsString()
    bar_name: string;

    @IsNotEmpty()
    @IsString()
    bar_address: string;

    @IsNotEmpty()
    bar_latitude: number;

    @IsNotEmpty()
    bar_longitude: number;

    @IsNotEmpty()
    @IsUUID()
    atmosphere_id: string;

    @IsNotEmpty()
    @IsUUID()
    characteristic_id: string;

    @IsNotEmpty()
    @IsUUID()
    created_by: string;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateBarBeerForBarDto)
    bar_beers?: CreateBarBeerForBarDto[] | null;

}