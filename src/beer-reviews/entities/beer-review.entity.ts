import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { schemaOptions, uuidProp } from '../../common/mongoose';
import type { BarBeer } from '../../bar-beers/entities/bar-beer.entity';
import type { BeerFlavor } from '../../beer-flavors/entities/beer-flavor.entity';

@Schema(schemaOptions({
    collection: 'beer_reviews',
    timestamps: { createdAt: 'beer_review_created', updatedAt: false },
}))
export class BeerReview {
    @Prop(uuidProp)
    beer_review_id: string;

    // Hidden from responses; select it explicitly for ownership checks.
    @Prop({ type: String, required: true, select: false })
    user_id: string;

    @Prop({ type: String, required: true })
    bar_beer_id: string;

    @Prop({ type: Number, required: true, min: 1, max: 5 })
    beer_rating: number;

    @Prop({ type: String, default: null, maxlength: 200 })
    beer_comment: string | null;

    @Prop({ type: [String], default: [] })
    beer_flavor_ids: string[];

    beer_review_created: Date;

    bar_beer?: BarBeer;
    beer_flavors?: BeerFlavor[];
}

export const BeerReviewSchema = SchemaFactory.createForClass(BeerReview);

BeerReviewSchema.virtual('bar_beer', {
    ref: 'BarBeer', localField: 'bar_beer_id', foreignField: 'bar_beer_id', justOne: true,
});
BeerReviewSchema.virtual('beer_flavors', {
    ref: 'BeerFlavor', localField: 'beer_flavor_ids', foreignField: 'beer_flavor_id',
});
