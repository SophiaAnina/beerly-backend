import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { schemaOptions, uuidProp } from '../../common/mongoose';
import type { Bar } from '../../bars/entities/bar.entity';
import type { Beer } from '../../beers/entities/beer.entity';
import type { BeerServing } from '../../beer-servings/entities/beer-serving.entity';

@Schema(schemaOptions({
    collection: 'bar_beer',
    timestamps: { createdAt: 'bar_beer_created', updatedAt: 'bar_beer_updated' },
}))
export class BarBeer {
    @Prop(uuidProp)
    bar_beer_id: string;

    @Prop({ type: String, required: true })
    bar_id: string;

    @Prop({ type: String, required: true })
    beer_id: string;

    @Prop({ type: String, required: true })
    beer_serving_id: string;

    @Prop({ type: Number, required: true })
    bar_beer_size: number;

    @Prop({ type: Number, required: true })
    bar_beer_price: number;

    bar_beer_created: Date;

    bar_beer_updated: Date;

    @Prop({ type: Boolean, default: true })
    bar_beer_is_active: boolean;

    bar?: Bar;
    beer?: Beer;
    beer_serving?: BeerServing;
}

export const BarBeerSchema = SchemaFactory.createForClass(BarBeer);

BarBeerSchema.index(
    { bar_id: 1, beer_id: 1, beer_serving_id: 1, bar_beer_size: 1 },
    { unique: true },
);
BarBeerSchema.virtual('bar', {
    ref: 'Bar', localField: 'bar_id', foreignField: 'bar_id', justOne: true,
});
BarBeerSchema.virtual('beer', {
    ref: 'Beer', localField: 'beer_id', foreignField: 'beer_id', justOne: true,
});
BarBeerSchema.virtual('beer_serving', {
    ref: 'BeerServing', localField: 'beer_serving_id', foreignField: 'beer_serving_id', justOne: true,
});
