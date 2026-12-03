import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdatePasswordDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(128)
    current_password: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(8)
    @MaxLength(128)
    new_password: string;
}
