
import { IsString, IsNotEmpty, IsUUID, } from 'class-validator';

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
    @IsString()
    created_by: string;

    @IsNotEmpty()
    @IsString()
    is_verified: string;

    @IsNotEmpty()
    verified_at: Date;






}