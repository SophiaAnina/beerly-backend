import { OmitType } from "@nestjs/mapped-types";
import { CreateBarBeerDto } from "../../bar-beers/dto/create-bar-beer.dto";

export class CreateBarBeerForBarDto extends OmitType(
    CreateBarBeerDto, ['bar_id', 'bar_beer_is_active'] as const,
) { }