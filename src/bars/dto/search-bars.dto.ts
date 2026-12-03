import { Transform } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsInt, IsOptional, IsString, IsUUID, MaxLength, Min } from 'class-validator';

// Query strings carry lists as comma-separated values
const toList = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.split(',').filter(Boolean) : value;

export class SearchBarsDto {
    @IsOptional()
    @IsString()
    @MaxLength(100)
    q?: string;

    @IsOptional()
    @Transform(toList)
    @IsArray()
    @ArrayMaxSize(20)
    @IsUUID('all', { each: true })
    atmosphere_ids?: string[];

    @IsOptional()
    @Transform(toList)
    @IsArray()
    @ArrayMaxSize(20)
    @IsUUID('all', { each: true })
    beer_type_ids?: string[];

    // Highest acceptable price per beer, in kr
    @IsOptional()
    @Transform(({ value }) => (value === undefined ? value : Number(value)))
    @IsInt()
    @Min(0)
    max_price?: number;
}
