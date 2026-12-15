import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { schemaOptions, uuidProp } from '../../common/mongoose';
import type { BeerFlavor } from '../../beer-flavors/entities/beer-flavor.entity';
import type { Brewery } from '../../breweries/entities/brewery.entity';
import type { BeerType } from '../../beer-types/entities/beer-type.entity';

@Schema(schemaOptions({ collection: 'beers' }))
export class Beer {
    @Prop(uuidProp)
    beer_id: string;

    @Prop({ type: String, required: true })
    beer_name: string;

    @Prop({ type: Number, default: null })
    beer_abv: number | null;

    @Prop({ type: String, required: true })
    beer_flavor_id: string;

    @Prop({ type: String, required: true })
    brewery_id: string;

    @Prop({ type: String, required: true })
    beer_type_id: string;

    @Prop({ type: Boolean, required: true })
    beer_is_active: boolean;

    beer_flavor?: BeerFlavor;
    brewery?: Brewery;
    beer_type?: BeerType;
}

export const BeerSchema = SchemaFactory.createForClass(Beer);

BeerSchema.virtual('beer_flavor', {
    ref: 'BeerFlavor', localField: 'beer_flavor_id', foreignField: 'beer_flavor_id', justOne: true,
});
BeerSchema.virtual('brewery', {
    ref: 'Brewery', localField: 'brewery_id', foreignField: 'brewery_id', justOne: true,
});
BeerSchema.virtual('beer_type', {
    ref: 'BeerType', localField: 'beer_type_id', foreignField: 'beer_type_id', justOne: true,
});
