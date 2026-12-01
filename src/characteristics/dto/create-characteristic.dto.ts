import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateCharacteristicDto {

    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    characteristic_name: string;
}